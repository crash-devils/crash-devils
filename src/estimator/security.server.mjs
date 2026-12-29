import {createHmac,createHash,createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {LIMITS} from "./contracts.mjs";

export function configured(){
 return Boolean(process.env.OPENAI_API_KEY && process.env.ESTIMATOR_SESSION_SECRET?.length>=32 && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}
export function localPreview(){
 return !process.env.VERCEL && process.env.NODE_ENV!=="production" && !!process.env.OPENAI_API_KEY && process.env.ESTIMATOR_SESSION_SECRET?.length>=32;
}
export function sameOrigin(request) {
 const origin=request.headers.get("origin");
 if(!origin)return false;
 try {return new URL(origin).host===request.headers.get("host") && request.headers.get("sec-fetch-site")!=="cross-site";}catch{return false;}
}
const mac=s=>createHmac("sha256",process.env.ESTIMATOR_SESSION_SECRET).update(s).digest("base64url");
const stateKey=()=>createHash("sha256").update("crashdevils-estimator-state-v2:"+process.env.ESTIMATOR_SESSION_SECRET).digest();
export function signState(payload){
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",stateKey(),iv);
 const data=Buffer.concat([cipher.update(JSON.stringify({...payload,version:2,exp:Date.now()+60*60*1000}),"utf8"),cipher.final()]);
 return ["v2",iv.toString("base64url"),data.toString("base64url"),cipher.getAuthTag().toString("base64url")].join(".");
}
export function verifyState(token){
 if(typeof token!=="string"||token.length>240000)return null;
 try{
  const parts=token.split(".");
  if(parts.length!==4||parts[0]!=="v2")return null;
  const iv=Buffer.from(parts[1],"base64url"),tag=Buffer.from(parts[3],"base64url");
  if(iv.length!==12||tag.length!==16)return null;
  // Canonical encoding also rejects alterations to unused base64 padding bits.
  if(iv.toString("base64url")!==parts[1]||tag.toString("base64url")!==parts[3])return null;
  const encrypted=Buffer.from(parts[2],"base64url");
  if(encrypted.toString("base64url")!==parts[2])return null;
  const decipher=createDecipheriv("aes-256-gcm",stateKey(),iv);decipher.setAuthTag(tag);
  const v=JSON.parse(Buffer.concat([decipher.update(encrypted),decipher.final()]).toString("utf8"));
  return v.version===2&&v.exp>Date.now()&&v.scope?v:null;
 }catch{return null;}
}
/** Atomic weighted fixed windows. Global cap protects the API even if clients rotate IPs. */
const LUA=`
local weight=tonumber(ARGV[1])
local h=tonumber(redis.call('GET',KEYS[1]) or '0')
local d=tonumber(redis.call('GET',KEYS[2]) or '0')
if h+weight>tonumber(ARGV[2]) or d+weight>tonumber(ARGV[3]) then return 0 end
redis.call('INCRBY',KEYS[1],weight)
redis.call('EXPIRE',KEYS[1],7200)
redis.call('INCRBY',KEYS[2],weight)
redis.call('EXPIRE',KEYS[2],172800)
return 1
`;
export async function allowed(request,weight=1,fetcher=fetch){
 if(!configured())return localPreview()?true:null;
 const now=Date.now(),ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const hashed=mac("ip:"+ip).slice(0,32);
 const hour=Math.floor(now/3600000),day=Math.floor(now/86400000);
 const stage=process.env.VERCEL_ENV==="preview"?"preview":"prod";
 const daily=Number(process.env.ESTIMATOR_DAILY_LIMIT)||250;
 const hourly=Number(process.env.ESTIMATOR_IP_HOURLY_LIMIT)||45;
 try{
  const r=await fetcher(process.env.UPSTASH_REDIS_REST_URL,{method:"POST",headers:{Authorization:"Bearer "+process.env.UPSTASH_REDIS_REST_TOKEN,"Content-Type":"application/json"},signal:AbortSignal.timeout(4500),
   body:JSON.stringify(["EVAL",LUA,2,"cd:estimate:"+stage+":ip:"+hashed+":"+hour,"cd:estimate:"+stage+":day:"+day,weight,Math.max(1,Math.min(hourly,100)),Math.max(1,Math.min(daily,2000))])});
  if(!r.ok)return null;
  const body=await r.json();return body.result===1?true:body.result===0?false:null;
 }catch{return null;}
}
export async function boundedBody(request,max){
 const declared=Number(request.headers.get("content-length")||0);
 if(declared>max)throw new Error("too_large");
 const reader=request.body?.getReader();
 if(!reader)throw new Error("invalid");
 let len=0;const chunks=[];
 try{
  while(true){const {done,value}=await reader.read();if(done)break;len+=value.byteLength;if(len>max){await reader.cancel();throw new Error("too_large");}chunks.push(Buffer.from(value));}
 }finally{reader.releaseLock();}
 return Buffer.concat(chunks,len);
}
const str=(v,max)=>typeof v==="string"&&v.length<=max;
export function readConversation(v){
 if(!v||!str(v.idea,LIMITS.ideaMax)||!Array.isArray(v.answers)||v.answers.length>LIMITS.maxAnswers||!Array.isArray(v.attachments)||v.attachments.length>LIMITS.maxFiles)return null;
 const idea=v.idea.trim();
 if(idea.length<LIMITS.ideaMin&&!v.attachments.length)return null;
 if(!v.answers.every(a=>a&&str(a.question,300)&&str(a.answer,LIMITS.answerMax)&&a.answer.trim()))return null;
 if(v.attachments.reduce((n,a)=>n+(typeof a?.text==="string"?a.text.length:0),0)>LIMITS.maxTotalAttachmentChars)return null;
 if(!v.attachments.every(a=>a&&str(a.name,150)&&str(a.text,LIMITS.maxAttachmentChars)&&a.text.trim()&&typeof a.summaryOnly==="boolean"&&typeof a.truncated==="boolean"))return null;
 return {idea,answers:v.answers.map(a=>({question:a.question,answer:a.answer})),attachments:v.attachments.map(a=>({name:a.name,text:a.text,summaryOnly:a.summaryOnly,truncated:a.truncated})),finalize:v.finalize===true};
}
export function readBudget(v){
 if(!v||!["percent","amount"].includes(v.kind)||typeof v.value!=="number"||!Number.isFinite(v.value)||v.value<=0||v.value>(v.kind==="percent"?100:10000000))return null;
 return {kind:v.kind,value:v.value};
}
export function readContact(v) {
 if(!v || !str(v.name,100)||v.name.trim().length<2||!str(v.email,254)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)||/[\r\n]/.test(v.email)||!str(v.company,120)||!str(v.message,1000)||v.contactPermission!==true) return null;
 return {name:v.name.trim(),email:v.email.trim(),company:v.company.trim(),message:v.message.trim()};
}
