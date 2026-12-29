"use client";

export function StepperField({
  label,
  name,
  value,
  min,
  max,
  onChange,
  error,
  help,
  allowTyped = false,
}: {
  label: string;
  name: string;
  value: string;
  min: number;
  max: number;
  onChange: (value: string) => void;
  error?: string;
  help?: string | null;
  allowTyped?: boolean;
}) {
  const numeric = value === "" ? min : Number(value);

  function setNext(next: number) {
    const clamped = Math.max(min, Math.min(max, next));
    onChange(String(clamped));
  }

  return (
    <div className="enquire-fieldset enquire-stepper-field">
      <label className="enquire-label" htmlFor={name}>
        {label}
      </label>
      <div className="enquire-stepper">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => setNext(numeric - 1)}>
          −
        </button>
        {allowTyped ? (
          <input
            id={name}
            inputMode="numeric"
            value={value}
            onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
            onBlur={() => {
              if (value === "") {
                return;
              }
              setNext(Number(value));
            }}
          />
        ) : (
          <span id={name} aria-live="polite">
            {value === "" ? "—" : value}
          </span>
        )}
        <button type="button" aria-label={`Increase ${label}`} onClick={() => setNext((value === "" ? min - 1 : numeric) + 1)}>
          +
        </button>
      </div>
      {help ? <p className="enquire-help">{help}</p> : null}
      {error ? <p className="enquire-error">{error}</p> : null}
    </div>
  );
}
