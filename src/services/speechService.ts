export interface SpeechResult {
  supported: boolean;
  reason?: string;
}

export type GeminiVoiceOption = 'Kore' | 'Puck';
export type SpeechSpeedOption = 0.9 | 1.1 | 1.3;

const GEMINI_KEY_STORAGE = 'lachanso_gemini_api_key';
const GEMINI_VOICE_STORAGE = 'lachanso_gemini_voice';
const SPEECH_SPEED_STORAGE = 'lachanso_speech_speed';
const EXPRESSIVE_VI_STYLE =
  'warm, expressive, empathetic, natural Vietnamese community host voice, speaking gently and clearly with natural pauses so elderly listeners and families feel reassured and easily understand';

// File WAV im lặng siêu nhỏ (44 bytes) dùng để mở khóa phát âm thanh ngay trong cú chạm trên iOS Safari
const SILENT_WAV_DATA_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const audioUrlCache = new Map<string, string>();
const inflightRequests = new Map<string, Promise<string>>();

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;
let speechSessionId = 0;

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export function getGeminiApiKey(): string {
  try {
    const localKey = localStorage.getItem(GEMINI_KEY_STORAGE)?.trim();
    if (localKey) return localKey;
  } catch {
    // Bỏ qua nếu bị chặn localStorage
  }
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof envKey === 'string' ? envKey.trim() : '';
}

export function setGeminiApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // Bỏ qua
  }
}

export function clearGeminiApiKey(): void {
  try {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // Bỏ qua
  }
}

export function hasGeminiApiKey(): boolean {
  return getGeminiApiKey().length > 0;
}

export function getGeminiVoice(): GeminiVoiceOption {
  try {
    const saved = localStorage.getItem(GEMINI_VOICE_STORAGE);
    if (saved === 'Puck' || saved === 'Kore') return saved;
  } catch {
    // Bỏ qua
  }
  return 'Kore';
}

export function setGeminiVoice(voice: GeminiVoiceOption): void {
  try {
    localStorage.setItem(GEMINI_VOICE_STORAGE, voice);
  } catch {
    // Bỏ qua
  }
}

export function getSpeechSpeed(): SpeechSpeedOption {
  try {
    const raw = localStorage.getItem(SPEECH_SPEED_STORAGE);
    const num = Number(raw);
    if (num === 0.9 || num === 1.1 || num === 1.3) return num;
  } catch {
    // Bỏ qua
  }
  return 1.1;
}

export function setSpeechSpeed(speed: SpeechSpeedOption): void {
  try {
    localStorage.setItem(SPEECH_SPEED_STORAGE, String(speed));
  } catch {
    // Bỏ qua
  }
  if (activeAudio) {
    activeAudio.playbackRate = speed;
  }
}

/**
 * Làm sạch ký tự đặc biệt để giọng đọc tự nhiên, không bị vấp dấu gạch hay ký hiệu.
 */
function prepareSpeechText(raw: string): string {
  return raw
    .replace(/[•→⚠️📌🏷️💡✅👉]/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/#/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Chia văn bản dài thành các đoạn vừa phải:
 * - Đoạn 1 ngắn (<= 180 ký tự) để phát tiếng sớm nhất có thể.
 * - Các đoạn sau <= 360 ký tự để tránh quá thời gian chờ trên mạng 4G và tải trước khi đoạn trước đang phát.
 */
function splitSpeechChunks(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    const limit = chunks.length === 0 ? 180 : 360;
    if ((current + ' ' + sentence).trim().length <= limit) {
      current = (current + ' ' + sentence).trim();
    } else {
      if (current) chunks.push(current);
      current = sentence.length > 420 ? sentence.slice(0, 420) : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text];
}

function base64ToAudioUrl(base64Data: string, mimeType: string): string {
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function createUnlockedAudioElement(): HTMLAudioElement {
  const audioEl = new Audio();
  audioEl.preload = 'auto';
  try {
    audioEl.src = SILENT_WAV_DATA_URL;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          // Chỉ pause nếu src vẫn đang là file im lặng, tránh ngắt nhầm âm thanh thật
          if (audioEl.src === SILENT_WAV_DATA_URL) {
            audioEl.pause();
            audioEl.currentTime = 0;
          }
        })
        .catch(() => {
          // Bỏ qua nếu trình duyệt không cần unlock
        });
    }
  } catch {
    // Bỏ qua
  }
  return audioEl;
}

async function fetchChunkAudioUrl(
  chunk: string,
  voice: GeminiVoiceOption,
  apiKey: string,
  signal?: AbortSignal
): Promise<string> {
  const cacheKey = `${voice}:${chunk}`;
  const cached = audioUrlCache.get(cacheKey);
  if (cached) return cached;

  const existingInflight = inflightRequests.get(cacheKey);
  if (existingInflight) return existingInflight;

  const task = (async () => {
    if (apiKey) {
      const { GoogleGenAI } = await import('@google/genai');
      const client = new GoogleGenAI({
        apiKey,
        httpOptions: { apiVersion: 'v1beta' },
      });

      const interaction = await client.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text: chunk,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: EXPRESSIVE_VI_STYLE,
                  },
                ],
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice, language: 'vi-VN' }],
        },
      });

      const audioOutput = interaction.output_audio;
      if (!audioOutput?.data) {
        throw new Error('EMPTY_AUDIO');
      }

      const url = base64ToAudioUrl(
        audioOutput.data,
        audioOutput.mime_type || 'audio/wav'
      );
      audioUrlCache.set(cacheKey, url);
      return url;
    }

    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: chunk, voice }),
      signal,
    });

    if (!res.ok) {
      let errPayload: { error?: string; message?: string } = {};
      try {
        errPayload = (await res.json()) as { error?: string; message?: string };
      } catch {
        // Bỏ qua
      }
      const err = new Error(errPayload.message || `HTTP_${res.status}`);
      (err as Error & { code?: string }).code = errPayload.error || `HTTP_${res.status}`;
      throw err;
    }

    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) {
      throw new Error('EMPTY_AUDIO');
    }

    const url = base64ToAudioUrl(
      data.audioBase64,
      data.mimeType || 'audio/wav'
    );
    audioUrlCache.set(cacheKey, url);
    return url;
  })();

  inflightRequests.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inflightRequests.delete(cacheKey);
  }
}

function playSingleAudioUrl(
  audioEl: HTMLAudioElement,
  audioUrl: string,
  sessionId: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (sessionId !== speechSessionId) {
      resolve();
      return;
    }

    activeAudio = audioEl;
    audioEl.onended = () => {
      if (sessionId !== speechSessionId) return;
      resolve();
    };
    audioEl.onerror = () => {
      if (sessionId !== speechSessionId) return;
      reject(new Error('AUDIO_PLAY_ERROR'));
    };

    audioEl.src = audioUrl;
    audioEl.load();
    audioEl.currentTime = 0;
    audioEl.playbackRate = getSpeechSpeed();

    audioEl.play().catch(() => {
      if (sessionId !== speechSessionId) {
        resolve();
        return;
      }
      reject(new Error('AUDIO_BLOCKED'));
    });
  });
}

async function playChunkedGeminiTts(
  fullText: string,
  apiKey: string,
  voice: GeminiVoiceOption,
  sessionId: number,
  audioEl: HTMLAudioElement,
  signal: AbortSignal,
  onEnd: () => void,
  onError: (message: string) => void,
  onLoadingChange?: (loading: boolean) => void
): Promise<void> {
  const chunks = splitSpeechChunks(fullText);

  try {
    for (let i = 0; i < chunks.length; i += 1) {
      if (sessionId !== speechSessionId) return;

      const cacheKey = `${voice}:${chunks[i]}`;
      const isCached = audioUrlCache.has(cacheKey);
      if (!isCached) onLoadingChange?.(true);

      const url = await fetchChunkAudioUrl(chunks[i], voice, apiKey, signal);
      onLoadingChange?.(false);

      if (sessionId !== speechSessionId) return;

      // Trong lúc đang phát đoạn i, tải trước đoạn i + 1 ở chế độ nền để nối mượt mà không bị chờ
      if (i + 1 < chunks.length) {
        void fetchChunkAudioUrl(chunks[i + 1], voice, apiKey, signal).catch(() => {});
      }

      await playSingleAudioUrl(audioEl, url, sessionId);
    }

    if (sessionId === speechSessionId) {
      activeAudio = null;
      onEnd();
    }
  } catch (err) {
    onLoadingChange?.(false);
    if (sessionId !== speechSessionId) return;
    activeAudio = null;

    const code = (err as Error & { code?: string }).code;
    const msg = err instanceof Error ? err.message : '';

    if (code === 'INVALID_API_KEY') {
      onError(msg);
      return;
    }

    if (msg === 'AUDIO_BLOCKED') {
      onError('Trình duyệt đang chặn phát âm thanh. Bà con bấm lại nút Nghe đọc nhé.');
      return;
    }

    // Nếu chạy localhost (404) hoặc chưa có key server (503) → fallback giọng máy nếu có
    if (!apiKey && (code === 'HTTP_404' || code === 'MISSING_SERVER_KEY' || code === 'HTTP_503')) {
      const hasSynth = 'speechSynthesis' in window;
      const viVoice = hasSynth ? findVietnameseVoice() : undefined;
      if (hasSynth && viVoice) {
        playNativeSpeech(fullText, viVoice, sessionId, onEnd, onError);
        return;
      }
    }

    onError(
      apiKey
        ? 'Không tạo được giọng đọc Gemini. Bạn kiểm tra lại API Key (mã AIza...) trong nút "Giọng AI" nhé.'
        : 'Không kết nối được tới dịch vụ giọng đọc. Bà con kiểm tra lại mạng nhé.'
    );
  }
}

function findVietnameseVoice(): SpeechSynthesisVoice | undefined {
  const voices =
    cachedVoices.length > 0
      ? cachedVoices
      : typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];

  return voices.find((v) => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();
    return (
      lang.startsWith('vi') ||
      name.includes('vietnam') ||
      name.includes('tiếng việt') ||
      name.includes('hoaimy') ||
      name.includes('namminh')
    );
  });
}

function playNativeSpeech(
  text: string,
  voice: SpeechSynthesisVoice,
  sessionId: number,
  onEnd: () => void,
  onError: (message: string) => void
) {
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN';
  utterance.voice = voice;
  utterance.rate = getSpeechSpeed();
  utterance.pitch = 1;
  activeUtterance = utterance;

  utterance.onend = () => {
    if (sessionId !== speechSessionId) return;
    activeUtterance = null;
    onEnd();
  };
  utterance.onerror = () => {
    if (sessionId !== speechSessionId) return;
    activeUtterance = null;
    onError('Không đọc tiếp được trên trình duyệt này.');
  };

  synth.cancel();
  setTimeout(() => {
    if (sessionId !== speechSessionId) return;
    synth.resume();
    synth.speak(utterance);
  }, 60);
}

/**
 * Tải sẵn đoạn âm thanh đầu tiên ở chế độ nền khi người dùng vừa mở thẻ cảnh báo,
 * giúp khi bấm nút "Nghe đọc" sẽ phát tiếng ngay lập tức (gần như 0 giây chờ).
 */
export function prefetchVietnameseSpeech(rawText: string): void {
  if (typeof window === 'undefined') return;
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (!isOnline) return;

  const cleaned = prepareSpeechText(rawText);
  if (!cleaned) return;

  const chunks = splitSpeechChunks(cleaned);
  if (chunks.length === 0) return;

  const voice = getGeminiVoice();
  const apiKey = getGeminiApiKey();
  void fetchChunkAudioUrl(chunks[0], voice, apiKey).catch(() => {
    // Bỏ qua lỗi khi tải nền
  });
}

/**
 * Đọc văn bản tiếng Việt truyền cảm với cơ chế cắt đoạn + tải trước (giảm độ trễ khi mở bài dài).
 */
export function speakVietnamese(
  rawText: string,
  onEnd: () => void,
  onError: (message: string) => void,
  onLoadingChange?: (loading: boolean) => void
): SpeechResult {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      reason: 'Thiết bị chưa hỗ trợ phát giọng đọc.',
    };
  }

  stopSpeaking();
  speechSessionId += 1;
  const currentSession = speechSessionId;

  const cleaned = prepareSpeechText(rawText);
  if (!cleaned) {
    onEnd();
    return { supported: true };
  }

  const audioEl = createUnlockedAudioElement();
  const voice = getGeminiVoice();
  const apiKey = getGeminiApiKey();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  if (isOnline) {
    activeAbortController = new AbortController();
    void playChunkedGeminiTts(
      cleaned,
      apiKey,
      voice,
      currentSession,
      audioEl,
      activeAbortController.signal,
      onEnd,
      onError,
      onLoadingChange
    );
    return { supported: true };
  }

  const hasSynth = 'speechSynthesis' in window;
  const viVoice = hasSynth ? findVietnameseVoice() : undefined;
  if (hasSynth && viVoice) {
    playNativeSpeech(cleaned, viVoice, currentSession, onEnd, onError);
    return { supported: true };
  }

  return {
    supported: false,
    reason: 'Đang mất mạng nên không gọi được giọng đọc Gemini AI.',
  };
}

export function stopSpeaking(): void {
  speechSessionId += 1;
  activeUtterance = null;

  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }

  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // Bỏ qua
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function getActiveUtterance(): SpeechSynthesisUtterance | null {
  return activeUtterance;
}
