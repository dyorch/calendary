import { COVER_TYPES } from "@calendary/shared";

interface PhotoButtonProps {
  label: string;
  disabled?: boolean;
  onPick: (file: File) => void;
}

/** File picker dressed as a button. */
export function PhotoButton({ label, disabled, onPick }: PhotoButtonProps) {
  return (
    <label className="btn btn--primary photo-button">
      {label}
      <input
        className="photo-button__input"
        type="file"
        accept={COVER_TYPES.join(",")}
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Clearing it lets the same file be picked again.
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
    </label>
  );
}
