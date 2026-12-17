import{animalPatch,forestEdge,woodlandRoutes,nextRoute,turnFacing}from'./animal-routes.mjs?v=woods-5';
import{articulationAt}from'./animal-articulation.mjs?v=woods-5';
export const species=['deer','fox','rabbit'];
export const visitsBySpecies={deer:{approach:8,drink:7,depart:6.5,start:[510,500],end:[600,534],bend:[556,523],scale:.7,head:[18,-35,57,31]},fox:{approach:6.2,drink:5.5,depart:4.5,start:[518,506],end:[610,534],bend:[570,514],scale:.65,head:[18,-21,26,22]},rabbit:{approach:7.2,drink:5,depart:6,start:[520,515],end:[617,535],bend:[566,530],scale:.62,head:[12,-20,38,25]}};
export const drinkMouth={deer:[37,10],fox:[34.4,14],rabbit:[18,9.5]};
export function shuffledBag(previous,random=Math.random){const bag=[...species];for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag[0]===previous)[bag[0],bag[1]]=[bag[1],bag[0]];return bag;}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const visitGaits={
 deer:{stride:10.5,amp:13,lift:.11,bob:.55,head:1.5,offsets:{back:0,front:Math.PI/2,'far-back':Math.PI,'far-front':Math.PI*1.5}},
 fox:{stride:8.6,amp:14,lift:.12,bob:1.1,head:2.2,offsets:{back:Math.PI,front:0,'far-back':0,'far-front':Math.PI}},
 rabbit:{stride:13,amp:10,lift:.08,bob:0,head:0,offsets:{back:0,front:0,'far-back':0,'far-front':0}}
};
const routeMetrics=new Map();
function metrics(route){
 let m=routeMetrics.get(route);if(m)return m;
 let length=0,px=route.start[0],py=route.start[1];
 for(let i=1;i<=18;i++){const t=i/18,v=1-t,x=v*v*route.start[0]+2*v*t*route.bend[0]+t*t*route.end[0],y=v*v*route.start[1]+2*v*t*route.bend[1]+t*t*route.end[1];length+=Math.hypot(x-px,y-py);px=x;py=y;}
 m={length};routeMetrics.set(route,m);return m;
}
function legSet(g,phase,ampScale=1,liftScale=1){
 const legs={};
 for(const key of ['back','front','far-back','far-front']){
  const keyPhase=phase+(g.offsets[key]||0);
  legs[key]={angle:Number((g.amp*ampScale*Math.sin(keyPhase)).toFixed(3)),lift:Number((g.lift*liftScale*Math.max(0,-Math.cos(keyPhase))).toFixed(4))};
 }
 return legs;
}
function rabbitLegs(air){
 return{
  back:{angle:Number((12*air).toFixed(3)),lift:Number((.05*air).toFixed(4))},
  'far-back':{angle:Number((13.5*air).toFixed(3)),lift:Number((.07*air).toFixed(4))},
  front:{angle:Number((-8*air).toFixed(3)),lift:Number((.04*air).toFixed(4))},
  'far-front':{angle:Number((-9*air).toFixed(3)),lift:Number((.06*air).toFixed(4))}
 };
}
export function poseAt(seconds,animal='deer',route=woodlandRoutes[0]){
 const c=visitsBySpecies[animal],g=visitGaits[animal],turnDuration=animal==='rabbit'?.56:animal==='fox'?.68:.78;
 let head=0,walking=false,leaving=false,phase='approach',u=0,local=seconds,duration=c.approach;
 let facing=1,turnYaw=0,scaleX=c.scale,hop=0,squash=1,gait=0,bob=0,headNod=0,headFlip=1,legs=null,progress=0;
 let sideScaleX=null,sideAlpha=1,frontAlpha=0,frontShift=0;
 if(seconds<c.approach){walking=true;}
 else if(seconds<c.approach+c.drink){
  phase='drink';u=1;const d=seconds-c.approach,anticipation=animal==='deer'?.45:animal==='fox'?.3:.22,lower=animal==='deer'?1.55:animal==='fox'?1.1:.85,recovery=animal==='deer'?1.4:animal==='fox'?1.05:.8;
  head=d<anticipation?-.06*Math.sin(d/anticipation*Math.PI):d<anticipation+lower?ease((d-anticipation)/lower):d>c.drink-recovery?ease((c.drink-d)/recovery):1;
  if(head===1)head=animal==='rabbit'?.96+.04*Math.sin(d*9):animal==='fox'?.98+.02*Math.sin(d*5):.99+.01*Math.sin(d*1.5);
 }
 else{
  local=seconds-c.approach-c.drink;
  if(local<turnDuration){
   phase='turn';u=1;
   const k=Math.max(0,Math.min(1,local/turnDuration)),arc=ease(k),air=Math.sin(Math.PI*k),frontIn=.38,frontOut=.62,sideWidth=.32;
   if(k<frontIn){
    facing=1;const u=k/frontIn;turnYaw=Math.PI/2*ease(u);sideAlpha=1;frontAlpha=0;sideScaleX=sideWidth+(1-sideWidth)*Math.cos(Math.PI/2*ease(u));
   }else if(k<frontOut){
    facing=k<.5?1:-1;turnYaw=Math.PI/2;sideAlpha=0;frontAlpha=1;sideScaleX=-facing;
    frontShift=2.4*(1-2*ease((k-frontIn)/(frontOut-frontIn)));
   }else{
    facing=-1;const u=(k-frontOut)/(1-frontOut);turnYaw=Math.PI/2+Math.PI/2*ease(u);sideAlpha=1;frontAlpha=0;sideScaleX=-(sideWidth+(1-sideWidth)*ease(u));
   }
   const glance=Math.max(0,Math.min(1,(k-.16)/.12));
   headFlip=k>=.5?1:1-2*ease(glance);headNod=frontAlpha>.5?0:10*Math.sin(Math.PI*glance)*(1-frontAlpha);
   head=-.04*air;
   hop=(animal==='rabbit'?2.1:animal==='fox'?.5:.35)*air;
   squash=animal==='rabbit'?1:1-.025*air;
   legs=animal==='rabbit'?rabbitLegs(air):legSet(g,k*Math.PI*2*1.08+.35,.55*air,.9*air);
   gait=legs.front.angle;
  }else{
   phase='depart';leaving=true;walking=true;local-=turnDuration;duration=c.depart-turnDuration;facing=-1;
  }
 }
 if(phase==='approach'||phase==='depart'){
  let travel=local,effective=duration;
  if(animal==='fox'&&!leaving){
   if(local>=2.1&&local<2.9){travel=2.1;walking=false;head=-.05+.04*Math.sin(local*7);}
   else if(local>=2.9)travel-=.8;
   effective-=.8;
  }
  let hopFraction=0,air=0;
  if(animal==='rabbit'){
   const cycles=Math.max(1,Math.round(effective/.9)),hp=Math.max(0,Math.min(1,travel/effective))*cycles;
   let step=Math.min(cycles-1,Math.floor(hp)),fraction=hp-step;if(hp>=cycles){step=cycles;fraction=0;}
   hopFraction=fraction;air=Math.sin(Math.PI*hopFraction);
   progress=ease(Math.min(1,(step+ease(fraction))/cycles));
   hop=air*7;squash=hop<1?.88+.12*ease(Math.min(1,fraction/.14)):1;
   legs=rabbitLegs(air);gait=legs.front.angle;
  }else{
   progress=ease(Math.max(0,Math.min(1,travel/effective)));
  }
  u=leaving?1-progress:progress;
  if(animal!=='rabbit'){
   const cycle=progress*metrics(route).length/g.stride*2*Math.PI+.5;
   if(walking){
    legs=legSet(g,cycle,1,1);gait=legs.front.angle;
    bob=g.bob*Math.abs(Math.sin(cycle));headNod=g.head*Math.sin(2*cycle+.4);
   }else{
    legs=legSet(g,cycle,1,0);gait=legs.front.angle;
   }
  }
 }
 const v=1-u,x=v*v*route.start[0]+2*v*u*route.bend[0]+u*u*route.end[0],y=v*v*route.start[1]+2*v*u*route.bend[1]+u*u*route.end[1];
 let pitch=0;
 if(phase==='approach'||phase==='depart'){
  const dx=(1-u)*(route.bend[0]-route.start[0])+u*(route.end[0]-route.bend[0]),dy=(1-u)*(route.bend[1]-route.start[1])+u*(route.end[1]-route.bend[1]),dir=leaving?-1:1,hx=dx*dir,hy=dy*dir,hl=Math.hypot(hx,hy)||1;
  const raw=Math.atan2((hy/hl)*facing,(hx/hl)*facing)*180/Math.PI;
  const blend=phase==='approach'?ease((c.approach-seconds)/.6):ease(local/.3);
  pitch=Math.max(-18,Math.min(18,raw*.78))*blend;
 }
 if(!legs)legs=legSet(g,0,0,0);
 if(phase==='turn'){if(!sideScaleX)sideScaleX=facing;}else{sideScaleX=facing;sideAlpha=1;frontAlpha=0;frontShift=0;}
 return{x,y,head,walking,leaving,facing,phase,scale:c.scale,scaleX,sideScaleX,sideAlpha,frontAlpha,frontShift,shadowWidth:frontAlpha>.5?.66:.55+.45*Math.abs(sideScaleX),hop,squash,gait,bob,headNod,headFlip,pitch,legs,yaw:turnYaw,opacity:1};
}
const sprigSpecs={
 'white-flowers':[{x:542,y:501,rx:15,ry:10,seed:1,dir:1,phase:.2},{x:537,y:491,rx:13,ry:9,seed:2,dir:-1,phase:1.7},{x:547,y:512,rx:13,ry:8,seed:3,dir:1,phase:3.1}],
 'golden-thicket':[{x:664,y:499,rx:16,ry:10,seed:4,dir:1,phase:.7},{x:657,y:489,rx:13,ry:9,seed:5,dir:-1,phase:2.4},{x:668,y:511,rx:14,ry:8,seed:6,dir:1,phase:4}],
 'bridge-side-woods':[{x:747,y:502,rx:16,ry:10,seed:7,dir:1,phase:.4},{x:741,y:492,rx:13,ry:9,seed:8,dir:-1,phase:2.9},{x:750,y:511,rx:14,ry:8,seed:9,dir:1,phase:4.4}]
};
const NS='http://www.w3.org/2000/svg';
const svgEl=(tag,attrs={})=>{const node=document.createElementNS(NS,tag);for(const [key,value]of Object.entries(attrs))node.setAttribute(key,value);return node;};
function leafPath(cx,cy,angle,len,width){
 const c=Math.cos(angle),s=Math.sin(angle),pt=(x,y)=>`${(cx+x*c-y*s).toFixed(1)} ${(cy+x*s+y*c).toFixed(1)}`;
 return `M${pt(-len*.48,0)}Q${pt(-len*.12,-width)} ${pt(len*.48,0)}Q${pt(-len*.12,width)} ${pt(-len*.48,0)}Z`;
}
function leafShape(spec){
 const leaves=[],count=4;
 for(let i=0;i<count;i++){const angle=(i/count)*Math.PI*2+spec.seed*1.37,offset=.38+.1*((i+spec.seed)%3),cx=spec.x+Math.cos(angle)*spec.rx*offset,cy=spec.y+Math.sin(angle)*spec.ry*offset;leaves.push(leafPath(cx,cy,angle+Math.sin(i*2+spec.seed)*.45,spec.rx*(.78+.16*Math.cos(i*1.7+spec.seed)),spec.ry*(.58+.12*Math.sin(i*2.2+spec.seed))));}
 return leaves;
}
function createEffects(layer,defs,initialSource){
 const host=layer.appendChild(svgEl('svg',{x:0,y:0,width:2172,height:724,overflow:'visible','aria-hidden':'true',style:'pointer-events:none'}));
 const rippleGroup=host.appendChild(svgEl('g',{'data-ripples':'true',style:'display:none'}));
 const rippleEls=[0,1,2].map(i=>{const el=rippleGroup.appendChild(svgEl('ellipse',{fill:'none',stroke:i===1?'#8ed0cb':'#eef8ea','stroke-width':i===0?1.1:i===1?.8:.9}));return el;});
 const sprigHost=host.appendChild(svgEl('g',{'data-sprigs':'true'}));
 const sprigGroups={},sprigs=[],sprigImages=[];
 for(const route of woodlandRoutes){
  const group=sprigHost.appendChild(svgEl('g',{'data-sprig-route':route.id,style:'display:none'}));
  sprigGroups[route.id]=group;
  for(const [index,spec] of sprigSpecs[route.id].entries()){
   const clipId=`visitor-sprig-${route.id}-${index}`,clip=svgEl('clipPath',{id:clipId,clipPathUnits:'userSpaceOnUse'});
   for(const d of leafShape(spec))clip.append(svgEl('path',{d}));
   defs.append(clip);
   const node=group.appendChild(svgEl('g',{'data-sprig':index}));
   const image=svgEl('image',{href:initialSource,width:2172,height:724,'clip-path':`url(#${clipId})`});
   node.append(image);
   sprigImages.push(image);
   sprigs.push({node,...spec,route:route.id});
  }
 }
 return{host,rippleGroup,rippleEls,sprigGroups,sprigs,sprigImages};
}
export function initialize(){
 const scene=document.querySelector('.landscape'),state=window.riverMotion;
 if(scene&&state&&!state.visitorFrame){
 const layer=svgEl('svg');layer.classList.add('bank-visitor-layer');layer.setAttribute('aria-hidden','true');layer.setAttribute('preserveAspectRatio','none');scene.append(layer);
 const defs=layer.appendChild(svgEl('defs')),clip=defs.appendChild(svgEl('clipPath',{id:'visitor-forest-edge',clipPathUnits:'userSpaceOnUse'}));const boundary=clip.appendChild(svgEl('path',{d:forestEdge}));
 const foreground=layer.appendChild(svgEl('image',{width:2172,height:724,'clip-path':'url(#visitor-forest-edge)'}));foreground.dataset.foreground='true';
 const initialSource=scene.querySelector('.river-picture').src||'';
 const effects=createEffects(layer,defs,initialSource);
 const params=new URLSearchParams(location.search);let seed=Number(params.get('visitor-seed'))||crypto.getRandomValues(new Uint32Array(1))[0];const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const templates={},abort=new AbortController();
 const visits=[];let bag=[],previous='',previousRoute='',end=0,active='',activeCover='',foregroundSource='',sprite=null,ready=false,pixi=null,loading=false,failed=false,disposed=false;
 function ensure(time){while(end<time+25){if(!bag.length)bag=shuffledBag(previous,random);const animal=bag.shift(),c=visitsBySpecies[animal],start=end+(end===0?2:2+random()*3);const route=nextRoute(previousRoute,random);previousRoute=route.id;visits.push({animal,route,start,end:start+c.approach+c.drink+c.depart});end=visits.at(-1).end;previous=animal;}while(visits.length>12&&visits[1].end<time-60)visits.shift();}
 async function preparePixi(){if(pixi||loading||failed||disposed||state.reduced||state.visible===false||document.hidden)return;const box=scene.querySelector('.lamp-repairs').getAttribute('viewBox').split(' ').map(Number);if(box[0]>=animalPatch.x+animalPatch.width||box[0]+box[2]<=animalPatch.x)return;loading=true;try{const module=await import('./pixi-animal-layer.mjs?v=woods-5');if(disposed)return;const candidate=await module.createAnimalLayer(scene,layer,templates,visitsBySpecies);if(disposed){candidate.destroy();return;}pixi=candidate;state.visitorRenderer='pixi-webgl';paint(state.time||0);}catch(error){failed=true;state.visitorRenderer='svg-fallback';state.visitorError=String(error.message);}finally{loading=false;}}
 function updateEffects(time,pose,route){
  const drinking=pose.phase==='drink'?Math.max(0,Math.min(1,(pose.head-.45)/.45)):0;
  if(drinking<=.001){effects.rippleGroup.style.display='none';}else{
   effects.rippleGroup.style.display='';
   const mouth=drinkMouth[active],cx=pose.x+pose.facing*pose.scale*mouth[0],cy=pose.y+pose.scale*mouth[1],size=pose.scale/.65;
   for(const [index,el] of effects.rippleEls.entries()){
    const ring=(time*.85+index/3)%1,rx=(3.2+ring*12.5)*size,opacity=drinking*(1-ring)*(index===0?.72:.5)*Math.min(1,ring*6+.2);
    el.setAttribute('cx',cx.toFixed(2));el.setAttribute('cy',cy.toFixed(2));el.setAttribute('rx',rx.toFixed(2));el.setAttribute('ry',(rx*.3).toFixed(2));el.setAttribute('opacity',opacity.toFixed(3));
   }
  }
  for(const [routeId,group] of Object.entries(effects.sprigGroups))group.style.display=routeId===route.id?'':'none';
  const animalX=pose.x,animalY=pose.y-18*pose.scale;
  for(const sprig of effects.sprigs){
   if(sprig.route!==route.id)continue;
   const dx=sprig.x-animalX,dy=sprig.y-animalY,dist=Math.hypot(dx,dy),reach=38,influence=Math.max(0,1-dist/reach),smooth=influence*influence*(3-2*influence);
   if(smooth<=.001){sprig.node.removeAttribute('transform');continue;}
   const nx=dx/(dist||1),ny=dy/(dist||1),push=smooth*(2.6+.6*Math.sin(time*8+sprig.phase)),angle=sprig.dir*smooth*11+Math.sin(time*7.5+sprig.phase)*smooth*3.2+Math.sin(time*1.1+sprig.phase)*smooth*.4;
   sprig.node.setAttribute('transform',`translate(${(nx*push).toFixed(2)} ${(ny*push).toFixed(2)}) rotate(${angle.toFixed(2)} ${sprig.x} ${sprig.y})`);
  }
 }
 function paint(time){
  if(disposed)return;
  if(!ready||state.reduced){layer.style.visibility='hidden';pixi?.hide();return;}
  preparePixi();layer.setAttribute('viewBox',scene.querySelector('.lamp-repairs').getAttribute('viewBox'));
  const imageSource=scene.querySelector('.river-picture').src;
  if(imageSource!==foregroundSource){foreground.setAttribute('href',imageSource);for(const image of effects.sprigImages)image.setAttribute('href',imageSource);foregroundSource=imageSource;}
  ensure(time);let visit=visits.find(v=>time>=v.start&&time<v.end);
  const forced=params.get('visitor');
  if(species.includes(forced)){const phase=params.get('visitor-phase'),c=visitsBySpecies[forced],at=phase==='entry'?0:phase==='approach'?c.approach*.6:phase==='depart'?c.approach+c.drink+c.depart*.5:c.approach+2;visit={animal:forced,route:woodlandRoutes[Math.max(0,Math.min(2,Number(params.get('visitor-route'))||0))],start:time-at,end:time+30};}
  if(!visit){layer.style.visibility='hidden';pixi?.hide();effects.rippleGroup.style.display='none';for(const group of Object.values(effects.sprigGroups))group.style.display='none';state.visitor={phase:'gap'};return;}
  if(activeCover!==visit.route.id){boundary.setAttribute('d',visit.route.cover);activeCover=visit.route.id;}
  layer.style.visibility='visible';
  if(active!==visit.animal){active=visit.animal;if(sprite)sprite.remove();sprite=null;}
  const elapsed=time-visit.start,pose=poseAt(elapsed,active,visit.route);
  updateEffects(time,pose,visit.route);
  const visitorState={animal:active,route:visit.route.id,phase:pose.phase,sourceFeet:[pose.x,pose.y],hop:pose.hop};
  if(pixi){try{pixi.draw(active,pose,layer.getAttribute('viewBox'),document.documentElement.dataset.theme==='night');if(sprite)sprite.style.display='none';state.visitor=visitorState;return;}catch(error){try{pixi.destroy();}catch{}pixi=null;failed=true;state.visitorRenderer='svg-fallback';state.visitorError=String(error.message);}}
  if(!sprite){sprite=layer.querySelector('#visitor-template-'+active).cloneNode(true);sprite.removeAttribute('id');layer.insertBefore(sprite,foreground);}
  sprite.style.display='';sprite.setAttribute('transform',`translate(${pose.x} ${pose.y}) rotate(${pose.pitch||0}) scale(${pose.scale} ${pose.scale})`);
  const side=sprite.querySelector('[data-side]');side.setAttribute('transform',`scale(${pose.sideScaleX??pose.facing} 1)`);side.setAttribute('opacity',String(pose.sideAlpha??1));
  const turnPose=sprite.querySelector('[data-turn-pose]');turnPose.setAttribute('opacity',String(pose.frontAlpha??0));turnPose.setAttribute('transform',`translate(${pose.frontShift||0} ${-pose.hop-pose.bob})`);
  const rig=articulationAt(active,pose.head),body=sprite.querySelector('[data-body]');body.setAttribute('transform',`translate(0 ${-pose.hop-pose.bob+rig.crouch}) scale(1 ${pose.squash})`);
  const head=sprite.querySelector('[data-head]');head.setAttribute('transform',`translate(${rig.pivotX} ${rig.pivotY}) rotate(${rig.angle+(pose.headNod||0)}) scale(${pose.headFlip??1} 1) translate(${-rig.pivotX} ${-rig.pivotY})`);
  const neck=sprite.querySelector('[data-neck]');neck.setAttribute('d',`M${rig.pivotX-rig.socketRadius} ${rig.pivotY}a${rig.socketRadius} ${rig.socketRadius} 0 1 0 ${rig.socketRadius*2} 0a${rig.socketRadius} ${rig.socketRadius} 0 1 0 ${-rig.socketRadius*2} 0`);neck.setAttribute('opacity','1');
  for(const leg of sprite.querySelectorAll('[data-leg]')){const key=leg.dataset.leg,x=key.endsWith('front')?17:-18,state=pose.legs?.[key]||{angle:0,lift:0},sy=Math.max(.28,1-rig.crouch/rig.legLength-(state.lift||0));leg.setAttribute('transform',`translate(${x} -17) rotate(${state.angle||0}) scale(1 ${sy}) translate(${-x} 17)`);}
  const shadow=sprite.querySelector('ellipse');shadow.setAttribute('opacity',String(.18/(1+pose.hop*.08)));shadow.setAttribute('transform',`scale(${pose.shadowWidth??1} 1)`);
  state.visitor=visitorState;
 }
 fetch('/river-assets/bank-visitors.svg?v=woods-5',{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('Visitor artwork unavailable');return r.text();}).then(text=>{if(disposed)return;const doc=new DOMParser().parseFromString(text,'image/svg+xml');for(const name of species){const template=doc.getElementById(name);templates[name]=template.cloneNode(true);template.id='visitor-template-'+name;template.style.display='none';defs.append(template);}ready=true;paint(state.time||0);}).catch(()=>{if(!disposed){state.visitorFrame=null;layer.remove();}});
 state.visitorFrame=paint;state.visitorRenderer='svg-loading';
 const cleanup=()=>{if(disposed)return;disposed=true;removeEventListener('pagehide',onPageHide);document.removeEventListener('astro:before-swap',cleanup);abort.abort();state.visitorFrame=null;pixi?.destroy();layer.remove();};
 const onPageHide=event=>{if(!event.persisted)cleanup();};addEventListener('pagehide',onPageHide);return cleanup;
 }
}
if(typeof document!=='undefined'){if(globalThis.riverLifecycle)globalThis.riverLifecycle.register('visitorFrame',initialize);else initialize();}
