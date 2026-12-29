import { Resend } from "resend";
import { converseWork as converse, initialWorkEstimate as initialEstimate, optimizeWorkEstimate as optimizeEstimate } from "@/estimator/workpackages.server.mjs";
import { configured, localPreview, sameOrigin, allowed, signState, verifyState, boundedBody, readConversation, readBudget, readContact } from "@/estimator/security.server.mjs";
import { ingestFile } from "@/estimator/attachments.server.mjs";
import { LIMITS } from "@/estimator/contracts.mjs";
export const runtime = "nodejs";
export const maxDuration = 180;
export const dynamic = "force-dynamic";

const json=(result,status=200)=>Response.json(result,{status,headers:{"Cache-Control":"no-store"}});
const err=(message,status)=>json({kind:"error",message},status);
const unavailable="The estimator is not available right now. Please contact our team to discuss your MVP.";
const fileErrors={unsupported:"This file format is not supported.",too_large:"This file is too large or complex. Try splitting the document or uploading a text version (up to 2 MB and 50,000 characters per file).",corrupt:"This file is corrupt or its contents do not match its format.",encrypted:"Please upload an unlocked document.",macro:"Macro-enabled documents are not accepted.",unreadable:"We could not read relevant requirements in this file. Try a text brief or screenshot."};
export async function GET(){return json({available:configured()||localPreview()});}
export async function POST(request){
 if(!sameOrigin(request))return err("Please send requests from the calculator.",403);
 if(!configured()&&!localPreview())return err(unavailable,503);
 const action=new URL(request.url).searchParams.get("action")||"converse";
 if(!["converse","attach","optimize","quote"].includes(action))return err("Unknown action.",400);
 const permitted=await allowed(request,action==="attach"?4:action==="quote"?3:action==="converse"?3:1);
 if(permitted===null)return err(unavailable,503);
 if(!permitted)return err("Too many requests. Please try again later or contact our team.",429);
 try{
  if(action==="attach"){
   const type=request.headers.get("content-type")||"";
   if(!type.startsWith("multipart/form-data;"))return err("Select a supported file.",400);
   const raw=await boundedBody(request,LIMITS.maxFileBytes+65536);
   const form=await new Response(raw,{headers:{"Content-Type":type}}).formData();
   const file=form.get("file");
   if(!file||typeof file==="string"||file.size>LIMITS.maxFileBytes)return err("Choose a supported file, up to 2 MB.",400);
   const attachment=await ingestFile(file.name,Buffer.from(await file.arrayBuffer()));
   return json({kind:"attachment",attachment});
  }
  if(!(request.headers.get("content-type")||"").startsWith("application/json"))return err("Invalid request.",400);
  const input=JSON.parse((await boundedBody(request,600000)).toString("utf8"));
  if(action==="converse"){
   const parsed=readConversation(input);
   if(!parsed)return err("Please describe your idea or add a readable file. Check input limits.",400);
   const result=await converse(parsed);
   if(result.kind!=="estimate")return json(result);
   const {brief,estimate,scope}=result;
   // Encrypted authenticated session: private effort estimates are never exposed.
   const token=signState({scope,idea:parsed.idea,answers:parsed.answers,files:parsed.attachments.map(({name})=>name)});
   return json({kind:"estimate",brief,estimate,token});
  }
  const state=verifyState(input.token);
  if(!state||state.scope.version!==3)return err("This estimate has expired or changed. Please calculate it again.",400);
  if(action==="optimize"){
   const budget=readBudget(input.budget);
   if(!budget)return err("Enter a positive budget or reduction.",400);
   const result=optimizeEstimate(state.scope,budget);
   if(result.kind!=="optimized")return json(result);
   const {selection,internal,...optimization}=result.optimization;
   const adjustedToken=signState({scope:state.scope,idea:state.idea,answers:state.answers,files:state.files,budget});
   return json({kind:"optimized",optimization,adjustedToken});
  }
  if(action==="quote"){
   const contact=readContact(input.contact);
   if(!contact)return err("Enter your name, a valid email address and contact permission.",400);
   if(!process.env.RESEND_API_KEY)return err("Email delivery is unavailable. Please contact info@crashdevils.com directly.",503);
   const initial=initialEstimate(state.scope),adjusted=state.budget?optimizeEstimate(state.scope,state.budget):null;
   const estimate=adjusted?.kind==="optimized"?adjusted.optimization.estimate:initial.estimate;
   const lean=adjusted?.kind==="optimized"?adjusted.optimization.internal:initial.leanInternal;
   const euro=n=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
   const summary=[
    "New MVP enquiry (preliminary, not a quotation)",
    "Name: "+contact.name,"Email: "+contact.email,"Company: "+contact.company,"Contact permission: yes",
    "Idea: "+state.idea,"File names only: "+(state.files||[]).join(", "),
    "Answers: "+(state.answers||[]).map(a=>a.question+" — "+a.answer).join("\n"),
    "Product: "+initial.brief.name+" — "+initial.brief.summary,
    "Public starting price: "+euro(estimate.startingPrice),
    "Original internal estimate: "+euro(initial.internal.investment.min)+"–"+euro(initial.internal.investment.max)+"; "+initial.internal.totalHours.min+"–"+initial.internal.totalHours.max+" hours",
    "Selected scope internal estimate: "+euro(lean.investment.min)+"–"+euro(lean.investment.max)+"; "+lean.totalHours.min+"–"+lean.totalHours.max+" hours",
    "Shared engineering (counted once):\n"+state.scope.sharedComponents.map(c=>c.title+": "+c.minHours+"–"+c.maxHours+" hours; "+c.implementation).join("\n"),
    "Incremental engineering breakdown:\n"+state.scope.packages.map(p=>p.title+": "+p.minHours+"–"+p.maxHours+" marginal hours; "+p.effortBasis+"; shared: "+p.sharedComponentIds.join(", ")).join("\n"),
    "Delivery breakdown:\n"+initial.internal.lines.map(l=>l.label+": "+l.minHours+"–"+l.maxHours+" hours").join("\n"),
    ...(state.budget?["Budget request: "+state.budget.kind+" "+state.budget.value]:[]),
    "Product scope:\n"+estimate.blocks.map(b=>b.title+"\n"+b.features.map(f=>"- "+f.title+": "+f.description).join("\n")).join("\n"),
    "Later: "+estimate.later.map(l=>l.label+" — "+l.note).join("\n"),
    "Assumptions: "+estimate.assumptions.join("; "),"Exclusions: "+estimate.exclusions.join("; "),
    "Customer message: "+contact.message,estimate.disclaimer
   ].join("\n\n");
   const delivery=await new Resend(process.env.RESEND_API_KEY).emails.send({from:"Crash Devils <noreply@crashdevils.com>",to:"info@crashdevils.com",replyTo:contact.email,subject:"New Crashdevils MVP enquiry",text:summary});
   if(delivery.error||!delivery.data?.id)return err("We could not send your request. Please try again or email us directly.",502);
   return json({kind:"sent"});
  }
 }catch(error){
  if(action==="attach"&&fileErrors[error.message])return err(fileErrors[error.message],400);
  if(error.message==="too_large")return err("Request is too large.",413);
  if(error instanceof SyntaxError)return err("Invalid request.",400);
  if(error.message==="busy")return err("The estimator is busy. Please try again later.",429);
  if(error.message==="refusal")return err("We could not interpret this input. Please describe the intended software product.",422);
  // Do not log request content, provider bodies or credentials.
  return err("Something went wrong. Your answers are still here; please try again.",502);
 }
}
