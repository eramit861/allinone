"use client";

import { Estimate, formatMinutes, rupees } from "@/lib/enquireFlow";

export function EstimatePanel({
  estimate,
  loading,
  error,
  expanded,
  onToggle,
  onRemove,
  addressLines = [],
}: {
  estimate: Estimate | null;
  loading: boolean;
  error: string;
  expanded: boolean;
  onToggle: () => void;
  onRemove: (lineName: string) => void;
  addressLines?: string[];
}) {
  const price = estimate?.prices_visible
    ? estimate.billing === "monthly"
      ? `${rupees(estimate.monthly_min_paise)} to ${rupees(estimate.monthly_max_paise)} per month`
      : `${rupees(estimate.one_time_min_paise)} to ${rupees(estimate.one_time_max_paise)}`
    : "We'll confirm your price";

  return (
    <aside className={`enquire-estimate${expanded ? " is-open" : ""}`} aria-live="polite">
      <button type="button" className="enquire-estimate-toggle" aria-expanded={expanded} onClick={onToggle}>
        <span>Estimate</span>
        <strong>{loading ? "Updating..." : price}</strong>
      </button>
      <div className="enquire-estimate-body">
        <h2>Your estimate</h2>
        {addressLines.length > 0 ? (
          <div className="enquire-address-summary">
            <strong>Address</strong>
            {addressLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        ) : null}
        {error ? <p className="enquire-error">{error}</p> : null}
        {!estimate && !loading ? <p className="enquire-help">Answer a few questions to see time and selected work.</p> : null}
        {estimate ? (
          <>
            <p className="enquire-price">{price}</p>
            {estimate.prices_visible && estimate.billing === "monthly" && estimate.one_time_min_paise ? (
              <p className="enquire-help">
                One-time range {rupees(estimate.one_time_min_paise)} to {rupees(estimate.one_time_max_paise)}
              </p>
            ) : null}
            <p>
              Time: {formatMinutes(estimate.minutes_min)} to {formatMinutes(estimate.minutes_max)}
              {estimate.billing === "monthly" ? " per visit or day" : ""}
            </p>
            <ul className="enquire-lines">
              {estimate.lines.map((line) => (
                <li key={`${line.name}-${line.quantity}`}>
                  <span>
                    <strong>{line.name}</strong>
                    <span className="enquire-help">
                      {line.quantity} {line.unit}
                    </span>
                  </span>
                  <button type="button" className="enquire-remove" onClick={() => onRemove(line.name)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <p className="enquire-help">{estimate.quote_note}</p>
          </>
        ) : null}
      </div>
    </aside>
  );
}
