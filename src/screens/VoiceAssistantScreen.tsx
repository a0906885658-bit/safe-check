import { useEffect, useRef, useState } from 'react';
import { IMAGES, type VerifyStatus } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import {
  analyzeVoiceQuestion,
  type VerifyAnalysis,
} from '../utils/aiVerify';
import {
  speakWithAiVoice,
  stopSpeaking,
  unlockAudioPlayback,
  type SpeechLanguage,
} from '../utils/speech';

interface VoiceAssistantScreenProps {
  autoRead: boolean;
  onBack: () => void;
  onVerified?: () => void;
  onViewFullResult: (
    status: VerifyStatus,
    title: string,
    analysis: VerifyAnalysis
  ) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface VoiceResult extends VerifyAnalysis {
  transcript: string;
}

const LIGHT_CONFIG: Record<
  VerifyStatus,
  {
    shortBadge: string;
    card: string;
    circle: string;
    icon: string;
    button: string;
    ring: string;
    textAccent: string;
  }
> = {
  green: {
    shortBadge: '綠燈・安全通過',
    card: 'bg-success-container text-on-success-container border-success',
    circle: 'bg-success text-on-success',
    icon: 'check_circle',
    button: 'bg-success text-on-success',
    ring: 'focus-visible:ring-success',
    textAccent: 'text-success',
  },
  yellow: {
    shortBadge: '黃燈・多留心確認',
    card: 'bg-warning-container text-on-warning-container border-warning',
    circle: 'bg-warning text-on-warning',
    icon: 'warning',
    button: 'bg-warning text-on-warning',
    ring: 'focus-visible:ring-warning',
    textAccent: 'text-warning',
  },
  red: {
    shortBadge: '紅燈・請特別小心',
    card: 'bg-light-error-container text-light-on-error-container border-light-error',
    circle: 'bg-light-error text-light-on-error',
    icon: 'error',
    button: 'bg-light-error text-light-on-error',
    ring: 'focus-visible:ring-light-error',
    textAccent: 'text-light-error',
  },
};

export function VoiceAssistantScreen({
  autoRead,
  onBack,
  onVerified,
  onViewFullResult,
}: VoiceAssistantScreenProps) {
  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [speechState, setSpeechState] = useState<{
    mode: 'idle' | 'loading' | 'playing-ai' | 'playing-browser';
    lang: SpeechLanguage;
  }>({ mode: 'idle', lang: 'zh' });
  const [liveTranscript, setLiveTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState<VoiceResult | null>(null);
  const [showPopup, setShowPopup] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const latestTranscriptRef = useRef('');
  const finalizedRef = useRef(false);
  const errorOccurredRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
      finalizedRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    };
  }, []);

  const readReplyAloud = (
    replyText: string,
    language: SpeechLanguage = 'zh'
  ) => {
    void speakWithAiVoice(
      replyText,
      {
        onLoading: () => {
          if (mountedRef.current) {
            setSpeechState({ mode: 'loading', lang: language });
          }
        },
        onStart: (source) => {
          if (mountedRef.current) {
            setSpeechState({
              mode: source === 'ai' ? 'playing-ai' : 'playing-browser',
              lang: language,
            });
          }
        },
        onEnd: () => {
          if (mountedRef.current) {
            setSpeechState({ mode: 'idle', lang: language });
          }
        },
      },
      language
    );
  };

  const finalizeRecording = async () => {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    setRecording(false);
    recognitionRef.current = null;

    const spoken = latestTranscriptRef.current.trim();
    if (!spoken) {
      if (!errorOccurredRef.current) {
        setErrorMessage('剛剛沒有聽到清楚的聲音，請靠近麥克風再說一次喔！');
      }
      return;
    }

    setErrorMessage('');
    setAnalyzing(true);

    const analysis = await analyzeVoiceQuestion(spoken);
    if (!mountedRef.current) return;

    const nextResult: VoiceResult = {
      ...analysis,
      transcript: `「${spoken}」`,
    };
    setAnalyzing(false);
    setResult(nextResult);
    setShowPopup(true);
    onVerified?.();
    if (autoRead) {
      readReplyAloud(nextResult.reply);
    }
  };

  const handleToggleRecording = () => {
    if (analyzing) return;

    // Unlock HTMLAudioElement inside user gesture so Safari allows auto-playing AI voice after async fetch
    unlockAudioPlayback();

    if (recording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          void finalizeRecording();
        }
      } else {
        void finalizeRecording();
      }
      return;
    }

    stopSpeaking();
    setSpeechState({ mode: 'idle', lang: 'zh' });
    setShowPopup(false);
    setErrorMessage('');
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    finalizedRef.current = false;
    errorOccurredRef.current = false;

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setErrorMessage(
        '這個瀏覽器目前不支援語音錄音辨識，建議改用 Chrome 或 Safari 開啟後再試一次，阿安會忠實記錄您本人說的話喔！'
      );
      return;
    }

    try {
      const rec = new RecognitionCtor();
      rec.lang = 'zh-TW';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          const text = item?.[0]?.transcript ?? '';
          if (item?.isFinal) {
            finalText += text;
          } else {
            interimText += text;
          }
        }
        const combined = `${finalText}${interimText}`.trim();
        latestTranscriptRef.current = combined;
        setLiveTranscript(combined);
      };

      rec.onerror = (event) => {
        const code = event?.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          errorOccurredRef.current = true;
          setErrorMessage(
            '還沒有開啟麥克風權限，請在瀏覽器允許使用麥克風後，再按一次按鈕說話喔！'
          );
        } else if (code === 'audio-capture') {
          errorOccurredRef.current = true;
          setErrorMessage('找不到可用的麥克風，請確認裝置麥克風是否正常喔！');
        } else if (code === 'network') {
          errorOccurredRef.current = true;
          setErrorMessage('目前網路連線不穩，語音辨識暫時失敗，請再試一次喔！');
        } else if (code === 'no-speech') {
          errorOccurredRef.current = true;
          setErrorMessage('剛剛沒有聽到清楚的聲音，請靠近麥克風再說一次喔！');
        } else if (code !== 'aborted') {
          errorOccurredRef.current = true;
          setErrorMessage('語音辨識暫時中斷，請再按一次按鈕重新說話喔！');
        }
      };

      rec.onend = () => {
        void finalizeRecording();
      };

      recognitionRef.current = rec;
      setRecording(true);
      rec.start();
    } catch {
      recognitionRef.current = null;
      setRecording(false);
      setErrorMessage('目前無法啟動麥克風，請確認瀏覽器權限後再試一次喔！');
    }
  };

  const handleToggleVoiceRead = (language: SpeechLanguage) => {
    if (!result) return;
    unlockAudioPlayback();
    if (speechState.mode !== 'idle' && speechState.lang === language) {
      stopSpeaking();
      setSpeechState({ mode: 'idle', lang: language });
      return;
    }
    readReplyAloud(result.reply, language);
  };

  const handleAskAgain = () => {
    stopSpeaking();
    setSpeechState({ mode: 'idle', lang: 'zh' });
    setShowPopup(false);
    setErrorMessage('');
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    setResult(null);
  };

  const getVoiceButtonState = (language: SpeechLanguage) => {
    const isActive =
      speechState.mode !== 'idle' && speechState.lang === language;
    const langName = language === 'nan' ? '台語' : '中文';
    if (!isActive) {
      return {
        active: false,
        label: `用${langName} AI 語音念`,
      };
    }
    if (speechState.mode === 'loading') {
      return {
        active: true,
        label: `準備${langName}語音中⋯⋯`,
      };
    }
    return {
      active: true,
      label: `${langName}念給您聽⋯⋯（停止）`,
    };
  };

  const zhVoice = getVoiceButtonState('zh');
  const nanVoice = getVoiceButtonState('nan');

  const lightStyle = result ? LIGHT_CONFIG[result.status] : null;

  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="語音小幫手" backLabel="返回首頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md">
          <SafeImage
            src={IMAGES.mascotHappy}
            alt="小幫手阿安"
            className="w-16 h-16 rounded-full border-2 border-light-outline-variant object-cover shrink-0"
            fallbackIcon="sentiment_satisfied"
            fallbackLabel=""
          />
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            不用打字沒關係！按下下面的大麥克風直接問，阿安會針對您說的內容精準回答並跳出燈號。
          </p>
        </section>

        <section className="flex flex-col items-center gap-gutter-md py-gutter-md">
          <button
            type="button"
            onClick={handleToggleRecording}
            disabled={analyzing}
            aria-label={
              analyzing
                ? '阿安正在分析您的問題'
                : recording
                  ? '說完了，停止錄音並查證'
                  : '按下開始說話'
            }
            aria-pressed={recording}
            className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary disabled:opacity-75 disabled:cursor-wait ${
              recording
                ? 'bg-light-error text-light-on-error border-light-error-container'
                : 'bg-light-primary text-light-on-primary border-light-surface-container-low hover:bg-light-primary-container'
            }`}
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-display-lg"
              aria-hidden="true"
            >
              {analyzing ? 'hourglass_top' : recording ? 'stop_circle' : 'mic'}
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              {analyzing
                ? '正在思考中'
                : recording
                  ? '說完了點我'
                  : '按下開始說話'}
            </span>
          </button>
          <p className="font-body text-body-md text-light-on-surface-variant text-center text-pretty">
            {analyzing
              ? '阿安正在針對您的問題仔細查證，請稍等幾秒⋯⋯'
              : recording
                ? '正在錄音中，請慢慢說，說完再點一下紅色按鈕！'
                : '任何問題都可以問，例如投資、電話、健康或生活疑問！'}
          </p>
        </section>

        {(recording || analyzing) && (
          <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-primary p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                {analyzing ? 'psychology' : 'record_voice_over'}
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {analyzing ? '阿安正在幫您分析：' : '正在記錄您說的話：'}
              </h2>
            </div>
            <p className="font-body text-headline-md text-light-on-surface bg-light-surface-container-low rounded-lg p-gutter-md min-h-[72px]">
              {liveTranscript
                ? `「${liveTranscript}」`
                : '正在等您開口說話⋯⋯'}
            </p>
          </section>
        )}

        {errorMessage && !recording && !analyzing && (
          <section
            role="alert"
            className="rounded-xl bg-warning-container text-on-warning-container border-2 border-warning p-gutter-lg flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-md text-warning shrink-0"
                aria-hidden="true"
              >
                info
              </span>
              <h2 className="font-headline text-title-lg">提醒您</h2>
            </div>
            <p className="font-body text-body-lg text-pretty">{errorMessage}</p>
          </section>
        )}

        {result && lightStyle && !showPopup && !recording && !analyzing && (
          <>
            <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  record_voice_over
                </span>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  您剛才說的話：
                </h2>
              </div>
              <p className="font-body text-headline-md text-light-on-surface bg-light-surface-container-low rounded-lg p-gutter-md">
                {result.transcript}
              </p>
            </section>

            <section
              className={`rounded-xl border-2 p-gutter-lg flex flex-col gap-gutter-md ${lightStyle.card}`}
            >
              <div className="flex items-center gap-gutter-md">
                <span
                  className={`flex items-center justify-center w-16 h-16 rounded-full shrink-0 ${lightStyle.circle}`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-display-lg"
                    aria-hidden="true"
                  >
                    {lightStyle.icon}
                  </span>
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md">
                    {lightStyle.shortBadge}
                  </span>
                  <h2 className="font-headline text-headline-md">
                    {result.headline}
                  </h2>
                </div>
              </div>
              <p className="font-body text-body-lg text-pretty">{result.reply}</p>
              <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => handleToggleVoiceRead('zh')}
                  className={`w-full min-h-[56px] rounded-md font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:brightness-95 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${lightStyle.button} ${lightStyle.ring}`}
                >
                  <span
                    className="material-symbols-outlined text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    {zhVoice.active ? 'stop_circle' : 'volume_up'}
                  </span>
                  <span>{zhVoice.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVoiceRead('nan')}
                  className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest text-light-on-surface border-2 border-current/40 font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container-low active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span
                    className={`material-symbols-outlined text-headline-md shrink-0 ${lightStyle.textAccent}`}
                    aria-hidden="true"
                  >
                    {nanVoice.active ? 'stop_circle' : 'record_voice_over'}
                  </span>
                  <span>{nanVoice.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onViewFullResult(result.status, result.title, result)
                  }
                  className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span
                    className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                    aria-hidden="true"
                  >
                    fact_check
                  </span>
                  <span className="whitespace-nowrap">查看完整查證結果</span>
                </button>
              </div>
            </section>
          </>
        )}

        {!result && !recording && !analyzing && !errorMessage && (
          <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm text-center">
            <span
              className="material-symbols-outlined text-headline-lg text-light-primary mx-auto"
              aria-hidden="true"
            >
              lightbulb
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              說完就會跳出專屬回答
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              阿安會原封不動記下您說的話，並針對您問的問題直接跳出紅燈、黃燈或綠燈與專屬說明！
            </p>
          </section>
        )}
      </main>

      {showPopup && result && lightStyle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-result-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-page-margin"
        >
          <div
            className={`w-full max-w-[388px] max-h-[90vh] overflow-y-auto rounded-2xl border-4 p-gutter-lg flex flex-col items-center gap-gutter-md shadow-xl ${lightStyle.card}`}
          >
            <span
              className={`flex items-center justify-center w-24 h-24 rounded-full shrink-0 shadow-md ${lightStyle.circle}`}
              aria-hidden="true"
            >
              <span
                className="material-symbols-outlined material-symbols-filled"
                style={{ fontSize: '56px', width: '56px', height: '56px' }}
              >
                {lightStyle.icon}
              </span>
            </span>

            <div className="text-center flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">
                {result.isAiPowered ? 'AI 即時分析結果' : '智慧分類提醒'}
              </span>
              <h2
                id="voice-result-dialog-title"
                className="font-headline text-display-lg-mobile"
              >
                {lightStyle.shortBadge}
              </h2>
              <p className="font-headline text-title-lg">{result.headline}</p>
            </div>

            <div className="w-full rounded-xl bg-light-surface-container-lowest/80 border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                您剛才說的話：
              </span>
              <p className="font-body text-body-md text-light-on-surface">
                {result.transcript}
              </p>
            </div>

            <p className="font-body text-body-lg text-center text-pretty">
              {result.reply}
            </p>

            {result.fallbackNote && (
              <p className="w-full rounded-lg bg-light-surface-container-lowest/70 border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface-variant text-center">
                {result.fallbackNote}
              </p>
            )}

            <div className="w-full flex flex-col gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => handleToggleVoiceRead('zh')}
                className={`w-full min-h-[56px] rounded-md font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:brightness-95 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${lightStyle.button} ${lightStyle.ring}`}
              >
                <span
                  className="material-symbols-outlined text-headline-md shrink-0"
                  aria-hidden="true"
                >
                  {zhVoice.active ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{zhVoice.label}</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleVoiceRead('nan')}
                className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest text-light-on-surface border-2 border-current/40 font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container-low active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span
                  className={`material-symbols-outlined text-headline-md shrink-0 ${lightStyle.textAccent}`}
                  aria-hidden="true"
                >
                  {nanVoice.active ? 'stop_circle' : 'record_voice_over'}
                </span>
                <span>{nanVoice.label}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeechState({ mode: 'idle', lang: 'zh' });
                  setShowPopup(false);
                  onViewFullResult(result.status, result.title, result);
                }}
                className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span
                  className={`material-symbols-outlined text-headline-md shrink-0 ${lightStyle.textAccent}`}
                  aria-hidden="true"
                >
                  fact_check
                </span>
                <span className="whitespace-nowrap">查看完整查證結果</span>
              </button>

              <button
                type="button"
                onClick={handleAskAgain}
                className="w-full min-h-[52px] rounded-md bg-transparent text-current border-2 border-current/30 font-label text-label-md flex items-center justify-center gap-gutter-xs px-gutter-md hover:bg-light-surface-container-lowest/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span
                  className="material-symbols-outlined text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  mic
                </span>
                <span>再問下一個問題</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
