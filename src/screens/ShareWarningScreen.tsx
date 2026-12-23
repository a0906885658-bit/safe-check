import { IMAGES, type ScreenId, type VerifyStatus } from '../data/anxinData';
import { SafeImage } from '../components/SafeImage';

interface ShareWarningScreenProps {
  status: VerifyStatus;
  onNavigate: (screen: ScreenId) => void;
}

export function ShareWarningScreen({
  status,
  onNavigate,
}: ShareWarningScreenProps) {
  const isYellow = status === 'yellow';

  return (
    <div className="min-h-screen flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-lg bg-light-surface">
      <main className="flex flex-col items-center text-center gap-gutter-lg pt-gutter-md flex-1 justify-center">
        <div className="w-36 h-36 rounded-full bg-warning-container border-4 border-warning overflow-hidden flex items-center justify-center">
          <SafeImage
            src={IMAGES.mascotRemind}
            alt="小幫手阿安舉起小手溫馨提醒您"
            className="w-full h-full object-cover"
            fallbackIcon="pan_tool"
            fallbackLabel="停一下"
          />
        </div>

        <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container border-2 border-warning">
          <span
            className="material-symbols-outlined material-symbols-filled text-headline-md text-warning shrink-0"
            aria-hidden="true"
          >
            pan_tool
          </span>
          <span className="font-headline text-title-lg whitespace-nowrap">
            溫馨小提醒
          </span>
        </div>

        <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
          {isYellow ? (
            <>
              等一下喔！
              <br />
              這部影片還需要確認
            </>
          ) : (
            <>
              等一下喔！
              <br />
              這部影片可能有假訊息
            </>
          )}
        </h1>

        <div className="w-full rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg text-left flex flex-col gap-gutter-sm">
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            我們知道您是出於好心想提醒親朋好友，不過這部影片裡的說法不太對勁，先不要傳出去，才不會讓大家誤會或上當喔！
          </p>
        </div>
      </main>

      <footer className="flex flex-col gap-gutter-md pb-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="w-full min-h-[64px] rounded-lg bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined material-symbols-filled text-headline-lg shrink-0"
            aria-hidden="true"
          >
            shield
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            先不要分享
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('verify-result')}
          className="w-full min-h-[60px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            visibility
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            查看查證內容
          </span>
        </button>
      </footer>
    </div>
  );
}
