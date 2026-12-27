import { GoogleGenAI } from '@google/genai';

const EXPRESSIVE_VI_STYLE =
  'warm, expressive, empathetic, natural Vietnamese community host voice, speaking gently and clearly with natural pauses so elderly listeners and families feel reassured and easily understand';

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: 'MISSING_SERVER_KEY' }, { status: 503 });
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

  const text = rawText.slice(0, 2500);
  const voice = body.voice === 'Puck' ? 'Puck' : 'Kore';

  try {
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

    const audioOutput = interaction.output_audio;
    if (!audioOutput?.data) {
      return Response.json({ error: 'EMPTY_AUDIO' }, { status: 502 });
    }

    return Response.json({
      audioBase64: audioOutput.data,
      mimeType: audioOutput.mime_type || 'audio/wav',
    });
  } catch {
    return Response.json({ error: 'TTS_FAILED' }, { status: 500 });
  }
}
