import type { UserRole } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';

interface RoleSelectScreenProps {
  currentRole: UserRole | null;
  onSelectRole: (role: UserRole) => void;
  onBack: () => void;
}

export function RoleSelectScreen({
  currentRole,
  onSelectRole,
  onBack,
}: RoleSelectScreenProps) {
  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="選擇使用身份" backLabel="返回歡迎頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="flex flex-col gap-gutter-xs text-center pt-gutter-xs">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            請問您的身份是？
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            安心查主要為長輩設計，年輕人也能用！選擇後我們會自動幫您調整最舒服的字體與語音設定。
          </p>
        </section>

        <section className="flex flex-col gap-gutter-md" aria-label="身份選項">
          <button
            type="button"
            onClick={() => onSelectRole('senior')}
            className={`w-full text-left rounded-2xl border-3 p-gutter-lg flex flex-col gap-gutter-sm transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
              currentRole === 'senior'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-low text-light-on-surface border-light-primary hover:bg-light-surface-container'
            }`}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                    currentRole === 'senior'
                      ? 'bg-light-primary-container text-light-on-primary'
                      : 'bg-light-primary text-light-on-primary'
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-headline-lg"
                    aria-hidden="true"
                  >
                    elderly
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md">
                    我是長者
                  </span>
                  <span
                    className={`font-label text-label-md ${
                      currentRole === 'senior'
                        ? 'text-light-on-primary/90'
                        : 'text-light-primary'
                    }`}
                  >
                    主要推薦模式
                  </span>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-label text-mono-md whitespace-nowrap ${
                  currentRole === 'senior'
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                大字＋自動朗讀
              </span>
            </div>
            <p
              className={`font-body text-body-md ${
                currentRole === 'senior'
                  ? 'text-light-on-primary/90'
                  : 'text-light-on-surface-variant'
              }`}
            >
              自動開啟<strong>特大字體</strong>、<strong>查完自動念中文語音</strong>、以及<strong>轉傳前提醒</strong>，看字更輕鬆。
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectRole('general')}
            className={`w-full text-left rounded-2xl border-2 p-gutter-lg flex flex-col gap-gutter-sm transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
              currentRole === 'general'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                    currentRole === 'general'
                      ? 'bg-light-primary-container text-light-on-primary'
                      : 'bg-light-surface-container text-light-primary'
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-headline-lg"
                    aria-hidden="true"
                  >
                    person
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md">
                    我是年輕人／一般使用者
                  </span>
                  <span
                    className={`font-body text-body-md ${
                      currentRole === 'general'
                        ? 'text-light-on-primary/90'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    快速查證模式
                  </span>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-label text-mono-md whitespace-nowrap ${
                  currentRole === 'general'
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                標準字體
              </span>
            </div>
            <p
              className={`font-body text-body-md ${
                currentRole === 'general'
                  ? 'text-light-on-primary/90'
                  : 'text-light-on-surface-variant'
              }`}
            >
              採用<strong>標準字體</strong>並關閉自動朗讀，一樣能隨時手動點擊中文或台語 AI 語音。
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectRole('family')}
            className="w-full text-left rounded-2xl border-2 border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex items-center gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="w-14 h-14 rounded-full bg-light-surface-container text-light-primary flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg"
                aria-hidden="true"
              >
                family_restroom
              </span>
            </span>
            <div className="flex-1 min-w-0">
              <span className="font-headline text-title-lg block">
                我是家屬，幫忙設定協助
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                綁定聯絡方式，隨時幫家中長輩把關
              </span>
            </div>
            <span
              className="material-symbols-outlined text-headline-md text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </section>

        <p className="font-body text-body-md text-light-on-surface-variant text-center mt-auto pt-gutter-sm">
          之後隨時都能在「設定」裡切換身份或調整字體大小，也不需要填寫身分證等個資。
        </p>
      </main>
    </div>
  );
}
