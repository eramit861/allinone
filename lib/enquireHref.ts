export function enquireHref(serviceSlug?: string) {
  return serviceSlug ? `/enquire/${serviceSlug}` : "/enquire";
}
