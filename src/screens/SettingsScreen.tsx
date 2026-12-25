import type {
  FamilyMember,
  FontSizeOption,
  ScreenId,
  SeniorVerification,
  UserRole,
} from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { ToggleSwitch } from '../components/ToggleSwitch';

interface SettingsScreenProps {
  userRole: UserRole | null;
  seniorVerified: SeniorVerification | null;
  points: number;
  fontSize: FontSizeOption;
  autoRead: boolean;
  shareWarning: boolean;
  primaryMember: FamilyMember;
  onFontSizeChange: (size: FontSizeOption) => void;
  onAutoReadChange: (next: boolean) => void;
  onShareWarningChange: (next: boolean) => void;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
}

const FONT_OPTIONS: {
  id: FontSizeOption;
  label: string;
  preview: string;
  previewSize: string;
  inactiveTypography: string;
}[] = [
  {
    id: 'standard',
    label: '標準',
    preview: '目前顯示：標準字體。',
    previewSize: '18px',
    inactiveTypography: 'font-label text-label-md',
  },
  {
    id: 'large',
    label: '大字',
    preview: '目前顯示：大字體，看字不吃力。',
    previewSize: '22px',
    inactiveTypography: 'font-label text-label-lg',
  },
  {
    id: 'xlarge',
    label: '特大',
    preview: '目前顯示：特大字體，最清楚！',
    previewSize: '26px',
    inactiveTypography: 'font-headline text-headline-md',
  },
];

export function SettingsScreen({
  userRole,
  seniorVerified,
  points,
  fontSize,
  autoRead,
  shareWarning,
  primaryMember,
  onFontSizeChange,
  onAutoReadChange,
  onShareWarningChange,
  onBack,
  onNavigate,
}: SettingsScreenProps) {
  const currentFont =
    FONT_OPTIONS.find((opt) => opt.id === fontSize) || FONT_OPTIONS[1];
  const isSeniorPointsEligible = userRole === 'senior' && seniorVerified !== null;
  const roleDisplay =
    isSeniorPointsEligible
      ? `已驗證長者（民國 ${seniorVerified.rocYear} 年生・約 ${seniorVerified.age} 歲）`
      : userRole === 'general'
        ? '年輕人／一般模式（不含長者點數）'
        : userRole === 'family'
          ? '家屬協助模式（不含長者點數）'
          : '尚未選擇身份';

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <PageHeader title="個人設定" backLabel="返回首頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-title-lg text-light-on-surface">
              目前使用身份
            </span>
            {isSeniorPointsEligible && (
              <span className="font-label text-label-md text-warning tabular-nums">
                長者點數：{points} 點
              </span>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {roleDisplay}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('role-select')}
            className="w-full min-h-[52px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors"
          >
            重新選擇身份（長者／年輕人／家屬）
          </button>
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              format_size
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              字體大小調整
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            {FONT_OPTIONS.map((opt) => {
              const active = fontSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onFontSizeChange(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[56px] rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    active
                      ? 'bg-light-primary text-light-on-primary font-label text-label-lg'
                      : `bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface hover:bg-light-surface-container ${opt.inactiveTypography}`
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p
            className="font-body text-light-on-surface-variant bg-light-surface-container-low rounded-lg p-gutter-sm transition-all duration-150"
            style={{ fontSize: currentFont.previewSize }}
          >
            {currentFont.preview}
          </p>
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                volume_up
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-title-lg text-light-on-surface">
                  語音自動朗讀
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  查完直接念給您聽
                </span>
              </div>
            </div>
            <ToggleSwitch
              checked={autoRead}
              onChange={onAutoReadChange}
              ariaLabel="語音自動朗讀"
            />
          </div>

          <hr className="border-light-outline-variant" />

          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
              <span
                className="material-symbols-outlined text-headline-md text-warning shrink-0"
                aria-hidden="true"
              >
                notifications_active
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-title-lg text-light-on-surface">
                  分享前溫馨提醒
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  轉傳可疑影片前先提醒
                </span>
              </div>
            </div>
            <ToggleSwitch
              checked={shareWarning}
              onChange={onShareWarningChange}
              ariaLabel="分享前溫馨提醒"
            />
          </div>
        </section>

        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              family_restroom
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              家屬協助設定
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            遇到不確定的訊息，可以一鍵通知家人幫忙看一眼。
          </p>
          <div className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-lg text-light-on-surface truncate">
                {primaryMember.name}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {primaryMember.phone}
              </span>
            </div>
            <span className="font-label text-label-md text-on-success-container whitespace-nowrap shrink-0">
              已綁定
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('family-help')}
            className="w-full min-h-[56px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-headline-md shrink-0"
              aria-hidden="true"
            >
              family_restroom
            </span>
            <span className="whitespace-nowrap">進入家屬協助設定</span>
          </button>
        </section>
      </main>
    </div>
  );
}
