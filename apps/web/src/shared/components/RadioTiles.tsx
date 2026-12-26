import type { CSSProperties, ReactNode } from "react";

export interface RadioOption<T extends string> {
  value: T;
  content: ReactNode;
  className?: string;
  style?: CSSProperties;
}

interface RadioTilesProps<T extends string> {
  /** Id of the heading that names the group. */
  labelledBy: string;
  name: string;
  className: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
}

/** Radio buttons that look like cards. Arrow keys work because they are real. */
export function RadioTiles<T extends string>({
  labelledBy,
  name,
  className,
  value,
  options,
  onChange,
}: RadioTilesProps<T>) {
  return (
    <div className={className} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((option) => (
        <label
          key={option.value}
          className={["tile", option.className].filter(Boolean).join(" ")}
          style={option.style}
        >
          <input
            className="visually-hidden"
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.content}
        </label>
      ))}
    </div>
  );
}
