"use client";

import { upcomingOpenDays } from "@/lib/enquireFlow";

export function DateStrip({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const days = upcomingOpenDays(10);

  return (
    <fieldset className="enquire-fieldset">
      <legend>{label}</legend>
      <div className="enquire-dates" role="radiogroup" aria-label={label}>
        {days.map((day) => {
          const selected = value === day.value;
          return (
            <button
              key={day.value}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`enquire-date${selected ? " is-selected" : ""}`}
              onClick={() => onChange(day.value)}
            >
              <span>{day.weekday}</span>
              <strong>{day.day}</strong>
            </button>
          );
        })}
      </div>
      <p className="enquire-help">Sunday is closed. These are the next open days.</p>
      {error ? <p className="enquire-error">{error}</p> : null}
    </fieldset>
  );
}
