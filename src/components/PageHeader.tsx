interface PageHeaderProps {
  title: string;
  backLabel: string;
  onBack: () => void;
}

export function PageHeader({ title, backLabel, onBack }: PageHeaderProps) {
  return (
    <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center gap-gutter-md">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low shrink-0 transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
      >
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          arrow_back
        </span>
      </button>
      <h1 className="font-display text-display-lg-mobile text-light-on-surface truncate">
        {title}
      </h1>
    </header>
  );
}
