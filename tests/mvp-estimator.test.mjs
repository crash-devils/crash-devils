import {test} from "node:test";
import assert from "node:assert/strict";
import {getConfig,parseScope,initialEstimate,optimizeEstimate,converse,callStructured,SCOPE_SCHEMA,matches} from "../src/estimator/agent.server.mjs";
import {computeEstimate,normalizeSelection,roundUpPrice} from "../src/estimator/engine.server.mjs";
import {startingPriceFor} from "../src/estimator/optimizer.server.mjs";
import {signState,verifyState,readBudget,readConversation,readContact,allowed,boundedBody} from "../src/estimator/security.server.mjs";
import {ingestFile} from "../src/estimator/attachments.server.mjs";
import {DISCLAIMER} from "../src/estimator/contracts.mjs";

const cfg={sellRateEur:25};
function fixture(ids,{platforms=["web"],priorities={}}={}){
 return {status:"ready",questions:[],product_name:"Example",summary:"A usable product",core_outcome:"Users complete their main workflow",platforms,design_status:"none",clarity:"medium",first_platform:"both",modules:ids.map((id,i)=>({id,complexity:"medium",quantity:id==="crud_entity"?3:1,phase:"mvp",priority:priorities[id]||"must",can_simplify:i>0,min_quantity:1,reason:"Users complete a product workflow",tradeoff:"This capability can follow later.",simplify_note:"Only the basic workflow is included."})),product_blocks:[{title:"Customer workflow",outcome:"Complete the core journey",features:ids.map(id=>({module_id:id,description:"Customer-facing workflow for "+id}))}],assumptions:["Responsive interface"],exclusions:[]};
}
for(const [name,ids,platforms] of [
 ["website",["content_pages","crud_entity"],["web"]],
 ["SaaS",["auth","crud_entity","payments","subscriptions","admin_panel"],["web"]],
 ["marketplace",["marketplace_core","booking","payments","reviews_ratings","messaging"],["web"]],
 ["multi-platform AI",["ai_integration","file_uploads","crud_entity","auth","roles_permissions","dashboard_analytics","third_party_integration"],["web","mobile"]]
]){
 test(name+" — priced scope and public redaction",()=>{
  const scope=parseScope(fixture(ids,{platforms})),r=initialEstimate(scope,cfg);
  assert.ok(r.estimate.startingPrice>=roundUpPrice(r.leanInternal.rawCost.min));
  assert.ok(r.estimate.blocks.length);assert.equal(r.estimate.disclaimer,DISCLAIMER);
  assert.ok(r.estimate.included.some(x=>x.id==="qa"));
  assert.ok(r.estimate.included.some(x=>x.id==="project_management"));
  assert.ok(r.estimate.included.some(x=>x.id==="deployment"));
  const text=JSON.stringify(r.estimate);
  for(const key of ["sellRateEur","minHours","maxHours","totalHours","rawCost","investment"])assert.ok(!text.includes(key));
  assert.deepEqual(initialEstimate(scope,cfg).estimate,r.estimate);
 });
}
test("80% starting price where feasible; exact scope cannot be underquoted",()=>{
 const scope=parseScope(fixture(["marketplace_core","booking","admin_panel","reviews_ratings","messaging","dashboard_analytics"],{priorities:{messaging:"could",reviews_ratings:"could",dashboard_analytics:"could",admin_panel:"should"}}));
 const r=startingPriceFor(scope.selection,cfg,scope.ranking);
 assert.equal(r.candidate,roundUpPrice(r.internal.investment.min*.8));
 assert.equal(r.amount,Math.max(r.candidate,roundUpPrice(r.publicInternal.rawCost.min)));
 assert.ok(r.applied.selection.modules.some(x=>x.id==="marketplace_core"&&x.phase==="mvp"));
 assert.ok(r.applied.selection.modules.some(x=>x.id==="auth"&&x.phase==="mvp"));
});
test("transitive dependency closure and conflicting later phase",()=>{
 let s=parseScope(fixture(["subscriptions"],{})).selection;
 assert.ok(s.modules.some(m=>m.id==="payments"&&m.phase==="mvp"));
 assert.ok(s.modules.some(m=>m.id==="auth"&&m.phase==="mvp"));
 let f=fixture(["marketplace_core","profile","auth"]);f.modules[1].phase="later";f.modules[2].phase="later";
 assert.ok(parseScope(f).selection.modules.every(m=>m.phase==="mvp"));
});
test("budget baseline, 30% floor, no repeat discount or essential cuts",()=>{
 const scope=parseScope(fixture(["booking","auth","notifications","admin_panel","reviews_ratings","messaging","dashboard_analytics"],{priorities:{notifications:"could",reviews_ratings:"could",messaging:"should",dashboard_analytics:"should",admin_panel:"should"}}));
 const first=initialEstimate(scope,cfg);
 assert.equal(optimizeEstimate(scope,{kind:"percent",value:71},cfg).kind,"below_floor");
 const r=optimizeEstimate(scope,{kind:"percent",value:70},cfg);
 assert.equal(r.kind,"optimized");
 const o=r.optimization,internal=computeEstimate(o.selection,cfg);
 assert.equal(o.estimate.startingPrice,roundUpPrice(internal.rawCost.min));
 assert.equal(o.status,o.estimate.startingPrice<=o.target.amount?"fits":"infeasible");
 assert.ok(o.target.amount>=first.estimate.startingPrice*.3);
 assert.ok(o.estimate.included.some(i=>i.id==="qa"));
 assert.ok(o.selection.modules.some(m=>m.id==="auth"&&m.phase==="mvp"));
 assert.ok(o.selection.modules.some(m=>m.id==="booking"&&m.phase==="mvp"));
});
test("untrusted price/rate keys rejected and strings filtered",()=>{
 const f=fixture(["crud_entity"]);f.rate=1;assert.equal(matches(SCOPE_SCHEMA,f),false);
 const g=fixture(["crud_entity"]);g.modules[0].reason="Free for €1 per hour";const scope=parseScope(g);assert.equal(scope.selection.modules[0].note,"");
 assert.equal(readBudget({kind:"percent",value:-1}),null);
 assert.equal(readConversation({idea:"A customer booking application",answers:[],attachments:[],rate:1}).rate,undefined);
});
test("AI questions, rejection, estimate and missing data",async()=>{
 const q=fixture(["crud_entity"]);q.status="needs_info";q.questions=[{text:"Which users need access?",options:["Customers","Staff"],allow_multiple:true}];
 const input={idea:"An app for staff and customers",answers:[],attachments:[],finalize:false};
 assert.equal((await converse(input,async()=>q)).kind,"question");
 assert.equal((await converse(input,async()=>({...q,status:"rejected"}))).kind,"rejected");
 assert.equal((await converse(input,async()=>fixture(["crud_entity"]))).kind,"estimate");
 await assert.rejects(converse({...input,finalize:true},async()=>q));
});
test("provider strict schema and no storage",async()=>{
 process.env.OPENAI_API_KEY="test-not-real";
 const f=fixture(["crud_entity"]);
 const output=await callStructured({name:"test",instructions:"Scope",visitor:{idea:"Test"},schema:SCOPE_SCHEMA},async(url,params)=>{
  const body=JSON.parse(params.body);assert.equal(body.store,false);assert.equal(body.text.format.strict,true);assert.equal(body.max_output_tokens,3500);assert.ok(url.endsWith("/responses"));
  return {ok:true,json:async()=>({status:"completed",output:[{type:"message",content:[{type:"output_text",text:JSON.stringify(f)}]}]})};
 });assert.deepEqual(output,f);
 delete process.env.OPENAI_API_KEY;
});
test("signed tokens reject tampering; no internal rate required",()=>{
 process.env.ESTIMATOR_SESSION_SECRET="fake".repeat(12);
 const token=signState({scope:{selection:{modules:[]}}});
 assert.ok(verifyState(token));assert.equal(verifyState(token.replace(/^./,"x")),null);assert.equal(verifyState(token+"x"),null);
 delete process.env.ESTIMATOR_SESSION_SECRET;
});
test("contact requires consent and validates email",()=>{
 assert.equal(readContact({name:"Test",email:"no",company:"",message:"",contactPermission:true}),null);
 assert.equal(readContact({name:"Test",email:"user@example.com",company:"",message:"",contactPermission:false}),null);
 assert.ok(readContact({name:"Test",email:"user@example.com",company:"",message:"",contactPermission:true}));
});
test("text attachments really read, truncation, type checking",async()=>{
 assert.equal((await ingestFile("brief.txt",Buffer.from("A marketplace for mechanics"))).text,"A marketplace for mechanics");
 assert.equal((await ingestFile("large.md",Buffer.from("a".repeat(7000)))).truncated,true);
 await assert.rejects(ingestFile("fake.pdf",Buffer.from("not pdf")),/corrupt/);
 await assert.rejects(ingestFile("file.exe",Buffer.from("file")),/unsupported/);
 await assert.rejects(ingestFile("macro.docx",Buffer.from("not zip")),/corrupt/);
});
test("binary document goes to provider and is labelled summary-only",async()=>{
 let called=false;
 const r=await ingestFile("brief.pdf",Buffer.from("%PDF-1.4\n test"),async payload=>{called=true;assert.equal(payload.extra[0].type,"input_file");return {readable:true,summary:"Requirements: booking flow."};});
 assert.ok(called);assert.equal(r.summaryOnly,true);assert.equal(r.text,"Requirements: booking flow.");
});
test("oversized request rejected before processing",async()=>{
 await assert.rejects(boundedBody(new Request("http://test",{method:"POST",body:"x".repeat(10)}),5),/too_large/);
});
test("Redis limiter fail-closed and weighted",async()=>{
 process.env.OPENAI_API_KEY="test-not-real";process.env.UPSTASH_REDIS_REST_URL="https://test.example";process.env.UPSTASH_REDIS_REST_TOKEN="fake";process.env.ESTIMATOR_SESSION_SECRET="fake".repeat(12);
 const req=new Request("http://test",{headers:{"x-vercel-forwarded-for":"192.0.2.1"}});
 assert.equal(await allowed(req,4,async(url,p)=>{const a=JSON.parse(p.body);assert.equal(a[0],"EVAL");assert.equal(a[5],4);assert.ok(!p.body.includes("192.0.2.1"));return {ok:true,json:async()=>({result:1})};}),true);
 assert.equal(await allowed(req,1,async()=>({ok:true,json:async()=>({result:0})})),false);
 assert.equal(await allowed(req,1,async()=>({ok:false})),null);
 for(const k of ["OPENAI_API_KEY","UPSTASH_REDIS_REST_URL","UPSTASH_REDIS_REST_TOKEN","ESTIMATOR_SESSION_SECRET"])delete process.env[k];
});
