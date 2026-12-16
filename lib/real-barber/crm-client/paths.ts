export function joinApiPath(prefix: string | undefined, segment: string): string {
  const seg = segment.replace(/^\//, "");
  const pre = (prefix ?? "").replace(/^\/|\/$/g, "");
  return pre ? `${pre}/${seg}` : seg;
}