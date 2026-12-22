import {useLayoutEffect,useRef} from 'react';
import gsap from 'gsap';
import {Arrow} from './Arrow';
function Signature({className=''}:{className?:string}){return <svg className={className} viewBox="0 0 520 220" fill="none" aria-hidden="true"><path className="signature-stroke" d="M 18 135 C 107 150 169 15 170 35 C 168 64 103 183 75 173 C 39 159 160 62 208 79 C 265 101 124 144 99 128 C 149 105 229 112 205 151 C 180 193 67 181 54 164 M 165 150 C 235 111 280 59 314 25 C 274 77 233 160 240 179 C 261 175 333 131 344 83 C 353 35 283 36 263 61 C 230 99 344 129 380 116 C 411 104 405 79 392 87 C 376 100 367 142 388 138 L 464 113 M 336 150 C 397 121 455 99 498 95"/></svg>}
export function Intro({onComplete}:{onComplete:()=>void}){
 const el=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{const context=gsap.context(()=>{const stroke=el.current!.querySelector<SVGPathElement>('path')!,length=stroke.getTotalLength();gsap.set(stroke,{strokeDasharray:length,strokeDashoffset:length});gsap.timeline({onComplete}).to(stroke,{strokeDashoffset:0,duration:1.15,ease:'power2.inOut'}).to('.intro-sign',{opacity:0,y:-20,duration:.35},'+=.1').fromTo('.intro-name-line > span',{yPercent:105},{yPercent:0,stagger:.10,duration:.65,ease:'power3.out'},'<').to(el.current,{yPercent:-100,duration:.75,ease:'power3.inOut'},'+=.2')},el);return()=>context.revert()},[onComplete]);
 return <div ref={el} className="intro"><Signature className="intro-sign"/><div className="intro-name"><span className="intro-name-line"><span>BUNJAMIN</span></span><span className="intro-name-line"><span>DULLOVI.</span></span></div><button autoFocus className="intro-skip" onClick={onComplete}>Skip intro <Arrow/></button></div>
}

