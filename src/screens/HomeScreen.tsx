import { useState } from 'react';
import { IMAGES, type ScreenId } from '../data/anxinData';
import { SafeImage } from '../components/SafeImage';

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
            您好！今天過得好嗎？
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
            spa
          </span>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            我是小幫手「阿安」，收到可疑影片先別慌，我陪您一起查查看！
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
                我要查證影片
              </span>
              <span className="font-body text-body-md text-light-on-primary/90">
                貼上網址或上傳影片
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
                不用打字，用說的就能幫您查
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
                help
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                我不會操作，教教我
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                一步一步帶您看懂怎麼用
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
                找回以前查過的影片結果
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
          <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-md text-warning shrink-0"
                aria-hidden="true"
              >
                tips_and_updates
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                今日防詐小提醒
              </h2>
            </div>
            <span className="font-label text-label-md text-on-warning-container whitespace-nowrap">
              每天看一眼
            </span>
          </header>
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            最近常有「名醫推薦神奇保健品」的假影片，其實是電腦合成的聲音喔！轉傳前先查一下最安心。
          </p>
          <div className="pt-gutter-xs">
            <button
              type="button"
              onClick={() => onNavigate('scam-academy')}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary underline underline-offset-4 hover:text-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              <span>去防詐小學堂看看怎麼分辨</span>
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
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          className="fixed inset-0 z-30 bg-black/50 flex items-end justify-center p-gutter-md"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="guide-modal-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                阿安教您怎麼查影片
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="關閉教學視窗"
                className="w-12 h-12 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
            <ol className="flex flex-col gap-gutter-md">
              <li className="flex items-start gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0 tabular-nums">
                  1
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  點選首頁綠色的「我要查證影片」大按鈕。
                </p>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0 tabular-nums">
                  2
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  把收到的影片連結貼上去，或是從手機選取影片。
                </p>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0 tabular-nums">
                  3
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  等幾秒鐘，看看紅黃綠燈結果，還可以按「聽我念出來」喔！
                </p>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => {
                setGuideOpen(false);
                onNavigate('verify-video');
              }}
              className="w-full min-h-[56px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
            >
              我知道了，試試看
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
