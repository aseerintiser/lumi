type Rule = { allow: boolean; path: string };

const matches = (rule: string, path: string) => {
  const end = rule.endsWith("$");
  const pattern = (end ? rule.slice(0, -1) : rule)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${end ? "$" : ""}`).test(path);
};

/**
 * Reads a robots.txt file and says whether our program may open a path.
 * The longest matching rule wins, and "allow" wins a draw (RFC 9309).
 */
export function mayRead(robots: string, path: string, agent: string) {
  const groups = new Map<string, Rule[]>();
  let names: string[] = [];
  let readingNames = false;

  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = /^\s*([\w-]+)\s*:\s*(.*?)\s*(?:#.*)?$/.exec(line) ?? [];
    if (!key) continue;
    const field = key.toLowerCase();
    if (field === "user-agent") {
      if (!readingNames) names = [];
      names.push(value!.toLowerCase());
      readingNames = true;
      groups.set(names.at(-1)!, groups.get(names.at(-1)!) ?? []);
    } else if (field === "allow" || field === "disallow") {
      readingNames = false;
      if (value) for (const name of names) groups.get(name)!.push({ allow: field === "allow", path: value });
    }
  }

  const rules = groups.get(agent.toLowerCase()) ?? groups.get("*") ?? [];
  const best = rules
    .filter((rule) => matches(rule.path, path))
    .sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
  return best?.allow ?? true;
}
