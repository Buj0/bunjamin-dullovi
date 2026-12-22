export type Sample = { y: number; length: number };
// Give horizontal strokes a small scroll interval, while keeping the pen's
// position tied to document height. A linear percentage of the whole path
// cannot do this: sections with long loops would run ahead of the viewport.
export function indexThread(points: {x:number;y:number;length:number}[]): Sample[] {
 let cursor=-Infinity,previous=0;
 return points.map(point=>{cursor=Math.max(point.y,cursor+(point.length-previous)*.035);previous=point.length;return {y:cursor,length:point.length}});
}
export function lengthAtY(index:Sample[],y:number):number{
 if(!index.length)return 0;
 if(y<=index[0].y)return index[0].length;
 if(y>=index[index.length-1].y)return index[index.length-1].length;
 let low=0,high=index.length-1;
 while(high-low>1){const mid=(low+high)>>1;if(index[mid].y<y)low=mid;else high=mid}
 const a=index[low],b=index[high];return a.length+(b.length-a.length)*(y-a.y)/(b.y-a.y);
}
export type ThreadBox={left:number;top:number;width:number;height:number};
export type ThreadAnchors={name?:ThreadBox;arts?:Array<ThreadBox&{id:string}>;events?:Array<ThreadBox&{id:string;kind:'work'|'skill'}>;gapX?:number;emailBottom?:number};
type ThreadKnot={x:number;y:number;cue?:string};
// Every knot shares the same incoming/outgoing handle. Curves therefore meet
// with the same tangent instead of abruptly switching from a line to a bend.
function smoothRoute(knots:ThreadKnot[],width:number,measureCues:boolean,endHandle:{x:number;y:number}){
 const n=(v:number)=>Math.round(v*100)/100,p=(x:number,y:number)=>`${n(x)} ${n(y)}`;
 const handles=knots.map((point,i)=>{
  if(i===knots.length-1)return endHandle;
  const previous=knots[Math.max(0,i-1)],next=knots[Math.min(knots.length-1,i+1)];
  const vx=next.x-previous.x,vy=next.y-previous.y,norm=Math.hypot(vx,vy)||1;
  const distance=i===0?Math.hypot(next.x-point.x,next.y-point.y):Math.min(Math.hypot(point.x-previous.x,point.y-previous.y),Math.hypot(next.x-point.x,next.y-point.y));
  let x=vx/norm*distance*.30,y=vy/norm*distance*.30;
  const room=Math.max(0,Math.min(point.x-width*.01,width*.99-point.x));
  if(Math.abs(x)>room){const scale=room/Math.abs(x);x*=scale;y*=scale}
  return {x,y};
 });
 let d=`M ${p(knots[0].x,knots[0].y)}`;const cues:{id:string;length:number}[]=[];
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i],ha=handles[i-1],hb=handles[i];
  d+=` C ${p(a.x+ha.x,a.y+ha.y)} ${p(b.x-hb.x,b.y-hb.y)} ${p(b.x,b.y)}`;
  if(measureCues&&b.cue){const points=sampleThread(d);cues.push({id:b.cue,length:points[points.length-1].length})}
 }
 return {d,cues};
}
export function buildThread(width:number,scenes:Record<string,{top:number;height:number}>,dx=0,dy=0,anchors:ThreadAnchors={},measureCues=true){
 const hero=scenes.hero,projects=scenes.projects,experience=scenes.experience,mobile=width<600;
 const knots:ThreadKnot[]=[];
 const add=(x:number,y:number,cue?:string)=>{const previous=knots[knots.length-1];if(previous&&Math.hypot(previous.x-x,previous.y-y)<.01)return;knots.push({x,y,cue})};
 // One calm S-shaped sweep, always moving from upper left to lower right.
 add(width*.06,hero.top+hero.height*.13);
 add(width*.18,hero.top+hero.height*.38);
 add(width*.75,hero.top+hero.height*.56);
 add(width*.92,hero.top+hero.height*.84);
 add(width*.94,hero.top+hero.height);
 const arts=anchors.arts?.length?anchors.arts:[0,1,2].map(i=>({id:['calyx','soda','reboot'][i],left:width*(mobile?.08:.05+i*.315),top:projects.top+projects.height*(mobile?.18+i*.26:.34),width:width*(mobile?.84:.27),height:projects.height*(mobile?.18:.27)}));
 let previous:ThreadBox|undefined;
 for(const art of arts){
  const X=(t:number)=>art.left+art.width*t,Y=(t:number)=>art.top+art.height*t;
  if(!previous){add(width*.94,projects.top+30);add(width*.58,projects.top+45);add(width*.12,projects.top+50);add(width*.025,projects.top+100);add(width*.025,art.top-45);add(width*.025,Y(.32))}
  else if(Math.abs(art.top-previous.top)>40){
   add(width*.975,previous.top+previous.height+30);
   add(width*.975,art.top-65);add(width*.50,art.top-38);add(width*.025,art.top-15);add(width*.025,Y(.32));
  }
  add(X(.06),Y(.54));
  // One restrained sweep per artwork, instead of stacked loops and zigzags.
  if(art.id==='soda'){add(X(.24),Y(.75));add(X(.54),Y(.80),art.id);add(X(.81),Y(.70))}
  else {add(X(.24),Y(.28));add(X(.54),Y(.23),art.id);add(X(.81),Y(.32))}
  add(X(.94),Y(.54));previous=art;
 }
 if(previous){add(width*.975,previous.top+previous.height+25);add(width*.975,projects.top+projects.height-70)}
 add(width*.975,projects.top+projects.height);
 const gapX=anchors.gapX??(mobile?width*.95:width*.50);
 const events=(anchors.events||[]).map(event=>({...event,y:event.top+event.height*.5})).sort((a,b)=>a.y-b.y);
 const firstY=events[0]?.y??experience.top+experience.height*.48,lastY=events[events.length-1]?.y??experience.top+experience.height*.78;
 add(width*.975,experience.top+80);add(width*.975,firstY-125);
 add(gapX+(width*.975-gapX)*.70,firstY-80);add(gapX,firstY-40);
 let rowY=firstY-18;
 for(const event of events){
  rowY=Math.max(event.y,rowY+18);
  const t=(rowY-firstY)/Math.max(1,lastY-firstY),amplitude=mobile?width*.018:Math.min(24,width*.025);
  add(gapX+Math.sin(t*Math.PI*2)*amplitude,rowY,event.id);
 }
 add(gapX,experience.top+experience.height-120);
 const smooth=smoothRoute(knots,width,measureCues,{x:0,y:70});let d=smooth.d;const cues=smooth.cues;
 const n=(value:number)=>Math.round(value*100)/100,p=(x:number,y:number)=>`${n(x)} ${n(y)}`;
 const L=(x:number,y:number)=>{d+=` L ${p(x,y)}`};
 const C=(ax:number,ay:number,bx:number,by:number,x:number,y:number)=>{d+=` C ${p(ax,ay)} ${p(bx,by)} ${p(x,y)}`};
 C(gapX,experience.top+experience.height-50,width*.09,experience.top+experience.height-35,width*.12,experience.top+experience.height);
 const contact=scenes.contact,endY=contact.top+contact.height-145;
 const ew=Math.min(200,width*.40),eh=ew*.56,ex=width*(mobile?.49:.68),ey=mobile?Math.min(endY-eh-55,Math.max(contact.top+contact.height*.52,(anchors.emailBottom||0)+42)):contact.top+contact.height*.48;
 C(width*.15,contact.top+35,width*.975,contact.top+35,width*.975,contact.top+100);L(width*.975,ey-30);C(width*.975,ey-20,ex,ey-20,ex,ey);
 // The continuous line folds into a real envelope, then becomes the pull loop.
 L(ex+ew,ey);L(ex+ew,ey+eh);L(ex,ey+eh);L(ex,ey);L(ex+ew*.5,ey+eh*.53);L(ex+ew,ey);L(ex+ew,ey+eh);L(ex+ew*.5,ey+eh*.53);L(ex,ey+eh);
 C(ex-35,ey+eh+50,width*.72,endY-90,width*.80,endY-62);
 C(width*.90,endY-20,width*.70,endY-15,width*.80,endY-62);
 C(width*.88,endY-95,width*.80+dx,endY-50+dy*.5,width*.80+dx,endY+dy);
 return {d,cues};
}
export function makeThread(width:number,scenes:Record<string,{top:number;height:number}>,dx=0,dy=0,anchors:ThreadAnchors={}){return buildThread(width,scenes,dx,dy,anchors,false).d}
// A 180ms time constant gives the pen a small, consistent follow-through at
// 60Hz or 120Hz. It slows abrupt wheel steps without changing scroll speed.
export function dampThread(current:number,target:number,deltaMs:number){return target+(current-target)*Math.exp(-Math.min(64,Math.max(0,deltaMs))/180)}
// Sample the simple M/L/C path in JavaScript. One native length read is enough;
// thousands of getPointAtLength DOM calls during resize would block the page.
export function sampleThread(d:string){
 const tokens=d.match(/[MCL]|-?\d+(?:\.\d+)?/g)||[];const points:{x:number;y:number;length:number}[]=[];
 let cursor=0,x=0,y=0,length=0;
 const num=()=>Number(tokens[cursor++]);
 const push=(px:number,py:number)=>{length+=Math.hypot(px-x,py-y);x=px;y=py;points.push({x,y,length})};
 while(cursor<tokens.length){
  const command=tokens[cursor++];
  if(command==='M'){x=num();y=num();points.push({x,y,length})}
  else if(command==='L'){const ex=num(),ey=num(),sx=x,sy=y,steps=Math.max(1,Math.ceil(Math.hypot(ex-x,ey-y)/20));for(let i=1;i<=steps;i++)push(sx+(ex-sx)*i/steps,sy+(ey-sy)*i/steps)}
  else if(command==='C'){
   const ax=num(),ay=num(),bx=num(),by=num(),ex=num(),ey=num(),sx=x,sy=y;
   const polygon=Math.hypot(ax-sx,ay-sy)+Math.hypot(bx-ax,by-ay)+Math.hypot(ex-bx,ey-by);
   const steps=Math.min(160,Math.max(16,Math.ceil(polygon/16)));
   for(let i=1;i<=steps;i++){const t=i/steps,u=1-t;push(u*u*u*sx+3*u*u*t*ax+3*u*t*t*bx+t*t*t*ex,u*u*u*sy+3*u*u*t*ay+3*u*t*t*by+t*t*t*ey)}
  }else throw new Error('Unsupported thread segment');
 }
 return points;
}











export type ThreadPoint={x:number;y:number;length:number};
// Binary interpolation on the cached path keeps frame work small on phones.
export function pointAtLength(points:ThreadPoint[],length:number):{x:number;y:number}{
 if(!points.length)return {x:0,y:0};
 if(length<=points[0].length)return points[0];
 if(length>=points[points.length-1].length)return points[points.length-1];
 let low=0,high=points.length-1;
 while(high-low>1){const mid=(low+high)>>1;if(points[mid].length<length)low=mid;else high=mid}
 const a=points[low],b=points[high],t=(length-a.length)/(b.length-a.length||1);
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
}
