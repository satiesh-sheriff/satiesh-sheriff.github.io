import * as d3 from "d3";

type Type = "item" | "tool" | "problem" | "industry" | "who";
interface Item {
  id: string; title: string; kind: string; when?: string; client: string; headline: string; problem: string; result?: string;
  tools: string[]; problems: string[]; industry: string[]; who: string[];
}
interface N extends d3.SimulationNodeDatum { id: string; label: string; type: Type; degree: number; item?: Item }
interface L extends d3.SimulationLinkDatum<N> { source: string | N; target: string | N }

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const TYPE_LABEL: Record<Type, string> = { item: "Work", tool: "Tool", problem: "Problem", industry: "Industry", who: "Who it helped" };

export function mountGraph(data: { nodes: N[]; links: L[] }) {
  const host = document.getElementById("graph")!;
  const panel = document.getElementById("panel")!;
  const search = document.getElementById("g-search") as HTMLInputElement;
  const intro = panel.innerHTML;

  const color: Record<Type, string> = {
    item: css("--c-item"), tool: css("--c-tool"), problem: css("--c-problem"),
    industry: css("--c-industry"), who: css("--c-who"),
  };
  const radius = (n: N) => (n.type === "item" ? 4.5 + Math.sqrt(n.degree) * 0.6 : 3 + Math.sqrt(n.degree) * 2.1);

  const nodes = data.nodes.map((n) => ({ ...n }));
  const links = data.links.map((l) => ({ ...l }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const nbrs = new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set([n.id])]));
  for (const l of links) {
    nbrs.get(l.source as string)!.add(l.target as string);
    nbrs.get(l.target as string)!.add(l.source as string);
  }

  const width = () => host.clientWidth;
  const height = () => host.clientHeight;

  const svg = d3.select(host).append("svg").attr("width", "100%").attr("height", "100%");
  const root = svg.append("g");
  const linkSel = root.append("g").attr("stroke", "#b9b1a0").attr("stroke-opacity", 0.45)
    .selectAll("line").data(links).join("line").attr("stroke-width", 0.8);
  const nodeSel = root.append("g").selectAll<SVGGElement, N>("g").data(nodes).join("g").attr("class", "node")
    .style("cursor", "pointer");
  nodeSel.append("circle")
    .attr("r", radius)
    .attr("fill", (d) => color[d.type])
    .attr("stroke", "#faf8f2").attr("stroke-width", 1.4);
  const labelSel = nodeSel.append("text")
    .text((d) => d.label)
    .attr("x", (d) => radius(d) + 3).attr("y", 3.5)
    .attr("font-family", "Familjen Grotesk, system-ui, sans-serif")
    .attr("font-size", (d) => (d.type === "item" ? 10.5 : 11.5))
    .attr("font-weight", (d) => (d.type === "item" ? 400 : 600))
    .attr("fill", (d) => (d.type === "item" ? "#4a453d" : color[d.type]))
    .attr("paint-order", "stroke").attr("stroke", "#faf8f2").attr("stroke-width", 3)
    .style("pointer-events", "none");

  const sim = d3.forceSimulation<N>(nodes)
    .force("link", d3.forceLink<N, L>(links).id((d) => d.id).distance((l) => {
      const t = (l.target as N);
      return 34 + Math.sqrt(t.degree) * 6;
    }).strength(0.35))
    .force("charge", d3.forceManyBody<N>().strength((d) => (d.type === "item" ? -55 : -90 - d.degree * 6)))
    .force("collide", d3.forceCollide<N>((d) => radius(d) + 4))
    .force("x", d3.forceX(0).strength(0.045))
    .force("y", d3.forceY(0).strength(0.06));

  // ---- state: hidden types, hover, focus, search
  const hidden = new Set<Type>();
  let hover: string | null = null;
  let focus: string | null = null;
  let query = "";
  let k = 1;
  const zoom = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 4]).on("zoom", (e) => {
    root.attr("transform", e.transform.toString());
    k = e.transform.k;
    paintLabels();
  });
  svg.call(zoom as any);
  const center = () => svg.call(zoom.transform as any, d3.zoomIdentity.translate(width() / 2, height() / 2).scale(width() < 600 ? 0.55 : 0.85));
  center();

  sim.on("tick", () => {
    linkSel
      .attr("x1", (d) => (d.source as N).x!).attr("y1", (d) => (d.source as N).y!)
      .attr("x2", (d) => (d.target as N).x!).attr("y2", (d) => (d.target as N).y!);
    nodeSel.attr("transform", (d) => `translate(${d.x},${d.y})`);
  });

  nodeSel.call(d3.drag<SVGGElement, N>()
    .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y; })
    .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
    .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }) as any);


  const visible = (n: N) => n.type === "item" || !hidden.has(n.type);
  const matches = (n: N) => !query || n.label.toLowerCase().includes(query) ||
    (n.item && (n.item.headline + " " + n.item.problem + " " + n.item.client).toLowerCase().includes(query));

  function paint() {
    const active = hover ?? focus;
    const lit = active ? nbrs.get(active)! : null;
    nodeSel.style("display", (d) => (visible(d) ? null : "none"))
      .attr("opacity", (d) => {
        if (lit) return lit.has(d.id) ? 1 : 0.12;
        if (query) return matches(d) ? 1 : 0.15;
        return 1;
      });
    linkSel.style("display", (d) => (visible(d.source as N) && visible(d.target as N) ? null : "none"))
      .attr("stroke-opacity", (d) => {
        if (!lit) return query ? 0.12 : 0.45;
        const s = (d.source as N).id, t = (d.target as N).id;
        return s === active || t === active ? 0.9 : 0.05;
      })
      .attr("stroke", (d) => {
        if (!lit) return "#b9b1a0";
        const s = d.source as N, t = d.target as N;
        if (s.id === active) return color[t.type];
        if (t.id === active) return color[t.type];
        return "#b9b1a0";
      });
    paintLabels();
  }

  function paintLabels() {
    const active = hover ?? focus;
    const lit = active ? nbrs.get(active)! : null;
    labelSel.attr("display", (d) => {
      if (lit) return lit.has(d.id) ? null : "none";
      if (query) return matches(d) ? null : "none";
      if (d.type !== "item") return d.degree >= 3 || k > 1.3 ? null : "none";
      return k > 1.7 ? null : "none";
    });
  }

  nodeSel
    .on("mouseenter", (_, d) => { hover = d.id; paint(); })
    .on("mouseleave", () => { hover = null; paint(); })
    .on("click", (e, d) => { e.stopPropagation(); select(d.id); });
  svg.on("click", () => { if (focus) { focus = null; panel.innerHTML = intro; paint(); } });

  function tagButton(type: Type, label: string) {
    return `<button class="tag" data-id="${type}:${esc(label)}"><i style="background:${color[type]}"></i>${esc(label)}</button>`;
  }

  function select(id: string) {
    const n = byId.get(id);
    if (!n) return;
    focus = id;
    if (n.type === "item" && n.item) {
      const it = n.item;
      panel.innerHTML = `
        <button class="close" aria-label="Close">close ✕</button>
        <p class="label">${esc(it.client)}${it.when ? " · " + esc(it.when) : ""}</p>
        <h2>${esc(it.title)}</h2>
        ${it.result ? `<p class="result">${esc(it.result)}</p>` : ""}
        <p>${esc(it.headline)}</p>
        <p class="label">The problem</p>
        <p>${esc(it.problem)}</p>
        <p><a class="more" href="/work/${esc(it.id)}">Read the full story →</a></p>
        <div class="tags">
          ${it.tools.map((t) => tagButton("tool", t)).join("")}
          ${it.problems.map((t) => tagButton("problem", t)).join("")}
          ${it.industry.map((t) => tagButton("industry", t)).join("")}
          ${it.who.map((t) => tagButton("who", t)).join("")}
        </div>`;
    } else {
      const linked = [...nbrs.get(id)!].filter((x) => x !== id).map((x) => byId.get(x)!)
        .sort((a, b) => a.label.localeCompare(b.label));
      panel.innerHTML = `
        <button class="close" aria-label="Close">close ✕</button>
        <p class="label">${TYPE_LABEL[n.type]}</p>
        <h2>${esc(n.label)}</h2>
        <p class="meta">${linked.length} piece${linked.length === 1 ? "" : "s"} of work</p>
        <ul class="linked">${linked.map((m) => `<li><button data-id="${esc(m.id)}">${esc(m.label)}</button>${m.item?.result ? ` <span class="meta">· ${esc(m.item.result)}</span>` : ""}</li>`).join("")}</ul>`;
    }
    panel.querySelectorAll<HTMLButtonElement>("[data-id]").forEach((b) =>
      b.addEventListener("click", () => select(b.dataset.id!)));
    panel.querySelector(".close")?.addEventListener("click", () => { focus = null; panel.innerHTML = intro; paint(); });
    paint();
    // bring the selected node toward the middle
    if (n.x != null && n.y != null) {
      const t = d3.zoomTransform(svg.node()!);
      const s = Math.max(t.k, 1.1);
      svg.transition().duration(500).call(zoom.transform as any,
        d3.zoomIdentity.translate(width() / 2 - n.x * s, height() / 2 - n.y * s).scale(s));
    }
  }

  document.querySelectorAll<HTMLButtonElement>(".chip").forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.type as Type;
    if (hidden.has(t)) { hidden.delete(t); b.classList.add("on"); } else { hidden.add(t); b.classList.remove("on"); }
    paint();
  }));

  search.addEventListener("input", () => {
    query = search.value.trim().toLowerCase();
    paint();
  });
  search.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !query) return;
    const hit = nodes.find((n) => visible(n) && n.label.toLowerCase() === query) ??
      nodes.find((n) => visible(n) && matches(n));
    if (hit) select(hit.id);
  });

  window.addEventListener("resize", () => sim.alpha(0.1).restart());
  paint();
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
