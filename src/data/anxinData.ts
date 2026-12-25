import appIconCover from '../assets/images/app_icon_cover_1798018133128.jpg';
import mascotHappy from '../assets/images/mascot_turtle_happy_1798018132451.jpg';
import mascotRemind from '../assets/images/mascot_turtle_remind_1798018133513.jpg';
import academyFakeVideoClue from '../assets/images/academy_fake_video_clue_1798018133173.jpg';
import guideStep1Upload from '../assets/images/guide_step_1_upload.jpg';
import guideStep2Voice from '../assets/images/guide_step_2_voice.jpg';
import guideStep3Result from '../assets/images/guide_step_3_result.jpg';
import type { VerifyAnalysis } from '../utils/aiVerify';

export type ScreenId =
  | 'cover'
  | 'role-select'
  | 'home'
  | 'verify-video'
  | 'verify-result'
  | 'share-warning'
  | 'voice-assistant'
  | 'scam-academy'
  | 'settings'
  | 'family-help'
  | 'verify-history';

export type UserRole = 'senior' | 'general' | 'family';

export interface SeniorVerification {
  rocYear: number;
  adYear: number;
  age: number;
  verifiedAt: string;
}

export const SENIOR_MIN_AGE = 65;

export type VerifyStatus = 'green' | 'yellow' | 'red';

export type FontSizeOption = 'standard' | 'large' | 'xlarge';

export interface HistoryItem {
  id: string;
  status: VerifyStatus;
  title: string;
  summary: string;
  time: string;
  analysis?: VerifyAnalysis;
}

export interface FamilyMember {
  id: string;
  name: string;
  phone: string;
  roleLabel: string;
  isPrimary?: boolean;
  icon: 'face_3' | 'face_6' | 'face';
}

export interface VerifyCaseDetail {
  badgeLabel: string;
  headline: string;
  description: string;
  reasons: string[];
  sources: string[];
  speech: string;
  icon: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: { label: string; isCorrect: boolean }[];
  correctTitle: string;
  correctBody: string;
  wrongTitle: string;
  wrongBody: string;
}

export const IMAGES = {
  appIconCover,
  mascotHappy,
  mascotRemind,
  academyFakeVideoClue,
  guideStep1Upload,
  guideStep2Voice,
  guideStep3Result,
} as const;

export const CASE_DATA: Record<VerifyStatus, VerifyCaseDetail> = {
  green: {
    badgeLabel: '綠燈・安全通過',
    headline: '目前沒有發現明顯問題',
    description:
      '這部影片的內容與衛生福利部公開的資訊一致，也沒有電腦合成假人臉的痕跡，您可以放心觀看。',
    reasons: [
      '影片內容與衛生福利部及健保署公開宣導完全一致。',
      '畫面中人物臉部自然、聲音清晰，沒有電腦合成假影片的痕跡。',
    ],
    sources: ['衛生福利部官方新聞與宣導專區', '中央健康保險署（NHI）最新公告'],
    speech:
      '這是綠燈，目前沒有發現明顯問題。這部影片的內容與衛生福利部公開的資訊一致，也沒有電腦合成假人臉的痕跡，您可以放心觀看。',
    icon: 'check_circle',
  },
  yellow: {
    badgeLabel: '黃燈・多留心確認',
    headline: '資訊需要進一步查證',
    description:
      '影片裡提到的「神奇偏方」目前沒有足夠的醫學證明，建議先不要急著買，也先別轉傳喔。',
    reasons: [
      '影片中提到的「喝檸檬水治療高血壓」目前沒有足夠醫學證明。',
      '建議先不要急著照做或停藥，有疑問可以問問您的主治醫師。',
    ],
    sources: ['台灣事實查核中心（TFC）健康謠言查證', '國民健康署慢性病保健指引'],
    speech:
      '這是黃燈，資訊需要進一步查證。影片裡提到的偏方目前沒有足夠的醫學證明，建議先不要急著買，也先別轉傳喔。',
    icon: 'warning',
  },
  red: {
    badgeLabel: '紅燈・請特別小心',
    headline: '發現明確錯誤或高度可疑資訊',
    description:
      '我們幫您查過了，這部影片很可能是電腦做出來的假影片，裡面的醫生並沒有說過這些話喔！',
    reasons: [
      '影片中人物的嘴型和聲音對不太起來，臉部邊緣有模糊現象。',
      '台灣事實查核中心已經澄清過，這是冒用醫生名義賣藥的假消息。',
    ],
    sources: [
      '台灣事實查核中心（TFC）官方澄清公告',
      '衛生福利部食品藥物管理署闢謠專區',
    ],
    speech:
      '這是紅燈，請特別小心。我們幫您查過了，這部影片很可能是電腦做出來的假影片，裡面的醫生並沒有說過這些話，建議先不要轉傳喔！',
    icon: 'error',
  },
};

export const STATUS_SUMMARY: Record<VerifyStatus, string> = {
  red: '電腦合成假人聲，請不要購買或轉傳。',
  yellow: '缺乏醫學根據，建議先詢問您的醫師。',
  green: '內容與官方公告一致，目前沒有發現問題。',
};

export const DEFAULT_HISTORY: HistoryItem[] = [
  {
    id: 'default-red',
    status: 'red',
    title: '「名醫推薦神奇降血糖茶」影片',
    summary: '電腦合成假人聲，請不要購買或轉傳。',
    time: '今天 10:25',
  },
  {
    id: 'default-yellow',
    status: 'yellow',
    title: '「喝檸檬水治療高血壓」短片',
    summary: '缺乏醫學根據，建議先詢問您的醫師。',
    time: '昨天 16:40',
  },
  {
    id: 'default-green',
    status: 'green',
    title: '「健保局提醒更換新卡方式」宣導',
    summary: '內容與官方公告一致，目前沒有發現問題。',
    time: '12月12日',
  },
];

export const DEFAULT_FAMILY: FamilyMember[] = [
  {
    id: 'daughter',
    name: '女兒・小涵',
    phone: '0912-345-678',
    roleLabel: '主要聯絡人',
    isPrimary: true,
    icon: 'face_3',
  },
  {
    id: 'son',
    name: '兒子・阿明',
    phone: '0928-765-432',
    roleLabel: '已綁定',
    icon: 'face_6',
  },
];

export const SAMPLE_VERIFY_ITEMS = [
  {
    url: 'https://youtu.be/fake-doctor-tea',
    title: '「名醫推薦神奇降血糖茶」影片',
    label: '假名醫賣藥片',
    status: 'red' as VerifyStatus,
    className:
      'bg-light-error-container text-light-on-error-container hover:brightness-95',
  },
  {
    url: 'https://youtu.be/lemon-water-tip',
    title: '「喝檸檬水治療高血壓」短片',
    label: '偏方養生片',
    status: 'yellow' as VerifyStatus,
    className:
      'bg-warning-container text-on-warning-container hover:brightness-95',
  },
  {
    url: 'https://nhi.gov.tw/card-notice',
    title: '「健保局提醒更換新卡方式」宣導',
    label: '官方宣導片',
    status: 'green' as VerifyStatus,
    className:
      'bg-success-container text-on-success-container hover:brightness-95',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question:
      '題目：收到一部「知名主播推薦買股票保證賺錢」的影片，哪一個做法最安心？',
    options: [
      { label: 'A. 看起來很像真的，馬上照著匯款', isCorrect: false },
      { label: 'B. 先用「安心查」查證，或問問家人', isCorrect: true },
      { label: 'C. 先轉傳給老朋友群組問大家', isCorrect: false },
    ],
    correctTitle: '答對了！您太棒了！',
    correctBody:
      '遇到「保證賺錢」的影片，先停下來查證就不會上當囉，給自己拍拍手！',
    wrongTitle: '沒關係，再試一次看看！',
    wrongBody:
      '現在假影片做得非常逼真，先別匯款也別急著轉傳，選「先用安心查查證」最安全喔！',
  },
  {
    id: 'q2',
    question:
      '題目：親友傳來「名醫說喝這個茶不用吃高血壓藥」的影片，應該怎麼辦？',
    options: [
      { label: 'A. 馬上停掉原本的藥，買茶來喝', isCorrect: false },
      { label: 'B. 趕快分享給所有親戚朋友', isCorrect: false },
      { label: 'C. 先用「安心查」確認，並詢問自己的醫師', isCorrect: true },
    ],
    correctTitle: '答對了！健康最安心！',
    correctBody:
      '用藥絕對不能聽信網路影片喔！有疑問先問主治醫師，或用安心查查證。',
    wrongTitle: '差一點點，再想一想！',
    wrongBody:
      '隨便停藥可能會有危險，先查證並問問醫師才是最照顧自己的做法喔！',
  },
  {
    id: 'q3',
    question:
      '題目：影片裡的人「聲音像機器人、嘴型對不起來」，這可能是什麼情況？',
    options: [
      { label: 'A. 很可能是電腦合成的假影片', isCorrect: true },
      { label: 'B. 代表他講的內容一定是真的', isCorrect: false },
      { label: 'C. 可以放心匯款給他', isCorrect: false },
    ],
    correctTitle: '答對了！您觀察得很仔細！',
    correctBody:
      '嘴型不對、聲音平淡、幾乎不眨眼，都是辨識假影片的重要線索喔！',
    wrongTitle: '再試一次看看喔！',
    wrongBody:
      '看到嘴型和聲音怪怪的影片要特別提高警覺，這常常是電腦做出來的假影片。',
  },
];

export const VOICE_PRESETS = [
  {
    transcript: '「朋友傳來一部影片說每天喝檸檬水可以治療高血壓，這是真的嗎？」',
    reply:
      '「這是黃燈喔！檸檬水不能取代高血壓的藥，千萬不要自己停藥，有問題要問醫生喔！」',
    status: 'yellow' as VerifyStatus,
    title: '「喝檸檬水治療高血壓」短片',
  },
  {
    transcript: '「剛才看到知名醫生賣神奇降血糖茶的影片，可以買嗎？」',
    reply:
      '「這是紅燈！這是冒用醫生名義做的假影片，裡面聲音也是電腦合成的，請千萬不要購買或轉傳喔！」',
    status: 'red' as VerifyStatus,
    title: '「名醫推薦神奇降血糖茶」影片',
  },
  {
    transcript: '「健保署公告提醒換新健保卡的宣導影片是真的嗎？」',
    reply:
      '「這是綠燈！內容和健保署官方公告一致，也沒有合成痕跡，您可以放心觀看喔！」',
    status: 'green' as VerifyStatus,
    title: '「健保局提醒更換新卡方式」宣導',
  },
];

export function evaluateVideoInput(
  url: string,
  selectedTitle: string
): { status: VerifyStatus; title: string } {
  const cleanUrl = url.trim();
  const combined = `${cleanUrl} ${selectedTitle}`.toLowerCase();

  if (
    combined.includes('nhi.gov') ||
    combined.includes('官方') ||
    combined.includes('健保') ||
    combined.includes('衛福部')
  ) {
    return {
      status: 'green',
      title: selectedTitle || '「健保局提醒更換新卡方式」宣導',
    };
  }

  if (
    combined.includes('lemon') ||
    combined.includes('偏方') ||
    combined.includes('檸檬') ||
    combined.includes('養生') ||
    combined.includes('高血壓')
  ) {
    return {
      status: 'yellow',
      title: selectedTitle || '「喝檸檬水治療高血壓」短片',
    };
  }

  return {
    status: 'red',
    title:
      selectedTitle ||
      (cleanUrl ? '「網路轉傳影片」查證' : '「名醫推薦神奇降血糖茶」影片'),
  };
}

export function evaluateVoiceTranscript(text: string): {
  status: VerifyStatus;
  title: string;
  reply: string;
} {
  const t = text.trim();
  const title = `語音詢問：「${t}」`;
  if (t.includes('健保') || t.includes('官方') || t.includes('換卡') || t.includes('衛福部')) {
    return {
      status: 'green',
      title,
      reply:
        '「這是綠燈！這項訊息與政府官方公告一致，目前沒有發現問題，您可以放心參考喔！」',
    };
  }
  if (t.includes('檸檬') || t.includes('喝醋') || t.includes('偏方') || t.includes('高血壓')) {
    return {
      status: 'yellow',
      title,
      reply:
        '「這是黃燈提醒喔！檸檬水或喝醋不能取代處方藥，千萬不要自己停藥，有問題要問醫生喔！」',
    };
  }
  return {
    status: 'red',
    title,
    reply:
      '「這是紅燈喔！這類說法很可能是電腦合成或誇大不實的假訊息，先別急著購買、匯款或轉傳，可以請家人幫忙再確認一次！」',
  };
}

export interface PointLogItem {
  id: string;
  label: string;
  amount: number;
  time: string;
}

export const POINTS_REWARDS = {
  dailyCheckIn: 5,
  verify: 10,
  quizCorrect: 15,
  guideComplete: 5,
} as const;

export function getPointTier(points: number): {
  title: string;
  nextTitle: string;
  nextTarget: number;
  progressPercent: number;
} {
  if (points >= 100) {
    return {
      title: '安心守護大師',
      nextTitle: '已達最高等級',
      nextTarget: 100,
      progressPercent: 100,
    };
  }
  if (points >= 50) {
    return {
      title: '防詐小達人',
      nextTitle: '安心守護大師',
      nextTarget: 100,
      progressPercent: Math.min(100, Math.round(((points - 50) / 50) * 100)),
    };
  }
  return {
    title: '新手守護者',
    nextTitle: '防詐小達人',
    nextTarget: 50,
    progressPercent: Math.min(100, Math.round((points / 50) * 100)),
  };
}

export function formatCurrentTimeLabel(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `今天 ${hh}:${mm}`;
}
