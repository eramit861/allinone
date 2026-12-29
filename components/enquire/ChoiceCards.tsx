"use client";

type Choice = { label: string; value: string; detail?: string };

export function ChoiceCards({
  legend,
  name,
  value,
  options,
  onChange,
  error,
}: {
  legend: string;
  name: string;
  value: string;
  options: Choice[];
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <fieldset className="enquire-fieldset">
      <legend>{legend}</legend>
      <div className="enquire-cards" role="radiogroup" aria-label={legend}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`enquire-card${selected ? " is-selected" : ""}`}
              onClick={() => onChange(option.value)}
            >
              {selected ? (
                <span className="enquire-tick" aria-hidden="true">
                  ✓
                </span>
              ) : null}
              <span className="enquire-card-label">{option.label}</span>
              {option.detail ? <span className="enquire-card-detail">{option.detail}</span> : null}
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
