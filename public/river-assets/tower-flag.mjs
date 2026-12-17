export const flagDuration=23;
export const flagAnchor={x:1393,baseY:303,raisedY:248,width:36,height:24};
export const clothRegion={x:1385,y:236,width:64,height:100};
export const towerOutline='M1350 309L1357 287 1361 283 1367 298 1383 294 1389 294 1391 278 1395 278 1397 292 1405 295 1410 298 1413 285 1417 285 1421 304V440H1350Z';
const smooth=t=>{t=Math.max(0,Math.min(1,t));return Math.max(0,Math.min(1,t*t*t*(t*(t*6-15)+10)));};
const clamp01=t=>Math.max(0,Math.min(1,t));
export function flagPose(seconds,out={}){
 const t=Math.max(0,Math.min(flagDuration,seconds));let h=0,speed=0,pole=1;
 if(t<2.4){pole=smooth(t/2.4);out.phase='pole-extend';}else if(t<3)out.phase='pole-settle';
 else if(t<8){const u=(t-3)/5;h=smooth(u);speed=11*30*u*u*(1-u)*(1-u);out.phase='raise';}
 else if(t<15){h=1;out.phase='hold';}else if(t<20){const u=(t-15)/5;h=1-smooth(u);speed=-11*30*u*u*(1-u)*(1-u);out.phase='lower';}
 else if(t<20.6)out.phase='furl';else{pole=1-smooth((t-20.6)/2.4);out.phase='pole-retract';}
 out.x=flagAnchor.x;out.height=h;out.y=303-55*h;out.poleTip=303-60*pole;out.width=.14+.86*smooth(h);
 // Cloth model: wind travels from hoist to fly, with a damped luff after hoisting and drag from hoist speed.
 const envelope=smooth(h),age=t-8,settle=age>=0?12*age*age*Math.exp(-3*age)*Math.sin(6*age):0;
 const wind=.78+.16*Math.sin(t*.57+.3)+.08*Math.sin(t*1.41+1.1);
 out.time=t;out.envelope=envelope;out.wind=wind;out.phaseAngle=t*2.85+.35*Math.sin(t*.47);
 out.amp=envelope*(2.65*wind)+settle*.12+envelope*Math.min(.5,Math.abs(speed)*.028);out.lag=speed*.05+settle*.35;out.droop=envelope*(1.02+.24*wind);
 return out;
}
export function clothPoint(p,u,out={}){
 const uu=clamp01(u),env=Math.pow(uu,.78),length=36*p.width;
 const phi=5.4*uu-p.phaseAngle+.15,phi2=9.2*uu-1.65*p.phaseAngle+1.1;
 const x=p.x+uu*length+p.amp*.42*Math.pow(uu,.9)*Math.sin(phi+.65);
 const lag=uu*uu*p.lag,droop=uu*uu*p.droop;
 const flutter=p.envelope*.2*Math.pow(uu,2.2)*Math.sin(p.time*7.6-uu*11.5);
 const top=p.y+droop+lag+p.amp*env*(.82*Math.sin(phi)+.22*Math.sin(phi2))+flutter;
 const bottom=p.y+24+droop*1.25+lag*1.05+p.amp*env*(.96*Math.sin(phi-.42)+.28*Math.sin(phi2+.55))+flutter*1.15;
 const light=Math.pow(uu,.55)*(.68*Math.sin(phi+.8)+.32*Math.sin(phi2-.25));
 out.x=x;out.top=top;out.bottom=bottom;out.light=Math.max(-1,Math.min(1,light));
 return out;
}
export function clothOutline(p,steps=28){const points=[],sample={};for(let i=0;i<=steps;i++){clothPoint(p,i/steps,sample);points.push([sample.x,sample.top,sample.bottom,sample.light]);}return points;}
export function applyFlagPose(refs,p){
 const poleChanged=refs.poleTip!==p.poleTip,hoistChanged=refs.flagY!==p.y;
 if(poleChanged){const d=`M1393 303V${p.poleTip}`;refs.pole.setAttribute('d',d);if(refs.poleShadow)refs.poleShadow.setAttribute('d',d);if(refs.poleLight)refs.poleLight.setAttribute('d',`M1392.55 303V${p.poleTip+.5}`);refs.cap.setAttribute('cy',String(p.poleTip));if(refs.capGlint)refs.capGlint.setAttribute('cy',String(p.poleTip-.35));}
 if(poleChanged||hoistChanged||refs.ropeTime!==p.time)refs.rope.setAttribute('d',`M1394.8 303V${p.poleTip+1}Q${(1394.8+p.envelope*.3*Math.sin(p.time*2.1)).toFixed(2)} ${((p.poleTip+p.y)/2).toFixed(2)} 1394.1 ${p.y}`);
 if(refs.flag&&(hoistChanged||refs.flagWidth!==p.width))refs.flag.setAttribute('transform',`translate(${flagAnchor.x} ${p.y}) scale(${p.width} 1)`);
 refs.poleTip=p.poleTip;refs.flagY=p.y;refs.flagWidth=p.width;refs.ropeTime=p.time;
}
export const flagMarkup=`<defs><clipPath id="tower-occlusion"><path d="${towerOutline}"/></clipPath></defs><g data-flag-assembly=""><path data-pole-shadow="" d="M1393 303V303" fill="none" stroke="#4e3c2e" stroke-width=".9" stroke-linecap="round" opacity=".4"/><path data-pole="" d="M1393 303V303" fill="none" stroke="var(--flag-pole,#90785e)" stroke-width="1.1" stroke-linecap="round"/><path data-pole-light="" d="M1392.55 303V303" fill="none" stroke="#f1e4cb" stroke-width=".35" stroke-linecap="round" opacity=".55"/><circle data-cap="" cx="1393" cy="303" r="1.3" fill="var(--flag-pole,#90785e)"/><circle data-cap-glint="" cx="1392.55" cy="302.65" r=".38" fill="#f7ecd4" opacity=".6"/><path data-rope="" fill="none" stroke="var(--flag-rope,#b5a286)" stroke-width=".45"/></g><image data-tower-cover="" width="2172" height="724" clip-path="url(#tower-occlusion)"/>`;
const CLOTH_SCALE=6;
const NS='http://www.w3.org/2000/svg';
function makeRandom(){let seed=0x9e3779b9;return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function paintFabric(){
 const canvas=document.createElement('canvas');canvas.width=360;canvas.height=240;const c=canvas.getContext('2d'),random=makeRandom();
 const field=c.createLinearGradient(0,0,360,240);field.addColorStop(0,'#2d5876');field.addColorStop(.46,'#204863');field.addColorStop(1,'#153650');c.fillStyle=field;c.fillRect(0,0,360,240);
 // Brushed field marks and pigment flecks, painted in the same loose strokes as the river scene.
 for(let i=0;i<42;i++){const x=random()*360,y=random()*240,w=18+random()*72,h=.7+random()*2.1;c.save();c.translate(x,y);c.rotate((random()-.5)*.32);c.fillStyle=random()<.5?`rgba(156,199,207,${(.03+random()*.07).toFixed(3)})`:`rgba(5,19,32,${(.04+random()*.1).toFixed(3)})`;c.fillRect(-w/2,-h/2,w,h);c.restore();}
 for(let i=0;i<140;i++){const x=random()*360,y=random()*240,r=.35+random()*.75;c.fillStyle=random()<.45?`rgba(216,226,207,${(.04+random()*.08).toFixed(3)})`:`rgba(6,20,34,${(.05+random()*.12).toFixed(3)})`;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
 // Hoist sleeve, fly hem and stitched seam.
 c.fillStyle='rgba(7,26,43,.42)';c.fillRect(0,0,17,240);c.fillStyle='rgba(204,222,215,.25)';c.fillRect(14,0,1.5,240);
 c.strokeStyle='rgba(237,225,192,.3)';c.lineWidth=1.4;c.setLineDash([3,6]);c.beginPath();c.moveTo(7,6);c.lineTo(7,234);c.stroke();c.setLineDash([]);
 c.strokeStyle='rgba(9,28,43,.3)';c.lineWidth=2;c.beginPath();c.moveTo(1,238);c.lineTo(359,238);c.moveTo(358,1);c.lineTo(358,238);c.stroke();
 c.strokeStyle='rgba(230,233,210,.16)';c.lineWidth=1.3;c.beginPath();c.moveTo(2,2);c.lineTo(358,2);c.stroke();
 // Gold block M: painted edge, raised highlight and warm gold shading.
 const emblem=new Path2D('M0 0H18L25 10 32 0H50V8H45V32H50V40H30V32H35V16L25 29 15 16V32H20V40H0V32H5V8H0Z');
 c.save();c.shadowColor='rgba(7,24,37,.5)';c.shadowBlur=6;c.shadowOffsetX=3;c.shadowOffsetY=4;c.fillStyle='rgba(112,80,29,.9)';c.translate(50,20);c.scale(5.2,5);c.fill(emblem);c.restore();
 const gold=c.createLinearGradient(45,18,320,225);gold.addColorStop(0,'#f3c94f');gold.addColorStop(.45,'#e0ac36');gold.addColorStop(1,'#c08a25');
 c.save();c.translate(50,20);c.scale(5.2,5);c.fillStyle=gold;c.fill(emblem);c.strokeStyle='#986b25';c.lineWidth=.23;c.lineJoin='round';c.stroke(emblem);c.strokeStyle='rgba(255,233,155,.72)';c.lineWidth=.15;c.save();c.translate(-.25,-.35);c.stroke(emblem);c.restore();c.restore();
 // Clipped brush marks across the gold keep the crest from reading as flat vector art.
 c.save();c.translate(50,20);c.scale(5.2,5);c.clip(emblem);
 for(let i=0;i<26;i++){const x=random()*50,y=random()*40,w=3+random()*13,h=.5+random()*1.2;c.fillStyle=random()<.5?`rgba(255,242,188,${(.08+random()*.14).toFixed(3)})`:`rgba(111,75,24,${(.08+random()*.13).toFixed(3)})`;c.save();c.translate(x,y);c.rotate((random()-.5)*.25);c.fillRect(-w/2,-h/2,w,h);c.restore();}
 c.restore();
 return canvas;
}
function paintGrain(){
 const canvas=document.createElement('canvas');canvas.width=160;canvas.height=160;const c=canvas.getContext('2d'),random=makeRandom();
 for(let i=0;i<380;i++){const x=random()*160,y=random()*160,r=.25+random()*.55;c.fillStyle=random()<.5?`rgba(242,234,206,${(.05+random()*.12).toFixed(3)})`:`rgba(8,24,37,${(.06+random()*.14).toFixed(3)})`;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
 for(let i=0;i<60;i++){const x=random()*160,y=random()*160;c.strokeStyle=random()<.5?'rgba(237,230,204,.1)':'rgba(8,25,39,.12)';c.lineWidth=.5+random()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+(random()-.5)*11,y+(random()-.5)*4);c.stroke();}
 return canvas;
}
function createClothPainter(){
 const canvas=document.createElement('canvas');canvas.className='tower-flag-cloth';canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',zIndex:'1',display:'block',visibility:'hidden',opacity:'.78'});
 canvas.width=Math.round(clothRegion.width*CLOTH_SCALE);canvas.height=Math.round(clothRegion.height*CLOTH_SCALE);
 const ctx=canvas.getContext('2d'),texture=paintFabric(),grain=ctx.createPattern(paintGrain(),'repeat')||null;
 let path=new Path2D();const sample={},points=[];
 function rebuildPath(pose){
  points.length=0;path=new Path2D();
  for(let i=0;i<=28;i++){clothPoint(pose,i/28,sample);points.push({x:(sample.x-clothRegion.x)*CLOTH_SCALE,top:(sample.top-clothRegion.y)*CLOTH_SCALE,bottom:(sample.bottom-clothRegion.y)*CLOTH_SCALE,light:sample.light,u:i/28});}
  path.moveTo(points[0].x,points[0].top);
  for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].top);
  path.lineTo(points[points.length-1].x,points[points.length-1].bottom);
  for(let i=points.length-2;i>=0;i--)path.lineTo(points[i].x,points[i].bottom);
  path.closePath();
 }
 function fillBox(){let xMin=Infinity,xMax=-Infinity,yMin=Infinity,yMax=-Infinity;for(const pt of points){xMin=Math.min(xMin,pt.x);xMax=Math.max(xMax,pt.x);yMin=Math.min(yMin,pt.top);yMax=Math.max(yMax,pt.bottom);}return{xMin,xMax,yMin,yMax};}
 function draw(pose,night){
  const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);rebuildPath(pose);
  const box=fillBox(),xStart=points[0].x,xEnd=points[points.length-1].x,span=Math.max(1,xEnd-xStart);
  // Soft cloth shadow gives the flag its own volume in the hazy sky.
  ctx.save();ctx.shadowColor=night?'rgba(2,12,21,.52)':'rgba(37,52,60,.44)';ctx.shadowBlur=8;ctx.shadowOffsetX=2.5;ctx.shadowOffsetY=3.3;ctx.fillStyle='rgba(15,34,47,.58)';ctx.fill(path);ctx.restore();
  ctx.save();ctx.clip(path);
  const texW=texture.width,texH=texture.height;
  for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],dx=b.x-a.x;if(dx<=0)continue;const yTop=(a.top+b.top)/2,yBot=(a.bottom+b.bottom)/2;ctx.drawImage(texture,a.u*texW,0,(b.u-a.u)*texW,texH,a.x-.7,yTop-1,dx+1.4,Math.max(1,yBot-yTop+2));}
  const shade=ctx.createLinearGradient(xStart,0,xEnd,0),light=ctx.createLinearGradient(xStart,0,xEnd,0);
  for(let i=0;i<=24;i++){const u=i/24;clothPoint(pose,u,sample);const stop=clamp01(((sample.x-clothRegion.x)*CLOTH_SCALE-xStart)/span);const lit=sample.light,shadowAlpha=Math.max(0,-lit)*.64,lightAlpha=Math.max(0,lit)*.25;shade.addColorStop(stop,`rgba(4,19,34,${shadowAlpha.toFixed(3)})`);light.addColorStop(stop,`rgba(255,240,193,${lightAlpha.toFixed(3)})`);}
  ctx.fillStyle=shade;ctx.fillRect(box.xMin-6,box.yMin-6,box.xMax-box.xMin+12,box.yMax-box.yMin+12);
  ctx.fillStyle=light;ctx.fillRect(box.xMin-6,box.yMin-6,box.xMax-box.xMin+12,box.yMax-box.yMin+12);
  const vertical=ctx.createLinearGradient(0,box.yMin,0,box.yMax);vertical.addColorStop(0,'rgba(255,240,198,.11)');vertical.addColorStop(.34,'rgba(255,255,255,0)');vertical.addColorStop(.7,'rgba(6,23,38,.12)');vertical.addColorStop(1,'rgba(4,19,33,.35)');
  ctx.fillStyle=vertical;ctx.fillRect(box.xMin-6,box.yMin-6,box.xMax-box.xMin+12,box.yMax-box.yMin+12);
  const hoist=ctx.createLinearGradient(xStart,0,xStart+Math.max(8,span*.22),0);hoist.addColorStop(0,'rgba(4,20,35,.52)');hoist.addColorStop(1,'rgba(4,20,35,0)');ctx.fillStyle=hoist;ctx.fillRect(box.xMin-2,box.yMin-6,span*.3+2,box.yMax-box.yMin+12);
  const fly=ctx.createLinearGradient(xEnd-Math.max(7,span*.13),0,xEnd,0);fly.addColorStop(0,'rgba(249,237,190,0)');fly.addColorStop(1,'rgba(249,237,190,.18)');ctx.fillStyle=fly;ctx.fillRect(xEnd-Math.max(7,span*.13)-1,box.yMin-6,Math.max(7,span*.13)+2,box.yMax-box.yMin+12);
  if(night){ctx.fillStyle='rgba(8,24,36,.22)';ctx.fillRect(box.xMin-6,box.yMin-6,box.xMax-box.xMin+12,box.yMax-box.yMin+12);}
  if(grain){ctx.globalAlpha=.23;ctx.fillStyle=grain;ctx.fillRect(box.xMin-8,box.yMin-8,box.xMax-box.xMin+16,box.yMax-box.yMin+16);ctx.globalAlpha=1;}
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].top);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].top);ctx.strokeStyle='rgba(252,240,194,.42)';ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.stroke();
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].bottom);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].bottom);ctx.strokeStyle='rgba(6,22,35,.42)';ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.stroke();
  ctx.restore();
  ctx.strokeStyle=night?'rgba(4,17,27,.48)':'rgba(24,42,54,.32)';ctx.lineWidth=1;ctx.lineJoin='round';ctx.stroke(path);
 }
 function hide(){canvas.style.visibility='hidden';}
 function show(){canvas.style.visibility='visible';}
 function destroy(){canvas.remove();}
 return{canvas,draw,hide,show,destroy};
}
export function initialize(){
 const scene=document.querySelector('.landscape'),state=window.riverMotion;
 if(scene&&state&&!state.flagFrame){
 const parsed=new DOMParser().parseFromString(`<svg xmlns="${NS}">${flagMarkup}</svg>`,'image/svg+xml');
 const layer=document.importNode(parsed.documentElement,true);layer.classList.add('tower-flag-layer');layer.setAttribute('aria-hidden','true');layer.setAttribute('preserveAspectRatio','none');layer.style.visibility='hidden';scene.append(layer);
 const cloth=createClothPainter();scene.insertBefore(cloth.canvas,layer);
 const refs={pole:layer.querySelector('[data-pole]'),poleShadow:layer.querySelector('[data-pole-shadow]'),poleLight:layer.querySelector('[data-pole-light]'),cap:layer.querySelector('[data-cap]'),capGlint:layer.querySelector('[data-cap-glint]'),rope:layer.querySelector('[data-rope]')},cover=layer.querySelector('[data-tower-cover]'),photo=scene.querySelector('.river-picture'),crop=scene.querySelector('.lamp-repairs'),params=new URLSearchParams(location.search),forced=params.get('flag')==='raised';
 let seed=Number(params.get('flag-seed'))||crypto.getRandomValues(new Uint32Array(1))[0];const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};let start=10,lastCrop='',lastImage='',lastNight=null,on=false,disposed=false,first=true;
 const pose={},debug={active:false,start,end:start+flagDuration,duration:flagDuration,phase:'gap',y:303};state.flag=debug;
 function hide(){if(on){layer.style.visibility='hidden';cloth.hide();on=false;}debug.active=false;debug.phase='gap';}
 function layout(box){
  layer.setAttribute('viewBox',box);const [vx,vy,vw,vh]=box.split(' ').map(Number);
  cloth.canvas.style.left=((clothRegion.x-vx)/vw*100)+'%';cloth.canvas.style.top=((clothRegion.y-vy)/vh*100)+'%';cloth.canvas.style.width=(clothRegion.width/vw*100)+'%';cloth.canvas.style.height=(clothRegion.height/vh*100)+'%';
 }
 function paint(time){
  if(disposed)return;const box=crop.getAttribute('viewBox');if(box!==lastCrop){layout(box);lastCrop=box;}
  if(state.reduced||state.visible===false||document.hidden){hide();return;}
  while(time>=start+flagDuration){start+=flagDuration+10+random()*8;first=false;}
  if(!forced&&!first&&time>=start&&state.cyclist?.active)start=state.cyclist.start+18+2+random()*2;
  debug.start=start;debug.end=start+flagDuration;if(!forced&&time<start){hide();return;}
  if(photo.src!==lastImage){cover.setAttribute('href',photo.src);lastImage=photo.src;}
  const night=document.documentElement.dataset.theme==='night';if(night!==lastNight){cloth.canvas.style.opacity=night?'.65':'.78';lastNight=night;}
  const p=flagPose(forced?10:time-start,pose);applyFlagPose(refs,p);cloth.draw(p,night);if(!on){layer.style.visibility='visible';cloth.show();on=true;}
  debug.active=true;debug.phase=p.phase;debug.y=p.y;
 }
 state.flagFrame=paint;paint(state.time||0);
 function cleanup(){if(disposed)return;disposed=true;removeEventListener('pagehide',pageHide);document.removeEventListener('astro:before-swap',cleanup);state.flagFrame=null;cloth.destroy();layer.remove();}function pageHide(event){if(!event.persisted)cleanup();}addEventListener('pagehide',pageHide);return cleanup;
 }
}
if(typeof document!=='undefined'){if(globalThis.riverLifecycle)globalThis.riverLifecycle.register('flagFrame',initialize);else initialize();}
