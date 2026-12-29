"use client";

type Choice = { label: string; value: string };

export function ChipGroup({
  legend,
  name,
  values,
  options,
  multiple = false,
  onChange,
  error,
}: {
  legend: string;
  name: string;
  values: string[];
  options: Choice[];
  multiple?: boolean;
  onChange: (values: string[]) => void;
  error?: string;
}) {
  return (
    <fieldset className="enquire-fieldset">
      <legend>{legend}</legend>
      <div className="enquire-chips" role={multiple ? "group" : "radiogroup"} aria-label={legend}>
        {options.map((option) => {
          const selected = values.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={selected}
              className={`enquire-chip${selected ? " is-selected" : ""}`}
              onClick={() => {
                if (!multiple) {
                  onChange([option.value]);
                  return;
                }
                onChange(
                  selected ? values.filter((value) => value !== option.value) : [...values, option.value],
                );
              }}
            >
              {selected ? <span aria-hidden="true">✓ </span> : null}
              {option.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="enquire-error" id={`${name}-error`}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
