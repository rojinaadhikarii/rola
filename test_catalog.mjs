import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const html = readFileSync("index.html","utf8");
const base = html.slice(html.indexOf("const catalog = ["),html.indexOf("if (typeof catalogAdditions"));
const source = readFileSync("catalog-additions.js","utf8");
const app = readFileSync("app.js","utf8");
const media = app.slice(app.indexOf("const media ="), app.indexOf("};",app.indexOf("const media ="))+2);
const {items, unavailableProducts, brandBarcodes} = vm.runInNewContext(
  source + base + media + '\n({items:[...catalog.map(p=>({...p,url:media[p.id][0],image:media[p.id][1]})),...catalogAdditions],unavailableProducts,brandBarcodes})'
);
const ids = new Set(items.map(p=>p.id));
test("catalog has unique identities, positive prices and secure links",()=>{
  assert.equal(ids.size,items.length);
  assert.equal(new Set(items.map(p=>p.brand+" "+p.name)).size,items.length);
  for(const p of items){
    assert.ok(p.type && p.name && p.brand && p.category && p.id);
    assert.ok(Number.isFinite(p.price) && p.price>0,p.id);
    for(const value of [p.url,p.image]) assert.equal(new URL(value).protocol,"https:",p.id);
  }
});
test("stock and package codes reference known products",()=>{
  for(const id of unavailableProducts) assert.ok(ids.has(id));
  for(const [code,id] of Object.entries(brandBarcodes)){
    assert.ok(ids.has(id));
    assert.equal([...code].reverse().reduce((s,n,i)=>s+Number(n)*(i%2?3:1),0)%10,0,code);
  }
});
test("each product has an audit entry",()=>{
  const rows = readFileSync("catalog-audit.csv","utf8").trim().split("\n").slice(1);
  assert.equal(rows.length,items.length);
  assert.deepEqual(new Set(rows.map(row=>row.split(",")[0])),ids);
});
