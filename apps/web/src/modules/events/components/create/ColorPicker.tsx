import { useTranslation } from "react-i18next";

const SWATCHES = [
  { color: "#D91E6E", name: "fuchsia" },
  { color: "#2346D1", name: "blue" },
  { color: "#1F7F5C", name: "green" },
  { color: "#6B35C9", name: "purple" },
  { color: "#B5452C", name: "terracotta" },
  { color: "#1F3B30", name: "bottleGreen" },
  { color: "#5A1B3C", name: "plum" },
  { color: "#12707F", name: "teal" },
] as const;

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

/** One color. The page works out the rest, so any choice can be read. */
export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const { t } = useTranslation();
  const current = value.toUpperCase();

  return (
    <div className="colors" role="group" aria-labelledby="color-label">
      <span className="field__label" id="color-label">
        {t("create.color")}
      </span>
      <div className="colors__options">
        {SWATCHES.map(({ color, name }) => (
          <button
            key={color}
            className="colors__swatch"
            type="button"
            style={{ backgroundColor: color }}
            aria-label={t(`create.colors.${name}`)}
            aria-pressed={current === color}
            onClick={() => onChange(color)}
          />
        ))}
        <label className="colors__custom">
          <input type="color" value={value.toLowerCase()} onChange={(e) => onChange(e.target.value.toUpperCase())} />
          {t("create.otherColor")}
        </label>
      </div>
    </div>
  );
}
