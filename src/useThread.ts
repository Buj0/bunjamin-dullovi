import {useLayoutEffect,type RefObject} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {forcedReduced} from './motion';
import {indexThread,lengthAtY,makeThread,sampleThread,pointAtLength,dampThread,buildThread,type ThreadAnchors,type ThreadBox,type Sample,type ThreadPoint} from './thread-geometry';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
export type ThreadControls={pull:(x:number,y:number)=>void;release:()=>void};
export function useThread(root:RefObject<HTMLDivElement|null>,ready:boolean,controls:RefObject<ThreadControls|null>){
 useLayoutEffect(()=>{
  if(!root.current||!ready)return;
  const host=root.current,svg=host.querySelector<SVGSVGElement>('.thread')!,path=svg.querySelector<SVGPathElement>('.thread-path')!,tip=svg.querySelector<SVGGElement>('.thread-tip')!;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>media.matches||forcedReduced;
  const pen={reveal:reduced()?1:0,x:0,y:0,drawn:0,target:0};
  let disposed=false,pulling=false,length=0,index:Sample[]=[],points:ThreadPoint[]=[],frame=0,lastWidth=0,lastHeight=0,viewportHeight=innerHeight;
  let scenes:Record<string,{top:number;height:number}>={};let anchors:ThreadAnchors={};let highlights:{element:HTMLElement;length:number}[]=[];
  const paint=()=>{
   const drawn=reduced()||pulling?length:Math.min(length,pen.drawn*pen.reveal);
   path.style.strokeDashoffset=String(length-drawn);
   highlights.forEach(({element,length:cue})=>{const state=drawn>=cue?'true':'false';if(element.dataset.threadConnected!==state)element.dataset.threadConnected=state});
   // The cached samples avoid a synchronous SVG geometry read after every write.
   const point=pointAtLength(points,drawn);tip.setAttribute('transform',`translate(${point.x} ${point.y})`);tip.style.opacity=reduced()?'0':String(pen.reveal);
  };
  const target=()=>{
   const y=Math.max(0,scrollY),bottom=y+innerHeight>=lastHeight-10;
   pen.target=bottom?length:lengthAtY(index,y+viewportHeight*.8);
   if(reduced()){pen.drawn=pen.target;paint()}
  };
  const cachePath=()=>{
   length=path.getTotalLength();points=sampleThread(path.getAttribute('d')!);
   const ratio=length/points[points.length-1].length;points.forEach(point=>point.length*=ratio);
   index=indexThread(points);path.style.strokeDasharray=String(length);return ratio;
  };
  const geometry=()=>{
   if(disposed)return;
   const width=host.clientWidth,height=host.scrollHeight,first=!points.length,oldLength=length;
   // A retracting phone address bar is not a new page layout. Keep its reading
   // horizon stable; update it only when the measured page actually changes.
   if(first||width!==lastWidth||height!==lastHeight)viewportHeight=innerHeight;
   lastWidth=width;lastHeight=height;svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
   const top=host.getBoundingClientRect().top+scrollY;scenes={};
   host.querySelectorAll<HTMLElement>('[data-scene]').forEach(el=>{const r=el.getBoundingClientRect();scenes[el.dataset.scene!]={top:r.top+scrollY-top,height:r.height}});
   const box=(element:Element):ThreadBox=>{const r=element.getBoundingClientRect();return {left:r.left,top:r.top+scrollY-top,width:r.width,height:r.height}};
   const textBox=(element:Element):ThreadBox=>{const range=document.createRange();range.selectNodeContents(element);const r=range.getBoundingClientRect();return {left:r.left,top:r.top+scrollY-top,width:r.width,height:r.height}};
   const occluded=host.querySelectorAll<HTMLElement>('.calyx-art img, .reboot-art .mini-window'),occlusion=svg.querySelector<SVGPathElement>('.thread-depth-clip')!;
   // An even-odd vector clip preserves the underpasses without allocating
   // a page-height alpha mask on each animation frame.
   let clip=`M 0 0 H ${width} V ${height} H 0 Z`;
   occluded.forEach(el=>{
    const rect=el.getBoundingClientRect(),w=el.offsetWidth+2,h=el.offsetHeight+2;
    const transform=getComputedStyle(el).transform,matrix=transform==='none'?new DOMMatrix():new DOMMatrix(transform);
    const cx=rect.left+rect.width*.5,cy=rect.top+rect.height*.5+scrollY-top;
    const corners=[[-w*.5,-h*.5],[w*.5,-h*.5],[w*.5,h*.5],[-w*.5,h*.5]].map(([x,y])=>`${cx+matrix.a*x+matrix.c*y} ${cy+matrix.b*x+matrix.d*y}`);
    clip+=` M ${corners.join(' L ')} Z`;
   });
   occlusion.setAttribute('d',clip);
   const name=host.querySelector('[data-thread-name]'),work=host.querySelector('.experience-list'),skills=host.querySelector('.skills-list'),email=host.querySelector('.contact-email');
   const arts=Array.from(host.querySelectorAll<HTMLElement>('[data-thread-art]')).map(el=>({...box(el),id:el.dataset.threadArt!}));
   const events=Array.from(host.querySelectorAll<HTMLElement>('.experience-row,.skill-group')).map(el=>{const kind=el.classList.contains('skill-group')?'skill' as const:'work' as const;return {...textBox(el.querySelector(kind==='work'?'h4':'.micro')!),id:el.dataset.threadKey!,kind}});
   anchors={name:name?textBox(name):undefined,arts,events,gapX:width<600?width*.95:work&&skills?(box(work).left+box(work).width+box(skills).left)/2:width*.5,emailBottom:email?box(email).top+box(email).height:undefined};
   const built=buildThread(width,scenes,pen.x,pen.y,anchors);path.setAttribute('d',built.d);const ratio=cachePath();
   highlights=built.cues.flatMap(cue=>{const element=host.querySelector<HTMLElement>(`[data-thread-key="${cue.id}"]`);return element?[{element,length:cue.length*ratio}]:[]});
   target();pen.drawn=first||reduced()?pen.target:pen.drawn*length/oldLength;paint();
  };
  const schedule=(force=false)=>{
   if(disposed||frame)return;
   frame=requestAnimationFrame(()=>{
    frame=0;if(disposed)return;
    if(!force&&host.clientWidth===lastWidth&&host.scrollHeight===lastHeight)return;
    geometry();ScrollTrigger.refresh();
   });
  };
  const resize=()=>schedule();
  const tick=(_time:number,deltaTime:number)=>{
   if(disposed||reduced()||pulling)return;
   target();if(pen.drawn===pen.target)return;
   // Smooth distance along the curve, not document Y: shallow curves and
   // reversals no longer turn a small swipe into a sudden burst of drawing.
   pen.drawn=Math.abs(pen.target-pen.drawn)<.08?pen.target:dampThread(pen.drawn,pen.target,deltaTime);paint();
  };
  geometry();
  const context=gsap.context(()=>{
   if(!reduced()){
    gsap.to(pen,{reveal:1,duration:1.35,ease:'power2.inOut',onUpdate:paint});
    gsap.utils.toArray<HTMLElement>('.headline-line').forEach(el=>gsap.fromTo(el,{y:14},{y:0,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 75%',scrub:.35}}));
   }
  },host);
  gsap.ticker.add(tick);
  const observer=new ResizeObserver(resize);observer.observe(host);
  const change=()=>{pen.reveal=1;target();pen.drawn=pen.target;paint()};media.addEventListener('change',change);
  document.fonts.ready.then(()=>schedule(true));window.addEventListener('resize',resize);window.addEventListener('scroll',target,{passive:true});
  const redraw=()=>{path.setAttribute('d',makeThread(lastWidth,scenes,pen.x,pen.y,anchors));cachePath();paint()};
  controls.current={pull:(x,y)=>{pulling=true;gsap.killTweensOf(pen,'x,y');pen.x=Math.max(-130,Math.min(130,x));pen.y=Math.max(-80,Math.min(70,y));redraw()},release:()=>{gsap.to(pen,{x:0,y:0,duration:reduced()?0:.85,ease:'elastic.out(1,.5)',onUpdate:redraw,onComplete:()=>{pulling=false;target();pen.drawn=pen.target;paint()}})}};
  return()=>{disposed=true;cancelAnimationFrame(frame);gsap.ticker.remove(tick);observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('scroll',target);media.removeEventListener('change',change);context.revert();gsap.killTweensOf(pen);controls.current=null;highlights.forEach(({element})=>delete element.dataset.threadConnected)};
 },[root,ready,controls]);
}
