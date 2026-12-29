import test from "node:test";
import assert from "node:assert/strict";
import { createContactHandler, validateContact, contactAllowed } from "../src/shared/contact.server.mjs";
import { trackEvent } from "../src/shared/analytics.mjs";
const req = (payload, headers = {}) => new Request("https://crashdevils.com/api/contact", {method:"POST", headers:{host:"crashdevils.com",origin:"https://crashdevils.com","content-type":"application/json",...headers}, body:typeof payload==="string"?payload:JSON.stringify(payload) });
const payload = {kind:"contact",email:"test@example.com",subject:"Project",message:"<script>alert(1)</script>"};
test("validation and header injection",()=>{
 assert.equal(validateContact({...payload, email:"x\r\n@example.com"}),null);
 assert.equal(validateContact({...payload, subject:"x\r\nBcc:spam@example.com"}),null);
 assert.equal(validateContact({...payload, message:" "}),null);
 assert.equal(validateContact({email:"test@example.com",kind:"newsletter"}).kind,"newsletter");
});
test("mail is sent as text and success requires provider ID",async()=>{
 let mail;const post=createContactHandler({allowed:async()=>true,send:async m=>{mail=m;return {data:{id:"test"}}}});
 const result=await post(req(payload));assert.equal(result.status,200);assert.equal((await result.json()).success,true);assert.match(mail.text,/<script>/);assert.equal(mail.html,undefined);
});
test("provider rejected, missing ID, throwing",async()=>{
 for(const send of [async()=>({error:{message:"err"}}),async()=>({}),async()=>{throw Error("fail")}]) {
 const result=await createContactHandler({allowed:async()=>true,send})(req(payload));assert.equal(result.status,502);assert.equal((await result.json()).success,undefined);
 }
});
test("reject malformed input and control request volume",async()=>{
 const post=createContactHandler({allowed:async()=>true,send:async()=>{throw Error("must not send")}});
 assert.equal((await post(req("{"))).status,400);
 assert.equal((await post(req({...payload,message:"x".repeat(22000)}))).status,413);
 assert.equal((await post(req(payload,{origin:"https://other.example"}))).status,403);
 assert.equal((await post(req(payload,{"content-type":"text/plain"}))).status,415);
 for(const [allowed,status] of [[false,429],[null,503]])assert.equal((await createContactHandler({allowed:async()=>allowed,send:async()=>{throw Error("must not send")}})(req(payload))).status,status);
});
test("conversion events only expose approved names",()=>{
 globalThis.window={};try{trackEvent("mvp_estimate_completed",{email:"test@example.com"});trackEvent("test@example.com");assert.deepEqual(window.dataLayer,[{event:"mvp_estimate_completed"}]);}finally{delete globalThis.window;}
});
