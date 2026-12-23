interface TtsRequestBody {
  text?: unknown;
  voice?: unknown;
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://a0906885658-bit.github.io',
  'http://localhost:3000',
  'http://localhost:4173',
];

function getAllowedOrigins(): string[] {
  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [...DEFAULT_ALLOWED_ORIGINS, ...extra];
}

function getCorsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get('origin') || '';
  const allowed = getAllowedOrigins();
  const matchedOrigin =
    origin && allowed.includes(origin) ? origin : allowed[0];

  return {
    'Access-Control-Allow-Origin': matchedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: HeadersInit
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

export async function OPTIONS(request: Request): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

interface TtsCandidate {
  model: string;
  body: Record<string, unknown>;
}

function buildCandidates(text: string, voice: string): TtsCandidate[] {
  const configuredModel = process.env.GEMINI_TTS_MODEL?.trim();
  const models = configuredModel
    ? [configuredModel]
    : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts', 'gemini-2.5-flash-preview-tts'];

  const candidates: TtsCandidate[] = [];
  for (const model of models) {
    if (model.startsWith('gemini-3')) {
      candidates.push({
        model,
        body: {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speech_metadata: {
                    style: 'warm, gentle, slow, and reassuring Taiwanese Mandarin voice speaking kindly to an elderly person',
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                voice,
              },
            },
          },
        },
      });
    } else {
      candidates.push({
        model,
        body: {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `請用溫暖、親切、放慢語速的台灣國語念出以下文字：\n${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voice,
                },
              },
            },
          },
        },
      });
    }
  }
  return candidates;
}

export async function POST(request: Request): Promise<Response> {
  const corsHeaders = getCorsHeaders(request);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(
      { error: '伺服器尚未設定 GEMINI_API_KEY 環境變數。' },
      500,
      corsHeaders
    );
  }

  let body: TtsRequestBody;
  try {
    body = (await request.json()) as TtsRequestBody;
  } catch {
    return jsonResponse({ error: '請求格式錯誤，請傳送 JSON。' }, 400, corsHeaders);
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return jsonResponse({ error: '請提供要轉換為語音的文字。' }, 400, corsHeaders);
  }
  const text = rawText.slice(0, 600);
  const voice =
    typeof body.voice === 'string' && body.voice.trim()
      ? body.voice.trim()
      : 'Kore';

  try {
    let lastStatus = 502;
    let lastDetail = '';
    let lastModel = '';

    for (const candidate of buildCandidates(text, voice)) {
      lastModel = candidate.model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidate.model)}:generateContent`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(candidate.body),
      });

      if (!res.ok) {
        lastStatus = res.status;
        const errText = await res.text();
        console.error('Gemini TTS error:', candidate.model, res.status, errText);
        try {
          const parsed = JSON.parse(errText) as {
            error?: { status?: string; message?: string };
          };
          lastDetail = [parsed.error?.status, parsed.error?.message]
            .filter(Boolean)
            .join(': ')
            .slice(0, 200);
        } catch {
          lastDetail = errText.slice(0, 200);
        }
        if (res.status !== 404 && res.status !== 400) {
          break;
        }
        continue;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { data?: string; mimeType?: string };
            }>;
          };
        }>;
      };

      const inline = data.candidates?.[0]?.content?.parts?.find(
        (p) => p?.inlineData?.data
      )?.inlineData;

      if (!inline?.data) {
        lastDetail = 'No audio inlineData returned';
        continue;
      }

      return jsonResponse(
        {
          audioBase64: inline.data,
          mimeType: inline.mimeType || 'audio/wav',
          model: candidate.model,
        },
        200,
        corsHeaders
      );
    }

    return jsonResponse(
      {
        error: 'AI 語音服務暫時無法產生音訊。',
        model: lastModel,
        upstreamStatus: lastStatus,
        detail: lastDetail || undefined,
      },
      502,
      corsHeaders
    );
  } catch (err) {
    console.error('TTS proxy failed:', err);
    return jsonResponse(
      { error: '連線至 AI 語音服務時發生錯誤。' },
      502,
      corsHeaders
    );
  }
}
