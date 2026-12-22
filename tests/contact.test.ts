import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contactPayload,contactEndpoint,sendContact} from '../src/contact-api.ts';
const input={name:' Test Visitor ',email:'visitor@example.com ',topic:'A role',message:' A portfolio inquiry for the software developer. ',website:''};
test('submissions go to the requested recipient with reply address and trimmed content',async()=>{
 const payload=contactPayload(input,'https://portfolio.example/');assert.equal(payload.name,'Test Visitor');assert.equal(payload.email,'visitor@example.com');assert.equal(payload._subject,'Portfolio inquiry — A role');
 let destination='';let sent='';
 const result=await sendContact(input,'https://portfolio.example/',async(url,options)=>{destination=String(url);sent=String(options?.body);return new Response(JSON.stringify({success:'true',message:'Form submitted successfully'}),{status:200})});
 assert.equal(destination,contactEndpoint);assert.ok(destination.endsWith('/Bunjamindullovi2@gmail.com'));assert.equal(result.status,'submitted');assert.ok(sent.includes('visitor@example.com'));
});
test('provider activation does not become a false delivered-message state',async()=>{
 const result=await sendContact(input,'https://portfolio.example/',async()=>new Response(JSON.stringify({success:'true',message:'Please activate your form by confirming your email.'})));assert.equal(result.status,'activation');
});
test('a rejected provider response and network failure surface as errors',async()=>{
 await assert.rejects(sendContact(input,'https://portfolio.example/',async()=>new Response(JSON.stringify({success:'false',message:'Rejected'}),{status:429})));
 await assert.rejects(sendContact(input,'https://portfolio.example/',async()=>{throw new Error('Network unavailable')}));
});
test('honeypot entries never send an email',async()=>{
 let calls=0;await sendContact({...input,website:'spam'},'https://portfolio.example/',async()=>{calls++;return new Response('{}')});assert.equal(calls,0);
});
