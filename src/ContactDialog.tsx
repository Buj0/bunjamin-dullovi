import {forwardRef,useState,type FormEvent} from 'react';
import {profile} from './content';
import {sendContact,type ContactValues} from './contact-api';
import {Arrow} from './Arrow';
type Props={onClose:()=>void;onClosed:()=>void};
export const ContactDialog=forwardRef<HTMLDialogElement,Props>(function ContactDialog({onClose,onClosed},ref){
 const [status,setStatus]=useState<'idle'|'sending'|'submitted'|'activation'|'error'>('idle');
 const [error,setError]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(status==='sending')return;
  const form=event.currentTarget,data=new FormData(form);
  const values=Object.fromEntries(['name','email','topic','message','website'].map(key=>[key,String(data.get(key)||'')])) as ContactValues;
  setStatus('sending');setError('');
  try{const result=await sendContact(values,window.location.href);setStatus(result.status);if(result.status==='submitted')form.reset()}
  catch(e){setStatus('error');setError(e instanceof Error&&e.name==='TimeoutError'?'The connection timed out. Please try again or email me directly.':'Your message could not be sent right now. Please try again or email me directly.')}
 }
 return <dialog ref={ref} className="contact-dialog" aria-labelledby="contact-dialog-title" onClose={onClosed}>
  <div className="dialog-top"><span className="micro">A NEW CONVERSATION</span><button type="button" className="dialog-close" onClick={onClose} aria-label="Close contact form">CLOSE <span aria-hidden="true">×</span></button></div>
  <h2 id="contact-dialog-title">Let’s talk<span>.</span></h2>
  <p className="dialog-intro">A role, a project, or an idea. Tell me a little about it.</p>
  {status==='submitted'?<div className="form-success" role="status"><Arrow/><h3>Message submitted.</h3><p>Thanks for getting in touch. I’ll reply to the email address you shared.</p><button className="form-submit" type="button" onClick={()=>setStatus('idle')}>SEND ANOTHER MESSAGE <Arrow/></button></div>:<form onSubmit={submit} aria-busy={status==='sending'}>
   <div className="form-pair"><label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} autoFocus placeholder="Name" disabled={status==='sending'}/></label><label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" disabled={status==='sending'}/></label></div>
   <label>I’m getting in touch about<select name="topic" defaultValue="A role" disabled={status==='sending'}><option>A role</option><option>A project</option><option>A collaboration</option><option>Something else</option></select></label>
   <label>Your message<textarea name="message" required minLength={10} maxLength={5000} rows={4} placeholder="What do you have in mind?" disabled={status==='sending'}/></label>
   <div className="form-trap" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   {status==='error'&&<p className="form-error" role="alert">{error}</p>}
   {status==='activation'&&<p className="form-error" role="alert">The form is still being connected. Please use the direct email link below for now.</p>}
   <button className="form-submit" type="submit" disabled={status==='sending'}>{status==='sending'?'SENDING…':'SEND MESSAGE'}<Arrow/></button>
   <p className="form-privacy">Your name, email and message are sent to Bunjamin via <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noopener noreferrer">FormSubmit</a>.</p>
  </form>}
  <a className="direct-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow/></a>
 </dialog>
});

