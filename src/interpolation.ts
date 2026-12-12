import { UNEXPECTED_EOF, UNTERMINATED_COMMENT, UNTERMINATED_STRING } from "./types/codes";
import { KasperError, type KasperErrorOptions } from "./types/error";

// End offset after a comment starting at the slash, zero for division,
// or -1 for an unterminated block. Line comments can end at EOF.
export function commentEnd(text: string, slash: number) {
  const kind = text[slash + 1];
  if (kind !== "/" && kind !== "*") return 0;
  const line = kind === "/";
  const end = text.indexOf(line ? "\n" : "*/", slash + 2);
  return end < 0 ? (line ? text.length : -1) : end + (line ? 1 : 2);
}

// start points just past the opener. Count individual object braces, ignoring
// delimiters inside the string and comment forms accepted by Scanner.
export function interpolationEnd(text: string, start: number, raw?: KasperErrorOptions) {
  let depth = 0, quote = "";
  for (let i = start; i < text.length; i++) {
    let c = text[i];
    if (raw && c === "&") {
      if (text.startsWith("&quot;", i)) c = '"';
      if (text.startsWith("&apos;", i)) c = "'";
    }
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      if (depth) depth--;
      else if (text[start - 2] === "$" || text[i + 1] === "}") return i;
    } else if (c === "/") {
      const end = commentEnd(text, i);
      if (end < 0) throw new KasperError(UNTERMINATED_COMMENT, {}, raw);
      if (end) i = end - 1;
    }
  }
  if (quote) throw new KasperError(UNTERMINATED_STRING, { quote: quote }, raw);
  throw new KasperError(UNEXPECTED_EOF, { eofError: "Unclosed interpolation" }, raw);
}
