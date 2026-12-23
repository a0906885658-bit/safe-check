import { useEffect, useState } from 'react';
import {
  CASE_DATA,
  type ScreenId,
  type VerifyStatus,
} from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { speakText, stopSpeaking } from '../utils/speech';

interface VerifyResultScreenProps {
  status: VerifyStatus;
  title: string;
  autoRead: boolean;
  shareWarningEnabled: boolean;
  onStatusChange: (status: VerifyStatus) => void;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onShareClick: () => void;
}

const STATUS_STYLE: Record<
  VerifyStatus,
  {
    card: string;
    iconBg: string;
    bulletColor: string;
    tabActive: string;
    tabLabel: string;
  }
> = {
  green: {
    card: 'bg-success-container text-on-success-container border-success',
    iconBg: 'bg-success text-on-success',
    bulletColor: 'text-success',
    tabActive: 'bg-success text-on-success',
    tabLabel: '綠燈示範',
  },
  yellow: {
    card: 'bg-warning-container text-on-warning-container border-warning',
    iconBg: 'bg-warning text-on-warning',
    bulletColor: 'text-warning',
    tabActive: 'bg-warning text-on-warning',
    tabLabel: '黃燈示範',
  },
  red: {
    card: 'bg-light-error-container text-light-on-error-container border-light-error',
    iconBg: 'bg-light-error text-light-on-error',
    bulletColor: 'text-light-error',
    tabActive: 'bg-light-error text-light-on-error',
    tabLabel: '紅燈示範',
  },
};

export function VerifyResultScreen({
  status,
  title,
  autoRead,
  shareWarningEnabled,
  onStatusChange,
  onBack,
  onNavigate,
  onShareClick,
}: VerifyResultScreenProps) {
  const [showSources, setShowSources] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [shareToast, setShareToast] = useState('');

  const data = CASE_DATA[status];
  const style = STATUS_STYLE[status];

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
    setShareToast('');
    if (autoRead) {
      const started = speakText(CASE_DATA[status].speech, () =>
        setSpeaking(false)
      );
      if (started) setSpeaking(true);
    }
    return () => {
      stopSpeaking();
    };
  }, [status, autoRead]);

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const started = speakText(data.speech, () => setSpeaking(false));
    if (!started) {
      setTimeout(() => setSpeaking(false), 1800);
    }
  };

  const handleShareAction = async () => {
    if (shareWarningEnabled && status !== 'green') {
      onShareClick();
      return;
    }
    const shareText = `【安心查結果】${title}：${data.badgeLabel} — ${data.headline}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // ignore clipboard errors
    }
    setShareToast('已複製查證結果文字，您可以安心傳給親友囉！');
  };

  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="查證結果" backLabel="返回影片查證" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section
          aria-label="燈號狀態預覽"
          className="rounded-lg bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-sm grid grid-cols-3 gap-gutter-xs"
        >
          {(['green', 'yellow', 'red'] as VerifyStatus[]).map((s) => {
            const active = status === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onStatusChange(s)}
                aria-pressed={active}
                className={`min-h-[48px] rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? STATUS_STYLE[s].tabActive
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {STATUS_STYLE[s].tabLabel}
              </button>
            );
          })}
        </section>

        {title && (
          <p className="font-body text-body-md text-light-on-surface-variant px-1">
            查證對象：<span className="text-light-on-surface font-semibold">{title}</span>
          </p>
        )}

        <div
          role="alert"
          className={`rounded-xl border-2 p-gutter-lg flex flex-col gap-gutter-md ${style.card}`}
        >
          <div className="flex items-center gap-gutter-md">
            <span
              className={`flex items-center justify-center w-16 h-16 rounded-full shrink-0 ${style.iconBg}`}
            >
              <span
                className="material-symbols-outlined material-symbols-filled text-display-lg"
                aria-hidden="true"
              >
                {data.icon}
              </span>
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md">{data.badgeLabel}</span>
              <h2 className="font-headline text-headline-md">{data.headline}</h2>
            </div>
          </div>
          <p className="font-body text-body-lg text-pretty">{data.description}</p>
        </div>

        <article className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h3 className="font-headline text-title-lg text-light-on-surface flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              assignment
            </span>
            <span>為什麼這樣判斷？</span>
          </h3>
          <ul className="flex flex-col gap-gutter-sm">
            {data.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-gutter-sm">
                <span
                  className={`material-symbols-outlined text-title-lg shrink-0 mt-1 ${style.bulletColor}`}
                  aria-hidden="true"
                >
                  radio_button_checked
                </span>
                <p className="font-body text-body-lg text-light-on-surface">
                  {reason}
                </p>
              </li>
            ))}
          </ul>
        </article>

        <div className="flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={handleToggleSpeak}
            className="w-full min-h-[60px] rounded-md bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-lg shrink-0"
              aria-hidden="true"
            >
              {speaking ? 'stop_circle' : 'volume_up'}
            </span>
            <span className="font-label text-label-lg">
              {speaking ? '正在念給您聽⋯⋯（點一下停止）' : '聽我念出來'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSources((prev) => !prev)}
            aria-expanded={showSources}
            className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              menu_book
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              查看查證來源
            </span>
          </button>

          {showSources && (
            <div className="rounded-lg bg-light-surface-container p-gutter-md border-2 border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-lg text-light-on-surface">
                查證資料來源：
              </span>
              {data.sources.map((src) => (
                <p
                  key={src}
                  className="font-body text-body-md text-light-on-surface-variant"
                >
                  • {src}
                </p>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleShareAction}
            className="w-full min-h-[56px] rounded-md bg-warning-container border-2 border-warning text-on-warning-container px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:brightness-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning"
          >
            <span
              className="material-symbols-outlined text-headline-md shrink-0"
              aria-hidden="true"
            >
              share
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              分享這部影片給親友
            </span>
          </button>

          {shareToast && (
            <div
              role="status"
              className="rounded-lg bg-success-container text-on-success-container border-2 border-success p-gutter-md font-body text-body-md"
            >
              {shareToast}
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('family-help')}
            className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-primary text-light-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-headline-md shrink-0"
              aria-hidden="true"
            >
              family_restroom
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              請家人幫我看一下
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-headline-md shrink-0"
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              返回首頁
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
