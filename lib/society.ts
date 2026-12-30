export const SERVICE_CITIES = ["Chandigarh", "Mohali", "Kharar", "Panchkula", "Zirakpur"] as const;

export type AddressKind = "" | "society" | "independent_house" | "unlisted";

export type AddressDraft = {
  kind: AddressKind;
  society_id: number | null;
  society_name: string;
  sector: string;
  tower: string;
  flat_number: string;
  floor: string;
  served: boolean | null;
};

export type SocietyHit = {
  id: number;
  name: string;
  sector_or_area: string | null;
  city: string;
  status: string;
  served: boolean;
};

export function emptyAddress(): AddressDraft {
  return {
    kind: "",
    society_id: null,
    society_name: "",
    sector: "",
    tower: "",
    flat_number: "",
    floor: "",
    served: null,
  };
}

export function addressPayload(draft: AddressDraft, prefix = "") {
  return {
    [`${prefix}address_kind`]: draft.kind || undefined,
    [`${prefix}society_id`]: draft.kind === "society" ? draft.society_id : undefined,
    [`${prefix}tower`]: draft.tower || undefined,
    [`${prefix}flat_number`]: draft.flat_number || undefined,
    [`${prefix}floor`]: draft.floor || undefined,
    [`${prefix}unlisted_society_name`]: draft.kind === "unlisted" ? draft.society_name : undefined,
    [`${prefix}unlisted_sector`]: draft.sector || undefined,
  };
}

export function placeSectorLabel(sector: string, societyName = "") {
  const value = sector.trim();
  if (!value) {
    return "";
  }
  if (/^(sector|phase|mdc)\b/i.test(value)) {
    return value;
  }
  if (/^(sector|phase)\b/i.test(societyName.trim())) {
    return societyName.trim();
  }
  if (/^\d+[a-z]?$/i.test(value) || /^\d+\s*[-,&]\s*\d+/.test(value)) {
    return `Sector ${value}`;
  }
  return value;
}

export function unitAddressLine(draft: Pick<AddressDraft, "flat_number" | "tower" | "floor">) {
  return [draft.flat_number, draft.tower, draft.floor].map((part) => part.trim()).filter(Boolean).join(", ");
}

export function parseUnitAddressLine(value: string) {
  const parts = value.split(",").map((part) => part.trim());
  return {
    flat_number: parts[0] ?? "",
    tower: parts[1] ?? "",
    floor: parts.slice(2).join(", "),
  };
}

export function addressSummary(draft: AddressDraft, city: string) {
  const parts: string[] = [];
  if (draft.flat_number.trim()) {
    parts.push(`${draft.kind === "independent_house" ? "House" : "Flat"} ${draft.flat_number.trim()}`);
  }
  if (draft.floor.trim()) {
    parts.push(`Floor ${draft.floor.trim()}`);
  }
  if (draft.kind !== "independent_house" && draft.tower.trim()) {
    parts.push(`Tower ${draft.tower.trim()}`);
  }
  if (draft.kind !== "independent_house" && draft.society_name.trim()) {
    parts.push(draft.society_name.trim());
  }
  const sectorLabel = placeSectorLabel(draft.sector, draft.society_name);
  if (sectorLabel && sectorLabel !== draft.society_name.trim()) {
    parts.push(sectorLabel);
  }
  if (city.trim()) {
    parts.push(city.trim());
  }
  return parts.join(", ");
}

export function withServiceCities(options: { label: string; value: string }[]) {
  const next = [...options];
  SERVICE_CITIES.forEach((city) => {
    if (!next.some((option) => option.value === city)) {
      next.push({ label: city, value: city });
    }
  });
  return next;
}
