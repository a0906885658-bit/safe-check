interface TtsRequestBody {
  text?: unknown;
  voice?: unknown;
  language?: unknown;
}

type SpeechLanguage = 'zh' | 'nan';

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

async function convertToTaiwaneseHanji(
  text: string,
  apiKey: string
): Promise<string> {
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const models = configuredModel
    ? [configuredModel]
    : ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `請把使用者提供的國語短句，改寫成台灣教育部推薦用字、最道地順口的「台語（台灣閩南語）口語漢字」。
規則：
1. 只輸出改寫後的台語漢字句子本身，不要加任何解釋、括號、注音或羅馬拼音。
2. 務必使用教育部標準台語用字，讓台語斷詞引擎發音完全標準：
   - 阿嬤 → 阿媽
   - 綠燈 → 青燈
   - 不要 / 千萬不要 → 毋通 / 千萬毋通
   - 沒有 → 無
   - 這個 / 這題 → 這个 / 這題
   - 吃 → 食
   - 眼睛 → 目睭
   - 真的 → 真正
   - 很 / 非常 → 真
   - 小心 → 愛細膩
   - 沒關係 → 無要緊
   - 詐騙 / 騙人 → 騙錢
   - 問醫生 → 問醫生
   - 趕快 → 緊
   - 知道 → 知影
   - 聽 → 聽
3. 盡量簡短、自然、口語化，像親切的晚輩跟阿公阿媽講台語。`,
              },
            ],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
          },
        }),
      });

      if (!res.ok) continue;

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (raw) {
        return raw
          .replace(/[「」"]/g, '')
          .replace(/阿嬤/g, '阿媽')
          .trim();
      }
    } catch {
      // Fall back to next model or original text
    }
  }

  return text.replace(/阿嬤/g, '阿媽');
}

async function convertHanjiToTailoWithIthuan(hanji: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://hokbu.ithuan.tw/tau', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'SafeCheckApp/1.0 (+https://safe-check.vercel.app)',
      },
      body: `taibun=${encodeURIComponent(hanji)}`,
    });
    if (!res.ok) {
      console.error('Ithuan tau HTTP error:', res.status);
      return null;
    }
    const data = (await res.json()) as { KIP?: string };
    const kip = typeof data?.KIP === 'string' ? data.KIP.trim() : '';
    return kip || null;
  } catch (err) {
    console.error('Ithuan tau fetch failed:', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface TtsCandidate {
  model: string;
  body: Record<string, unknown>;
}

function buildCandidates(
  text: string,
  voice: string,
  language: SpeechLanguage
): TtsCandidate[] {
  const configuredModel = process.env.GEMINI_TTS_MODEL?.trim();
  // Prefer full gemini-3.8-flash-tts for Taiwanese Hokkien as it handles regional dialects better than lite
  const models = configuredModel
    ? [configuredModel]
    : language === 'nan'
      ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts']
      : ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts', 'gemini-2.5-flash-preview-tts'];

  const stylePrompt =
    language === 'nan'
      ? 'Speak strictly in authentic Taiwanese Hokkien (台灣閩南語 / 台語 / Southern Min), NOT Mandarin Chinese and NOT Mandarin with Taiwanese accent. Pronounce the Tâi-lô romanization naturally with Taiwanese tones. Warm, friendly, clear, and slightly brisk conversational pace.'
      : 'warm, friendly, clear, and slightly brisk Taiwanese Mandarin voice speaking kindly to an elderly person';

  const legacyPrefix =
    language === 'nan'
      ? '請不要用國語或台灣國語，必須用純正的台灣台語（閩南語 / Hokkien）念出以下臺羅拼音內容：'
      : '請用溫暖、親切、語速稍微輕快清楚的台灣國語念出以下文字：';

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
                    style: stylePrompt,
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
                  text: `${legacyPrefix}\n${text}`,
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

async function synthesizeWithIthuan(
  tailo: string
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const cleaned = tailo.trim();
  if (!cleaned) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const url = `https://hapsing.ithuan.tw/bangtsam?taibun=${encodeURIComponent(cleaned)}`;
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'SafeCheckApp/1.0 (+https://safe-check.vercel.app)',
      },
    });
    if (!res.ok) {
      console.error('Ithuan TTS HTTP error:', res.status);
      return null;
    }
    const arrayBuf = await res.arrayBuffer();
    if (!arrayBuf || arrayBuf.byteLength < 1024) {
      console.error('Ithuan TTS returned empty/too-small audio:', arrayBuf?.byteLength);
      return null;
    }
    return {
      audioBase64: Buffer.from(arrayBuf).toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } catch (err) {
    console.error('Ithuan TTS fetch failed:', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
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

  const language: SpeechLanguage = body.language === 'nan' ? 'nan' : 'zh';
  const baseText = rawText.slice(0, 600);
  const voice =
    typeof body.voice === 'string' && body.voice.trim()
      ? body.voice.trim()
      : 'Kore';

  let spokenText = baseText;
  let ttsInputText = baseText;
  if (language === 'nan') {
    // Step 1: Mandarin -> MOE-standard Taiwanese Hanji via Gemini
    const hanji = await convertToTaiwaneseHanji(baseText, apiKey);
    spokenText = hanji;

    // Step 2: Hanji -> dictionary-accurate Tâi-lô (KIP) via 意傳科技 鬥拍字
    const tailo = await convertHanjiToTailoWithIthuan(hanji);
    ttsInputText = tailo || hanji;

    // Step 3: Tâi-lô -> authentic Taiwanese Hokkien MP3 via 意傳科技 媠聲
    if (tailo) {
      const ithuanAudio = await synthesizeWithIthuan(tailo);
      if (ithuanAudio) {
        return jsonResponse(
          {
            audioBase64: ithuanAudio.audioBase64,
            mimeType: ithuanAudio.mimeType,
            model: 'ithuan-tau-suisiann',
            language: 'nan',
            spokenText,
            tailo,
          },
          200,
          corsHeaders
        );
      }
    }
  }

  try {
    let lastStatus = 502;
    let lastDetail = '';
    let lastModel = '';

    for (const candidate of buildCandidates(ttsInputText, voice, language)) {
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
        if (
          res.status !== 404 &&
          res.status !== 400 &&
          res.status !== 429 &&
          res.status !== 500 &&
          res.status !== 503
        ) {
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
          language,
          spokenText,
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
