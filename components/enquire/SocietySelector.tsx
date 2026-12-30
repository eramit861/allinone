"use client";

import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { AddressDraft, SocietyHit, emptyAddress, parseUnitAddressLine, unitAddressLine } from "@/lib/society";

type Props = {
  legend: string;
  city: string;
  service: string;
  value: AddressDraft;
  onChange: (value: AddressDraft) => void;
};

export function SocietySelector({ legend, city, service, value, onChange }: Props) {
  const listId = useId();
  const missingId = useId();
  const [query, setQuery] = useState(value.kind === "society" ? value.society_name : "");
  const [unitLine, setUnitLine] = useState(unitAddressLine(value));
  const [hits, setHits] = useState<SocietyHit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const unlisted = value.kind === "unlisted";
  const searchEnabled = Boolean(city) && !unlisted;

  useEffect(() => {
    if (!searchEnabled) {
      return;
    }

    const controller = new AbortController();
    const handle = window.setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({ city, q: query, service });
      fetch(`/api/societies?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          const data = await response.json();
          setHits(data.societies ?? []);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          setHits([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      window.clearTimeout(handle);
      controller.abort();
    };
  }, [city, query, service, searchEnabled]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  function choose(hit: SocietyHit) {
    onChange({
      ...value,
      kind: "society",
      society_id: hit.id,
      society_name: hit.name,
      sector: hit.sector_or_area ?? "",
      served: hit.served,
    });
    setQuery(hit.name);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(hits.length - 1, current + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(0, current - 1));
    }
    if (event.key === "Enter" && hits[active]) {
      event.preventDefault();
      choose(hits[active]);
    }
    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <fieldset className="enquire-fieldset enquire-society">
      <legend className="enquire-society-legend">
        <span>{legend}</span>
        <label className="enquire-check enquire-society-missing" htmlFor={missingId}>
          <input
            id={missingId}
            type="checkbox"
            checked={unlisted}
            disabled={!city}
            onChange={(event) => {
              setQuery("");
              setOpen(false);
              onChange({
                ...emptyAddress(),
                kind: event.target.checked ? "unlisted" : "",
                ...parseUnitAddressLine(unitLine),
              });
            }}
          />
          <span>My society is not listed</span>
        </label>
      </legend>
      {!city ? <p className="enquire-help">Choose the city first, then search by society, sector, or phase.</p> : null}

      {!unlisted ? (
        <div className="enquire-society-search" ref={wrapRef}>
          <label className="enquire-label">
            Society, sector, or phase
            <input
              className="enquire-input"
              type="search"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={open && hits[active] ? `${listId}-${hits[active].id}` : undefined}
              value={query}
              disabled={!city}
              placeholder="Homeland Heights, Sector 70, or Phase 7"
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
                setActive(0);
                if (value.kind === "society") {
                  onChange({
                    ...emptyAddress(),
                    ...parseUnitAddressLine(unitLine),
                  });
                }
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
            />
          </label>
          {open && city ? (
            <ul className="enquire-society-list" id={listId} role="listbox">
              {loading ? <li className="enquire-help">Searching...</li> : null}
              {!loading && hits.length === 0 ? <li className="enquire-help">No matching society. You can still continue.</li> : null}
              {(searchEnabled ? hits : []).map((hit, index) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    id={`${listId}-${hit.id}`}
                    role="option"
                    aria-selected={value.society_id === hit.id}
                    className={`enquire-society-option${index === active ? " is-active" : ""}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(hit)}
                  >
                    <strong>{hit.name}</strong>
                    <span>
                      {hit.sector_or_area ? `${hit.sector_or_area}, ` : ""}
                      {hit.city}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <>
          <label className="enquire-label">
            Society name
            <input
              className="enquire-input"
              value={value.society_name}
              disabled={!city}
              onChange={(event) => onChange({ ...value, society_name: event.target.value })}
            />
          </label>
          <label className="enquire-label">
            Sector or phase
            <input
              className="enquire-input"
              value={value.sector}
              disabled={!city}
              onChange={(event) => onChange({ ...value, sector: event.target.value })}
            />
          </label>
        </>
      )}

      <label className="enquire-label">
        House / Flat number, Tower, Floor
        <input
          className="enquire-input"
          value={unitLine}
          disabled={!city}
          placeholder="1204, B, 12"
          onChange={(event) => {
            const next = event.target.value;
            setUnitLine(next);
            onChange({ ...value, ...parseUnitAddressLine(next) });
          }}
        />
      </label>
      <p className="enquire-help">If you have a tower or floor, separate them with commas.</p>

      {value.kind === "society" && value.served === false ? (
        <p className="enquire-help">We will confirm whether this society is covered for this service.</p>
      ) : null}
      {value.kind === "society" && value.served === true ? (
        <p className="enquire-help">This society is marked as served for this service.</p>
      ) : null}
    </fieldset>
  );
}
