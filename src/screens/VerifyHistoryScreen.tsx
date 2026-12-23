import { useState } from 'react';
import type { HistoryItem, VerifyStatus } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';

interface VerifyHistoryScreenProps {
  history: HistoryItem[];
  onBack: () => void;
  onSelectRecord: (item: HistoryItem) => void;
}

type FilterKey = 'all' | VerifyStatus;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'red', label: '紅燈' },
  { key: 'yellow', label: '黃燈' },
  { key: 'green', label: '綠燈' },
];

const CARD_META: Record<
  VerifyStatus,
  { border: string; text: string; iconColor: string; icon: string; label: string }
> = {
  red: {
    border: 'border-light-error',
    text: 'text-light-on-error-container',
    iconColor: 'text-light-error',
    icon: 'error',
    label: '紅燈・高度可疑',
  },
  yellow: {
    border: 'border-warning',
    text: 'text-on-warning-container',
    iconColor: 'text-warning',
    icon: 'warning',
    label: '黃燈・需要查證',
  },
  green: {
    border: 'border-success',
    text: 'text-on-success-container',
    iconColor: 'text-success',
    icon: 'check_circle',
    label: '綠燈・安全通過',
  },
};

export function VerifyHistoryScreen({
  history,
  onBack,
  onSelectRecord,
}: VerifyHistoryScreenProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered =
    filter === 'all'
      ? history
      : history.filter((item) => item.status === filter);

  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="查證紀錄" backLabel="返回影片查證" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section
          aria-label="篩選查證紀錄"
          className="rounded-lg bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-sm grid grid-cols-4 gap-gutter-xs"
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={active}
                className={`min-h-[48px] rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </section>

        <section
          aria-label="過去查證的影片"
          className="flex flex-col gap-gutter-md"
        >
          {filtered.length === 0 ? (
            <div className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-display-lg text-light-outline"
                aria-hidden="true"
              >
                history
              </span>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                這個分類目前還沒有查證紀錄喔。
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const meta = CARD_META[item.status];
              return (
                <article
                  key={item.id}
                  className={`rounded-xl bg-light-surface-container-lowest border-2 p-gutter-lg flex flex-col gap-gutter-md ${meta.border}`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-gutter-xs font-label text-label-md ${meta.text}`}
                    >
                      <span
                        className={`material-symbols-outlined material-symbols-filled text-title-lg shrink-0 ${meta.iconColor}`}
                        aria-hidden="true"
                      >
                        {meta.icon}
                      </span>
                      <span className="whitespace-nowrap">{meta.label}</span>
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {item.time}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {item.title}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRecord(item)}
                    className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <span
                      className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                      aria-hidden="true"
                    >
                      visibility
                    </span>
                    <span className="whitespace-nowrap">再看一次結果</span>
                  </button>
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
