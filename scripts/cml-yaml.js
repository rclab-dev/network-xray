'use strict';
/*
 * cml-yaml.js - read and write the YAML that Cisco CML exports for a lab (no dependencies).
 *
 * Not a general YAML library: it reads what a CML lab file uses (block mappings and sequences, plain / quoted /
 * block scalars, plain scalars folded over several lines, small flow collections like {} and [a, b]) and writes a
 * plain form CML imports. Anything else stops with an error that names the line.
 */

function YamlError(msg, line) { var e = new Error('YAML line ' + line + ': ' + msg); e.yamlLine = line; return e; }

var MAX_BYTES = 16 * 1024 * 1024, MAX_DEPTH = 64;
function parse(text) {
  if (String(text).length > MAX_BYTES) throw new Error('the file is larger than 16 MB - not a CML lab file?');
  var depth = 0;
  var src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  var lines = [];
  for (var i = 0; i < src.length; i++) lines.push({ n: i + 1, raw: src[i] });
  var pos = 0;

  function indentOf(s) { var m = /^( *)/.exec(s); return m[1].length; }
  function isBlank(s) { return /^\s*(#.*)?$/.test(s); }
  function skipBlank() { while (pos < lines.length && isBlank(lines[pos].raw)) pos++; }
  function stripComment(s) {   // a # that starts a comment: at the start or after a space, outside quotes
    var q = null;
    for (var k = 0; k < s.length; k++) {
      var c = s[k];
      if (q) { if (c === q) { if (q === "'" && s[k + 1] === "'") { k++; continue; } q = null; } else if (q === '"' && c === '\\') k++; continue; }
      if (c === '"' || c === "'") { if (k === 0 || /[\s\[{,:]/.test(s[k - 1])) q = c; continue; }
      if (c === '#' && (k === 0 || /\s/.test(s[k - 1]))) return s.slice(0, k).replace(/\s+$/, '');
    }
    return s.replace(/\s+$/, '');
  }

  function scalar(s, n) {
    if (s === '' || s === '~' || s === 'null' || s === 'Null' || s === 'NULL') return null;
    if (s === 'true' || s === 'True' || s === 'TRUE') return true;
    if (s === 'false' || s === 'False' || s === 'FALSE') return false;
    if (/^[-+]?\d+$/.test(s)) return parseInt(s, 10);
    if (/^[-+]?(\d+\.\d*|\.\d+|\d+)([eE][-+]?\d+)?$/.test(s)) return parseFloat(s);
    if (s[0] === '"') return dquoted(s, n);
    if (s[0] === "'") return squoted(s, n);
    if (s[0] === '[' || s[0] === '{') return flow(s, n);
    if (s[0] === '&' || s[0] === '*' || s[0] === '!') throw YamlError('anchors, aliases and tags are not read', n);
    return s;
  }
  function dquoted(s, n) {
    if (!/"$/.test(s) || s.length < 2) throw YamlError('unclosed "', n);
    try { return JSON.parse(s.replace(/\\x([0-9a-fA-F]{2})/g, '\\u00$1').replace(/\\\//g, '/')); }
    catch (e) { throw YamlError('a "quoted" value it cannot read', n); }
  }
  function squoted(s, n) {
    if (!/'$/.test(s) || s.length < 2) throw YamlError("unclosed '", n);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  function flow(s, n) {
    var k = 0;
    function ws() { while (k < s.length && /\s/.test(s[k])) k++; }
    function item() {
      ws();
      if (s[k] === '[') { k++; var a = []; ws(); if (s[k] === ']') { k++; return a; }
        for (;;) { a.push(item()); ws(); if (s[k] === ',') { k++; continue; } if (s[k] === ']') { k++; return a; } throw YamlError('a [list] it cannot read', n); } }
      if (s[k] === '{') { k++; var o = {}; ws(); if (s[k] === '}') { k++; return o; }
        for (;;) { ws(); var key = word(':'); if (s[k] !== ':') throw YamlError('a {map} it cannot read', n); if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw YamlError('a key named ' + key + ' is not read', n); k++; o[key] = item(); ws();
          if (s[k] === ',') { k++; continue; } if (s[k] === '}') { k++; return o; } throw YamlError('a {map} it cannot read', n); } }
      if (s[k] === '"' || s[k] === "'") { var q = s[k], st = k; k++;
        while (k < s.length) { if (s[k] === '\\' && q === '"') { k += 2; continue; } if (s[k] === q) { if (q === "'" && s[k + 1] === "'") { k += 2; continue; } break; } k++; }
        k++; return scalar(s.slice(st, k), n); }
      return scalar(word(''), n);
    }
    function word(extra) { var st = k; while (k < s.length && ',]}'.indexOf(s[k]) < 0 && extra.indexOf(s[k]) < 0) k++; return s.slice(st, k).trim(); }
    var v = item(); ws();
    if (k !== s.length) throw YamlError('text after a flow value', n);
    return v;
  }

  /* the value that starts after "key:" or "- " on line L with text rest; ind = the indent of that key / dash */
  function valueAfter(rest, ind, n) {
    rest = stripComment(rest).replace(/^\s+/, '');
    var bm = /^([|>])([+-]?)(\d?)([+-]?)$/.exec(rest);
    if (bm) return block(bm[1], bm[2] || bm[4], bm[3] ? ind + parseInt(bm[3], 10) : -1, ind);
    if (rest === '') {   // a nested block, or null
      skipBlank();
      if (pos >= lines.length) return null;
      var ni = indentOf(lines[pos].raw), t = lines[pos].raw.slice(ni);
      if (ni > ind || (ni === ind && /^- |^-$/.test(t))) return node(ni);
      return null;
    }
    if (rest[0] === '"' || rest[0] === "'") {   // a quoted value may go on over more lines
      var q = rest[0], raw = [rest];
      while (!closed(raw.join('\n'), q)) {
        if (pos >= lines.length) throw YamlError('unclosed ' + q, n);
        raw.push(lines[pos++].raw.replace(/^\s+/, ''));
      }
      if (raw.length === 1) return scalar(rest, n);
      var all = raw.join('\n');
      return quotedMulti(all.slice(1, closeAt(all, q)), q, n);
    }
    if (rest[0] === '[' || rest[0] === '{') return scalar(rest, n);
    var parts = [rest];   // a plain value folded over the next more-indented lines
    while (pos < lines.length) {
      var raw = lines[pos].raw;
      if (isBlank(raw)) { var p2 = pos; while (p2 < lines.length && isBlank(lines[p2].raw)) p2++;
        if (p2 < lines.length && indentOf(lines[p2].raw) > ind && !/^\s*#/.test(lines[p2].raw)) { parts.push('\n'); pos = p2; continue; } break; }
      if (indentOf(raw) <= ind) break;
      var tr = stripComment(raw).trim();
      if (/^- /.test(tr) || /^[^\s'"][^:]*:( |$)/.test(tr)) break;
      parts.push(tr); pos++;
    }
    return scalar(parts.join(' ').replace(/ \n /g, '\n').replace(/ \n/g, '\n'), n);
  }
  function closeAt(s, q) {   // the index of the closing quote
    for (var k = 1; k < s.length; k++) {
      if (q === '"' && s[k] === '\\') { k++; continue; }
      if (s[k] === q) { if (q === "'" && s[k + 1] === "'") { k++; continue; } return k; }
    }
    return s.length;
  }
  /* a quoted value over several lines (the lines after the first already without their indent): a line break is a space,
     an empty line is a newline; in "double quotes" a \ at the end of a line joins the next line with nothing between, and
     the escapes are YAML's (\  is a space, \t a tab, \xHH, \uHHHH ...) */
  function quotedMulti(body, q, n) {
    var L = body.split('\n'), out = '';
    for (var i = 0; i < L.length; i++) {
      var line = L[i], joined = false;
      if (q === '"') { var bs = /\\*$/.exec(line)[0].length; if (bs % 2 === 1) { line = line.slice(0, -1); joined = true; } }
      if (i < L.length - 1 && !joined) line = line.replace(/[ \t]+$/, '');
      out += q === '"' ? unescapeDq(line, n) : line.replace(/''/g, "'");
      if (i === L.length - 1 || joined) continue;
      var empties = 0; while (i + 1 < L.length - 1 && L[i + 1] === '') { empties++; i++; }
      out += empties ? new Array(empties + 1).join('\n') : ' ';
    }
    return out;
  }
  function unescapeDq(s, n) {
    var map = { '0': '\0', a: '\x07', b: '\b', t: '\t', '\t': '\t', n: '\n', v: '\v', f: '\f', r: '\r', e: '\x1b', ' ': ' ', '"': '"', '/': '/', '\\': '\\', N: '\x85', _: '\xa0', L: ' ', P: ' ' };
    return s.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, function (m, e) {
      if (e.length > 1) return String.fromCodePoint(parseInt(e.slice(1), 16));
      if (e in map) return map[e];
      throw YamlError('an escape it does not read: \\' + e, n);
    });
  }
  function closed(s, q) {
    for (var k = 1; k < s.length; k++) {
      if (q === '"' && s[k] === '\\') { k++; continue; }
      if (s[k] === q) { if (q === "'" && s[k + 1] === "'") { k++; continue; } return k === s.length - 1 || /^\s*(#.*)?$/.test(s.slice(k + 1)); }
    }
    return false;
  }
  function block(style, chomp, fixedIndent, ind) {
    var body = [], bi = fixedIndent;
    while (pos < lines.length) {
      var raw = lines[pos].raw;
      if (/^\s*$/.test(raw)) { body.push(''); pos++; continue; }
      var i2 = indentOf(raw);
      if (bi < 0) { if (i2 <= ind) break; bi = i2; }
      if (i2 < bi) break;
      body.push(raw.slice(bi)); pos++;
    }
    var trail = 0; while (body.length && body[body.length - 1] === '') { body.pop(); trail++; }
    var t;
    if (style === '|') t = body.join('\n');
    else {   // folded: lines join with a space, a blank line is a newline, more-indented lines stay
      t = '';
      for (var k = 0; k < body.length; k++) {
        var l = body[k];
        if (k === 0) { t = l; continue; }
        if (l === '') t += '\n';
        else if (body[k - 1] === '') t += l;
        else if (/^\s/.test(l) || /^\s/.test(body[k - 1])) t += '\n' + l;
        else t += ' ' + l;
      }
    }
    if (chomp === '-') return t;
    if (chomp === '+') return t + (body.length ? '\n' : '') + new Array(trail + 1).join('\n');
    return body.length ? t + '\n' : '';
  }

  function node(ind) {
    if (++depth > MAX_DEPTH) throw YamlError('nested deeper than ' + MAX_DEPTH, pos < lines.length ? lines[pos].n : 0);
    try { return node1(ind); } finally { depth--; }
  }
  function node1(ind) {
    skipBlank();
    var first = lines[pos].raw.slice(ind);
    return (/^- |^-$/.test(first)) ? seq(ind) : map(ind);
  }
  function seq(ind) {
    var out = [];
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      var L = lines[pos], i2 = indentOf(L.raw), t = L.raw.slice(i2);
      if (i2 !== ind || !/^- |^-$/.test(t)) { if (i2 > ind) throw YamlError('unexpected indent', L.n); break; }
      var rest = t.slice(1);
      var inner = rest.replace(/^ +/, ''), innerInd = ind + 1 + (rest.length - inner.length);
      if (/^[^\s'"\[{#][^:]*:( |$)/.test(stripComment(inner)) || /^"[^"]*":( |$)|^'[^']*':( |$)/.test(inner)) {
        lines[pos] = { n: L.n, raw: new Array(innerInd + 1).join(' ') + inner };   // "- key: v" = a map at the item's indent
        out.push(map(innerInd));
      } else { pos++; out.push(valueAfter(rest, ind, L.n)); }
    }
    return out;
  }
  function map(ind) {
    var out = {};
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      var L = lines[pos], i2 = indentOf(L.raw);
      if (i2 < ind) break;
      if (i2 > ind) throw YamlError('unexpected indent', L.n);
      var t = L.raw.slice(i2);
      if (/^- |^-$/.test(t)) break;
      var m = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^:#][^:]*?):( (.*))?$/.exec(t);
      if (!m) throw YamlError('expected "key: value"', L.n);
      var key = m[1][0] === '"' ? JSON.parse(m[1]) : m[1][0] === "'" ? m[1].slice(1, -1).replace(/''/g, "'") : m[1].trim();
      if (key === '<<') throw YamlError('merge keys are not read', L.n);
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw YamlError('a key named ' + key + ' is not read', L.n);
      pos++;
      out[key] = valueAfter(m[3] || '', ind, L.n);
    }
    return out;
  }

  skipBlank();
  if (pos >= lines.length) return null;
  var v = node(indentOf(lines[pos].raw));
  skipBlank();
  if (pos < lines.length) throw YamlError('text it did not expect (check the indent)', lines[pos].n);
  return v;
}

function dump(v) {
  var out = [];
  function str(s) { return JSON.stringify(s); }   // a JSON string is a YAML "double quoted" scalar
  function keyStr(k) { return /^[A-Za-z_][A-Za-z0-9_.\/-]*$/.test(k) ? k : str(k); }
  function inline(x) {
    if (x === null || x === undefined) return 'null';
    if (typeof x === 'boolean' || typeof x === 'number') return String(x);
    if (typeof x === 'string') return str(x);
    if (Array.isArray(x) && !x.length) return '[]';
    if (!Array.isArray(x) && typeof x === 'object' && !Object.keys(x).length) return '{}';
    return null;
  }
  function multiline(s) { return typeof s === 'string' && s.indexOf('\n') >= 0 && !/[ \t]\n|[ \t]$|^\s|\r/.test(s) && !/\n\n*$/.test(s) && !/[^\x09\x0a\x20-\x7e\u0080-￿]/.test(s); }
  function put(x, ind, lead) {   // lead = "key:" or "-" already on the line
    var pad = new Array(ind + 1).join(' ');
    var one = inline(x);
    if (one !== null) {
      if (typeof x === 'string' && multiline(x)) { out.push(lead + ' |-'); x.split('\n').forEach(function (l) { out.push(l === '' ? '' : pad + '  ' + l); }); }
      else out.push(lead + ' ' + one);
      return;
    }
    if (Array.isArray(x)) {
      out.push(lead);
      x.forEach(function (it) { item(it, ind); });
      return;
    }
    out.push(lead);
    Object.keys(x).forEach(function (k) { put(x[k], ind + 2, pad + '  ' + keyStr(k) + ':'); });
  }
  function item(it, ind) {   // a sequence item at indent ind (the dash at ind)
    var pad = new Array(ind + 1).join(' ');
    if (it !== null && typeof it === 'object' && !Array.isArray(it) && Object.keys(it).length) {
      var ks = Object.keys(it);
      ks.forEach(function (k, j) { put(it[k], ind + 2, (j ? pad + '  ' : pad + '- ') + keyStr(k) + ':'); });
      return;
    }
    if (Array.isArray(it) && it.length) { out.push(pad + '-'); it.forEach(function (x) { item(x, ind + 2); }); return; }
    put(it, ind + 2, pad + '-');
  }
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(function (k) { put(v[k], 0, keyStr(k) + ':'); });
  else if (Array.isArray(v)) v.forEach(function (it) { item(it, 0); });
  else out.push(inline(v));
  return out.join('\n') + '\n';
}

module.exports = { parse: parse, dump: dump };
