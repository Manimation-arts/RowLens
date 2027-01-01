const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {parseCSV: parse, compare} = require('./compare');
const diff = (a,b) => compare(parse(a),parse(b),'id');

test('inventory example', () => {
  const read = name => parse(readFileSync(__dirname + '/examples/' + name + '.csv','utf8'));
  const report = compare(read('before'),read('after'),'SKU');
  assert.deepEqual(report.counts,{Added:1,Removed:1,Changed:2,Unchanged:1});
  assert.deepEqual(report.changes[0].fields[0],{name:'Stock',before:'18',after:'14'});
});
test('BOM, escaped quotes, multiline and comma', () => {
  assert.equal(parse('\uFEFFid,x\r\n1,"a,""b""\nc"').records[0].x,'a,"b"\nc');
});
test('row and column order ignored', () => {
  assert.equal(diff('id,x\n01,a\n1,b','x,id\nb,1\na,01').counts.Unchanged,2);
});
test('missing and empty are different', () => {
  assert.deepEqual(diff('id,x','id,x\n1,').changes[0].fields[1],{name:'x',before:null,after:''});
});
test('special property names', () => {
  assert.equal(diff('id,__proto__\na,3','id,__proto__\na,4').counts.Changed,1);
});
test('key errors', () => {
  assert.throws(()=>diff('id\na\na','id'),/duplicate/);
  assert.throws(()=>diff('id,x\n,a','id,x'),/blank/);
});
test('schema mismatch',()=>assert.throws(()=>diff('id,x','id,y'),/column/));
test('invalid CSV',()=>{
  for (const input of ['','id,id','id\n"abc','id\na,b','id\n"a"x','id\na"'])
    assert.throws(()=>parse(input));
});
