/** Minimal robots.txt check: is `path` allowed for `*` (longest matching rule wins)? */
export function isAllowed(robotsTxt: string, path: string): boolean {
  let applies = false;
  const rules: { allow: boolean; pattern: string }[] = [];
  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === "user-agent") applies = val === "*";
    else if (applies && (key === "allow" || key === "disallow") && val) rules.push({ allow: key === "allow", pattern: val });
  }
  let best: { allow: boolean; len: number } | null = null;
  for (const r of rules) {
    if (path.startsWith(r.pattern.replace(/\*$/, "")) && (!best || r.pattern.length > best.len))
      best = { allow: r.allow, len: r.pattern.length };
  }
  return best ? best.allow : true;
}
