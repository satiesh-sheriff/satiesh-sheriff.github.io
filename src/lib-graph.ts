import data from "./data/work.json";

export type TagType = "tool" | "problem" | "industry" | "who";
export interface Item {
  id: string; title: string; kind: "repo" | "work"; when?: string; client: string; headline: string;
  problem: string; before?: string; did: string[]; after: string; why?: string; open?: string; result?: string;
  tools: string[]; problems: string[]; industry: string[]; who: string[];
}
export interface GNode { id: string; label: string; type: "item" | TagType; degree: number; item?: Item }
export interface GLink { source: string; target: string }

const FIELDS: [keyof Item, TagType][] = [["tools", "tool"], ["problems", "problem"], ["industry", "industry"], ["who", "who"]];

export function buildGraph() {
  const items = data.items as Item[];
  const nodes = new Map<string, GNode>();
  const links: GLink[] = [];
  for (const it of items) nodes.set(it.id, { id: it.id, label: it.title, type: "item", degree: 0, item: it });
  for (const it of items) {
    for (const [field, type] of FIELDS) {
      for (const tag of (it[field] as string[]) ?? []) {
        const id = `${type}:${tag}`;
        if (!nodes.has(id)) nodes.set(id, { id, label: tag, type, degree: 0 });
        links.push({ source: it.id, target: id });
        nodes.get(id)!.degree++;
        nodes.get(it.id)!.degree++;
      }
    }
  }
  return { items, nodes: [...nodes.values()], links };
}
