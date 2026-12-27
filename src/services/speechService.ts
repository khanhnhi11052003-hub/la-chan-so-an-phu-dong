export interface SpeechResult {
  supported: boolean;
  reason?: string;
}

export type GeminiVoiceOption = 'Kore' | 'Puck';

const GEMINI_KEY_STORAGE = 'lachanso_gemini_api_key';
const GEMINI_VOICE_STORAGE = 'lachanso_gemini_voice';
const EXPRESSIVE_VI_STYLE =
  'warm, expressive, empathetic, natural Vietnamese community host voice, speaking gently and clearly with natural pauses so elderly listeners and families feel reassured and easily understand';

// File WAV im lặng siêu nhỏ (44 bytes) dùng để mở khóa phát âm thanh ngay trong cú chạm trên iOS Safari
const SILENT_WAV_DATA_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const audioUrlCache = new Map<string, string>();

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudio: HTMLAudioElement | null = null;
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
          audioEl.pause();
          audioEl.currentTime = 0;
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

async function playAudioUrl(
  audioEl: HTMLAudioElement,
  audioUrl: string,
  sessionId: number,
  onEnd: () => void,
  onError: (message: string) => void
): Promise<void> {
  if (sessionId !== speechSessionId) return;

  activeAudio = audioEl;
  audioEl.onended = () => {
    if (sessionId !== speechSessionId) return;
    activeAudio = null;
    onEnd();
  };
  audioEl.onerror = () => {
    if (sessionId !== speechSessionId) return;
    activeAudio = null;
    onError('Không phát được âm thanh trên trình duyệt này.');
  };

  audioEl.src = audioUrl;
  audioEl.currentTime = 0;

  try {
    await audioEl.play();
  } catch {
    if (sessionId !== speechSessionId) return;
    activeAudio = null;
    onError('Trình duyệt đang chặn phát âm thanh. Bà con bấm lại nút Nghe đọc nhé.');
  }
}

async function playWithDirectGeminiTts(
  text: string,
  apiKey: string,
  voice: GeminiVoiceOption,
  sessionId: number,
  audioEl: HTMLAudioElement,
  onEnd: () => void,
  onError: (message: string) => void,
  onLoadingChange?: (loading: boolean) => void
): Promise<void> {
  const cacheKey = `${voice}:${text}`;
  let audioUrl = audioUrlCache.get(cacheKey);

  if (!audioUrl) {
    onLoadingChange?.(true);
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const client = new GoogleGenAI({
        apiKey,
        httpOptions: { apiVersion: 'v1beta' },
      });

      const interaction = await client.interactions.create({
        model: 'gemini-3.8-flash-tts',
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text,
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

      if (sessionId !== speechSessionId) {
        onLoadingChange?.(false);
        return;
      }

      const audioOutput = interaction.output_audio;
      if (!audioOutput?.data) {
        throw new Error('EMPTY_AUDIO');
      }

      audioUrl = base64ToAudioUrl(
        audioOutput.data,
        audioOutput.mime_type || 'audio/wav'
      );
      audioUrlCache.set(cacheKey, audioUrl);
    } catch {
      onLoadingChange?.(false);
      if (sessionId !== speechSessionId) return;
      onError(
        'Không tạo được giọng đọc Gemini. Bạn kiểm tra lại API Key (bắt đầu bằng AIza...) trong nút "Giọng AI" nhé.'
      );
      return;
    }
    onLoadingChange?.(false);
  }

  await playAudioUrl(audioEl, audioUrl, sessionId, onEnd, onError);
}

async function playViaServerTts(
  text: string,
  voice: GeminiVoiceOption,
  sessionId: number,
  audioEl: HTMLAudioElement,
  onEnd: () => void,
  onError: (message: string) => void,
  onLoadingChange?: (loading: boolean) => void
): Promise<void> {
  const cacheKey = `${voice}:${text}`;
  const cached = audioUrlCache.get(cacheKey);
  if (cached) {
    await playAudioUrl(audioEl, cached, sessionId, onEnd, onError);
    return;
  }

  onLoadingChange?.(true);
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice }),
    });

    if (!res.ok) {
      let errPayload: { error?: string; message?: string } = {};
      try {
        errPayload = (await res.json()) as { error?: string; message?: string };
      } catch {
        // Bỏ qua
      }

      onLoadingChange?.(false);
      if (sessionId !== speechSessionId) return;

      // Nếu khóa trên Vercel bị sai thì báo rõ ngay, không âm thầm đọc bằng giọng máy
      if (errPayload.error === 'INVALID_API_KEY') {
        onError(
          errPayload.message ||
            'GEMINI_API_KEY trên Vercel không hợp lệ (cần mã AIza... từ Google AI Studio).'
        );
        return;
      }

      // Trường hợp đang chạy localhost (404) hoặc chưa cài Key trên Vercel (503) → fallback giọng máy nếu có
      const hasSynth = 'speechSynthesis' in window;
      const viVoice = hasSynth ? findVietnameseVoice() : undefined;
      if (hasSynth && viVoice) {
        playNativeSpeech(text, viVoice, sessionId, onEnd, onError);
        return;
      }

      onError(
        errPayload.message ||
          'Chưa bật giọng đọc Gemini AI trên máy chủ. Bạn bấm nút "Giọng AI" để nhập Gemini API Key nghe thử nhé!'
      );
      return;
    }

    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) {
      throw new Error('EMPTY_AUDIO');
    }

    if (sessionId !== speechSessionId) {
      onLoadingChange?.(false);
      return;
    }

    const audioUrl = base64ToAudioUrl(
      data.audioBase64,
      data.mimeType || 'audio/wav'
    );
    audioUrlCache.set(cacheKey, audioUrl);
    onLoadingChange?.(false);
    await playAudioUrl(audioEl, audioUrl, sessionId, onEnd, onError);
  } catch {
    onLoadingChange?.(false);
    if (sessionId !== speechSessionId) return;

    const hasSynth = 'speechSynthesis' in window;
    const viVoice = hasSynth ? findVietnameseVoice() : undefined;
    if (hasSynth && viVoice) {
      playNativeSpeech(text, viVoice, sessionId, onEnd, onError);
      return;
    }

    onError('Không kết nối được tới dịch vụ giọng đọc. Bà con kiểm tra lại mạng nhé.');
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
  utterance.rate = 0.94;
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
 * Đọc văn bản tiếng Việt truyền cảm:
 * 1. Nếu đã cache âm thanh → phát ngay lập tức.
 * 2. Nếu người dùng có Key riêng → gọi trực tiếp gemini-3.8-flash-tts.
 * 3. Nếu đang có mạng → gọi qua Vercel Function /api/tts để mọi điện thoại đều nghe giọng AI truyền cảm.
 * 4. Khi mất mạng → dùng giọng tiếng Việt có sẵn trên thiết bị.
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

  // Mở khóa Audio ngay trong cú chạm để iOS Safari / Android Chrome không chặn phát sau khi fetch
  const audioEl = createUnlockedAudioElement();
  const voice = getGeminiVoice();
  const cacheKey = `${voice}:${cleaned}`;
  const cached = audioUrlCache.get(cacheKey);
  if (cached) {
    void playAudioUrl(audioEl, cached, currentSession, onEnd, onError);
    return { supported: true };
  }

  const apiKey = getGeminiApiKey();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  if (apiKey && isOnline) {
    void playWithDirectGeminiTts(
      cleaned,
      apiKey,
      voice,
      currentSession,
      audioEl,
      onEnd,
      onError,
      onLoadingChange
    );
    return { supported: true };
  }

  if (isOnline) {
    void playViaServerTts(
      cleaned,
      voice,
      currentSession,
      audioEl,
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

  if (activeAudio) {
    try {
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
