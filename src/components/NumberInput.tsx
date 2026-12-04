import {useEffect, useState} from "react";

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  fallback?: number;
  className?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = Infinity,
  step,
  fallback,
  className,
  id,
  disabled,
  "aria-label": ariaLabel,
}: NumberInputProps) {
  const [text, setText] = useState(String(value));

  // Sinkron kalau nilai dari luar berubah
  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commit = () => {
    const parsed = Number(text);
    const next =
      text.trim() === "" || Number.isNaN(parsed)
        ? (fallback ?? min)
        : Math.min(max, Math.max(min, parsed));
    setText(String(next));
    onChange(next);
  };

  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      aria-label={ariaLabel}
      disabled={disabled}
      value={text}
      min={min}
      max={Number.isFinite(max) ? max : undefined}
      step={step}
      className={className}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw); // boleh kosong saat mengetik
        const n = Number(raw);
        if (raw !== "" && !Number.isNaN(n) && n >= min && n <= max) {
          onChange(n); // update langsung hanya kalau sudah valid
        }
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
      }}
    />
  );
}
