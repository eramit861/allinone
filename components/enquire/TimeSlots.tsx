"use client";

import { TIME_SLOTS } from "@/lib/enquireFlow";

export function TimeSlots({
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
  return (
    <fieldset className="enquire-fieldset">
      <legend>{label}</legend>
      <div className="enquire-chips" role="radiogroup" aria-label={label}>
        {TIME_SLOTS.map((slot) => {
          const selected = value === slot.value;
          return (
            <button
              key={slot.value}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`enquire-chip${selected ? " is-selected" : ""}`}
              onClick={() => onChange(slot.value)}
            >
              {slot.label}
            </button>
          );
        })}
      </div>
      <p className="enquire-help">Suggested times, Monday to Saturday, 9:00 am to 6:00 pm.</p>
      {error ? <p className="enquire-error">{error}</p> : null}
    </fieldset>
  );
}
