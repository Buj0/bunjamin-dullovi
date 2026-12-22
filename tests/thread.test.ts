import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {indexThread,lengthAtY,makeThread,sampleThread,dampThread,buildThread,pointAtLength} from '../src/thread-geometry.ts';

test('long horizontal ornaments do not advance the pen ahead of the document',()=>{
 const index=indexThread([{x:0,y:0,length:0},{x:1000,y:0,length:1000},{x:1000,y:1000,length:2000}]);
 assert.ok(lengthAtY(index,500)>1400);
 assert.ok(lengthAtY(index,500)<1550);
 assert.equal(lengthAtY(index,-100),0);
 assert.equal(lengthAtY(index,5000),2000);
});
test('loops remain monotonic and down/up scrolling returns the exact same stroke',()=>{
 const index=indexThread([{x:0,y:100,length:0},{x:50,y:300,length:250},{x:75,y:250,length:500},{x:10,y:300,length:750},{x:10,y:800,length:1250}]);
 const ys=[100,200,290,305,320,500,800];const forward=ys.map(y=>lengthAtY(index,y));
 assert.deepEqual([...ys].reverse().map(y=>lengthAtY(index,y)),[...forward].reverse());
 assert.ok(forward.every((n,i)=>i===0||n>=forward[i-1]));
 assert.ok(index.every((p,i)=>i===0||p.y>index[i-1].y));
});
test('responsive paths have a continuous start/end and stable contact attachment',()=>{
 const ids=['hero','projects','experience','contact'];const scenes=Object.fromEntries(ids.map((id,i)=>[id,{top:i*900,height:900}]));
 for(const width of [320,390,768,1440]){
  const path=makeThread(width,scenes);
  assert.ok(path.startsWith(`M ${Math.round(width*.06*100)/100} 117`));
  assert.ok(path.endsWith(`${Math.round(width*.8*100)/100} 3455`));
  assert.ok(!path.includes('NaN'));
  const pulled=makeThread(width,scenes,40,20);assert.ok(pulled.endsWith(`${Math.round((width*.8+40)*100)/100} 3475`));
 }
});

test('path sampling resolves cubic endpoints and continuous arc length without DOM reads',()=>{
 const points=sampleThread('M 0 0 L 100 0 C 100 100 200 100 200 0');
 assert.equal(points[0].length,0);assert.equal(points[points.length-1].x,200);assert.equal(points[points.length-1].y,0);
 assert.ok(points[points.length-1].length>290&&points[points.length-1].length<301);
 assert.ok(points.every((p,i)=>i===0||p.length>=points[i-1].length));
});

test('follow-through feels the same at 60Hz and 120Hz',()=>{
 let slow=0,fast=0;for(let i=0;i<60;i++)slow=dampThread(slow,1000,1000/60);for(let i=0;i<120;i++)fast=dampThread(fast,1000,1000/120);
 assert.ok(Math.abs(slow-fast)<.001);assert.ok(slow>990&&slow<1000);
 const first=dampThread(0,1000,16.67);assert.ok(first>60&&first<110);
 assert.ok(dampThread(1000,0,16.67)<1000);assert.equal(dampThread(10,100,0),10);
});

test('flowing thread remains continuous and highlights each measured project and skill',()=>{
 for(const width of [390,1440]){
  const mobile=width<600,ph=mobile?2200:1100,eh=mobile?1400:1000;
  const scenes={hero:{top:0,height:900},projects:{top:900,height:ph},experience:{top:900+ph,height:eh},contact:{top:900+ph+eh,height:900}};
  const arts=['ai','bank','reboot'].map((id,i)=>({id,left:width*(mobile?.06:.05+i*.315),top:1000+(mobile?i*660:300),width:width*(mobile?.88:.27),height:mobile?250:290}));
  const events=[0,1,2].flatMap(i=>[{id:`work-${i}`,kind:'work' as const,left:width*.06,top:scenes.experience.top+420+i*125,width:width*.25,height:35},{id:`skill-${i}`,kind:'skill' as const,left:width*(mobile?.06:.56),top:scenes.experience.top+(mobile?900:400)+i*125,width:70,height:14}]);
  const {d,cues}=buildThread(width,scenes,0,0,{arts,events,gapX:width*(mobile?.95:.5)});
  assert.equal((d.match(/\bM\b/g)||[]).length,1);
  assert.deepEqual(cues.slice(0,3).map(c=>c.id),['ai','bank','reboot']);assert.equal(cues.length,9);
  assert.ok(cues.every((cue,i)=>Number.isFinite(cue.length)&&(i===0||cue.length>cues[i-1].length)));
  const points=sampleThread(d);assert.ok(points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  assert.equal(Math.round(points[points.length-1].x),Math.round(width*.8));
  assert.equal(Math.round(points[points.length-1].y),scenes.contact.top+scenes.contact.height-145);
 }
});

test('the approved contact illustration stays exactly unchanged',()=>{
 const fixtures=JSON.parse(readFileSync(new URL('./fixtures/contact-thread.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){const {d}=buildThread(fixture.width,fixture.scenes,...fixture.pull,fixture.anchors);assert.ok(d.endsWith(fixture.suffix))}
});
test('all joins before contact share matching nonzero tangent handles',()=>{
 const fixtures=JSON.parse(readFileSync(new URL('./fixtures/contact-thread.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){
  const {d}=buildThread(fixture.width,fixture.scenes,...fixture.pull,fixture.anchors);
  const prefix=d.slice(0,d.length-fixture.suffix.length),tokens=prefix.match(/[MCL]|-?\d+(?:\.\d+)?/g)!;
  assert.equal(tokens[0],'M');assert.ok(!tokens.includes('L'));
  let cursor=3,previous:{x:number;y:number}|null=null;
  while(cursor<tokens.length){
   assert.equal(tokens[cursor++],'C');const values=tokens.slice(cursor,cursor+6).map(Number);cursor+=6;
   if(previous){const start=previous as {x:number;y:number;vx?:number;vy?:number};assert.ok(Math.abs(values[0]-start.x-start.vx!)<.021);assert.ok(Math.abs(values[1]-start.y-start.vy!)<.021)}
   previous={x:values[4],y:values[5],vx:values[4]-values[2],vy:values[5]-values[3]} as {x:number;y:number};
   assert.ok(Math.hypot(values[4]-values[2],values[5]-values[3])>.2);
  }
  const end=previous as {x:number;y:number;vx:number;vy:number};
  const firstContact=fixture.suffix.match(/-?\d+(?:\.\d+)?/g).slice(0,2).map(Number);
  assert.ok(Math.abs(firstContact[0]-end.x-end.vx)<.021);assert.ok(Math.abs(firstContact[1]-end.y-end.vy)<.021);
 }
});
test('hero follows one non-reversing top-left to bottom-right sweep',()=>{
 for(const width of [320,390,1440]){
  const scenes=Object.fromEntries(['hero','projects','experience','contact'].map((id,i)=>[id,{top:i*900,height:900}]));
  const d=buildThread(width,scenes).d,tokens=d.match(/[MC]|-?\d+(?:\.\d+)?/g)!;
  let cursor=3,prefix=`M ${tokens[1]} ${tokens[2]}`;
  while(cursor<tokens.length){const command=tokens[cursor++],values=tokens.slice(cursor,cursor+6);cursor+=6;prefix+=` ${command} ${values.join(' ')}`;if(Number(values[5])===900)break}
  const points=sampleThread(prefix),last=points[points.length-1];
  assert.ok(Math.abs(last.x-width*.94)<.01);assert.equal(last.y,900);
  assert.ok(points.every((point,i)=>i===0||(point.x>=points[i-1].x-.02&&point.y>=points[i-1].y-.02)));
 }
});


test('cached pen positions interpolate both directions and clamp to the curve endpoints',()=>{
 const points=sampleThread('M 10 20 L 110 20 C 110 120 210 120 210 20');
 assert.deepEqual(pointAtLength([],20),{x:0,y:0});
 assert.equal(pointAtLength(points,-10).x,10);
 assert.deepEqual(pointAtLength(points,50),{x:60,y:20});
 assert.equal(pointAtLength(points,1e6).x,210);
 assert.equal(pointAtLength(points,1e6).y,20);
 const distances=[0,17,90,130,200,270],forward=distances.map(n=>pointAtLength(points,n));
 assert.deepEqual(distances.reverse().map(n=>pointAtLength(points,n)),forward.reverse());
});

test('a fast swipe across a nearly horizontal curve eases along its arc without snapping',()=>{
 const points=sampleThread('M 0 0 C 0 400 390 400 390 410 C 390 420 0 420 0 430 L 0 1500');
 const index=indexThread(points),before=lengthAtY(index,400),after=lengthAtY(index,440);
 assert.ok(after-before>300,'This fixture crosses a long sweep in a short scroll interval');
 let drawn=before;const steps:number[]=[];
 for(let i=0;i<60;i++){const next=dampThread(drawn,after,1000/60);steps.push(next-drawn);drawn=next}
 assert.ok(steps[0]<(after-before)*.1,'The first frame must not jump across the ornament');
 assert.ok(steps.every((step,i)=>step>0&&(i===0||step<=steps[i-1])),'Motion settles continuously');
 assert.ok(after-drawn<3);
 const reversed=dampThread(drawn,before,1000/60);assert.ok(reversed<drawn&&reversed>before);
});
