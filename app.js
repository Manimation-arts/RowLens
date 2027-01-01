'use strict';
const el = id => document.getElementById(id);
const sample = ["SKU,Product,Stock,Price\nA101,Canvas tote,18,12\nA102,Travel mug,8,16\nA103,Pocket notebook,40,6\nA104,Desk tray,11,24","SKU,Product,Stock,Price\nA103,Pocket notebook,40,6\nA101,Canvas tote,14,10\nA104,Desk tray,9,24\nA105,Pen set,25,8"];
let data, report, version = 0;

async function load(demo) {
  const token = ++version;
  el('result').hidden = true;
  el('key').replaceChildren();
  el('run').disabled = el('key').disabled = true;
  el('msg').textContent = '';
  const inputs = ['before','after'].map(el);
  if (demo) inputs.forEach(input => input.value = '');
  else if (inputs.some(input => !input.files.length)) return;
  try {
    const texts = demo ? sample : await Promise.all(inputs.map(input => input.files[0].text()));
    if (version !== token) return;
    data = texts.map(text => parseCSV(text));
    for (const h of data[0].headers) el('key').add(new Option(h,h));
    el('run').disabled = el('key').disabled = false;
    if (demo) run();
  } catch (e) {
    if (version === token) el('msg').textContent = e.message;
  }
}

function run() {
  el('result').hidden = true;
  try {
    report = compare(...data, el('key').value);
    el('msg').textContent = el('before').files.length ? '' : 'Showing sample inventory.';
    el('stats').replaceChildren();
    for (const [status,count] of Object.entries(report.counts)) {
      const card = document.createElement('article');
      const number = document.createElement('b');
      number.textContent = count;
      card.className = status;
      card.append(status, number);
      el('stats').append(card);
    }
    el('filter').selectedIndex = 0;
    render();
    el('result').hidden = false;
  } catch (e) { el('msg').textContent = e.message; }
}

function render() {
  const filter = el('filter');
  el('rows').replaceChildren();
  let n = 0;
  for (const {id,status,fields} of report.changes) {
    if (filter.selectedIndex && filter.value !== status) continue;
    for (const field of fields) {
      if (++n > 500) continue;
      const row = el('rows').insertRow();
      for (const value of [status,id,field.name,field.before,field.after])
        row.insertCell().textContent = value === null ? '—' : value === '' ? '(empty)' : value;
      row.cells[0].className = status;
    }
  }
  el('note').textContent = n ? 'Showing ' + Math.min(n,500) + ' of ' + n +
    ' field changes. JSON includes all changes across filters.' : 'No matching changes.';
}

for (const id of ['before','after']) el(id).onchange = () => load(false);
el('demo').onclick = () => load(true);
el('run').onclick = run;
el('key').onchange = () => { el('result').hidden = true; };
el('filter').onchange = render;
el('save').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)], {type:'application/json'}));
  link.download = 'rowlens.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
