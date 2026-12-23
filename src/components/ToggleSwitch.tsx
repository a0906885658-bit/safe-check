interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}

export function ToggleSwitch({ checked, onChange, ariaLabel }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`w-16 h-10 rounded-full p-1 flex items-center transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary ${
        checked ? 'bg-light-primary justify-end' : 'bg-light-outline justify-start'
      }`}
    >
      <span className="w-8 h-8 rounded-full bg-light-on-primary shadow-sm transition-transform duration-150" />
    </button>
  );
}
