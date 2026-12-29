import test from "node:test";
import assert from "node:assert/strict";
import {parseWorkScope,initialWorkEstimate,optimizeWorkEstimate,converseWork,WORK_SCHEMA} from "../src/estimator/workpackages.server.mjs";
import {ingestFile} from "../src/estimator/attachments.server.mjs";
import {signState,verifyState} from "../src/estimator/security.server.mjs";
import {deflateRawSync} from "node:zlib";

// Synthetic, representative complex meeting-workflow regression; no customer documents committed.
const features=[
 ["Meeting setup and project context","Participants, roles, project dictionary and permissions","workflow",36,56],
 ["Live meeting capture","Bot joins meetings and records audio; reconnects and handles errors","integration",48,80],
 ["Transcription and diarization","Live and final multilingual transcription, speaker attribution and timestamps","ai",60,96],
 ["Semantic extraction","Evidence-linked decisions, actions, requirements, questions and confidence","ai",80,120],
 ["Human review","Risk-based approval and correction of structured results","workflow",56,88],
 ["Secure persistent records","Role-scoped access, versions, masking, audit and data retention","security",48,80],
 ["Storage recovery","Capacity monitoring, thresholds, forecasts and failover","infrastructure",40,64],
 ["Local processing","Local audio processing and queued fallback on an edge runtime","local_runtime",64,100],
 ["Downstream handoff","Contract and delivery to an external backlog service; not building that service","integration",20,32],
 ["Optional dashboard","Convenience trend charts that are not essential to recording and analysis","interface",24,40]
];
function fixture(){
 return {status:"ready",questions:[],name:"Meeting workflow",summary:"Live meeting analysis",outcome:"Capture and review work calls",platforms:["web","service","device"],clarity:"high",design_status:"none",
 requirements:features.map(([title,description],i)=>({id:"r"+i,title,description,source:"Requirements section "+(i+1),priority:i===9?"deferrable":"essential"})),
 shared_components:[],
 packages:features.map(([title,outcome,category,min_hours,max_hours],i)=>({id:"p"+i,title,outcome,category,min_hours,max_hours,requirement_ids:["r"+i],shared_component_ids:[],depends_on:i===0?[]:["p0"],effort_basis:"Implement feature, integrations, failure handling and unit tests",deferral_note:i===9?"Trend charts move to a subsequent release.":"",lean:{enabled:false,min_hours:0,max_hours:0,changes:[]}})),
 assumptions:["Managed meeting capture provider; no proprietary video stack"],exclusions:["External backlog service implementation"]};
}
const config={sellRateEur:25};
test("full first scope contains every explicit capability and realistic bottom-up calculation",()=>{
 const scope=parseWorkScope(fixture()),r=initialWorkEstimate(scope,config);
 assert.equal(r.estimate.blocks.length,10); assert.equal(r.estimate.later.length,0);
 assert.equal(r.estimate.approach,"standard");
 assert.equal(r.estimate.startingPrice,r.internal.investment.min);
 assert.ok(r.internal.totalHours.min>=590&&r.internal.totalHours.min<=800);
 assert.ok(r.estimate.startingPrice>=14750&&r.estimate.startingPrice<=21000);
 assert.ok(r.internal.totalHours.max>r.internal.totalHours.min);
 assert.ok(!JSON.stringify(r.estimate).includes("minHours"));
 console.log("Representative full-scope range:",r.internal.totalHours,r.internal.investment);
});
test("optimization starts from original scope, preserves core and reports infeasible target",()=>{
 const scope=parseWorkScope(fixture()),initial=initialWorkEstimate(scope,config);
 const result=optimizeWorkEstimate(scope,{kind:"percent",value:70},config).optimization;
 assert.equal(result.status,"not_met");assert.equal(result.estimate.blocks.length,9);assert.equal(result.estimate.later.length,1);
 assert.ok(result.estimate.startingPrice<initial.estimate.startingPrice);
 assert.ok(result.estimate.standardsKept.some(x=>x.includes("testing")));
 assert.equal(optimizeWorkEstimate(scope,{kind:"percent",value:71},config).kind,"below_floor");
 const another=optimizeWorkEstimate(scope,{kind:"percent",value:1},config).optimization;
 assert.equal(another.status,"fits");assert.equal(another.estimate.blocks.length,10);
});
test("dependency keeps a nominally optional package when needed by core",()=>{
 const f=fixture();f.packages[1].depends_on.push("p9");
 const s=parseWorkScope(f),r=optimizeWorkEstimate(s,{kind:"percent",value:70},config);
 assert.equal(r.optimization.estimate.blocks.length,10);
});
test("lost, duplicate, future-included, cyclic or malformed requirements are rejected",()=>{
 for(const mutate of [
  f=>f.packages.pop(),f=>f.packages[1].requirement_ids.push("r0"),f=>f.requirements[0].priority="explicit_future",
  f=>f.packages[0].depends_on=["p1"],f=>f.packages[1].depends_on=["missing"],f=>f.packages[0].max_hours=0,
  f=>f.packages[0].rate=0
 ]){const f=fixture();mutate(f);assert.throws(()=>parseWorkScope(f),/provider/);}
});
test("only explicit future requirements start outside initial scope",()=>{
 const f=fixture();f.requirements[9].priority="explicit_future";f.packages.pop();
 const r=initialWorkEstimate(parseWorkScope(f),config);
 assert.equal(r.estimate.blocks.length,9);assert.equal(r.estimate.later.length,1);
});
test("agent receives full attachment text and new schema with no auto-trim",async()=>{
 const content="Requirement ".repeat(1200)+"End-of-document local fallback";
 const r=await converseWork({idea:"",answers:[],attachments:[{name:"brief.docx",text:content,summaryOnly:false,truncated:false}],finalize:true},async args=>{
  assert.equal(args.schema,WORK_SCHEMA);assert.equal(args.visitor.attached_files[0].content,content);
  assert.match(args.instructions,/No automatic reductions/);return fixture();
 });
 assert.equal(r.kind,"estimate");assert.equal(r.estimate.blocks.length,10);
});
test("encrypted session conceals engineering estimates and protects integrity",()=>{
 process.env.ESTIMATOR_SESSION_SECRET="fake".repeat(12);
 const s=parseWorkScope(fixture()),token=signState({scope:s});
 assert.ok(!Buffer.from(token.split(".")[2],"base64url").toString("utf8").includes("minHours"));
 assert.deepEqual(verifyState(token).scope,s);
 const pieces=token.split(".");pieces[2]=(pieces[2][0]==="A"?"B":"A")+pieces[2].slice(1);
 assert.equal(verifyState(pieces.join(".")),null);
 delete process.env.ESTIMATOR_SESSION_SECRET;
});
function zipDoc(xml){
 const name=Buffer.from("word/document.xml"),raw=Buffer.from(xml),compressed=deflateRawSync(raw);
 const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(8,8);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(raw.length,22);local.writeUInt16LE(name.length,26);
 const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(8,10);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(raw.length,24);central.writeUInt16LE(name.length,28);
 const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);end.writeUInt32LE(central.length+name.length,12);end.writeUInt32LE(local.length+name.length+compressed.length,16);
 return Buffer.concat([local,name,compressed,central,name,end]);
}
test("DOCX reads full text and table requirements without AI summarization",async()=>{
 const file=zipDoc("<w:document><w:body><w:p><w:r><w:t>"+("Live capture &amp; approval. ".repeat(300))+"</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Last requirement: local fallback</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>");
 const r=await ingestFile("brief.docx",file,()=>{assert.fail("Unexpected AI summary");});
 assert.ok(r.text.length>6000);assert.match(r.text,/Live capture & approval/);assert.match(r.text,/Last requirement: local fallback/);assert.equal(r.truncated,false);assert.equal(r.summaryOnly,false);
});

test("reduced implementation is proposed only after budget request and shows precise tradeoff",()=>{
 const f=fixture();
 f.packages[2].lean={enabled:true,min_hours:32,max_hours:56,changes:[{requirement_id:"r2",description:"Final transcription with timestamps and speaker labels in one language.",tradeoff:"Live captions and mixed-language handling are deferred."}]};
 const scope=parseWorkScope(f),full=initialWorkEstimate(scope,config);
 assert.match(full.estimate.blocks[2].features[0].description,/Live and final/);
 const revised=optimizeWorkEstimate(scope,{kind:"percent",value:70},config).optimization;
 const block=revised.estimate.blocks.find(b=>b.title==="Transcription and diarization");
 assert.equal(block.features[0].simplified,true);assert.match(block.features[0].description,/one language/);
 assert.ok(revised.estimate.tradeoffs.some(t=>t.includes("Live captions")));
 assert.ok(revised.estimate.startingPrice<full.estimate.startingPrice);
});

test("V3 shared components are charged exactly once even when many packages reuse them",()=>{
 const f=fixture();
 f.shared_components=[{id:"s1",kind:"transcription_pipeline",title:"Shared transcription pipeline",implementation:"Shared provider streaming and batch client, audio normalization and transcript data model",min_hours:40,max_hours:64}];
 f.packages[1].shared_component_ids=["s1"];f.packages[1].min_hours=28;f.packages[1].max_hours=48;
 f.packages[2].shared_component_ids=["s1"];f.packages[2].min_hours=24;f.packages[2].max_hours=32;
 const scope=parseWorkScope(f);const r=initialWorkEstimate(scope,config);
 assert.deepEqual(r.internal.sharedHours,{min:40,max:64});
 assert.equal(r.internal.incrementalHours.min,scope.packages.reduce((n,p)=>n+p.minHours,0));
 assert.equal(r.estimate.blocks.length,10);
 assert.equal(r.internal.sharedComponents.length,1);
 assert.ok(!JSON.stringify(r.estimate).includes("minHours"));
});
test("shared component survives deferral when still required, and disappears when all consumers are deferred",()=>{
 const f=fixture();
 f.requirements[8].priority="deferrable";f.packages[8].deferral_note="Downstream handoff follows later.";
 f.shared_components=[{id:"s1",kind:"application_shell",title:"Common shell",implementation:"Shared dashboard components",min_hours:18,max_hours:24},
 {id:"s2",kind:"provider_connection",title:"Optional reporting connector",implementation:"Connector used by optional exports",min_hours:20,max_hours:30}];
 f.packages[0].shared_component_ids=["s1"];f.packages[8].shared_component_ids=["s1","s2"];f.packages[9].shared_component_ids=["s2"];
 const s=parseWorkScope(f),r=optimizeWorkEstimate(s,{kind:"percent",value:70},config).optimization;
 assert.deepEqual(r.internal.sharedComponents.map(c=>c.id),["s1"]);assert.ok(r.estimate.blocks.some(b=>b.title==="Meeting setup and project context"));
});
test("shared-only capability may have zero marginal effort but never zero total shared implementation",()=>{
 const f=fixture();f.shared_components=[{id:"s1",kind:"data_model",title:"Shared records",implementation:"Shared model for supported records",min_hours:18,max_hours:24}];
 f.packages[0].shared_component_ids=["s1"];f.packages[1].shared_component_ids=["s1"];
 f.packages[0].min_hours=0;f.packages[0].max_hours=0;
 const r=initialWorkEstimate(parseWorkScope(f),config);
 assert.equal(r.scope.packages[0].minHours,0);assert.equal(r.internal.sharedHours.min,18);assert.equal(r.estimate.blocks.length,10);
 const bad=fixture();bad.packages[0].min_hours=0;bad.packages[0].max_hours=0;assert.throws(()=>parseWorkScope(bad),/provider/);
});
test("duplicate shared IDs, duplicate titles, missing/unused shared references are rejected",()=>{
 for(const mutate of [
  f=>f.shared_components.push({...f.shared_components[0]}),
  f=>f.shared_components.push({...f.shared_components[0],id:"s2"}),
  f=>f.packages[0].shared_component_ids.push("missing"),
  f=>f.packages[0].shared_component_ids.push("s1"),
  f=>f.shared_components.push({...f.shared_components[0],id:"s2",title:"Unused component"})
 ]){
  const f=fixture();f.shared_components=[{id:"s1",kind:"data_model",title:"Shared records",implementation:"Shared model",min_hours:18,max_hours:24}];
  f.packages[0].shared_component_ids=["s1"];f.packages[1].shared_component_ids=["s1"];
  mutate(f);assert.throws(()=>parseWorkScope(f),/provider/);
 }
});
test("public PDF data strips leaked development totals and misleading delivery exclusions, keeps domain timing and prices",()=>{
 const f=fixture();
 f.assumptions.push("Full first-estimate scope: 802–1,448 development hours. No lean substitutions are applied.","Estimated effort: 802 hours.","Records are retained for 24 hours.");
 f.exclusions.push("General discovery, UI design, architecture/setup, cross-product QA, release management, and project management; these are separate from the development-hour estimate.");
 f.requirements[0].description="Store project metadata. Records are retained for 24 hours. Display a service cost of €50.";
 const r=initialWorkEstimate(parseWorkScope(f),config),output=JSON.stringify(r.estimate);
 assert.ok(!output.includes("802"));assert.ok(!output.includes("General discovery, UI design"));assert.match(output,/24 hours/);assert.match(output,/€50/);
 assert.ok(r.estimate.included.some(x=>x.label.includes("testing")));
});
