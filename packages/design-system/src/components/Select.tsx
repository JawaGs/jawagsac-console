import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
}

export interface SelectProps<V extends string = string> {
  label: ReactNode;
  options: ReadonlyArray<SelectOption<V>>;
  value: V;
  onChange: (value: V) => void;
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * Select-only combobox following the WAI-ARIA Authoring Practices pattern:
 * focus stays on the combobox and the highlighted option is exposed through
 * aria-activedescendant.
 *
 * Closed: ArrowDown/ArrowUp/Enter/Space open it; Home/End open on the first/last option.
 * Open: arrows, Home/End move; Enter/Space pick; Escape closes without changing;
 * Tab picks the highlighted option and moves on. Typing a letter jumps to the
 * next option starting with it.
 */
export function Select<V extends string = string>({
  label,
  options,
  value,
  onChange,
  hideLabel,
  disabled,
  id,
  className,
}: SelectProps<V>) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const typeahead = useRef({ text: "", timer: 0 });

  // Keep the highlighted option visible in long lists.
  useEffect(() => {
    if (open) document.getElementById(optionId(activeIndex))?.scrollIntoView?.({ block: "nearest" });
  });

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const pick = (index: number) => {
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
    setOpen(false);
  };

  const matchTypeahead = (char: string) => {
    const state = typeahead.current;
    window.clearTimeout(state.timer);
    state.text += char.toLowerCase();
    state.timer = window.setTimeout(() => (state.text = ""), 500);
    // Repeating the same letter cycles through the options that start with it.
    const repeated = state.text.split("").every((c) => c === state.text[0]);
    const search = repeated ? state.text[0]! : state.text;
    const start = open ? activeIndex : selectedIndex;
    const ordered = [...options.slice(start + 1), ...options.slice(0, start + 1)];
    const match = ordered.find((option) => option.label.toLowerCase().startsWith(search));
    return match ? options.indexOf(match) : -1;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const last = options.length - 1;
    const { key } = event;

    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
        event.preventDefault();
        openAt(selectedIndex);
      } else if (key === "Home") {
        event.preventDefault();
        openAt(0);
      } else if (key === "End") {
        event.preventDefault();
        openAt(last);
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const index = matchTypeahead(key);
        if (index >= 0) openAt(index);
      }
      return;
    }

    switch (key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (event.altKey) pick(activeIndex);
        else setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        pick(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        pick(activeIndex);
        break;
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const index = matchTypeahead(key);
          if (index >= 0) setActiveIndex(index);
        }
    }
  };

  const selected = options[selectedIndex];

  return (
    <div className={cx("relative flex flex-col gap-1.5", className)}>
      <span id={labelId} className={cx("text-sm font-medium text-text", hideLabel && "sr-only")}>
        {label}
      </span>
      <div
        id={baseId}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && (open ? setOpen(false) : openAt(selectedIndex))}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={cx(
          "flex h-10 cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 text-sm text-text",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="truncate">{selected?.label}</span>
        <span aria-hidden="true" className="text-muted">
          ▾
        </span>
      </div>
      <ul
        id={listboxId}
        role="listbox"
        aria-labelledby={labelId}
        hidden={!open}
        // Keep focus on the combobox when an option is clicked.
        onMouseDown={(event) => event.preventDefault()}
        className="absolute top-full z-10 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-surface py-1 shadow-lg"
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={option.value === value}
            onClick={() => pick(index)}
            onMouseMove={() => setActiveIndex(index)}
            className={cx(
              "cursor-pointer px-3 py-2 text-sm text-text",
              index === activeIndex && "bg-surface-raised",
              option.value === value && "font-semibold",
            )}
          >
            {option.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
