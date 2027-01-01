/**
 * The only formatting policy text supports: paragraphs, "- " bullets and "1. " numbers.
 * Stored as plain text, so no HTML ever reaches the public page.
 */
import { escapeHtml } from "@/lib/adminUtils";

export interface TextBlock {
  type: "p" | "ul" | "ol";
  items: string[];
}

export function parseBlocks(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const line of text.split("\n")) {
    const [, marker, content] = /^\s*(-\s|\d+\.\s)?(.*)$/.exec(line)!;
    if (!content.trim()) continue;
    const type = !marker ? "p" : marker.startsWith("-") ? "ul" : "ol";
    const last = blocks[blocks.length - 1];
    if (type !== "p" && last?.type === type) last.items.push(content.trim());
    else blocks.push({ type, items: [content.trim()] });
  }
  return blocks;
}

export function textToHtml(text: string): string {
  return parseBlocks(text)
    .map(({ type, items }) =>
      type === "p"
        ? `<div>${escapeHtml(items[0])}</div>`
        : `<${type}>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${type}>`
    )
    .join("");
}

/** Reads the editor's DOM back into the stored plain text. */
export function domToText(root: Node): string {
  const lines = [""];
  const newLine = () => {
    if (lines[lines.length - 1]) lines.push("");
  };
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      lines[lines.length - 1] += (node.textContent ?? "").replace(/\s+/g, " ");
      return;
    }
    const tag = node.nodeName;
    if (tag === "BR") return newLine();
    if (tag === "UL" || tag === "OL") {
      newLine();
      let n = 0;
      node.childNodes.forEach((child) => {
        if (child.nodeName !== "LI") return walk(child);
        const own = child.cloneNode(true) as Element;
        own.querySelectorAll("ul, ol").forEach((list) => list.remove());
        const content = (own.textContent ?? "").replace(/\s+/g, " ").trim();
        if (content) lines.push(tag === "UL" ? `- ${content}` : `${++n}. ${content}`);
        // Nested lists are flattened to one level.
        (child as Element).querySelectorAll(":scope > ul, :scope > ol").forEach(walk);
      });
      lines.push("");
      return;
    }
    const block = tag === "DIV" || tag === "P";
    if (block) newLine();
    node.childNodes.forEach(walk);
    if (block) newLine();
  };
  root.childNodes.forEach(walk);
  return lines.map((line) => line.trim()).filter(Boolean).join("\n");
}

/** Folds the older separate `points` list into the description, so it can be edited. */
export function withPointsInText<T extends { description: string; points?: string[] }>(section: T): Omit<T, "points"> {
  const { points, ...rest } = section;
  if (!points?.length) return rest;
  return { ...rest, description: [rest.description, ...points.map((p) => `- ${p}`)].join("\n") };
}
