import test from "node:test";
import assert from "node:assert/strict";
import { parseSitemap, changedPaths, publish, SITE } from "../scripts/indexnow.mjs";

const paths = ["/","/mvp-development","/services","/mvp-calculator","/cases","/cases/car-devils","/mvp-development-cost"];
const xml = "<urlset>" + [...paths.map(p=>SITE+p), SITE+"/srp", SITE+"/api/test", "https://other.example/", SITE+"/cases?secret=x"].map(u=>"<url><loc>"+u+"</loc></url>").join("") + "</urlset>";
const key = "a".repeat(32);
const sitemap = parseSitemap(xml);
test("production sitemap rejects noncanonical and private URLs",()=>{assert.equal(sitemap.size,paths.length);assert.equal(sitemap.has("/srp"),false);assert.throws(()=>parseSitemap("<urlset/>"));});
test("changes map to public routes only; internal proposals excluded",()=>{
 assert.deepEqual(changedPaths([{status:"M",file:"app/mvp-development/page.js"},{status:"M",file:"public/srp/index.html"}],sitemap),["/mvp-development"]);
 assert.deepEqual(changedPaths([{status:"M",file:"src/modules/MvpEstimator/Estimator.jsx"}],sitemap),["/mvp-calculator"]);
 assert.deepEqual(changedPaths([{status:"M",file:"docs/notes.md"}],sitemap),[]);
 assert.deepEqual(changedPaths([{status:"A",file:"public/"+key+".txt"}],sitemap),[...paths].sort());
});
test("first submission verifies live ownership, reads sitemap, sends only public URLs",async()=>{
 const calls=[];const mock=async(url,opts)=>{calls.push({url,opts});return new Response(calls.length===1?key:calls.length===2?xml:"",{status:calls.length===3?202:200});};
 const result=await publish({key,initial:true,fetcher:mock});
 assert.equal(result.count,paths.length);assert.equal(result.status,202);
 assert.equal(calls[2].url,"https://api.indexnow.org/indexnow");
 const body=JSON.parse(calls[2].opts.body);assert.deepEqual(body.urlList,[...paths].sort().map(p=>SITE+p));assert.equal(body.host,"crashdevils.com");
});
test("do not submit when production key is missing or changed",async()=>{
 let calls=0;await assert.rejects(()=>publish({key,initial:true,fetcher:async()=>{calls++;return new Response("wrong")}}),/key not available/);assert.equal(calls,1);
});
test("dry run performs no submission and HTTP failures are surfaced",async()=>{
 let n=0;const mock=async()=>new Response(++n===1?key:xml,{status:200});assert.equal((await publish({key,initial:true,dryRun:true,fetcher:mock})).status,null);assert.equal(n,2);
 n=0;await assert.rejects(()=>publish({key,initial:true,fetcher:async()=>new Response(++n===1?key:n===2?xml:"",{status:n===3?429:200})}),/HTTP 429/);
});
