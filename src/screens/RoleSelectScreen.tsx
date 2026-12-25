import { useState } from 'react';
import {
  SENIOR_MIN_AGE,
  type SeniorVerification,
  type UserRole,
} from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';

interface RoleSelectScreenProps {
  currentRole: UserRole | null;
  seniorVerified: SeniorVerification | null;
  onSelectSeniorVerified: (verification: SeniorVerification) => void;
  onSelectRole: (role: 'general' | 'family') => void;
  onBack: () => void;
}

export function RoleSelectScreen({
  currentRole,
  seniorVerified,
  onSelectSeniorVerified,
  onSelectRole,
  onBack,
}: RoleSelectScreenProps) {
  const [showSeniorForm, setShowSeniorForm] = useState(false);
  const [yearInput, setYearInput] = useState(
    seniorVerified ? String(seniorVerified.rocYear) : ''
  );
  const [calendarType, setCalendarType] = useState<'roc' | 'ad'>('roc');
  const [confirmedHonest, setConfirmedHonest] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const currentYear = new Date().getFullYear();

  const handleVerifySenior = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const raw = Number(yearInput.trim());
    if (!Number.isInteger(raw) || raw <= 0) {
      setErrorMsg(
        calendarType === 'roc'
          ? '請輸入正確的民國出生年份（例如：45 代表民國 45 年）。'
          : '請輸入正確的西元出生年份（例如：1956）。'
      );
      return;
    }

    const adYear = calendarType === 'roc' ? raw + 1911 : raw;
    const rocYear = adYear - 1911;
    const age = currentYear - adYear;

    if (adYear < 1900 || adYear > currentYear) {
      setErrorMsg('出生年份超出合理範圍，請再確認一次喔！');
      return;
    }

    if (age < SENIOR_MIN_AGE) {
      setErrorMsg(
        `您換算年齡約為 ${age} 歲，未滿 ${SENIOR_MIN_AGE} 歲。安心查的點數僅限長者專屬使用，避免被濫用；請改選「年輕人／一般使用者」模式，查證與 AI 語音功能完全相同喔！`
      );
      return;
    }

    if (!confirmedHonest) {
      setErrorMsg('請先勾選「本人確認年齡屬實」後再完成驗證。');
      return;
    }

    onSelectSeniorVerified({
      rocYear,
      adYear,
      age,
      verifiedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="身份認證與選擇" backLabel="返回歡迎頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="flex flex-col gap-gutter-xs text-center pt-gutter-xs">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            請先選擇並確認身份
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            為避免點數被濫用，<strong>長者專屬點數</strong>僅限完成 <strong>{SENIOR_MIN_AGE} 歲以上驗證</strong>的長者累積；一般使用者仍可使用所有查證功能。
          </p>
        </section>

        <section className="flex flex-col gap-gutter-md" aria-label="身份選項">
          <div
            className={`rounded-2xl border-2 p-gutter-lg flex flex-col gap-gutter-md transition-colors ${
              showSeniorForm || (currentRole === 'senior' && seniorVerified)
                ? 'bg-light-surface-container-low border-light-primary'
                : 'bg-light-surface-container-lowest border-light-primary'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                if (seniorVerified && !showSeniorForm) {
                  onSelectSeniorVerified(seniorVerified);
                  return;
                }
                setShowSeniorForm((prev) => !prev);
              }}
              className="w-full text-left flex flex-col gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined material-symbols-filled text-headline-lg"
                      aria-hidden="true"
                    >
                      elderly
                    </span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-headline text-headline-md text-light-on-surface">
                      我是長者（{SENIOR_MIN_AGE}+ 歲）
                    </span>
                    <span className="font-label text-label-md text-light-primary">
                      {seniorVerified
                        ? `已驗證（民國 ${seniorVerified.rocYear} 年生）`
                        : '需完成年齡驗證'}
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-warning-container text-on-warning-container px-3 py-1 font-label text-mono-md whitespace-nowrap">
                  可享集點
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                自動啟用<strong>特大字體</strong>、<strong>自動朗讀</strong>與<strong>長者專屬安心集點卡</strong>。
              </p>
            </button>

            {showSeniorForm && (
              <form
                onSubmit={handleVerifySenior}
                className="border-t-2 border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-title-lg text-light-on-surface">
                    步驟 1：輸入出生年份
                  </span>
                  <div className="grid grid-cols-2 gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarType('roc');
                        setYearInput('');
                        setErrorMsg('');
                      }}
                      className={`min-h-[44px] rounded-md font-label text-label-md border-2 transition-colors ${
                        calendarType === 'roc'
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      民國年（例：45）
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarType('ad');
                        setYearInput('');
                        setErrorMsg('');
                      }}
                      className={`min-h-[44px] rounded-md font-label text-label-md border-2 transition-colors ${
                        calendarType === 'ad'
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      西元年（例：1956）
                    </button>
                  </div>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={yearInput}
                    onChange={(e) => {
                      setYearInput(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder={
                      calendarType === 'roc'
                        ? '請輸入民國出生年，例如 45'
                        : '請輸入西元出生年，例如 1956'
                    }
                    className="w-full min-h-[56px] px-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline text-light-on-surface font-body text-body-lg focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>

                <label className="flex items-start gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmedHonest}
                    onChange={(e) => {
                      setConfirmedHonest(e.target.checked);
                      setErrorMsg('');
                    }}
                    className="w-6 h-6 mt-0.5 accent-light-primary shrink-0"
                  />
                  <span className="font-body text-body-md text-light-on-surface">
                    本人確認以上出生年份屬實，且僅供本機啟用長者模式與專屬點數，不冒用長者資格。
                  </span>
                </label>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-lg bg-light-error-container text-light-on-error-container border border-light-error p-gutter-sm font-body text-body-md"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[56px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  驗證並進入長者模式
                </button>
              </form>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectRole('general')}
            className={`w-full text-left rounded-2xl border-2 p-gutter-lg flex flex-col gap-gutter-sm transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
              currentRole === 'general'
                ? 'bg-light-surface-container-low border-light-primary'
                : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-14 h-14 rounded-full bg-light-surface-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-headline-lg"
                    aria-hidden="true"
                  >
                    person
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="font-headline text-headline-md text-light-on-surface">
                    我是年輕人／一般使用者
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    標準字體・無須驗證
                  </span>
                </div>
              </div>
              <span className="rounded-full bg-light-surface-container text-light-on-surface-variant px-3 py-1 font-label text-mono-md whitespace-nowrap">
                不含點數
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              一樣可以使用完整的截圖、連結、影片與中文／台語語音查證，但<strong>不開放累積或使用長者專屬點數</strong>。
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
                綁定聯絡方式，協助家中長輩把關（不含點數）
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
          隱私提醒：出生年份僅儲存在您的手機瀏覽器中，不會上傳至伺服器。未來若開放實體禮品兌換，建議再串接敬老卡／實名驗證。
        </p>
      </main>
    </div>
  );
}
