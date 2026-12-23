import { useLayoutEffect, useReducer, useRef, type ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200";

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export default function FormField({
  label,
  hint,
  className = "",
  children,
}: FieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-brand-800">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs text-slate-500">{hint}</span>
      )}
    </label>
  );
}

interface NumberInputProps {
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  step?: number;
  placeholder?: string;
}

export function NumberInput({
  value,
  onChange,
  suffix,
  step = 1,
  placeholder,
}: NumberInputProps) {
  return (
    <div className="relative">
      <input
        type="number"
        min={0}
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} ${suffix ? "pr-10" : ""}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
          {suffix}
        </span>
      )}
    </div>
  );
}

export const MAX_MONEY_DIGITS = 12;

/** "1500000" -> "1.500.000" (không phụ thuộc locale trình duyệt) */
export const formatDigits = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const onlyDigits = (s: string) => s.replace(/\D/g, "");

interface MoneyInputProps {
  /** Chuỗi chỉ gồm chữ số, ví dụ "1500000" ("" nếu để trống) */
  value: string;
  onChange: (digits: string) => void;
  suffix?: string;
  placeholder?: string;
}

export function MoneyInput({
  value,
  onChange,
  suffix = "₫",
  placeholder = "0",
}: MoneyInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const digitsBeforeCaret = useRef<number | null>(null);
  const skipSeparator = useRef(false);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const display = formatDigits(value);

  // Sau khi thêm/bớt dấu ".", đặt lại con trỏ đúng vị trí số đang gõ
  useLayoutEffect(() => {
    const el = ref.current;
    const n = digitsBeforeCaret.current;
    const skip = skipSeparator.current;
    digitsBeforeCaret.current = null;
    skipSeparator.current = false;
    if (!el || n == null || document.activeElement !== el) return;
    let pos = 0;
    let seen = 0;
    while (pos < display.length && seen < n) {
      if (/\d/.test(display[pos])) seen++;
      pos++;
    }
    // Delete trúng dấu "." (số không đổi) thì nhảy qua dấu để lần sau xóa được số
    if (skip) while (pos < display.length && !/\d/.test(display[pos])) pos++;
    el.setSelectionRange(pos, pos);
  });

  return (
    <div className="relative">
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={display}
        placeholder={placeholder}
        onChange={(e) => {
          const el = e.target;
          const caret = el.selectionStart ?? el.value.length;
          digitsBeforeCaret.current = onlyDigits(
            el.value.slice(0, caret),
          ).length;
          const next = onlyDigits(el.value)
            .replace(/^0+(?=\d)/, "")
            .slice(0, MAX_MONEY_DIGITS);
          const inputType = (e.nativeEvent as InputEvent).inputType;
          skipSeparator.current =
            inputType === "deleteContentForward" && next === value;
          onChange(next);
          rerender(); // buộc vẽ lại để đặt con trỏ, kể cả khi chỉ xóa dấu "."
        }}
        className={`${inputClass} ${suffix ? "pr-10" : ""}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
          {suffix}
        </span>
      )}
    </div>
  );
}
