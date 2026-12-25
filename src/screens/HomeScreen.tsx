import { useState } from 'react';
import { IMAGES, type ScreenId } from '../data/anxinData';
import { SafeImage } from '../components/SafeImage';
import { VisualGuideModal } from '../components/VisualGuideModal';

interface HomeScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
          <div className="inline-flex items-center gap-gutter-sm">
            <SafeImage
              src={IMAGES.appIconCover}
              alt="安心查圖示"
              className="w-10 h-10 rounded-md border-2 border-light-primary object-cover shrink-0"
              fallbackIcon="shield"
              fallbackLabel=""
            />
            <span className="font-headline text-title-lg text-light-primary whitespace-nowrap">
              安心查
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            您好！想查什麼訊息？
          </h1>
        </div>
        <div className="w-24 h-24 rounded-full bg-light-surface-container-low border-2 border-light-outline-variant overflow-hidden shrink-0">
          <SafeImage
            src={IMAGES.mascotHappy}
            alt="親切的安心查小烏龜助手阿安"
            className="w-full h-full object-cover"
            fallbackIcon="sentiment_satisfied"
            fallbackLabel="阿安"
          />
        </div>
      </header>

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant px-gutter-md py-gutter-md flex items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            verified_user
          </span>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            收到不確定的訊息、截圖或連結先別急著轉傳，丟給阿安馬上幫您查真假！
          </p>
        </section>

        <button
          type="button"
          onClick={() => onNavigate('verify-video')}
          className="w-full min-h-[76px] text-left rounded-lg bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
        >
          <div className="flex items-center gap-gutter-md min-w-0">
            <span className="flex items-center justify-center w-12 h-12 rounded-lg bg-light-primary-container text-light-on-primary shrink-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg"
                aria-hidden="true"
              >
                fact_check
              </span>
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-headline-md text-light-on-primary">
                我要查證
              </span>
              <span className="font-body text-body-md text-light-on-primary/90">
                貼上連結、文字或上傳截圖／影片
              </span>
            </div>
          </div>
          <span
            className="material-symbols-outlined text-headline-lg text-light-on-primary shrink-0"
            aria-hidden="true"
          >
            arrow_forward_ios
          </span>
        </button>

        <section
          className="grid grid-cols-1 gap-gutter-md"
          aria-label="快速協助功能"
        >
          <button
            type="button"
            onClick={() => onNavigate('voice-assistant')}
            className="w-full min-h-[72px] text-left rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="flex items-center justify-center w-14 h-14 rounded-lg bg-light-surface-container text-light-primary shrink-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg"
                aria-hidden="true"
              >
                mic
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                用語音詢問
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                不用打字，直接說出問題就能查
              </p>
            </div>
            <span
              className="material-symbols-outlined text-headline-md text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="w-full min-h-[72px] text-left rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="flex items-center justify-center w-14 h-14 rounded-lg bg-warning-container text-on-warning-container shrink-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg"
                aria-hidden="true"
              >
                photo_library
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                操作圖解（看圖就懂）
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                3 張圖片快速學會怎麼使用
              </p>
            </div>
            <span
              className="material-symbols-outlined text-headline-md text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('verify-history')}
            className="w-full min-h-[72px] text-left rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="flex items-center justify-center w-14 h-14 rounded-lg bg-light-surface-container text-light-primary shrink-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg"
                aria-hidden="true"
              >
                history
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                查看查證紀錄
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                找回以前查過的結果與說明
              </p>
            </div>
            <span
              className="material-symbols-outlined text-headline-md text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </section>

        <article className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <header className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-warning shrink-0"
              aria-hidden="true"
            >
              tips_and_updates
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              防詐重點提醒
            </h2>
          </header>
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            遇到「保證獲利、假冒名醫、要求匯款或提供驗證碼」的訊息，先停下來查證或撥打 165 反詐騙專線最安全。
          </p>
          <div className="pt-gutter-xs">
            <button
              type="button"
              onClick={() => onNavigate('scam-academy')}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary underline underline-offset-4 hover:text-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              <span>查看辨識假影片重點</span>
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          </div>
        </article>
      </main>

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
