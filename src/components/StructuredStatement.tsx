export type StatementBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "lead"; text: string }
  | { kind: "list"; items: string[] };

const BULLET_LINE_RE = /^(?:[•▪◦]|[-*]\s+)\s*(.+)$/;

/**
 * Parses pasted plain-text statements (including PDF soft wraps and `•`/`-`/`*` bullets)
 * into semantic paragraph, lead-in, and bullet-list blocks for clean web rendering.
 */
export function parseStatementBlocks(raw: string): StatementBlock[] {
  const normalized = raw
    .replace(/\r\n/g, "\n")
    .replace(/([^\n])\s*•\s*/g, "$1\n• ");

  const lines = normalized.split("\n");
  const blocks: StatementBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    const joined = paragraphLines
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" ");
    if (joined) {
      blocks.push({ kind: "paragraph", text: joined });
    }
    paragraphLines = [];
  };

  const flushList = () => {
    const cleaned = listItems.map((item) => item.trim()).filter(Boolean);
    if (cleaned.length > 0) {
      blocks.push({ kind: "list", items: cleaned });
    }
    listItems = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const bulletMatch = trimmed.match(BULLET_LINE_RE);
    if (bulletMatch) {
      flushParagraph();
      listItems.push(bulletMatch[1].trim());
      continue;
    }

    if (listItems.length > 0) {
      // Soft-wrapped continuation line belonging to the current bullet item.
      listItems[listItems.length - 1] = `${listItems[listItems.length - 1]} ${trimmed}`;
      continue;
    }

    const nextTrimmed = lines[i + 1]?.trim() ?? "";
    const nextIsBullet = BULLET_LINE_RE.test(nextTrimmed);
    if (trimmed.endsWith(":") && nextIsBullet) {
      flushParagraph();
      blocks.push({ kind: "lead", text: trimmed });
      continue;
    }

    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function StructuredStatement({
  text,
  accent = "maroon",
  className = "",
}: {
  text: string;
  accent?: "maroon" | "blue";
  className?: string;
}) {
  const blocks = parseStatementBlocks(text);
  const markerClass = accent === "blue" ? "marker:text-brand-blue" : "marker:text-brand-maroon";

  return (
    <div className={`space-y-3 text-[17px] leading-[1.72] text-text-primary ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.kind === "lead") {
          return (
            <p key={`lead-${index}`} className="pt-1 font-semibold text-text-primary">
              {block.text}
            </p>
          );
        }

        if (block.kind === "list") {
          return (
            <ul
              key={`list-${index}`}
              className={`list-disc space-y-2.5 pl-5 text-[16px] leading-[1.68] text-text-primary ${markerClass}`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={`item-${index}-${itemIdx}`}>{item}</li>
              ))}
            </ul>
          );
        }

        return <p key={`para-${index}`}>{block.text}</p>;
      })}
    </div>
  );
}
