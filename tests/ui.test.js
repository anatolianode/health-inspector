// DOM-contract harness. Tests app logic, not a real browser or CSS rendering.
const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const H=require('../core');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const template=fs.readFileSync(path.join(__dirname,'../index.template.html'),'utf8');
class Element {
 constructor(tag='div'){this.tagName=tag;this.value='';this.textContent='';this.children=[];this.hidden=false;this.dataset={};this.attrs={};this.style={};this.listeners={};this.classes=new Set();this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)};}
 append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=nodes;this.textContent='';}
 addEventListener(evt,fn){this.listeners[evt]=fn} emit(evt){return this.listeners[evt]?.({target:this})} click(){return this.emit('click')}
 setAttribute(k,v){this.attrs[k]=v} remove(){}
 get allText(){return [this.textContent,...this.children.map(x=>x.allText)].join(' ')}
}
function harness(){
 const ids=Object.fromEntries([...template.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
 ids.filter.value='all';ids.group.value='all';
 let blob;
 const doc={documentElement:{lang:'en'},body:new Element(),getElementById:id=>{assert.ok(ids[id],id);return ids[id]},createElement:tag=>new Element(tag),querySelectorAll:()=>[]};
 vm.runInNewContext(src,{HealthInspector:H,document:doc,URL:{createObjectURL:x=>{blob=x;return 'blob:safe'},revokeObjectURL:()=>{}},Blob,setTimeout:()=>{}});
 return {ids,doc,blob:()=>blob};
}
const sample='heartwood doctor: synthetic TEST_HOST\nPASS clock.sync <img src=x onerror=alert(1)> TEST_SECRET\nWARN private.unknown TEST_ADDRESS\nSummary: 0 fail, 1 warn, 1 pass, 0 unknown, 0 skipped.';
const previous='heartwood doctor: synthetic previous\nFAIL clock.sync x\nSummary: 1 fail, 0 warn, 0 pass, 0 unknown, 0 skipped.';
function analyze(x,raw=sample){x.ids.input.value=raw;x.ids.analyze.click();}
test('empty state and sample',()=>{const x=harness();assert.ok(x.ids.overview.classes.has('hide'));x.ids.demo.click();assert.equal(x.ids.status.textContent,'Attention needed');assert.equal(x.ids.rows.children.length,8);assert.ok(!x.ids.demoBanner.classes.has('hide'))});
test('filters: status, area, search',()=>{const x=harness();x.ids.demo.click();x.ids.filter.value='UNKNOWN';x.ids.filter.emit('change');assert.equal(x.ids.rows.children.length,1);x.ids.filter.value='all';x.ids.group.value='host';x.ids.group.emit('change');assert.equal(x.ids.rows.children.length,2);x.ids.group.value='all';x.ids.search.value='clock.sync';x.ids.search.emit('input');assert.equal(x.ids.rows.children.length,1)});
test('language switch',()=>{const x=harness();x.ids.demo.click();x.ids.lang.click();assert.equal(x.doc.documentElement.lang,'tr');assert.equal(x.ids.status.textContent,'İnceleme gerekiyor');x.ids.lang.click();assert.equal(x.doc.documentElement.lang,'en')});
test('demo mismatch rejected',()=>{const x=harness();x.ids.demo.click();x.ids.previous.value=previous;x.ids.compare.click();assert.ok(x.ids.compareErr.textContent.includes('synthetic'));assert.ok(x.ids.diffpanel.classes.has('hide'))});
test('untrusted evidence is a text node not HTML',()=>{const x=harness();analyze(x);assert.ok(x.ids.rows.allText.includes('<img src=x onerror=alert(1)>'));function traverse(n){assert.notEqual(n.tagName,'img');for(const c of n.children)traverse(c)}traverse(x.ids.rows)});
test('comparison changed and added',()=>{const x=harness();analyze(x);x.ids.previous.value=previous;x.ids.compare.click();assert.ok(!x.ids.diffpanel.classes.has('hide'));assert.ok(x.ids.diffs.allText.includes('Changed: 1'));assert.ok(x.ids.diffs.allText.includes('Added: 1'))});
test('summary download content',async()=>{const x=harness();analyze(x);x.ids.save.click();const s=await x.blob().text(), o=JSON.parse(s);assert.equal(o.omittedUnknownIdentifiers,1);assert.equal(o.checks['clock.sync'].PASS,1);for(const v of ['TEST_HOST','TEST_SECRET','TEST_ADDRESS','private.unknown'])assert.ok(!s.includes(v))});
test('editing or invalid input clears earlier results',()=>{const x=harness();analyze(x);x.ids.input.value='bad';x.ids.input.emit('input');assert.ok(x.ids.overview.classes.has('hide'));x.ids.analyze.click();assert.equal(x.ids.err.textContent,'Missing or invalid Doctor header.');assert.ok(x.ids.overview.classes.has('hide'))});
test('file import and oversize rejection',async()=>{const x=harness();x.ids.file.files=[{size:sample.length,text:async()=>sample}];await x.ids.file.emit('change');assert.equal(x.ids.status.textContent,'Attention needed');x.ids.file.files=[{size:H.maxLength+1,text:async()=>{throw Error('Should not read')}}];await x.ids.file.emit('change');assert.ok(x.ids.err.textContent.includes('2 MiB'));assert.ok(x.ids.overview.classes.has('hide'))});
test('stale file request cannot override new input',async()=>{const x=harness();let resolve;x.ids.file.files=[{size:1,text:()=>new Promise(r=>resolve=r)}];const pending=x.ids.file.emit('change');x.ids.input.value=previous;x.ids.input.emit('input');x.ids.analyze.click();resolve(sample);await pending;assert.equal(x.ids.status.textContent,'Failure reported')});
test('clear all removes both reports, search and derived data',()=>{const x=harness();analyze(x);x.ids.previous.value=previous;x.ids.compare.click();assert.ok(!x.ids.diffpanel.classes.has('hide'));x.ids.search.value='TEST_SECRET';x.ids.clear.click();assert.ok(x.ids.overview.classes.has('hide'));assert.ok(x.ids.diffpanel.classes.has('hide'));for(const id of ['input','previous','search','file'])assert.equal(x.ids[id].value,'');for(const id of ['header','status','number','counts','track','rows','diffs','visible'])assert.equal(x.ids[id].allText,'');assert.equal(x.ids.track.attrs['aria-label'],'')});
test('built file has restrictive CSP, no network APIs, forms or external scripts',()=>{const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes("default-src 'none'"));assert.ok(!/<script\b[^>]*\bsrc=/i.test(html));assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(src));assert.ok(!/\.(innerHTML|outerHTML)\s*=/.test(src));assert.ok(!/\b(eval|Function)\s*\(/.test(src));});
