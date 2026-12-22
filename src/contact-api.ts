export type ContactValues={name:string;email:string;topic:string;message:string;website:string};
export const contactEndpoint='https://formsubmit.co/ajax/Bunjamindullovi2@gmail.com';
export function contactPayload(values:ContactValues,pageUrl:string){
 return {name:values.name.trim(),email:values.email.trim(),message:values.message.trim(),opportunity:values.topic,_honey:values.website,_subject:`Portfolio inquiry — ${values.topic}`,_template:'table',_captcha:'false',_url:pageUrl};
}
export async function sendContact(values:ContactValues,pageUrl:string,fetcher:typeof fetch=fetch){
 if(values.website)return {status:'submitted' as const};
 const response=await fetcher(contactEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(contactPayload(values,pageUrl)),signal:AbortSignal.timeout(20000)});
 const payload=await response.json() as {success?:boolean|string;message?:string};
 if(/activat|confirm.{0,25}email|verify.{0,25}email/i.test(payload.message||''))return {status:'activation' as const};
 if(!response.ok||!(payload.success===true||payload.success==='true'))throw new Error('The message could not be submitted. Please try again or use the email link below.');
 return {status:'submitted' as const};
}
