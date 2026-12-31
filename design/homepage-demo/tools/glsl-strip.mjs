// A module's source with the comments and the indentation of its shaders left out: a third of what the homepage's
// modules weigh once they are minified, and nothing the graphics driver needs. Only templates marked /* glsl */ are
// touched, and the templates inside them; line breaks stay, since #define ends at one. A comment that runs into a
// ${hole} is left as it is.
//
//   stripGlsl(source) -> source

const WORD = /[\w$]/;
const REGEX_AFTER = /(^|[=(,:;!&|?{}[+\-*%~^<>]|\b(return|typeof|case|in|of|do|else|void|delete|throw|new|yield|await))$/;

function clean(text, shut) {   // shut: the text ends at the template's own quote, not at a hole
  let out = '', at = 0;
  while (at < text.length) {
    const line = text.indexOf('//', at), block = text.indexOf('/*', at);
    if (line < 0 && block < 0) { out += text.slice(at); break; }
    if (block >= 0 && (line < 0 || block < line)) {
      const end = text.indexOf('*/', block + 2);
      if (end < 0) { out += text.slice(at); break; }
      out += `${text.slice(at, block)} `; at = end + 2; continue;
    }
    const end = text.indexOf('\n', line);
    if (end < 0 && !shut) { out += text.slice(at); break; }
    out += text.slice(at, line); at = end < 0 ? text.length : end;
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{2,}/g, '\n');
}

export function stripGlsl(source) {
  let out = '', i = 0, marked = false, last = '';
  const take = (to) => { if (to > source.length || to < i) throw new Error('the source does not end where it should'); out += source.slice(i, to); i = to; };
  function template(glsl) {
    take(i + 1);
    let from = i;
    const flush = (shut) => { const text = source.slice(from, i); out += glsl ? clean(text, shut) : text; };
    for (;;) {
      if (i >= source.length) throw new Error('a template without an end');
      if (source[i] === '\\') { i += 2; continue; }
      if (source[i] === '`') { flush(true); take(i + 1); return; }
      if (source[i] === '$' && source[i + 1] === '{') { flush(false); take(i + 2); code(glsl); take(i + 1); from = i; continue; }
      i++;
    }
  }
  /** @param glsl in a hole of a template: whether that is a shader's; at the top: undefined */
  function code(glsl) {
    let depth = 0;
    last = '';
    while (i < source.length) {
      const c = source[i];
      if (c === '/' && source[i + 1] === '/') { const end = source.indexOf('\n', i); take(end < 0 ? source.length : end); continue; }
      if (c === '/' && source[i + 1] === '*') { const end = source.indexOf('*/', i + 2) + 2; marked = /^\/\*\s*glsl\s*\*\/$/.test(source.slice(i, end)); take(end); continue; }
      if (c === '`') { const shader = glsl || marked; marked = false; template(shader); last = ')'; continue; }
      if (c === "'" || c === '"') {
        let end = i + 1;
        while (end < source.length && source[end] !== c) end += source[end] === '\\' ? 2 : 1;
        take(end + 1); last = ')'; marked = false; continue;
      }
      if (c === '/' && REGEX_AFTER.test(last)) {
        let end = i + 1, set = false;
        while (end < source.length && (set || source[end] !== '/')) { if (source[end] === '\\') end++; else if (source[end] === '[') set = true; else if (source[end] === ']') set = false; end++; }
        take(end + 1); last = ')'; continue;
      }
      if (c === '{') depth++;
      if (c === '}') { if (!depth && glsl !== undefined) return; depth--; }
      if (!/\s/.test(c)) { last = WORD.test(c) && WORD.test(source[i - 1] ?? '') ? last + c : c; marked = false; }
      take(i + 1);
    }
  }
  code(undefined);
  return out;
}
