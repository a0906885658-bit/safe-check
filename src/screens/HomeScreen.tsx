import { useState } from 'react';
import {
  IMAGES,
  POINTS_REWARDS,
  getPointTier,
  type PointLogItem,
  type ScreenId,
  type UserRole,
} from '../data/anxinData';
import { SafeImage } from '../components/SafeImage';
import { VisualGuideModal } from '../components/VisualGuideModal';

interface HomeScreenProps {
  userRole: UserRole | null;
  seniorVerified: boolean;
  points: number;
  pointLogs: PointLogItem[];
  onNavigate: (screen: ScreenId) => void;
  onGuideComplete?: () => void;
}

export function HomeScreen({
  userRole,
  seniorVerified,
  points,
  pointLogs,
  onNavigate,
  onGuideComplete,
}: HomeScreenProps) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [pointsOpen, setPointsOpen] = useState(false);

  const isSeniorPointsEligible = userRole === 'senior' && seniorVerified;
  const tier = getPointTier(points);
  const roleLabel =
    isSeniorPointsEligible
      ? '已驗證長者'
      : userRole === 'general'
        ? '一般模式'
        : userRole === 'family'
          ? '家屬模式'
          : '切換身份';

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
          <div className="inline-flex items-center gap-gutter-sm flex-wrap">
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
            <button
              type="button"
              onClick={() => onNavigate('role-select')}
              className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-2.5 py-0.5 font-label text-mono-md text-light-primary hover:bg-light-surface-container transition-colors"
            >
              <span>{roleLabel}</span>
            </button>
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
        {isSeniorPointsEligible ? (
          <button
            type="button"
            onClick={() => setPointsOpen(true)}
            className="w-full rounded-xl bg-warning-container text-on-warning-container border-2 border-warning px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm hover:brightness-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg text-warning shrink-0"
                aria-hidden="true"
              >
                stars
              </span>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-headline text-title-lg leading-tight tabular-nums">
                  長者專屬集點：{points} 點
                </span>
                <span className="font-body text-body-md leading-tight truncate">
                  {tier.title}・已完成 65+ 驗證（點我看集點卡）
                </span>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-headline-md shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        ) : (
          <section className="rounded-xl bg-light-surface-container text-light-on-surface border-2 border-light-outline-variant px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              shield
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              目前為<strong>{userRole === 'family' ? '家屬協助' : '一般使用者'}</strong>模式：查證與語音功能完整開放；安心集點僅限 <strong>65 歲以上已驗證長者</strong>專屬使用。
            </p>
          </section>
        )}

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
                {isSeniorPointsEligible
                  ? `貼上連結、文字或上傳截圖／影片（+${POINTS_REWARDS.verify}點）`
                  : '貼上連結、文字或上傳截圖／影片'}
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
              <span>
                {isSeniorPointsEligible
                  ? `查看辨識假影片重點與測驗（+${POINTS_REWARDS.quizCorrect}點）`
                  : '查看辨識假影片重點與測驗'}
              </span>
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
            onGuideComplete?.();
            onNavigate('verify-video');
          }}
        />
      )}

      {pointsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="points-modal-title"
          className="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-page-margin"
          onClick={() => setPointsOpen(false)}
        >
          <div
            className="w-full max-w-[392px] max-h-[88vh] overflow-y-auto rounded-2xl bg-light-surface-container-lowest border-2 border-warning p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined material-symbols-filled text-headline-lg text-warning"
                  aria-hidden="true"
                >
                  stars
                </span>
                <h2
                  id="points-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  我的安心集點卡
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPointsOpen(false)}
                aria-label="關閉集點卡"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="rounded-xl bg-warning-container text-on-warning-container border-2 border-warning p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <span className="font-display text-display-lg tabular-nums">
                  {points} 點
                </span>
                <span className="font-label text-label-md">{tier.title}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-light-surface-container-lowest/70 overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-300"
                  style={{ width: `${tier.progressPercent}%` }}
                />
              </div>
              <p className="font-body text-body-md">
                {points >= 100
                  ? '恭喜達成最高等級「安心守護大師」！'
                  : `距離「${tier.nextTitle}」還差 ${tier.nextTarget - points} 點`}
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                怎麼獲得點數？
              </h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
                <li className="flex justify-between rounded-lg bg-light-surface-container-low px-gutter-md py-2">
                  <span>每日首次開啟安心查</span>
                  <span className="font-label text-light-primary tabular-nums">
                    +{POINTS_REWARDS.dailyCheckIn} 點
                  </span>
                </li>
                <li className="flex justify-between rounded-lg bg-light-surface-container-low px-gutter-md py-2">
                  <span>完成一次查證（連結／截圖／語音）</span>
                  <span className="font-label text-light-primary tabular-nums">
                    +{POINTS_REWARDS.verify} 點
                  </span>
                </li>
                <li className="flex justify-between rounded-lg bg-light-surface-container-low px-gutter-md py-2">
                  <span>防詐小學堂答對測驗</span>
                  <span className="font-label text-light-primary tabular-nums">
                    +{POINTS_REWARDS.quizCorrect} 點
                  </span>
                </li>
                <li className="flex justify-between rounded-lg bg-light-surface-container-low px-gutter-md py-2">
                  <span>完成操作圖解教學（限首次）</span>
                  <span className="font-label text-light-primary tabular-nums">
                    +{POINTS_REWARDS.guideComplete} 點
                  </span>
                </li>
              </ul>
            </div>

            {pointLogs.length > 0 && (
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  最近集點紀錄
                </h3>
                <ul className="flex flex-col gap-1.5 font-body text-body-md">
                  {pointLogs.slice(0, 5).map((log) => (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-1.5"
                    >
                      <span className="truncate text-light-on-surface">
                        {log.label}
                      </span>
                      <span className="font-label text-warning whitespace-nowrap tabular-nums">
                        +{log.amount} 點
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setPointsOpen(false)}
              className="w-full min-h-[52px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              太棒了，繼續守護自己
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
