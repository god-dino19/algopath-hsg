/**
 * Safe, zero-dangerouslySetInnerHTML syntax tokenizer for C++17 and shell code blocks.
 * Returns typed tokens rendered as standard React <span> elements.
 */

const CPP_KEYWORDS = new Set([
  'alignas', 'alignof', 'and', 'asm', 'auto', 'bool', 'break', 'case', 'catch', 'char',
  'class', 'const', 'constexpr', 'const_cast', 'continue', 'decltype', 'default', 'delete',
  'do', 'double', 'dynamic_cast', 'else', 'enum', 'explicit', 'extern', 'false', 'float',
  'for', 'friend', 'goto', 'if', 'inline', 'int', 'long', 'mutable', 'namespace', 'new',
  'noexcept', 'not', 'nullptr', 'operator', 'or', 'private', 'protected', 'public',
  'register', 'reinterpret_cast', 'return', 'short', 'signed', 'sizeof', 'static',
  'static_assert', 'static_cast', 'struct', 'switch', 'template', 'this', 'throw', 'true',
  'try', 'typedef', 'typeid', 'typename', 'union', 'unsigned', 'using', 'virtual', 'void',
  'volatile', 'while',
]);

const CPP_TYPES_AND_STL = new Set([
  'll', 'ull', 'ld', 'pii', 'pll', 'vi', 'vll', 'string', 'vector', 'pair', 'tuple',
  'array', 'deque', 'queue', 'stack', 'priority_queue', 'set', 'multiset', 'map',
  'multimap', 'unordered_map', 'unordered_set', 'bitset', 'size_t', 'int64_t', 'uint64_t',
  'int32_t', 'uint32_t', 'FILE', 'ifstream', 'ofstream', 'iostream', 'cin', 'cout', 'cerr',
  'endl', 'std', 'mt19937', 'mt19937_64', 'chrono', 'numeric_limits', 'greater', 'less',
]);

const TOKEN_PATTERN =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|^[ \t]*#[a-zA-Z_]+[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xX][0-9a-fA-F]+[uUlL]*\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*\b|\b[a-zA-Z_][a-zA-Z0-9_]*\b)/gm;

const TOKEN_CLASS = {
  comment: 'text-zinc-400 italic dark:text-zinc-500',
  preprocessor: 'text-violet-700 font-medium dark:text-violet-400',
  string: 'text-emerald-700 dark:text-emerald-400',
  number: 'text-amber-700 dark:text-amber-400',
  keyword: 'text-indigo-700 font-semibold dark:text-indigo-400',
  type: 'text-sky-700 dark:text-sky-400',
  plain: '',
};

/**
 * Tokenize source code into safe React-renderable token spans.
 * @param {string} code
 * @param {string} language
 * @returns {Array<{ type: string, value: string, className: string }>}
 */
export function tokenizeCode(code, language = 'text') {
  const source = String(code ?? '');
  const lang = String(language || '').toLowerCase();
  const isCppLike = ['cpp', 'c++', 'cc', 'cxx', 'c', 'h', 'hpp'].includes(lang);

  if (!isCppLike || !source) {
    return [{ type: 'plain', value: source, className: '' }];
  }

  const tokens = [];
  let lastIndex = 0;
  TOKEN_PATTERN.lastIndex = 0;

  let match;
  while ((match = TOKEN_PATTERN.exec(source)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'plain',
        value: source.slice(lastIndex, match.index),
        className: '',
      });
    }

    const val = match[0];
    let type = 'plain';
    if (val.startsWith('//') || val.startsWith('/*')) {
      type = 'comment';
    } else if (/^[ \t]*#/.test(val)) {
      type = 'preprocessor';
    } else if (val.startsWith('"') || val.startsWith("'")) {
      type = 'string';
    } else if (/^\d/.test(val)) {
      type = 'number';
    } else if (CPP_KEYWORDS.has(val)) {
      type = 'keyword';
    } else if (CPP_TYPES_AND_STL.has(val)) {
      type = 'type';
    }

    tokens.push({ type, value: val, className: TOKEN_CLASS[type] || '' });
    lastIndex = TOKEN_PATTERN.lastIndex;
  }

  if (lastIndex < source.length) {
    tokens.push({
      type: 'plain',
      value: source.slice(lastIndex),
      className: '',
    });
  }

  return tokens;
}
