export const siteConfig = {
  brandName: "Sevrion Services",
  legalName: "Sevrion Services",
  tagline: "Home and office services in Chandigarh, Mohali and Panchkula",
  phoneDisplay: "+91-7696480445",
  phoneTel: "+91-7696480445",
  whatsappDisplay: "+91-7696480445",
  whatsappNumber: "+91-7696480445",
  email: "info@sevrionservices.com",
  address:
    "5th Floor, Jubilee walk, Office no 546, Sector 70, Sahibzada Ajit Singh Nagar, Punjab 160071",
  streetAddress: "5th Floor, Jubilee walk, Office no 546, Sector 70",
  addressLocality: "Sahibzada Ajit Singh Nagar",
  addressRegion: "Punjab",
  postalCode: "160071",
  hours: "Monday to Saturday 9:00 am to 6:00 pm",
  hoursClosed: "Sunday closed",
  openingHours: "Mo-Sa 09:00-18:00",
  areas: ["Chandigarh", "Mohali", "Panchkula"] as const,
  serviceAreas: ["Chandigarh", "Mohali", "Kharar", "Panchkula", "Zirakpur"] as const,
  primaryArea: "Chandigarh",
  siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
};

export type AreaName = (typeof siteConfig.areas)[number];

export function normalizeSiteUrl(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return "http://localhost:3000";
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isPlaceholder(value: string) {
  return value.includes("[") && value.includes("]");
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function telHref() {
  const digits = digitsOnly(siteConfig.phoneTel);
  return digits ? `tel:+${digits.startsWith("91") ? digits : `91${digits}`}` : "/contact";
}

export function whatsappHref(serviceName?: string) {
  const digits = digitsOnly(siteConfig.whatsappNumber);
  const service = serviceName ? ` for ${serviceName}` : "";
  const text = `Hello ${siteConfig.brandName}, I would like to discuss my requirement${service} in ${areaPhrase("or")}.`;
  if (!digits) {
    return `/contact?service=${encodeURIComponent(serviceName ?? "")}`;
  }
  const phone = digits.startsWith("91") ? digits : `91${digits}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function areaList() {
  return siteConfig.areas.join(", ");
}

export function areaPhrase(joiner: "and" | "or" = "and") {
  const areas = [...siteConfig.areas];
  const last = areas.pop();
  return `${areas.join(", ")} ${joiner} ${last}`;
}
