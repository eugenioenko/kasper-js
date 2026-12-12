import { Interpreter, TemplateParser } from "kasper-js";

interface Block {
  text: string;
  offset: number;
  unclosed?: boolean;
}

// A closing tag can also be quoted, commented, interpolated or nested.
// For ambiguous templates let the runtime consume the contents. It stops
// just after the first unmatched "</". Keep the first candidate on syntax
// errors so inspection can diagnose the template and the script separately.
function templateEnd(source: string, offset: number, first: number) {
  const last = source.lastIndexOf("</template>");
  // Older peers without nested interpolation can loop at EOF on partial
  // templates. Keep their original first-close behavior in kasper-types.
  if (last === first || !("interpolate" in Interpreter)) return first;
  const parser = new TemplateParser();
  try {
    parser.parse(source.slice(offset, last));
    return last;
  } catch {
    const end = offset + parser.current - 2;
    return source.startsWith("</template>", end) ? end : first;
  }
}

// Walk top-level sections once. As in HTML, script and style are raw text.
// All consumers need the same offsets, including the editor and kasper-types.
export function blocks(source: string, unclosed?: (start: number, open: string, tag: string) => void) {
  const found: Partial<Record<"script" | "template" | "style", Block>> = {};
  let scoped = false;
  const openings = /<!--|<(script|template|style|style scoped)>/g;
  let match;
  while ((match = openings.exec(source))) {
    const offset = openings.lastIndex;
    if (match[0] === "<!--") {
      const end = source.indexOf("-->", offset);
      if (end < 0) break;
      openings.lastIndex = end + 3;
      continue;
    }
    const tag = match[1] === "style scoped" ? "style" : match[1] as keyof typeof found;
    const close = "</" + tag + ">";
    let end = source.indexOf(close, offset);
    if (tag === "template" && end >= 0) end = templateEnd(source, offset, end);
    if (end < 0) unclosed?.(match.index, match[0], tag);
    // Preserve the existing preference for a scoped style when both occur.
    if (!found[tag] || tag === "style" && !scoped && match[1] === "style scoped") {
      if (tag === "style") scoped = match[1] === "style scoped";
      found[tag] = { text: source.slice(offset, end < 0 ? undefined : end), offset, unclosed: end < 0 };
    }
    if (end < 0) break;
    openings.lastIndex = end + close.length;
  }
  const empty = { text: "", offset: 0 };
  return { script: found.script ?? empty, template: found.template ?? empty, style: found.style ?? empty, scoped };
}

export function paddedScript(source: string, script: Block) {
  return source.slice(0, script.offset).replace(/[^\r\n]/g, " ") + script.text;
}
