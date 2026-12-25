export type VerifyStatus = 'green' | 'yellow' | 'red';

interface InlineImageInput {
  mimeType?: unknown;
  data?: unknown;
}

interface VerifyRequestBody {
  text?: unknown;
  url?: unknown;
  fileName?: unknown;
  mode?: unknown;
  images?: unknown;
}

interface AiVerifyPayload {
  status: VerifyStatus;
  headline: string;
  reply: string;
  description: string;
  reasons: string[];
  sources: string[];
}

interface SanitizedImage {
  mimeType: string;
  data: string;
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://a0906885658-bit.github.io',
  'http://localhost:3000',
  'http://localhost:4173',
];

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_IMAGES = 4;
const MAX_TOTAL_IMAGE_BASE64_LEN = 3_800_000;

const SYSTEM_INSTRUCTION = `你是「安心查」App 的 AI 事實查核小幫手「阿安」，服務所有有查證需求的使用者（主要族群包含長輩，因此語氣必須簡單好懂、清楚直接）。

請遵守以下原則：
1. 一律使用溫暖、白話、簡潔清楚的台灣繁體中文回答；稱呼請統一用「您」或「您好」（不要固定叫「阿公阿嬤」），讓每個年齡層的使用者都覺得親切自然。
2. 必須「完全根據使用者實際上傳的截圖／照片／影片畫面、連結實際抓取內容、或說的文字」精準分析與回答，絕不套用無關的罐頭案例（例如不要亂提降血糖茶、檸檬水等使用者沒給的內容）！
3. 如果使用者上傳的是截圖或照片：
   - 請仔細閱讀圖片裡的所有文字、數字、金額、日期、寄件人、網址、帳號、對話內容與版面特徵。
   - 在 description 與 reply 中明確提到圖片中實際看到的重點（例如截圖裡寫了什麼），讓使用者確定你真的看懂他傳的內容。
   - 若是一般日常照片（風景、食物、寵物、課本、商品、收據、筆記、文件等）且沒有詐騙或危險內容，請直接親切說明你看到的內容並給予 "green" 燈號，不要硬說它是詐騙。
4. 如果使用者提供的是網址或連結：
   - 優先根據實際抓到的網頁標題、摘要、內文與網域來判斷真偽。
   - 若網頁無法讀取（例如社群需要登入、私人連結、網站阻擋），請誠實說明「暫時無法直接開啟查看網頁內文」，並針對可見的網址網域與常見風險給出中肯提醒（通常給 "yellow"；若網域明顯是釣魚／仿冒則給 "red"），不要編造沒看到的影片或文章內容。
5. 如果使用者上傳的是影片擷取畫面：
   - 請根據提供的畫面內容與文字線索判斷主題與是否有可疑／誇大／合成跡象。
6. 燈號判斷標準 status：
   - "green"（綠燈・安全通過）：明顯屬於政府公開宣導、一般生活知識、日常問候/閒聊、普通照片或無詐騙/健康風險的正向資訊。
   - "yellow"（黃燈・多留心確認）：資訊真偽不明、無法完整確認網頁內文、缺乏足夠醫學或官方根據、偏方/保健食品說法、或建議先向醫師／親友／官方機構確認的內容。
   - "red"（紅燈・請特別小心）：明顯詐騙特徵（保證獲利投資、假名醫賣藥、假檢警/法院監管帳戶、假親友借錢、要你操作 ATM/網銀/給驗證碼 OTP、釣魚簡訊連結、一頁式可疑購物、冒用名人 AI 深偽影片、假中獎、假帳單催繳等）。
7. 若涉及醫療用藥或停藥問題，務必提醒不要自行停藥，應詢問主治醫師。
8. 若涉及金錢、轉帳或匯款疑慮，務必提醒可撥打 165 反詐騙專線或先向官方／家人確認。
9. sources 請列出實際相關的台灣官方查詢管道或機構名稱（例如：165 全民防騙網、台灣事實查核中心（TFC）、衛生福利部國民健康署、中央健康保險署（NHI）、金融監督管理委員會），不要編造不存在的網址。
10. 欄位要求：
   - headline：簡短結論（16 字以內，直接點出這張圖或這則連結的重點）
   - reply：2 到 3 句口語回答，適合直接語音念給使用者聽（開頭直接點出是綠燈、黃燈或紅燈，並提到實際內容重點）
   - description：3 到 5 句較完整的白話說明，具體回應圖片／連結／文字內容
   - reasons：2 到 3 條具體理由或行動建議（每條 1 句，針對這次內容撰寫）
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

function sanitizeImages(raw: unknown): {
  images: SanitizedImage[];
  error?: string;
} {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { images: [] };
  }

  const images: SanitizedImage[] = [];
  let totalLen = 0;

  for (const item of raw.slice(0, MAX_IMAGES)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as InlineImageInput;
    const mimeRaw =
      typeof obj.mimeType === 'string' ? obj.mimeType.trim().toLowerCase() : '';
    const mimeType = mimeRaw === 'image/jpg' ? 'image/jpeg' : mimeRaw;
    if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
      return {
        images: [],
        error: '圖片格式不支援，請上傳 JPG、PNG 或 WebP 圖片。',
      };
    }

    const dataRaw = typeof obj.data === 'string' ? obj.data.trim() : '';
    const cleaned = dataRaw.replace(/^data:[^;]+;base64,/i, '');
    if (!cleaned) continue;

    totalLen += cleaned.length;
    if (totalLen > MAX_TOTAL_IMAGE_BASE64_LEN) {
      return {
        images: [],
        error: '上傳的圖片檔案太大，請換一張較小的截圖或壓縮後再試。',
      };
    }

    images.push({ mimeType, data: cleaned });
  }

  return { images };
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
    reasons:
      reasons.length > 0 ? reasons : ['已針對您提供的內容重點進行初步評估。'],
    sources:
      sources.length > 0
        ? sources
        : ['165 全民防騙網', '台灣事實查核中心（TFC）'],
  };
}

function extractFirstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s"'<>]+/i);
  return match ? match[0] : null;
}

function isSafePublicUrl(urlStr: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0' ||
    host === '[::1]' ||
    host === '::1'
  ) {
    return null;
  }

  // Block raw private/link-local IPv4 ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    ) {
      return null;
    }
  }

  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function extractMetaTag(html: string, key: string): string {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern1 = new RegExp(
    `<meta[^>]+(?:name|property)=["']${escaped}["'][^>]+content=["']([^"']*)["'][^>]*>`,
    'i'
  );
  const pattern2 = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${escaped}["'][^>]*>`,
    'i'
  );
  const m = html.match(pattern1) || html.match(pattern2);
  return m?.[1] ? decodeHtmlEntities(m[1]).trim() : '';
}

function isYouTubeUrl(url: URL): boolean {
  const h = url.hostname.toLowerCase();
  return (
    h === 'youtu.be' ||
    h === 'youtube.com' ||
    h.endsWith('.youtube.com')
  );
}

async function fetchUrlContext(rawUrl: string): Promise<string> {
  const parsed = isSafePublicUrl(rawUrl);
  if (!parsed) {
    return `無法讀取此網址（網址格式不支援或非公開網址）：${rawUrl}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    // Special handling for YouTube links via public oEmbed API
    if (isYouTubeUrl(parsed)) {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.toString())}&format=json`;
      const oembedRes = await fetch(oembedUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'SafeCheckBot/1.0' },
      });
      if (oembedRes.ok) {
        const meta = (await oembedRes.json()) as {
          title?: string;
          author_name?: string;
          provider_name?: string;
        };
        const lines = [
          `連結類型：YouTube 影片（網域：${parsed.hostname}）`,
          `原始網址：${parsed.toString()}`,
        ];
        if (meta.title) lines.push(`影片標題：${meta.title}`);
        if (meta.author_name) lines.push(`頻道名稱：${meta.author_name}`);
        return lines.join('\n');
      }
    }

    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; SafeCheckBot/1.0; +https://safe-check.vercel.app)',
        Accept: 'text/html,text/plain;q=0.9,*/*;q=0.5',
      },
    });

    if (!res.ok) {
      return `網域：${parsed.hostname}\n原始網址：${parsed.toString()}\n狀態：伺服器回傳 HTTP ${res.status}，暫時無法直接抓取網頁內文。`;
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      return `網域：${parsed.hostname}\n原始網址：${parsed.toString()}\n狀態：此連結不是一般網頁（類型：${contentType || '未知'}），無法讀取文字內容。`;
    }

    const rawBody = (await res.text()).slice(0, 120_000);
    if (contentType.includes('text/plain')) {
      return `網域：${parsed.hostname}\n原始網址：${parsed.toString()}\n網頁文字摘錄：${rawBody.slice(0, 1800)}`;
    }

    const titleMatch = rawBody.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch?.[1]
      ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim())
      : '';
    const ogTitle = extractMetaTag(rawBody, 'og:title');
    const description =
      extractMetaTag(rawBody, 'og:description') ||
      extractMetaTag(rawBody, 'description');

    const cleanedText = decodeHtmlEntities(
      rawBody
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
        .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    ).slice(0, 1800);

    const lines = [
      `網域：${parsed.hostname}`,
      `原始網址：${parsed.toString()}`,
    ];
    if (res.url && res.url !== parsed.toString()) {
      lines.push(`跳轉後網址：${res.url}`);
    }
    if (title || ogTitle) lines.push(`網頁標題：${ogTitle || title}`);
    if (description) lines.push(`網頁摘要：${description}`);
    if (cleanedText) lines.push(`網頁內文摘錄：${cleanedText}`);
    if (!title && !ogTitle && !description && !cleanedText) {
      lines.push('狀態：網頁沒有回傳可讀文字（可能需要登入或為動態網頁）。');
    }

    return lines.join('\n');
  } catch {
    return `網域：${parsed.hostname}\n原始網址：${parsed.toString()}\n狀態：連線逾時或網站阻擋抓取，暫時無法直接讀取網頁內文。`;
  } finally {
    clearTimeout(timer);
  }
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
  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
  const fileName =
    typeof body.fileName === 'string' ? body.fileName.trim().slice(0, 120) : '';

  const { images, error: imageError } = sanitizeImages(body.images);
  if (imageError) {
    return jsonResponse({ error: imageError }, 400, corsHeaders);
  }

  if (!rawText && !rawUrl && images.length === 0) {
    return jsonResponse(
      { error: '請先提供文字、網址，或上傳截圖／影片。' },
      400,
      corsHeaders
    );
  }

  if (rawText.length > 2000) {
    return jsonResponse(
      { error: '詢問內容過長，請精簡在 2000 字以內。' },
      400,
      corsHeaders
    );
  }

  const modeRaw = typeof body.mode === 'string' ? body.mode : 'voice';
  const modeLabel =
    modeRaw === 'image'
      ? '截圖／照片內容查證'
      : modeRaw === 'video'
        ? '影片內容查證'
        : modeRaw === 'url'
          ? '網址／訊息連結查證'
          : '語音提問';

  const targetUrl = rawUrl || extractFirstUrl(rawText);
  const urlContext = targetUrl ? await fetchUrlContext(targetUrl) : '';

  const promptLines = [`模式：${modeLabel}`];
  if (fileName) promptLines.push(`上傳檔案名稱：${fileName}`);
  if (rawText) promptLines.push(`使用者輸入的文字：「${rawText}」`);
  if (urlContext) promptLines.push(`\n【從連結實際抓到的資訊】\n${urlContext}`);
  if (images.length > 0) {
    promptLines.push(
      `\n使用者共附上了 ${images.length} 張${modeRaw === 'video' ? '影片畫面擷取' : '截圖／照片'}，請務必仔細看圖裡的真實文字、數字、網址、人物與細節來回答！`
    );
  }
  promptLines.push('\n請針對上述真實內容給出準確、貼心、不套版的燈號判斷與回答。');

  const userParts: Array<Record<string, unknown>> = [
    { text: promptLines.join('\n') },
    ...images.map((img) => ({
      inlineData: {
        mimeType: img.mimeType,
        data: img.data,
      },
    })),
  ];

  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = configuredModel
    ? [configuredModel]
    : ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];

  const jsonPromptSuffix = `

請嚴格只輸出一個合法 JSON 物件，不要加任何額外說明文字或 Markdown 標記，格式如下：
{
  "status": "green" | "yellow" | "red",
  "headline": "簡短結論（16字以內）",
  "reply": "2到3句口語回答（開頭點出綠燈、黃燈或紅燈）",
  "description": "3到5句完整白話說明",
  "reasons": ["具體理由1", "具體理由2"],
  "sources": ["官方查證來源1", "官方查證來源2"]
}`;

  const extractJsonObject = (raw: string): unknown | null => {
    const trimmed = raw.trim();
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
    try {
      return JSON.parse(candidate) as unknown;
    } catch {
      const start = candidate.indexOf('{');
      const end = candidate.lastIndexOf('}');
      if (start !== -1 && end > start) {
        try {
          return JSON.parse(candidate.slice(start, end + 1)) as unknown;
        } catch {
          return null;
        }
      }
      return null;
    }
  };

  interface GroundingChunk {
    web?: {
      uri?: string;
      title?: string;
    };
  }

  const extractGroundedSources = (chunks?: GroundingChunk[]): string[] => {
    if (!Array.isArray(chunks) || chunks.length === 0) return [];
    const seen = new Set<string>();
    const results: string[] = [];
    for (const chunk of chunks) {
      const title = chunk?.web?.title?.trim();
      const uri = chunk?.web?.uri?.trim();
      if (!title && !uri) continue;
      let label = title || '';
      if (!label && uri) {
        try {
          label = new URL(uri).hostname;
        } catch {
          label = uri;
        }
      }
      if (label && !seen.has(label)) {
        seen.add(label);
        results.push(label);
      }
      if (results.length >= 4) break;
    }
    return results;
  };

  type AttemptConfig = {
    model: string;
    useSearch: boolean;
    useSchema: boolean;
  };

  const attempts: AttemptConfig[] = [];
  // Prefer live Google Search Grounding first for real-time fact checking
  for (const model of candidateModels) {
    attempts.push({ model, useSearch: true, useSchema: false });
  }
  // Fallback to structured JSON without search if search tool is unavailable/limited
  for (const model of candidateModels) {
    attempts.push({ model, useSearch: false, useSchema: true });
  }

  try {
    let lastErrorStatus = 502;
    let lastErrorDetail = '';
    let usedModel = candidateModels[0];

    for (const attempt of attempts) {
      usedModel = attempt.model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(attempt.model)}:generateContent`;

      const parts = attempt.useSearch
        ? [
            { text: `${promptLines.join('\n')}${jsonPromptSuffix}` },
            ...userParts.slice(1),
          ]
        : userParts;

      const reqBody: Record<string, unknown> = {
        systemInstruction: {
          parts: [
            {
              text: attempt.useSearch
                ? `${SYSTEM_INSTRUCTION}\n11. 你可以使用 Google 搜尋查證最新資訊、台灣事實查核中心（TFC）、165 反詐騙公告、政府最新政策與健康醫學資料，請優先根據即時查到的可靠資訊作答，再回傳 JSON。`
                : SYSTEM_INSTRUCTION,
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        generationConfig: attempt.useSchema
          ? {
              temperature: 0.25,
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
            }
          : {
              temperature: 0.2,
            },
      };

      if (attempt.useSearch) {
        reqBody.tools = [{ google_search: {} }];
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(reqBody),
      });

      if (!res.ok) {
        lastErrorStatus = res.status;
        const errorText = await res.text();
        console.error(
          'Gemini API error:',
          attempt.model,
          attempt.useSearch ? 'grounded' : 'plain',
          res.status,
          errorText
        );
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
        if (
          res.status !== 404 &&
          res.status !== 400 &&
          res.status !== 403 &&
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
            parts?: Array<{ text?: string }>;
          };
          groundingMetadata?: {
            groundingChunks?: GroundingChunk[];
          };
        }>;
      };

      const candidate = data.candidates?.[0];
      const textOutput = candidate?.content?.parts
        ?.map((p) => p?.text || '')
        .join('')
        .trim();

      if (!textOutput) {
        lastErrorDetail = 'Empty response from AI model';
        continue;
      }

      const parsed = extractJsonObject(textOutput);
      const sanitized = sanitizePayload(parsed);
      if (!sanitized) {
        lastErrorDetail = 'Could not parse structured AI JSON';
        continue;
      }

      // Merge real web citations returned by Google Search Grounding
      const groundedSources = extractGroundedSources(
        candidate?.groundingMetadata?.groundingChunks
      );
      if (groundedSources.length > 0) {
        const merged = Array.from(
          new Set([...groundedSources, ...sanitized.sources])
        ).slice(0, 4);
        sanitized.sources = merged;
      }

      return jsonResponse(
        {
          ...sanitized,
          grounded: attempt.useSearch && groundedSources.length > 0,
        },
        200,
        corsHeaders
      );
    }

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
  } catch (err) {
    console.error('Verify proxy failed:', err);
    return jsonResponse(
      { error: '連線至 AI 服務時發生錯誤，請稍後再試。' },
      502,
      corsHeaders
    );
  }
}
