import { useRef, useState } from 'react';
import { IMAGES } from '../data/anxinData';
import { SafeImage } from './SafeImage';

interface VisualGuideModalProps {
  onClose: () => void;
  onFinish: () => void;
}

const GUIDE_STEPS = [
  {
    step: '1',
    title: '貼連結或傳截圖',
    subtitle: '把收到的可疑網址、文字訊息、照片或影片丟進來就行。',
    image: IMAGES.guideStep1Upload,
    alt: '小烏龜阿安操作手機上傳截圖與貼上連結的圖解',
    fallbackIcon: 'upload_file',
  },
  {
    step: '2',
    title: '懶得打字？直接用說的',
    subtitle: '按下大麥克風說出問題，阿安會忠實記錄您說的內容。',
    image: IMAGES.guideStep2Voice,
    alt: '小烏龜阿安按下手機大麥克風進行語音詢問的圖解',
    fallbackIcon: 'mic',
  },
  {
    step: '3',
    title: '燈號與語音一眼看懂',
    subtitle: '直接跳出紅黃綠燈判斷，還能用中文或台語語音念給您聽。',
    image: IMAGES.guideStep3Result,
    alt: '小烏龜阿安展示手機上的紅黃綠燈結果與語音播報圖解',
    fallbackIcon: 'volume_up',
  },
] as const;

export function VisualGuideModal({ onClose, onFinish }: VisualGuideModalProps) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const current = GUIDE_STEPS[index];
  const isFirst = index === 0;
  const isLast = index === GUIDE_STEPS.length - 1;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -40 && !isLast) {
      setIndex((prev) => prev + 1);
    } else if (delta > 40 && !isFirst) {
      setIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visual-guide-title"
      className="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-page-margin"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[392px] rounded-2xl bg-light-surface-container-lowest border-2 border-light-outline-variant overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center justify-between px-gutter-lg pt-gutter-md pb-gutter-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-sm py-1 font-label text-label-md text-light-primary tabular-nums">
            步驟 {current.step} / {GUIDE_STEPS.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="略過並關閉操作圖解"
            className="min-h-[40px] px-gutter-sm rounded-md font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            略過
          </button>
        </div>

        <div className="px-gutter-lg pt-gutter-xs">
          <div className="w-full aspect-[4/3] rounded-xl bg-light-surface border-2 border-light-outline-variant/70 overflow-hidden flex items-center justify-center">
            <SafeImage
              src={current.image}
              alt={current.alt}
              className="w-full h-full object-contain bg-[#FFF9EA]"
              fallbackIcon={current.fallbackIcon}
              fallbackLabel=""
            />
          </div>
        </div>

        <div className="px-gutter-lg pt-gutter-md pb-gutter-sm text-center flex flex-col gap-gutter-xs">
          <h2
            id="visual-guide-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            {current.title}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {current.subtitle}
          </p>
        </div>

        <div
          className="flex items-center justify-center gap-2 py-gutter-sm"
          aria-label="教學進度"
        >
          {GUIDE_STEPS.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.step}
                type="button"
                aria-label={`跳至步驟 ${item.step}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'w-7 bg-light-primary'
                    : 'w-2.5 bg-light-outline-variant hover:bg-light-outline'
                }`}
              />
            );
          })}
        </div>

        <div className="px-gutter-lg pb-gutter-lg pt-gutter-xs flex items-center gap-gutter-sm">
          {!isFirst && (
            <button
              type="button"
              onClick={() => setIndex((prev) => prev - 1)}
              className="min-h-[56px] px-gutter-md rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              上一步
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setIndex((prev) => prev + 1);
              }
            }}
            className="flex-1 min-h-[56px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-xs px-gutter-md hover:bg-light-primary-container active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
          >
            <span>{isLast ? '開始查證' : '下一步'}</span>
            <span
              className="material-symbols-outlined text-title-lg shrink-0"
              aria-hidden="true"
            >
              {isLast ? 'check' : 'arrow_forward'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
