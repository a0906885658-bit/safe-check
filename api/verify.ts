export type VerifyStatus = 'green' | 'yellow' | 'red';

interface VerifyRequestBody {
  text?: unknown;
  mode?: unknown;
}

interface AiVerifyPayload {
  status: VerifyStatus;
  headline: string;
  reply: string;
  description: string;
  reasons: string[];
  sources: string[];
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://a0906885658-bit.github.io',
  'http://localhost:3000',
  'http://localhost:4173',
];

const SYSTEM_INSTRUCTION = `你是「安心查」App 的 AI 數位生活小幫手「阿安」，專門陪伴台灣長輩判斷訊息、影片或問題的真偽與風險。

請遵守以下原則：
1. 一律使用溫暖、白話、淺顯易懂的台灣繁體中文回答，口氣親切像貼心的晚輩，避免生硬的科技術語。
2. 必須「針對使用者實際問的具體問題」精準回答，絕不使用千篇一律的罐頭回覆！
3. 請根據問題性質給予唯一一個最合適的燈號 status：
   - "green"（綠燈・安全通過）：明顯屬於政府公開宣導、一般生活知識、日常問候/閒聊、或無詐騙/健康風險的正向資訊。
   - "yellow"（黃燈・多留心確認）：資訊真偽不明、缺乏足夠醫學或官方根據、偏方/保健食品說法、或建議先向醫師／親友／官方機構進一步確認的內容。
   - "red"（紅燈・請特別小心）：明顯詐騙特徵（保證獲利投資、假名醫賣藥、假檢警/法院監管帳戶、假親友借錢、要你操作 ATM/網銀/給驗證碼 OTP、釣魚簡訊連結、一頁式可疑購物、冒用名人 AI 深偽影片等）。
4. 若使用者問的是一般生活問題（例如天氣、煮飯、交通、常識等，與詐騙無關），請直接親切且正確地回答他的問題，並給予 "green" 燈號，不要硬說他是詐騙。
5. 若涉及醫療用藥或停藥問題，務必提醒不要自行停藥，應詢問主治醫師。
6. 若涉及金錢或匯款疑慮，務必提醒可撥打 165 反詐騙專線或先問家人。
7. sources 請列出實際相關的台灣官方查詢管道或機構名稱（例如：165 全民防騙網、台灣事實查核中心（TFC）、衛生福利部國民健康署、中央健康保險署（NHI）、金融監督管理委員會），不要編造不存在的網址。
8. 欄位要求：
   - headline：簡短結論（16 字以內）
   - reply：2 到 3 句口語回答，適合直接語音念給長輩聽（開頭直接點出是綠燈、黃燈或紅燈）
   - description：3 到 4 句較完整的說明，直接回應使用者的問題重點
   - reasons：2 到 3 條具體理由或行動建議（每條 1 句，針對這題撰寫）
   - sources：1 到 3 個相關官方參考來源或查證管道`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    status: {
      type: 'STRING',
      enum: ['green', 'yellow', 'red'],
    },
    headline: { type: 'STRING' },
    reply: { type: 'STRING' },
    description: { type: 'STRING' },
    reasons: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    sources: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: ['status', 'headline', 'reply', 'description', 'reasons', 'sources'],
};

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

function isValidStatus(value: unknown): value is VerifyStatus {
  return value === 'green' || value === 'yellow' || value === 'red';
}

function sanitizePayload(raw: unknown): AiVerifyPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!isValidStatus(obj.status)) return null;

  const headline = typeof obj.headline === 'string' ? obj.headline.trim() : '';
  const reply = typeof obj.reply === 'string' ? obj.reply.trim() : '';
  const description =
    typeof obj.description === 'string' ? obj.description.trim() : '';
  const reasons = Array.isArray(obj.reasons)
    ? obj.reasons
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];
  const sources = Array.isArray(obj.sources)
    ? obj.sources
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  if (!headline || !reply) return null;

  return {
    status: obj.status,
    headline,
    reply,
    description: description || reply,
    reasons: reasons.length > 0 ? reasons : ['已針對您提出的問題重點進行初步評估。'],
    sources:
      sources.length > 0 ? sources : ['165 全民防騙網', '台灣事實查核中心（TFC）'],
  };
}

export async function OPTIONS(request: Request): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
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

  let body: VerifyRequestBody;
  try {
    body = (await request.json()) as VerifyRequestBody;
  } catch {
    return jsonResponse({ error: '請求格式錯誤，請傳送 JSON。' }, 400, corsHeaders);
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return jsonResponse({ error: '請先提供要詢問的文字內容。' }, 400, corsHeaders);
  }
  if (rawText.length > 1000) {
    return jsonResponse(
      { error: '詢問內容過長，請精簡在 1000 字以內。' },
      400,
      corsHeaders
    );
  }

  const mode = body.mode === 'video' ? '影片／連結查證' : '長輩語音提問';
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = configuredModel
    ? [configuredModel]
    : ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

  try {
    let geminiRes: Response | null = null;
    let lastErrorStatus = 502;
    let lastErrorDetail = '';
    let usedModel = candidateModels[0];

    for (const model of candidateModels) {
      usedModel = model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `模式：${mode}\n使用者說的內容：「${rawText}」\n請針對這個具體問題給出準確、貼心、不套版的判斷與回答。`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
      });

      if (res.ok) {
        geminiRes = res;
        break;
      }

      lastErrorStatus = res.status;
      const errorText = await res.text();
      console.error('Gemini API error:', model, res.status, errorText);
      try {
        const errObj = JSON.parse(errorText) as {
          error?: { status?: string; message?: string };
        };
        lastErrorDetail = [errObj.error?.status, errObj.error?.message]
          .filter(Boolean)
          .join(': ')
          .slice(0, 200);
      } catch {
        lastErrorDetail = errorText.slice(0, 200);
      }

      // Only fall back to the next model on model-not-found / unsupported errors
      if (res.status !== 404 && res.status !== 400) {
        break;
      }
    }

    if (!geminiRes) {
      return jsonResponse(
        {
          error: 'AI 服務暫時無法回應，請稍後再試。',
          model: usedModel,
          upstreamStatus: lastErrorStatus,
          detail: lastErrorDetail || undefined,
        },
        502,
        corsHeaders
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textOutput) {
      return jsonResponse(
        { error: 'AI 沒有回傳可用內容，請再試一次。' },
        502,
        corsHeaders
      );
    }

    const parsed = JSON.parse(textOutput) as unknown;
    const sanitized = sanitizePayload(parsed);
    if (!sanitized) {
      return jsonResponse(
        { error: 'AI 回傳格式異常，請再試一次。' },
        502,
        corsHeaders
      );
    }

    return jsonResponse(sanitized, 200, corsHeaders);
  } catch (err) {
    console.error('Verify proxy failed:', err);
    return jsonResponse(
      { error: '連線至 AI 服務時發生錯誤，請稍後再試。' },
      502,
      corsHeaders
    );
  }
}
