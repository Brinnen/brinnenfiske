"use client";

import { useState } from "react";

type Props = {
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals?: number;
  defaultValue?: number | null;
  name?: string;
};

function formatValue(value: number, decimals: number) {
  return decimals > 0
    ? value.toFixed(decimals).replace(".", ",")
    : String(Math.round(value));
}

function midValue(min: number, max: number, step: number, decimals: number) {
  const mid = Math.round(((min + max) / 2) / step) * step;
  return Number(mid.toFixed(decimals));
}

export function NumberSlider({
  min,
  max,
  step,
  unit,
  decimals = step < 1 ? 1 : 0,
  defaultValue,
  name = "answer_number",
}: Props) {
  const initial =
    defaultValue != null && !Number.isNaN(Number(defaultValue))
      ? Math.min(max, Math.max(min, Number(defaultValue)))
      : midValue(min, max, step, decimals);

  const [value, setValue] = useState(initial);

  return (
    <div className="w-full space-y-3">
      <input type="hidden" name={name} value={value} />
      <div className="flex items-end justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight text-brand-deep">
          {formatValue(value, decimals)}
          <span className="ml-1 text-base font-medium text-muted">{unit}</span>
        </p>
        <p className="text-xs text-muted">
          {formatValue(min, decimals)}–{formatValue(max, decimals)} {unit}
        </p>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-[var(--brand)]"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
      />
    </div>
  );
}
