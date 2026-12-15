export function joinApiPath(prefix, segment) {
    const seg = segment.replace(/^\//, "");
    const pre = (prefix ?? "").replace(/^\/|\/$/g, "");
    return pre ? `${pre}/${seg}` : seg;
}
