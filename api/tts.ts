import { GoogleGenAI } from '@google/genai';

const EXPRESSIVE_VI_STYLE =
  'warm, expressive, empathetic, natural Vietnamese community host voice, speaking gently and clearly with natural pauses so elderly listeners and families feel reassured and easily understand';

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey = '';

function getClient(apiKey: string): GoogleGenAI {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1beta' },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: 'MISSING_SERVER_KEY', message: 'Chưa cài GEMINI_API_KEY trên Vercel.' },
      { status: 503 }
    );
  }

  let body: { text?: unknown; voice?: unknown };
  try {
    body = (await request.json()) as { text?: unknown; voice?: unknown };
  } catch {
    return Response.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return Response.json({ error: 'EMPTY_TEXT' }, { status: 400 });
  }

  const text = rawText.slice(0, 1200);
  const voice = body.voice === 'Puck' ? 'Puck' : 'Kore';

  try {
    const client = getClient(apiKey);

    const interaction = await client.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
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

    const audioOutput = interaction.output_audio;
    if (!audioOutput?.data) {
      return Response.json(
        { error: 'EMPTY_AUDIO', message: 'Gemini không trả về dữ liệu âm thanh.' },
        { status: 502 }
      );
    }

    return Response.json({
      audioBase64: audioOutput.data,
      mimeType: audioOutput.mime_type || 'audio/wav',
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    const isAuthError =
      detail.includes('API_KEY') ||
      detail.includes('401') ||
      detail.includes('403') ||
      detail.includes('PERMISSION_DENIED');
    return Response.json(
      {
        error: isAuthError ? 'INVALID_API_KEY' : 'TTS_FAILED',
        message: isAuthError
          ? 'GEMINI_API_KEY trên Vercel không hợp lệ (cần mã AIza... từ Google AI Studio).'
          : 'Không tạo được giọng đọc lúc này.',
      },
      { status: isAuthError ? 401 : 500 }
    );
  }
}
