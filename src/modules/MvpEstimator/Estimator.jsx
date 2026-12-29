"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {trackEvent} from "@/shared/analytics.mjs";
import {ATTACHMENT_FORMATS,LIMITS,DISCLAIMER,budgetFloor} from "@/estimator/contracts.mjs";

const euro=(n)=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
const API="/api/mvp-estimator";
const examples=[
 ["SaaS","A SaaS where small agencies track client projects, log time and send monthly invoices that clients can pay online."],
 ["Marketplace","A marketplace where homeowners find and book vetted cleaners, pay in the app and leave reviews."],
 ["Mobile app","A mobile app for a gym chain where members book classes, track workouts and get reminders."],
 ["AI tool","An AI tool that reads supplier contracts, extracts key terms and flags risky clauses for a legal team."]
];
const primary="inline-flex items-center justify-center rounded-full bg-orange px-5 py-3 text-sm font-medium text-black hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed";
const secondary="inline-flex items-center justify-center rounded-full border border-white/15 px-4 py-2 text-sm text-offwhite hover:border-orange disabled:opacity-40";
const inputClass="w-full rounded-xl border border-white/15 bg-[#151417] px-4 py-3 text-offwhite placeholder:text-muted focus:border-orange focus:outline-none";
async function request(action,body){
 const file=body instanceof FormData;
 let r;
 try{r=await fetch(API+"?action="+action,{method:"POST",...(file?{}:{headers:{"Content-Type":"application/json"}}),body:file?body:JSON.stringify(body)});}
 catch{throw new Error("Connection interrupted. Please try again.");}
 let data;try{data=await r.json();}catch{throw new Error("The server could not process the request. Try a smaller file or try again.");}
 if(!r.ok||data.kind==="error")throw new Error(data.message||"Something went wrong. Please try again.");
 return data;
}
function Composer({value,onChange,onSend,files,onFiles,onRemove,disabled,busy,compact=false,canSend,hint}){
 const ref=useRef(null),picker=useRef(null),[dragging,setDragging]=useState(false);
 const handleFiles=(list)=>{if(!disabled)onFiles(Array.from(list||[]));};
 useEffect(()=>{const el=ref.current;if(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight,compact?180:280)+"px";}},[value,compact]);
 return <form onSubmit={e=>{e.preventDefault();if(canSend&&!disabled)onSend();}}
 onDragOver={e=>{if(Array.from(e.dataTransfer.types).includes("Files")){e.preventDefault();setDragging(true);}}}
 onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDragging(false);}}
 onDrop={e=>{e.preventDefault();setDragging(false);handleFiles(e.dataTransfer.files);}}
 className={"rounded-2xl border bg-[#1a191c] p-4 shadow-[0_12px_60px_#0005] focus-within:border-orange/60 "+(dragging?"border-orange":"border-white/15")}>
   {files.length>0&&<div className="mb-3 flex flex-wrap gap-2">{files.map(f=><div key={f.localId} className="flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs">
    <div className="min-w-0"><span className="block truncate max-w-[190px]" title={f.name}>{f.name}</span><span className={f.error?"text-red-300":"text-muted"}>{f.error|| (f.status==="reading"?"Reading…":f.data?.summaryOnly?"AI extraction ready":f.data?.truncated?"Partial text ready":"Ready")}</span></div>
    <button type="button" className="text-muted hover:text-offwhite p-1" aria-label={"Remove "+f.name} disabled={disabled&&f.status!=="error"} onClick={()=>onRemove(f.localId)}>×</button></div>)}</div>}
   <textarea ref={ref} value={value} onChange={e=>onChange(e.target.value.slice(0,compact?LIMITS.answerMax:LIMITS.ideaMax))} disabled={disabled} rows={compact?2:3}
    onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();if(canSend&&!disabled)onSend();}}}
    aria-label={compact?"Your answer":"Describe your product idea"} placeholder={compact?"Type your answer or add requirements…":"Describe your product idea…"}
    className={"block min-h-14 w-full resize-none bg-transparent leading-relaxed placeholder:text-muted/80 focus:outline-none "+(!compact?"text-lg":"text-base")}/>
   <div className="mt-3 flex items-center gap-3">
    <input type="file" multiple ref={picker} accept={ATTACHMENT_FORMATS} className="sr-only" aria-hidden="true" tabIndex={-1} onChange={e=>{handleFiles(e.target.files);e.target.value="";}}/>
    <button type="button" aria-label="Attach files" title="Attach files" disabled={disabled} onClick={()=>picker.current?.click()} className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-xl hover:bg-white/10 disabled:opacity-40">+</button>
    <p className="flex-1 text-[11px] leading-relaxed text-muted">{dragging?"Drop files to attach":hint||"PDF, DOCX, TXT, MD, CSV or images · up to 2 MB each"}</p>
    <button type="submit" disabled={!canSend||disabled||busy} aria-label={compact?"Send answer":"Send idea"} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange text-2xl text-black hover:brightness-110 disabled:bg-white/10 disabled:text-muted">↑</button>
   </div>
 </form>;
}
function PublicEstimate({brief,estimate,budgetTitle}){
 const delivery=estimate.included.filter(l=>l.group!=="feature"&&l.group!=="platform");
 return <article className="space-y-7" aria-label="MVP estimate">
  <div className="rounded-2xl border border-white/15 bg-[#171619] p-6 sm:p-8">
    <p className="font-mono text-xs uppercase tracking-widest text-orange">{budgetTitle||"Estimated starting price"}</p>
    <h2 className="mt-3 text-5xl font-medium tracking-tight sm:text-6xl">from {euro(estimate.startingPrice)}</h2>
    <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{estimate.startingPriceNote}</p>
    {estimate.timelineWeeks&&<p className="mt-5 text-sm">Indicative timeline: {estimate.timelineWeeks.min}–{estimate.timelineWeeks.max} weeks <span className="ml-1 text-muted">· not a commitment</span></p>}
    <p className="mt-5 border-l-2 border-orange pl-3 text-sm leading-relaxed text-muted">{DISCLAIMER}</p>
  </div>
  <div><h2 className="text-2xl font-medium">{brief.name}</h2>{brief.summary&&<p className="mt-2 leading-relaxed text-muted">{brief.summary}</p>}{brief.outcome&&<p className="mt-2 text-sm text-offwhite">Core outcome: {brief.outcome}</p>}<p className="mt-2 text-sm text-muted">First release: {estimate.platforms?.map(x=>({web:"Responsive web app",mobile:"iOS & Android app",desktop:"Desktop app",service:"Backend service",device:"Local device/runtime"}[x]||x)).join(" + ")}{estimate.approach==="rapid"?" · Rapid MVP / lean discovery":""}</p></div>
  <section><h3 className="text-xl font-medium">Product scope included in this estimate</h3><div className="mt-4 grid gap-3 sm:grid-cols-2">{estimate.blocks.map((b,i)=><div key={i} className="rounded-xl border border-white/10 bg-white/[0.025] p-5"><h4 className="text-base font-medium text-orange">{b.title}</h4>{b.outcome&&<p className="mt-1 text-xs leading-relaxed text-muted">{b.outcome}</p>}<ul className="mt-4 space-y-3">{b.features.map((f,j)=><li key={j} className="border-t border-white/10 pt-2"><p className="text-sm font-medium">{f.title}{f.simplified&&<span className="ml-2 text-[10px] uppercase text-muted">basic version</span>}</p><p className="mt-1 text-sm leading-relaxed text-muted">{f.description}</p></li>)}</ul></div>)}</div></section>
  <section className="rounded-xl border border-white/10 p-5"><h3 className="font-medium">Delivery included</h3><p className="mt-2 text-sm leading-relaxed text-muted">{delivery.map(l=>l.label).join(" · ")}</p></section>
  {estimate.later?.length>0&&<section><h3 className="text-xl font-medium">Phase 2 — not included in this price</h3><ul className="mt-3 space-y-2">{estimate.later.map(l=><li key={l.id} className="rounded-xl border border-white/10 p-3 text-sm"><span className="font-medium">{l.label}</span><span className="block mt-1 text-muted">{l.note}</span></li>)}</ul></section>}
  {estimate.tradeoffs?.length>0&&<Lists title="Scope trade-offs" items={estimate.tradeoffs}/>}
  {estimate.processExcluded?.length>0&&<Lists title="Optional discovery work left out" items={estimate.processExcluded}/>}
  <Lists title="Standards we keep" items={estimate.standardsKept}/>
  <div className="grid gap-4 sm:grid-cols-2"><Lists title="Assumptions" items={estimate.assumptions}/><Lists title="Not included" items={estimate.exclusions}/></div>
  <p className="text-xs leading-relaxed text-muted">{estimate.heuristicsNote}</p>
 </article>;
}
function Lists({title,items}){if(!items?.length)return null;return <section className="rounded-xl border border-white/10 p-5"><h3 className="font-medium">{title}</h3><ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted">{items.map((t,i)=><li key={i}>{t}</li>)}</ul></section>;}
function Budget({baseline,onOptimize,busy}){
 const [kind,setKind]=useState("percent"),[percent,setPercent]=useState(20),[amount,setAmount]=useState("");
 const floor=budgetFloor(baseline),target=kind==="percent"?Math.max(floor,Math.floor(baseline*(100-percent)/100)):Number(amount);
 const valid=kind==="percent"?percent>0&&percent<=70:target>=floor&&target<baseline;
 return <section className="rounded-2xl border border-orange/30 bg-[#1a191c] p-5 sm:p-6">
   <h3 className="text-lg font-medium">Find a smaller first release</h3><p className="mt-2 text-sm text-muted">The original estimate includes your full requested scope. We can now reduce optional functionality or discovery work, not code quality, essential testing or security.</p>
   <div className="mt-5 flex flex-wrap gap-2">{[10,20,30,40,50,60,70].map(p=><button type="button" key={p} aria-pressed={kind==="percent"&&percent===p} onClick={()=>{setKind("percent");setPercent(p);setAmount("");}} className={"rounded-full border px-3 py-2 text-sm "+(kind==="percent"&&percent===p?"border-orange bg-orange/10":"border-white/15 hover:border-orange")}>{p}% less</button>)}</div>
   <div className="mt-4"><label htmlFor="reduction" className="text-xs text-muted">Custom reduction: {percent}%</label><input id="reduction" type="range" min="1" max="70" value={percent} onChange={e=>{setKind("percent");setPercent(Number(e.target.value));setAmount("");}} className="mt-2 block w-full accent-orange"/></div>
   <label className="mt-4 block text-sm text-muted">Or enter your budget in EUR<input type="number" min={floor} max={baseline-1} step="1" value={amount} onChange={e=>{setKind("amount");setAmount(e.target.value);}} placeholder={String(Math.max(floor,Math.floor(baseline*(100-percent)/100)))} className={"mt-2 "+inputClass}/></label>
   <p className="mt-4 text-sm">Your target: <strong>{target>0?euro(target):"—"}</strong> <span className="text-muted">· minimum target {euro(floor)} (30% of starting price)</span></p>
   {kind==="amount"&&target>0&&target<floor&&<p className="mt-2 text-sm text-orange">Below the optimization floor. Discuss the idea with our team instead.</p>}
   <button type="button" disabled={!valid||busy} onClick={()=>onOptimize({kind,value:kind==="percent"?percent:target})} className={"mt-4 "+primary}>{busy?"Optimizing…":"Optimize my MVP"}</button>
 </section>;
}
function Quote({token,onClose}){
 const [contact,setContact]=useState({name:"",email:"",company:"",message:"",contactPermission:false}),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[sent,setSent]=useState(false);
 const change=(k,v)=>setContact(s=>({...s,[k]:v}));
 async function submit(e){e.preventDefault();setBusy(true);setStatus("");try{const r=await request("quote",{token,contact});if(r.kind!=="sent")throw new Error("Please try again.");setSent(true);trackEvent("mvp_quote_sent");}catch(e){setStatus(e.message);}finally{setBusy(false);}}
 return <section className="rounded-2xl border border-white/15 bg-[#1a191c] p-5 sm:p-6">
   <div className="flex items-center justify-between gap-4"><h3 className="text-xl">Discuss your MVP</h3><button type="button" onClick={onClose} className="text-muted hover:text-offwhite">Close</button></div>
   {sent?<p role="status" className="mt-4 text-offwhite">Your request was sent to our team. We will contact you about the next steps.</p>:<form className="mt-4 grid gap-4" onSubmit={submit}>
    <p className="text-sm text-muted">We will receive your answers, proposed scope, estimate and file names (not the uploaded files).</p>
    <label className="text-sm">Name<input required minLength={2} maxLength={100} value={contact.name} onChange={e=>change("name",e.target.value)} className={"mt-1 "+inputClass}/></label>
    <label className="text-sm">Email<input required type="email" maxLength={254} value={contact.email} onChange={e=>change("email",e.target.value)} className={"mt-1 "+inputClass}/></label>
    <label className="text-sm">Company (optional)<input maxLength={120} value={contact.company} onChange={e=>change("company",e.target.value)} className={"mt-1 "+inputClass}/></label>
    <label className="text-sm">Additional message (optional)<textarea maxLength={1000} value={contact.message} onChange={e=>change("message",e.target.value)} className={"mt-1 "+inputClass} rows={3}/></label>
    <label className="flex gap-2 text-sm text-muted"><input required type="checkbox" checked={contact.contactPermission} onChange={e=>change("contactPermission",e.target.checked)} className="mt-1 accent-orange"/>I agree that Crashdevils may contact me by email about this MVP estimate.</label>
    <button className={primary} type="submit" disabled={busy||!contact.contactPermission}>{busy?"Sending…":"Request a detailed quote"}</button>{status&&<p role="alert" className="text-sm text-red-300">{status}</p>}
   </form>}
 </section>;
}
export default function Estimator(){
 const [available,setAvailable]=useState(null),[idea,setIdea]=useState(""),[started,setStarted]=useState(false),[files,setFiles]=useState([]),[answers,setAnswers]=useState([]),[question,setQuestion]=useState(null),[answer,setAnswer]=useState(""),[picked,setPicked]=useState([]),[out,setOut]=useState(null),[adjusted,setAdjusted]=useState(null),[budgetOpen,setBudgetOpen]=useState(false),[quoteOpen,setQuoteOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[copy,setCopy]=useState("");
 const fileRef=useRef([]),loading=useRef(false),end=useRef(null),generation=useRef(0);
 const trackedOpen=useRef(false);
 useEffect(()=>{if(!trackedOpen.current){trackedOpen.current=true;trackEvent("mvp_estimator_open");}},[]);
 useEffect(()=>{let mounted=true;fetch(API,{cache:"no-store"}).then(r=>r.json()).then(r=>{if(mounted)setAvailable(r.available===true);}).catch(()=>{if(mounted)setAvailable(false);});return()=>{mounted=false;};},[]);
 useEffect(()=>{fileRef.current=files;},[files]);
 useEffect(()=>{if(started)end.current?.scrollIntoView({behavior:"smooth",block:"end"});},[question,out,adjusted,started]);
 const updateFiles=fn=>{const next=fn(fileRef.current);fileRef.current=next;setFiles(next);};
 async function addFiles(list){
   if(busy||available!==true)return;
   const epoch=generation.current;
   setError("");const capacity=LIMITS.maxFiles-fileRef.current.length;
   if(list.length>capacity)setError("You can attach up to five files. Extra files were not added.");
   const newFiles=list.slice(0,Math.max(0,capacity)).map((file,i)=>({file,localId:crypto.randomUUID?.()||Date.now()+"-"+i,name:file.name,status:"reading"}));
   updateFiles(old=>[...old,...newFiles]);
   for(const f of newFiles){try{
    if(f.file.size>LIMITS.maxFileBytes)throw new Error("Over 2 MB");
    const form=new FormData();form.append("file",f.file);
    const r=await request("attach",form);if(r.kind!=="attachment")throw new Error("Could not read file");
    if(epoch===generation.current)updateFiles(old=>old.map(x=>x.localId===f.localId?{...x,status:"ready",data:r.attachment,file:undefined}:x));
   }catch(e){if(epoch===generation.current)updateFiles(old=>old.map(x=>x.localId===f.localId?{...x,status:"error",error:e.message,file:undefined}:x));}}
 }
 function removeFile(id){updateFiles(old=>old.filter(f=>f.localId!==id));}
 const readyFiles=files.filter(f=>f.status==="ready").map(f=>f.data);
 const fileBusy=files.some(f=>f.status==="reading"),fileErrors=files.some(f=>f.status==="error");
 const canStart=(idea.trim().length>=LIMITS.ideaMin||readyFiles.length>0)&&!fileBusy&&!fileErrors;
 async function run(nextAnswers,finalize=false){
   if(loading.current||fileBusy||fileErrors||available!==true)return;
   loading.current=true;setBusy(true);setError("");setStarted(true);
   try{
    const result=await request("converse",{idea,answers:nextAnswers,attachments:readyFiles,finalize});
    setAnswers(nextAnswers);setPicked([]);setAnswer("");
    if(result.kind==="question"){setQuestion(result.question);setOut(null);}
    else if(result.kind==="estimate"){trackEvent("mvp_estimate_completed");setQuestion(null);setOut(result);setAdjusted(null);setQuoteOpen(false);setBudgetOpen(false);}
    else if(result.kind==="rejected"){setError(result.message);setStarted(false);setAnswers([]);setQuestion(null);}
    else throw new Error("Please try again.");
   }catch(e){setError(e.message);}finally{loading.current=false;setBusy(false);}
 }
 function answerQuestion(){let value=[...picked,answer.trim()].filter(Boolean).join("; ");if(!value&&readyFiles.length)value="Refer to attached requirements.";if(!value||!question)return;run([...answers,{question:question.text,answer:value.slice(0,LIMITS.answerMax)}]);}
 async function optimize(budget){if(!out||loading.current)return;loading.current=true;setBusy(true);setError("");try{const result=await request("optimize",{token:out.token,budget});if(result.kind==="optimized"){trackEvent("mvp_budget_optimized");setAdjusted(result);setQuoteOpen(false);}else setError(result.message||"Please check your target.");}catch(e){setError(e.message);}finally{setBusy(false);loading.current=false;}}
 function reset(){generation.current++;setStarted(false);setIdea("");setFiles([]);fileRef.current=[];setAnswers([]);setQuestion(null);setAnswer("");setPicked([]);setOut(null);setAdjusted(null);setBudgetOpen(false);setQuoteOpen(false);setError("");}
 const visible=adjusted?.optimization?.estimate||out?.estimate;
 const token=adjusted?.adjustedToken||out?.token;
 async function copyEstimate(){
  if(!visible)return;
  const text=[out.brief.name,"Estimated starting price: from "+euro(visible.startingPrice),visible.startingPriceNote,...visible.blocks.flatMap(b=>[b.title,...b.features.map(f=>"- "+f.title+": "+f.description)]),"Phase 2: "+visible.later.map(l=>l.label).join(", "),"Assumptions: "+visible.assumptions.join("; "),"Not included: "+visible.exclusions.join("; "),DISCLAIMER].join("\n");
  try{await navigator.clipboard.writeText(text);setCopy("Copied");}catch{setCopy("Could not copy. Use Print / Save PDF instead.");}
 }
 return <div className="min-h-screen bg-[#010004] text-offwhite [font-family:var(--font-geist),sans-serif]"><style>{`@media print{body{background:white!important;color:black!important}.mvp-shell{color:black!important;background:white!important}.mvp-shell *{color:black!important;border-color:#aaa!important;background:transparent!important;box-shadow:none!important}.mvp-no-print{display:none!important}.mvp-output{max-width:none!important;margin:0!important;padding:0!important}.mvp-output section,.mvp-output article{break-inside:avoid}}`}</style>
  <div className="mvp-shell min-h-screen">
   <header className="mvp-no-print mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-7 lg:px-20"><Link href="/" aria-label="Crashdevils home"><Image src="/assets/logoWithText.svg" width={171} height={30} alt="Crashdevils" priority className="w-[145px] sm:w-[171px] h-auto"/></Link><div className="flex items-center gap-4"><Link href="/mvp-development" className="text-xs text-muted hover:text-offwhite">MVP Development</Link>{started&&<button type="button" disabled={busy||fileBusy} onClick={reset} className="text-xs text-muted hover:text-offwhite">Start over</button>}</div></header>
   {!started?<main className="mvp-no-print relative flex min-h-[calc(100vh-110px)] items-center justify-center px-5 pb-24 pt-10"><div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55vh] bg-[radial-gradient(ellipse_at_bottom,rgba(188,74,19,0.25),transparent_65%)]"/><div className="relative w-full max-w-[680px]">
    <h1 className="text-center text-[clamp(2rem,5vw,3.3rem)] font-medium tracking-tight">What do you want to build?</h1><p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted">Describe your idea. Get a preliminary MVP scope and cost based on your requirements.</p>
    {available===false&&<p role="status" className="mt-5 rounded-xl border border-white/15 p-4 text-sm text-muted">The AI estimator is temporarily unavailable. <Link href="/#contact" className="text-orange">Discuss your MVP with our team.</Link></p>}
    <div className="mt-8"><Composer value={idea} onChange={setIdea} onSend={()=>run([])} disabled={available!==true||busy} busy={fileBusy} canSend={canStart} files={files} onFiles={addFiles} onRemove={removeFile}/></div>
    <div className="mt-5 flex flex-wrap justify-center gap-2">{examples.map(([label,prompt])=><button disabled={available!==true} key={label} type="button" className={secondary} onClick={()=>setIdea(prompt)}>{label}</button>)}</div>
    <p className="mx-auto mt-5 max-w-xl text-center text-xs leading-relaxed text-muted">Your idea and attachments are processed by our AI provider (OpenAI). Do not upload secrets, credentials or sensitive personal data. We do not store original files. No email required to see your estimate.</p>{error&&<p role="alert" className="mt-4 text-center text-sm text-red-300">{error}</p>}
   </div></main>:<main className="mvp-output mx-auto max-w-[850px] px-5 pb-20 pt-6">
    <div className="mvp-no-print"><div className="ml-auto mb-6 max-w-[90%] rounded-2xl bg-[#1a191c] px-5 py-4"><p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{idea||"Attached product requirements"}</p>{readyFiles.length>0&&<p className="mt-2 break-words text-xs text-muted">{readyFiles.map(f=>f.name).join(" · ")}</p>}</div>
    {answers.map((a,i)=><div className="mb-5 text-sm" key={i}><p className="mb-2 leading-relaxed">{a.question}</p><p className="ml-auto w-fit max-w-[90%] rounded-xl bg-[#1a191c] px-4 py-3 break-words">{a.answer}</p></div>)}
    {question&&!out&&<section className="mb-6"><h2 className="mb-4 text-xl font-medium">{question.text}</h2><div className="mb-4 flex flex-wrap gap-2">{question.options.map(option=><button type="button" key={option} disabled={busy} aria-pressed={picked.includes(option)} onClick={()=>setPicked(old=>question.allowMultiple?(old.includes(option)?old.filter(x=>x!==option):[...old,option]):[option])} className={secondary+(picked.includes(option)?" border-orange! bg-orange/10":"")}>{option}</button>)}</div><Composer compact value={answer} onChange={setAnswer} canSend={!!(picked.length||answer.trim()||readyFiles.length)&&!fileBusy&&!fileErrors} onSend={answerQuestion} files={files} onFiles={addFiles} onRemove={removeFile} busy={fileBusy} disabled={busy}/><button type="button" disabled={busy||fileBusy||fileErrors} onClick={()=>run(answers,true)} className="mt-3 text-xs text-muted hover:text-offwhite">Estimate with what we know</button></section>}
    {busy&&<p role="status" className="my-5 animate-pulse text-sm text-muted"> {out?"Refining your first release…":"Reviewing your requirements…"} </p>}
    {!busy&&!question&&!out&&<button type="button" className={secondary} onClick={()=>run(answers)}>Try again</button>}
    {error&&<p role="alert" className="my-4 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}
    </div>
    {out&&visible&&<><div className="mvp-no-print mb-4 flex flex-wrap items-center justify-between gap-3"><span className="font-mono text-xs uppercase tracking-widest text-muted">Your MVP estimate</span>{adjusted&&<button type="button" className={secondary} disabled={busy} onClick={()=>{setAdjusted(null);setQuoteOpen(false);}}>Original estimate</button>}</div>
    {adjusted&&<div className="mb-4 rounded-xl border border-white/15 p-4 text-sm"><strong className={adjusted.optimization.status==="fits"?"text-green-300":"text-orange"}>{adjusted.optimization.status==="fits"?"Budget target met":"Budget target not met"}</strong><p className="mt-2 leading-relaxed text-muted">{adjusted.optimization.explanation}</p></div>}
    <PublicEstimate brief={out.brief} estimate={visible}/>
    {adjusted?.optimization.alternatives?.length>0&&<section className="mt-6"><h3 className="text-xl">Other options</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{adjusted.optimization.alternatives.map(a=><div key={a.id} className="rounded-xl border border-white/10 p-4"><p className="font-medium">{a.title}</p>{a.startingPrice!==null&&<p className="mt-1 text-orange">from {euro(a.startingPrice)}</p>}<p className="mt-2 text-sm text-muted">{a.description}</p></div>)}</div></section>}
    <div className="mvp-no-print mt-7 space-y-4"><div className="flex flex-wrap gap-3"><button type="button" className={primary} disabled={busy} onClick={()=>setQuoteOpen(v=>!v)}>Discuss my MVP</button><button type="button" className={secondary} disabled={busy} onClick={()=>setBudgetOpen(v=>!v)}>My budget is lower</button><button type="button" className={secondary} onClick={copyEstimate}>Copy summary</button><button type="button" className={secondary} onClick={()=>window.print()}>Print / Save PDF</button><button type="button" className={secondary} disabled={busy} onClick={()=>{setStarted(false);setOut(null);setAdjusted(null);setQuestion(null);setAnswers([]);setError("");}}>Revise idea</button></div>{copy&&<p role="status" className="text-xs text-muted">{copy}</p>}{budgetOpen&&<Budget baseline={out.estimate.startingPrice} onOptimize={optimize} busy={busy}/>}
    {quoteOpen&&<Quote key={token} token={token} onClose={()=>setQuoteOpen(false)}/>}</div></>}
    <div ref={end}/></main>}
   <footer className="mvp-no-print px-5 py-5 text-center text-xs text-muted"><Link href="/" className="hover:text-offwhite">Crashdevils.com</Link> · <Link href="/mvp-development-cost" className="hover:text-offwhite">MVP cost guide</Link> · <a href="mailto:info@crashdevils.com" className="hover:text-offwhite">Contact</a></footer>
  </div>
 </div>;
}
