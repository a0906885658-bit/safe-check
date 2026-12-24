import type { VerifyStatus } from '../data/anxinData';
import type { PreparedImagePayload } from './mediaPrep';

export type VerifyMode = 'voice' | 'url' | 'image' | 'video';

export interface VerifyAnalysis {
  status: VerifyStatus;
  title: string;
  headline: string;
  reply: string;
  description: string;
  reasons: string[];
  sources: string[];
  isAiPowered: boolean;
  fallbackNote?: string;
}

export interface AnalyzeContentRequest {
  mode: VerifyMode;
  text?: string;
  url?: string;
  fileName?: string;
  images?: PreparedImagePayload[];
  displayTitle: string;
}

interface RemoteVerifyResponse {
  status: VerifyStatus;
  headline: string;
  reply: string;
  description: string;
  reasons: string[];
  sources: string[];
}

function resolveAiEndpoint(): string | null {
  const configured = (import.meta.env.VITE_AI_API_URL as string | undefined)?.trim();
  if (configured) {
    return configured;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('github.io') || host === 'localhost' || host === '127.0.0.1') {
      return null;
    }
    return '/api/verify';
  }
  return null;
}

function includesAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function buildVoiceLocalAnalysis(
  text: string,
  fallbackNote?: string
): VerifyAnalysis {
  const t = text.trim();
  const title = `語音詢問：「${t}」`;

  if (
    includesAny(t, [
      '投資',
      '股票',
      '飆股',
      '保證賺',
      '穩賺',
      '虛擬貨幣',
      '幣',
      '老師帶',
      '群組',
      '獲利',
    ])
  ) {
    return {
      status: 'red',
      title,
      headline: '高度疑似投資詐騙話術',
      reply:
        '「這是紅燈喔！凡是標榜穩賺不賠、保證獲利或拉進群組跟單投資的訊息，幾乎都是詐騙，千萬不要匯款或下載陌生 App！」',
      description:
        '針對您問的投資訊息，這類「高報酬、零風險、名師帶單」正是台灣最常見的假投資詐騙手法，建議立刻停下來並先問問家人。',
      reasons: [
        '合法投資不會保證賺錢，也不會私下加 LINE 群組代為操作。',
        '若已經轉帳或提供帳號，請立刻撥打 165 反詐騙專線求助。',
      ],
      sources: ['165 全民防騙網', '金融監督管理委員會（FSC）防詐騙專區'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, [
      '警察',
      '檢察官',
      '法院',
      '傳票',
      '監管',
      '洗錢',
      '帳戶凍結',
      '偵查不公開',
      '通緝',
      '刑事',
    ])
  ) {
    return {
      status: 'red',
      title,
      headline: '假檢警詐騙，請直接掛斷',
      reply:
        '「這是紅燈喔！真正的警察和檢察官絕對不會在電話裡要您轉帳、領錢或監管帳戶，請立刻掛斷電話並打 165 確認！」',
      description:
        '您提到的情形非常符合「假檢警」詐騙。詐騙集團常會利用緊張語氣要求保密、不能告訴家人，請不要慌張，先跟親友查證。',
      reasons: [
        '政府機關不會用電話要求交付存摺、印章或將存款轉入安全帳戶。',
        '若擔心真的有通知書，可以親自到附近派出所或撥打 165 查證。',
      ],
      sources: ['165 全民防騙網', '內政部警政署反詐騙公告'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, [
      '借錢',
      '匯款',
      '轉帳',
      '急用',
      '出車禍',
      '換手機',
      '綁架',
      '點數',
      'atm',
      'ATM',
      '驗證碼',
      'OTP',
      'otp',
      '密碼',
      '提款機',
    ])
  ) {
    return {
      status: 'red',
      title,
      headline: '涉及金錢或密碼，務必先確認',
      reply:
        '「這是紅燈喔！不管對方說得多緊急，千萬不要隨便去操作 ATM、提供驗證碼或直接匯款，先親自打原本的電話給家人確認！」',
      description:
        '您剛才說的內容牽涉匯款、急用或帳號驗證碼，這類情境非常容易被詐騙集團趁急騙錢，請務必「停、看、聽」。',
      reasons: [
        '驗證碼（OTP）與銀行密碼絕對不能念給或傳給任何人。',
        '親友若傳訊說換電話或急借錢，請改撥「原本通訊錄裡的電話」確認本人。',
      ],
      sources: ['165 全民防騙網', '銀行公會防詐騙提醒'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, [
      '購物',
      '貨到付款',
      '超便宜',
      '免運',
      '買一送一',
      '中獎',
      '領獎',
      '抽中',
      '一頁式',
      '退貨',
      '簡訊連結',
      '網址',
    ])
  ) {
    return {
      status: 'red',
      title,
      headline: '疑似假網購或釣魚連結',
      reply:
        '「這是紅燈喔！遇到不明簡訊連結、突然說中獎，或價格便宜得太誇張的網頁，先不要點進去填個人資料或信用卡號！」',
      description:
        '您問的訊息包含網購、領獎或連結特徵，詐騙集團常透過假網站盜刷信用卡或寄送劣質商品。',
      reasons: [
        '官方不會要求您點陌生簡訊連結輸入身分證字號、卡號或網銀密碼。',
        '網購前請先確認網站是否有清楚的公司資訊與客服電話。',
      ],
      sources: ['165 全民防騙網', '行政院消費者保護會'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, [
      '健保',
      '衛福部',
      '官方',
      '換卡',
      '165',
      '1922',
      '1957',
      '政府公告',
      '長照',
      '疫苗',
    ])
  ) {
    return {
      status: 'green',
      title,
      headline: '與官方資訊相符，仍請留意網址',
      reply:
        '「這是綠燈！您提到的內容屬於政府常見的公共服務或宣導資訊，只要是從官方網站（.gov.tw）或撥打官方專線確認，就可以放心參考喔！」',
      description:
        '您詢問的內容偏向台灣政府公共服務資訊。提醒您，若訊息裡附有陌生網址或要求付費，還是要先確認網址結尾是否為 .gov.tw。',
      reasons: [
        '台灣政府官方網站網址結尾通常為 .gov.tw，不會要求私下匯款。',
        '若有疑慮可撥打衛福部 1957、健保署或 165 專線再次確認。',
      ],
      sources: ['衛生福利部官方網站', '中央健康保險署（NHI）'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, [
      '檸檬',
      '喝醋',
      '偏方',
      '高血壓',
      '血糖',
      '糖尿病',
      '癌症',
      '保健',
      '養生',
      '停藥',
      '吃藥',
      '醫生說',
      '名醫',
      '神奇',
      '治百病',
    ])
  ) {
    return {
      status: 'yellow',
      title,
      headline: '健康資訊建議先問主治醫師',
      reply:
        '「這是黃燈提醒喔！網路上說的養生偏方或健康影片，通常沒有足夠醫學證明，千萬不要自己停藥或急著買，建議先問問您的主治醫師！」',
      description:
        '您問的健康或用藥問題非常重要。每個人的身體狀況不同，任何食療或偏方都不能直接取代正規治療與處方藥。',
      reasons: [
        '網路影片常會誇大食品療效，甚至冒用名醫形象賣藥。',
        '調整用藥前請務必先與主治醫師或藥師討論，健康最安心。',
      ],
      sources: ['台灣事實查核中心（TFC）', '衛生福利部國民健康署'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  if (
    includesAny(t, ['你好', '哈囉', '早安', '午安', '晚安', '謝謝', '你是誰', '天氣'])
  ) {
    return {
      status: 'green',
      title,
      headline: '您好！阿安在這裡陪您',
      reply:
        '「這是綠燈！您好呀，我是安心查的小幫手阿安。您隨時可以把收到的可疑訊息、電話內容或新聞說給我聽，我會幫您一起確認！」',
      description:
        '這是一般日常問候或對話，沒有詐騙或風險疑慮。您可以繼續把想查證的影片內容或疑問用說的問阿安喔！',
      reasons: ['您剛才說的是親切的日常對話，沒有發現可疑或詐騙特徵。'],
      sources: ['安心查數位生活小幫手'],
      isAiPowered: false,
      fallbackNote,
    };
  }

  return {
    status: 'yellow',
    title,
    headline: '資訊需要進一步查證',
    reply:
      '「這是黃燈提醒喔！關於您問的『' +
      t +
      '』，目前我還需要更多細節才能百分之百判斷。若裡面有提到匯款、連結或要您買東西，先不要急著照做，可以請家人幫忙再確認一次喔！」',
    description:
      '目前已收到您詢問的內容，但因還沒有連上雲端 AI 服務，暫時先以謹慎的黃燈提醒您。建議確認訊息來源，或直接問家人與官方單位。',
    reasons: [
      '陌生訊息若無法確認來源，先停下來查證最安全。',
      '涉及金錢、個資或健康問題，建議詢問家人、醫師或撥打 165 專線。',
    ],
    sources: ['台灣事實查核中心（TFC）', '165 全民防騙網'],
    isAiPowered: false,
    fallbackNote,
  };
}

function buildMediaUnavailableAnalysis(
  req: AnalyzeContentRequest,
  reasonNote: string
): VerifyAnalysis {
  const kindLabel =
    req.mode === 'image'
      ? '截圖／照片'
      : req.mode === 'video'
        ? '影片'
        : '網址／連結';

  return {
    status: 'yellow',
    title: req.displayTitle,
    headline: `暫時無法讀取這則${kindLabel}`,
    reply: `「這是黃燈提醒喔！目前 AI 服務暫時無法完成這則${kindLabel}的分析，為了安全起見，先不要急著點擊連結、匯款或轉傳，可以稍後再試一次，或請家人幫忙看一下喔！」`,
    description: reasonNote,
    reasons: [
      `我們沒有套用任何不相干的舊案例來誤導您，因此先給予黃燈提醒。`,
      '若內容涉及匯款、驗證碼或健康用藥，建議直接詢問家人或撥打 165 專線。',
    ],
    sources: ['165 全民防騙網', '台灣事實查核中心（TFC）'],
    isAiPowered: false,
    fallbackNote: reasonNote,
  };
}

export async function analyzeContent(
  req: AnalyzeContentRequest
): Promise<VerifyAnalysis> {
  const endpoint = resolveAiEndpoint();
  if (!endpoint) {
    if (req.mode === 'voice' && req.text) {
      return buildVoiceLocalAnalysis(
        req.text,
        '目前尚未設定雲端 AI 服務網址（VITE_AI_API_URL），已先以內建智慧分類給您針對性提醒。'
      );
    }
    return buildMediaUnavailableAnalysis(
      req,
      '目前尚未連接雲端 AI 服務，暫時無法直接解讀這份檔案或連結。請稍後在正式網址（https://safe-check.vercel.app）再試一次。'
    );
  }

  const controller = new AbortController();
  const timeoutMs = req.images && req.images.length > 0 ? 30000 : 20000;
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode: req.mode,
        text: req.text?.trim() || undefined,
        url: req.url?.trim() || undefined,
        fileName: req.fileName?.trim() || undefined,
        images: req.images && req.images.length > 0 ? req.images : undefined,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      let serverMsg = '';
      try {
        const errJson = (await res.json()) as { error?: string };
        if (errJson?.error) serverMsg = errJson.error;
      } catch {
        // ignore parse error
      }
      throw new Error(serverMsg || `HTTP ${res.status}`);
    }

    const data = (await res.json()) as Partial<RemoteVerifyResponse>;
    if (
      (data.status !== 'green' &&
        data.status !== 'yellow' &&
        data.status !== 'red') ||
      !data.headline ||
      !data.reply
    ) {
      throw new Error('Invalid AI payload');
    }

    return {
      status: data.status,
      title: req.displayTitle,
      headline: data.headline,
      reply: data.reply,
      description: data.description || data.reply,
      reasons:
        Array.isArray(data.reasons) && data.reasons.length > 0
          ? data.reasons
          : ['已由 AI 針對您提供的實際內容進行分析。'],
      sources:
        Array.isArray(data.sources) && data.sources.length > 0
          ? data.sources
          : ['165 全民防騙網', '台灣事實查核中心（TFC）'],
      isAiPowered: true,
    };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'AbortError'
        ? '連線逾時，AI 分析時間較長，請稍後再試一次。'
        : err instanceof Error && err.message && !err.message.startsWith('HTTP ')
          ? err.message
          : 'AI 服務暫時無法連線，請稍後再試一次。';

    if (req.mode === 'voice' && req.text) {
      return buildVoiceLocalAnalysis(req.text, msg);
    }
    return buildMediaUnavailableAnalysis(req, msg);
  } finally {
    window.clearTimeout(timer);
  }
}

export async function analyzeVoiceQuestion(
  text: string
): Promise<VerifyAnalysis> {
  const cleanText = text.trim();
  return analyzeContent({
    mode: 'voice',
    text: cleanText,
    displayTitle: `語音詢問：「${cleanText}」`,
  });
}
