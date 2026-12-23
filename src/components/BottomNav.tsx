import type { ScreenId } from '../data/anxinData';

interface BottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: { id: ScreenId; icon: string; label: string }[] = [
  { id: 'home', icon: 'home', label: '首頁' },
  { id: 'verify-video', icon: 'fact_check', label: '查證' },
  { id: 'scam-academy', icon: 'school', label: '小學堂' },
  { id: 'settings', icon: 'settings', label: '設定' },
];

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="主導覽列"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-20 bg-light-surface-container-lowest border-t-2 border-light-outline-variant px-gutter-sm py-gutter-sm grid grid-cols-4 gap-gutter-xs"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-[60px] rounded-md py-gutter-xs px-gutter-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              isActive
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span
              className={`material-symbols-outlined text-headline-md ${
                isActive ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-label-md whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
