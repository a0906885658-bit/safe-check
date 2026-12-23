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

export function VoiceAssistantScreen({
  onBack,
  onViewFullResult,
}: VoiceAssistantScreenProps) {
  const [recording, setRecording] = useState(false);
  const [reading, setReading] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);
  const [transcript, setTranscript] = useState(VOICE_PRESETS[0].transcript);
  const [reply, setReply] = useState(VOICE_PRESETS[0].reply);
  const [matchedStatus, setMatchedStatus] = useState<VerifyStatus>(
    VOICE_PRESETS[0].status
  );
  const [matchedTitle, setMatchedTitle] = useState(VOICE_PRESETS[0].title);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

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

  const applyPreset = (idx: number) => {
    const next = VOICE_PRESETS[idx];
    setPresetIdx(idx);
    setTranscript(next.transcript);
    setReply(next.reply);
    setMatchedStatus(next.status);
    setMatchedTitle(next.title);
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
        const nextIdx = (presetIdx + 1) % VOICE_PRESETS.length;
        applyPreset(nextIdx);
      }
      return;
    }

    stopSpeaking();
    setReading(false);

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
          const spoken = event.results?.[0]?.[0]?.transcript;
          if (spoken) {
            setTranscript(`「${spoken}」`);
            const evaluated = evaluateVoiceTranscript(spoken);
            setReply(evaluated.reply);
            setMatchedStatus(evaluated.status);
            setMatchedTitle(evaluated.title);
          }
        };
        rec.onerror = () => {
          setRecording(false);
          recognitionRef.current = null;
          const nextIdx = (presetIdx + 1) % VOICE_PRESETS.length;
          applyPreset(nextIdx);
        };
        rec.onend = () => {
          setRecording(false);
          recognitionRef.current = null;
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
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    setReading(true);
    const cleanReply = reply.replace(/[「」]/g, '');
    const started = speakText(cleanReply, () => setReading(false));
    if (!started) {
      setTimeout(() => setReading(false), 1800);
    }
  };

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
            不用打字沒關係！按下下面的大麥克風，直接用說的問阿安就好。
          </p>
        </section>

        <section className="flex flex-col items-center gap-gutter-md py-gutter-md">
          <button
            type="button"
            onClick={handleToggleRecording}
            aria-label={recording ? '停止說話' : '按下開始說話'}
            aria-pressed={recording}
            className={`w-40 h-40 rounded-full border-4 flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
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
          <p className="font-body text-body-md text-light-on-surface-variant text-center">
            {recording
              ? '說完後再點一下按鈕即可'
              : '可以這樣問：「剛才那部講喝醋治百病的影片是真的嗎？」'}
          </p>
        </section>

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
            {transcript}
          </p>
        </section>

        <section className="rounded-xl bg-light-error-container text-light-on-error-container border-2 border-light-error p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-lg text-light-error shrink-0"
              aria-hidden="true"
            >
              volume_up
            </span>
            <h2 className="font-headline text-title-lg">
              阿安念結果給您聽：
            </h2>
          </div>
          <p className="font-body text-body-lg text-pretty">{reply}</p>
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={handleToggleVoiceRead}
              className="w-full min-h-[56px] rounded-md bg-light-error text-light-on-error font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:brightness-95 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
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
              onClick={() => onViewFullResult(matchedStatus, matchedTitle)}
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
      </main>
    </div>
  );
}
