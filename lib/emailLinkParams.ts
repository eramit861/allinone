export function emailLinkParam(params: URLSearchParams, key: string) {
  return params.get(key) ?? params.get(`amp;${key}`) ?? "";
}
