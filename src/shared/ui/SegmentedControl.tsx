interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  /** Shown after the label, e.g. a "New" tag. */
  labelExtra?: React.ReactNode;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  /** Buttons per row; all in one row by default. */
  columns?: number;
}

/** A row of buttons where exactly one is selected (e.g. Top | Bottom). */
export default function SegmentedControl<T extends string>({
  label,
  labelExtra,
  value,
  options,
  onChange,
  columns,
}: SegmentedControlProps<T>) {
  return (
    <div className="segmented-control" role="radiogroup" aria-label={label}>
      <span className="segmented-control-label">
        {label}
        {labelExtra}
      </span>
      <div
        className="segmented-control-buttons"
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            tabIndex={value === option.value ? 0 : -1}
            onKeyDown={(event) => {
              let next = index;
              if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % options.length;
              else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + options.length - 1) % options.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = options.length - 1;
              else return;
              event.preventDefault();
              onChange(options[next].value);
              const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button");
              buttons?.[next]?.focus();
            }}
            className={`segmented-control-btn${value === option.value ? " is-active" : ""}`}
            onClick={() => onChange(option.value)}
          >
            {option.icon && <span className="inspector-option-icon" aria-hidden="true">{option.icon}</span>}
            <span className="inspector-option-label">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
