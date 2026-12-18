/**
 * Developer jargon the site must not use (feature 010): WR's readers are business owners.
 * "MCP" is allowed on purpose (the Juntos roadmap item), and so are "IA"/"AI".
 */
export const JARGON =
  /full[\s-]?stack|\bdeploy|\bstack\b|app\.ts|testes passando|tests passing|em produção|in production|anos de experiência|years of experience|\bsquads?\b|\b(?:PHP|Laravel|React|Docker|WordPress)\b/iu

/** Every string in a dictionary except internal ids (e.g. the 'full-stack' service id, which picks an icon). */
export function copyStrings(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return key === 'id' ? [] : [value]
  if (Array.isArray(value)) return value.flatMap((item) => copyStrings(item))
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => copyStrings(v, k))
  return []
}
