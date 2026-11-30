(() => {
  'use strict';

  const keywords = new Set([
    'and', 'as', 'async', 'class', 'def', 'del', 'False', 'global', 'is', 'lambda',
    'None', 'nonlocal', 'not', 'or', 'pass', 'True',
  ]);
  const flow = new Set([
    'assert', 'await', 'break', 'continue', 'elif', 'else', 'except', 'finally',
    'for', 'from', 'if', 'import', 'in', 'raise', 'return', 'try', 'while', 'with', 'yield',
  ]);
  const builtinTypes = [
    'bool', 'bytearray', 'bytes', 'complex', 'dict', 'float', 'frozenset', 'int',
    'list', 'object', 'set', 'str', 'tuple',
  ];
  const tokens = new RegExp([
    /(?<comment>#[^\r\n]*)/.source,
    /(?<string>[rRuUbBfF]{0,2}(?:"""(?:\\[\s\S]|[^\\])*?"""|'''(?:\\[\s\S]|[^\\])*?'''|"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'))/.source,
    /(?<number>0(?:[xX]_?[\da-fA-F](?:_?[\da-fA-F])*|[oO]_?[0-7](?:_?[0-7])*|[bB]_?[01](?:_?[01])*)|(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?[jJ]?)/.source,
    /(?<name>[_\p{ID_Start}][\p{ID_Continue}]*)/.source,
  ].join('|'), 'gu');

  function nameKind(name, gap, before, rest, types) {
    if (before === 'class' && /^[ \t]+$/.test(gap)) types.add(name);
    if (flow.has(name)) return 'flow';
    if (keywords.has(name)) return 'keyword';
    if (types.has(name) || /^\p{Lu}\w*(?:Error|Exception)$/u.test(name)) return 'type';
    if ((before === 'def' && /^[ \t]+$/.test(gap)) || /@[ \t]*$/.test(gap) || /^[ \t]*\(/.test(rest)) return 'call';
    return 'name';
  }

  window.highlightPython = (code) => {
    const source = code.textContent;
    const contents = document.createDocumentFragment();
    const types = new Set(builtinTypes);
    let end = 0;
    let previousName = '';

    for (const { 0: value, index, groups } of source.matchAll(tokens)) {
      const gap = source.slice(end, index);
      end = index + value.length;
      if (gap) contents.append(gap);

      const kind = groups.name
        ? nameKind(value, gap, previousName, source.slice(end), types)
        : groups.comment ? 'comment' : groups.string ? 'string' : 'number';
      const span = document.createElement('span');
      span.className = 'syntax-' + kind;
      span.textContent = value;
      contents.append(span);
      previousName = groups.name || '';
    }

    contents.append(source.slice(end));
    code.replaceChildren(contents);
  };
})();
