'use strict';

function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  function finishField() {
    row.push(field);
    field = '';
    closed = false;
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === ',') finishField();
    else if (ch === '\n' || ch === '\r') {
      if (field || row.length || closed) {
        finishField();
        rows.push(row);
        row = [];
      }
      if (ch === '\r' && text[i+1] === '\n') i++;
    } else if (closed) throw Error('Unexpected text after closing quote.');
    else if (ch === '"') {
      if (field) throw Error('Quote inside unquoted field.');
      quoted = true;
    } else field += ch;
  }
  if (quoted) throw Error('Unclosed quoted field.');
  if (field || row.length || closed) { finishField(); rows.push(row); }
  const headers = rows.shift();
  if (!headers || headers.some(h => !h.trim()) || new Set(headers).size !== headers.length)
    throw Error('Provide a header row with unique, nonblank names.');
  return {headers, records: rows.map((r,i) => {
    if (r.length !== headers.length) throw Error('Wrong field count in data record ' + (i+1));
    return Object.fromEntries(headers.map((h,j) => [h,r[j]]));
  })};
}

function compare(before, after, key) {
  const fields = before.headers;
  if (fields.length !== after.headers.length || fields.some(h => !after.headers.includes(h)))
    throw Error('Both files need the same column names. Column order can differ.');
  if (!fields.includes(key)) throw Error('Select a key column.');
  function index(data, label) {
    const map = new Map();
    for (const record of data.records) {
      const id = record[key];
      if (!id.trim()) throw Error(label + ' has a blank key.');
      if (map.has(id)) throw Error(label + ' has a duplicate key: ' + id);
      map.set(id, record);
    }
    return map;
  }
  const a = index(before, 'Before'), b = index(after, 'After');
  const counts = {Added:0, Removed:0, Changed:0, Unchanged:0};
  const changes = [];
  for (const id of new Set([...a.keys(), ...b.keys()])) {
    const old = a.get(id), current = b.get(id);
    const diff = fields.filter(h => old?.[h] !== current?.[h]);
    const status = !old ? 'Added' : !current ? 'Removed' : diff.length ? 'Changed' : 'Unchanged';
    counts[status]++;
    if (diff.length) changes.push({id, status, fields:diff.map(name =>
      ({name, before:old?.[name] ?? null, after:current?.[name] ?? null}))});
  }
  return {key, counts, changes};
}

if (typeof module !== 'undefined') module.exports = {parseCSV, compare};
