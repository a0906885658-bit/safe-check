import { useState } from 'react';
import { IMAGES, type ScreenId } from '../data/anxinData';
import { SafeImage } from '../components/SafeImage';
import { VisualGuideModal } from '../components/VisualGuideModal';

interface CoverScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

export function CoverScreen({ onNavigate }: CoverScreenProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-lg bg-light-surface">
      <main className="flex flex-col items-center text-center gap-gutter-lg pt-gutter-lg flex-1 justify-center">
        <div className="w-48 h-48 rounded-xl bg-light-surface-container-lowest border-4 border-light-primary p-gutter-sm overflow-hidden">
          <SafeImage
            src={IMAGES.appIconCover}
            alt="安心查 APP 專屬封面圖案：親切的小烏龜與守護盾牌"
            className="w-full h-full object-cover rounded-lg"
            fallbackIcon="shield"
            fallbackLabel="安心查"
          />
        </div>

        <div className="flex flex-col items-center gap-gutter-sm">
          <h1 className="font-display text-display-lg text-light-primary">
            安心查
          </h1>
          <p className="font-headline text-headline-md text-light-on-surface text-balance">
            人人都能安心使用的
            <br />
            假訊息查證小幫手
          </p>
        </div>

        <section
          aria-label="安心查特色"
          className="w-full rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md text-left"
        >
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              traffic
            </span>
            <span className="font-body text-body-lg text-light-on-surface">
              紅黃綠燈，一眼看懂真假
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              record_voice_over
            </span>
            <span className="font-body text-body-lg text-light-on-surface">
              截圖、連結、用說的都能查，支援中文與台語念給您聽
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-body text-body-lg text-light-on-surface">
              單純專注防詐查證，不被騙最安心
            </span>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-sm">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="w-full min-h-[64px] rounded-lg bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
        >
          <span className="font-label text-label-lg whitespace-nowrap">
            開始使用安心查
          </span>
          <span
            className="material-symbols-outlined text-headline-md shrink-0"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>

        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            photo_library
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            先看操作圖解（3 張圖）
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('family-help')}
          className="w-full min-h-[52px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface-variant px-gutter-lg py-gutter-sm flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
            aria-hidden="true"
          >
            family_restroom
          </span>
          <span className="font-label text-label-md whitespace-nowrap">
            設定緊急聯絡家人
          </span>
        </button>
      </footer>

      {guideOpen && (
        <VisualGuideModal
          onClose={() => setGuideOpen(false)}
          onFinish={() => {
            setGuideOpen(false);
            onNavigate('verify-video');
          }}
        />
      )}
    </div>
  );
}
