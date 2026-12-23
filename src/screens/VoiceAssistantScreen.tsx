import { useEffect, useRef, useState } from 'react';
import {
  IMAGES,
  VOICE_PRESETS,
  evaluateVoiceTranscript,
  type VerifyStatus,
} from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { speakText, stopSpeaking } from '../utils/speech';

interface VoiceAssistantScreenProps {
  autoRead: boolean;
  onBack: () => void;
  onViewFullResult: (status: VerifyStatus, title: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface VoiceResult {
  status: VerifyStatus;
  title: string;
  transcript: string;
  reply: string;
}

const LIGHT_CONFIG: Record<
  VerifyStatus,
  {
    lightName: string;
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
    lightName: '綠燈',
    shortBadge: '綠燈・安全通過',
    card: 'bg-success-container text-on-success-container border-success',
    circle: 'bg-success text-on-success',
    icon: 'check_circle',
    button: 'bg-success text-on-success',
    ring: 'focus-visible:ring-success',
    textAccent: 'text-success',
  },
  yellow: {
    lightName: '黃燈',
    shortBadge: '黃燈・多留心確認',
    card: 'bg-warning-container text-on-warning-container border-warning',
    circle: 'bg-warning text-on-warning',
    icon: 'warning',
    button: 'bg-warning text-on-warning',
    ring: 'focus-visible:ring-warning',
    textAccent: 'text-warning',
  },
  red: {
    lightName: '紅燈',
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
  onViewFullResult,
}: VoiceAssistantScreenProps) {
  const [recording, setRecording] = useState(false);
  const [reading, setReading] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);
  const [result, setResult] = useState<VoiceResult | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const gotSpeechResultRef = useRef(false);
  const fallbackShownRef = useRef(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
    };
  }, []);

  const readReplyAloud = (replyText: string) => {
    setReading(true);
    const cleanReply = replyText.replace(/[「」]/g, '');
    const started = speakText(cleanReply, () => setReading(false));
    if (!started) {
      setTimeout(() => setReading(false), 1800);
    }
  };

  const presentResult = (nextResult: VoiceResult) => {
    setResult(nextResult);
    setShowPopup(true);
    if (autoRead) {
      readReplyAloud(nextResult.reply);
    }
  };

  const presentPresetFallback = () => {
    if (fallbackShownRef.current || gotSpeechResultRef.current) return;
    fallbackShownRef.current = true;
    const preset = VOICE_PRESETS[presetIdx % VOICE_PRESETS.length];
    setPresetIdx((prev) => (prev + 1) % VOICE_PRESETS.length);
    presentResult({
      status: preset.status,
      title: preset.title,
      transcript: preset.transcript,
      reply: preset.reply,
    });
  };

  const handleToggleRecording = () => {
    if (recording) {
      setRecording(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      } else {
        presentPresetFallback();
      }
      return;
    }

    stopSpeaking();
    setReading(false);
    setShowPopup(false);
    gotSpeechResultRef.current = false;
    fallbackShownRef.current = false;

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (RecognitionCtor) {
      try {
        const rec = new RecognitionCtor();
        rec.lang = 'zh-TW';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onresult = (event) => {
          const spoken = event.results?.[0]?.[0]?.transcript?.trim();
          if (spoken) {
            gotSpeechResultRef.current = true;
            const evaluated = evaluateVoiceTranscript(spoken);
            presentResult({
              status: evaluated.status,
              title: evaluated.title,
              transcript: `「${spoken}」`,
              reply: evaluated.reply,
            });
          }
        };
        rec.onerror = () => {
          setRecording(false);
          recognitionRef.current = null;
          if (!gotSpeechResultRef.current) {
            presentPresetFallback();
          }
        };
        rec.onend = () => {
          setRecording(false);
          recognitionRef.current = null;
          if (!gotSpeechResultRef.current) {
            presentPresetFallback();
          }
        };
        recognitionRef.current = rec;
        setRecording(true);
        rec.start();
        return;
      } catch {
        recognitionRef.current = null;
      }
    }

    setRecording(true);
  };

  const handleToggleVoiceRead = () => {
    if (!result) return;
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    readReplyAloud(result.reply);
  };

  const handleAskAgain = () => {
    stopSpeaking();
    setReading(false);
    setShowPopup(false);
    setResult(null);
  };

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
            不用打字沒關係！按下下面的大麥克風，直接用說的，阿安馬上用燈號告訴您安不安全。
          </p>
        </section>

        <section className="flex flex-col items-center gap-gutter-md py-gutter-md">
          <button
            type="button"
            onClick={handleToggleRecording}
            aria-label={recording ? '停止說話並顯示結果' : '按下開始說話'}
            aria-pressed={recording}
            className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
              recording
                ? 'bg-light-error text-light-on-error border-light-error-container'
                : 'bg-light-primary text-light-on-primary border-light-surface-container-low hover:bg-light-primary-container'
            }`}
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-display-lg"
              aria-hidden="true"
            >
              mic
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              {recording ? '正在聽您說話' : '按下開始說話'}
            </span>
          </button>
          <p className="font-body text-body-md text-light-on-surface-variant text-center text-pretty">
            {recording
              ? '說完後再點一下按鈕，阿安就會跳出燈號告訴您！'
              : '可以這樣問：「每天喝檸檬水可以治療高血壓嗎？」'}
          </p>
        </section>

        {result && lightStyle && !showPopup && (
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
                  <span className="font-label text-label-md">阿安判斷結果</span>
                  <h2 className="font-headline text-headline-md">
                    {lightStyle.shortBadge}
                  </h2>
                </div>
              </div>
              <p className="font-body text-body-lg text-pretty">{result.reply}</p>
              <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleToggleVoiceRead}
                  className={`w-full min-h-[56px] rounded-md font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:brightness-95 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${lightStyle.button} ${lightStyle.ring}`}
                >
                  <span
                    className="material-symbols-outlined text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    {reading ? 'stop_circle' : 'play_circle'}
                  </span>
                  <span>
                    {reading ? '正在朗讀中⋯⋯（點一下停止）' : '再聽一次語音說明'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewFullResult(result.status, result.title)}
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

        {!result && !recording && (
          <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm text-center">
            <span
              className="material-symbols-outlined text-headline-lg text-light-primary mx-auto"
              aria-hidden="true"
            >
              lightbulb
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              說完就會跳出結果
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              您不用自己猜要看哪一個燈，阿安聽完後會直接跳出紅燈、黃燈或綠燈告訴您！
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
              <span className="material-symbols-outlined material-symbols-filled text-[56px]">
                {lightStyle.icon}
              </span>
            </span>

            <div className="text-center flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">阿安幫您聽過了</span>
              <h2
                id="voice-result-dialog-title"
                className="font-headline text-display-lg-mobile"
              >
                {lightStyle.shortBadge}
              </h2>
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

            <div className="w-full flex flex-col gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={handleToggleVoiceRead}
                className={`w-full min-h-[56px] rounded-md font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:brightness-95 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${lightStyle.button} ${lightStyle.ring}`}
              >
                <span
                  className="material-symbols-outlined text-headline-md shrink-0"
                  aria-hidden="true"
                >
                  {reading ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{reading ? '正在念給您聽⋯⋯' : '再聽一次語音說明'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setReading(false);
                  setShowPopup(false);
                  onViewFullResult(result.status, result.title);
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
