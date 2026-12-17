export const crossingDuration=18;
export const bridgeSlope=14/450;
export const bridgeAngle=Math.atan(bridgeSlope);
export const cyclistScale=.43;
export const wheelRadius=9.5;
export const wheelbase=37;
export const gearRatio=.8;
export const limb={thigh:12.7,shin:12.7,upperArm:8.8,forearm:8.8,crank:4.5};
export const riderGeometry={
  rearX:-18,frontX:19,wheelY:-9.5,bottomBracketX:0,bottomBracketY:-9,
  hipX:-5.8,hipY:-29.9,shoulderOffsetX:10.5,shoulderOffsetY:-11.4,
  headOffsetX:-1.4,headOffsetY:-10.8,handX:16.4,handY:-30.4,farHandX:17.2,farHandY:-30.8,
  footOffsetX:.7,footOffsetY:-1.4
};
export function bridgeY(x){return 464+(x-735)*14/450;}
export function crossingX(progress,direction=1){return direction===1?680+560*progress:1240-560*progress;}

let jointX=0,jointY=0;
function solveJoint(ax,ay,bx,by,upper,lower,side){
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1e-6;
  const along=(upper*upper-lower*lower+d*d)/(2*d),height=Math.sqrt(Math.max(0,upper*upper-along*along));
  jointX=ax+along*dx/d-side*height*dy/d;
  jointY=ay+along*dy/d+side*height*dx/d;
}
export function updateCyclistPose(pose,progress,direction=1){
  const p=Math.max(0,Math.min(1,progress)),g=riderGeometry;
  const x=crossingX(p,direction),y=bridgeY(x);
  const wheelAngle=p*560*Math.hypot(1,bridgeSlope)/(cyclistScale*wheelRadius);
  const crank=wheelAngle*gearRatio;
  const sway=.018*Math.sin(crank)+.008*Math.sin(crank*2+.5);
  const cosSway=Math.cos(sway),sinSway=Math.sin(sway);
  const shoulderX=g.hipX+g.shoulderOffsetX*cosSway-g.shoulderOffsetY*sinSway;
  const shoulderY=g.hipY+g.shoulderOffsetX*sinSway+g.shoulderOffsetY*cosSway;
  const headX=shoulderX+g.headOffsetX,headY=shoulderY+g.headOffsetY+.16*Math.sin(crank*2);
  const nearPedalX=g.bottomBracketX+Math.cos(crank)*limb.crank;
  const nearPedalY=g.bottomBracketY+Math.sin(crank)*limb.crank;
  const farPedalX=g.bottomBracketX-Math.cos(crank)*limb.crank;
  const farPedalY=g.bottomBracketY-Math.sin(crank)*limb.crank;
  const nearAnkleX=nearPedalX+g.footOffsetX,nearAnkleY=nearPedalY+g.footOffsetY;
  const farAnkleX=farPedalX+g.footOffsetX,farAnkleY=farPedalY+g.footOffsetY;
  solveJoint(g.hipX,g.hipY,nearAnkleX,nearAnkleY,limb.thigh,limb.shin,-1);
  const nearKneeX=jointX,nearKneeY=jointY;
  solveJoint(g.hipX,g.hipY,farAnkleX,farAnkleY,limb.thigh,limb.shin,-1);
  const farKneeX=jointX,farKneeY=jointY;
  solveJoint(shoulderX,shoulderY,g.handX,g.handY,limb.upperArm,limb.forearm,1);
  const nearElbowX=jointX,nearElbowY=jointY;
  solveJoint(shoulderX,shoulderY,g.farHandX,g.farHandY,limb.upperArm,limb.forearm,1);
  const farElbowX=jointX,farElbowY=jointY;
  const shoeTilt=7*Math.sin(crank+.3);
  pose.progress=p;pose.x=x;pose.y=y;pose.direction=direction;
  pose.roadAngleDeg=bridgeAngle*180/Math.PI;
  pose.wheelDeg=(wheelAngle*180/Math.PI)%360;pose.crankDeg=(crank*180/Math.PI)%360;pose.crank=crank;
  pose.hipX=g.hipX;pose.hipY=g.hipY;pose.torsoSwayDeg=sway*180/Math.PI;
  pose.shoulderX=shoulderX;pose.shoulderY=shoulderY;pose.headX=headX;pose.headY=headY;
  pose.headTiltDeg=sway*180/Math.PI*.3+.55*Math.sin(crank*2+.6);
  pose.neckBaseX=shoulderX+.7;pose.neckBaseY=shoulderY-2.1;
  pose.neckTopX=headX+.25;pose.neckTopY=headY+3.6;
  pose.nearPedalX=nearPedalX;pose.nearPedalY=nearPedalY;pose.farPedalX=farPedalX;pose.farPedalY=farPedalY;
  pose.nearAnkleX=nearAnkleX;pose.nearAnkleY=nearAnkleY;pose.farAnkleX=farAnkleX;pose.farAnkleY=farAnkleY;
  pose.nearKneeX=nearKneeX;pose.nearKneeY=nearKneeY;pose.farKneeX=farKneeX;pose.farKneeY=farKneeY;
  pose.nearElbowX=nearElbowX;pose.nearElbowY=nearElbowY;pose.farElbowX=farElbowX;pose.farElbowY=farElbowY;
  pose.nearShoeDeg=shoeTilt;pose.farShoeDeg=-shoeTilt;
  pose.handX=g.handX;pose.handY=g.handY;pose.farHandX=g.farHandX;pose.farHandY=g.farHandY;
  return pose;
}
export function cyclistPose(progress,direction=1){return updateCyclistPose({},progress,direction);}

const framePath='M-18-9.5-8.5-26.5 0-9-18-9.5M-8.5-26.5 12-27.5 0-9M-8.5-26.5 0-9M12-27.5 13.5-22.5 19-9.5M-8.5-26.5-7.7-29.5M12-27.5 14.1-30.5q2.8-1.3 5.4.3';
const coatPath='M-4.4.2C-4.9-3.5-4.2-7.5-2.4-11.2-1.5-13.7-.2-15.8 1.8-16.7 3.1-17.3 4.8-17.2 6.2-16.4L8.9-14.8C10.6-13.8 11.7-12.1 11.7-10.2 11.7-7.4 11.1-4.1 10-1.5 9.5-.4 8.5.5 7.1.7L-1 .8C-2.5.9-3.8.8-4.4.2Z';
const helmetPath='M-5.4-.3C-5.7-4.4-3.1-6.7.6-6.7 3.3-6.7 5.4-4.8 5.6-1.8L5.8-.5 2 .5C1.1-1-.5-1.6-2.2-1.5L-5.4.8Z';
const shoePath='M-2.3-.1C-2.4-.9-1.8-1.2-1.1-1.1L.5-.9C1.5-.8 2.3-.4 3.3.6L3.4 1.3 2.6 1.4H-1.9C-2.4 1.1-2.4.4-2.3-.1Z';
export const cyclistMarkup=`<defs><clipPath id="cycle-bridge-road" clipPathUnits="userSpaceOnUse"><path d="M725 390 1187 403 1187 477 725 463Z"/></clipPath><linearGradient id="cycle-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--cycle-helmet,#e5d7ab)" stop-opacity=".55"/><stop offset=".42" stop-color="var(--cycle-helmet,#e5d7ab)" stop-opacity=".07"/><stop offset=".58" stop-color="var(--cycle-wheel,#20372f)" stop-opacity=".02"/><stop offset="1" stop-color="var(--cycle-wheel,#20372f)" stop-opacity=".42"/></linearGradient><pattern id="cycle-grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.1" cy="1.5" r=".42" fill="var(--cycle-helmet,#e5d7ab)" opacity=".5"/><circle cx="4.3" cy="3.1" r=".34" fill="var(--cycle-wheel,#20372f)" opacity=".32"/><circle cx="2.2" cy="4.8" r=".3" fill="var(--cycle-helmet,#e5d7ab)" opacity=".36"/></pattern></defs><g clip-path="url(#cycle-bridge-road)"><g data-rider=""><g fill="var(--cycle-wheel,#20372f)" opacity=".2"><ellipse cx="-18" cy=".3" rx="4.6" ry=".7"/><ellipse cx="19" cy=".3" rx="4.6" ry=".7"/></g><path data-far-arm="" d="" fill="none" stroke="var(--cycle-coat,#cf7845)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" opacity=".62"/><g fill="none" stroke-linecap="round"><path data-far-upper="" d="" stroke="var(--cycle-trousers,#526459)" stroke-width="4.2" opacity=".72"/><path data-far-lower="" d="" stroke="var(--cycle-trousers,#526459)" stroke-width="3.6" opacity=".72"/></g><path data-far-pedal="" d="" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width="1.2" stroke-linecap="round" opacity=".7"/><g data-far-shoe=""><path d="${shoePath}" fill="var(--cycle-wheel,#20372f)" opacity=".78"/><path d="M-1.7-.5 1.7-.1" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".45" stroke-linecap="round" opacity=".3"/></g><g data-rear-wheel=""><circle cx="-18" cy="-9.5" r="8.5" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width="2"/><circle cx="-18" cy="-9.5" r="7" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".65" opacity=".55"/><g data-rear-spokes=""><path d="M-24.6-9.5h13.2m-6.6-6.6v13.2M-22.7-13.2l9.4 7.4m0-7.4-9.4 7.4" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".7" opacity=".78"/><circle cx="-18" cy="-15.4" r=".75" fill="var(--cycle-helmet,#e5d7ab)" opacity=".9"/></g><circle cx="-18" cy="-9.5" r="1.5" fill="var(--cycle-frame,#b87540)"/></g><g data-front-wheel=""><circle cx="19" cy="-9.5" r="8.5" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width="2"/><circle cx="19" cy="-9.5" r="7" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".65" opacity=".55"/><g data-front-spokes=""><path d="M12.4-9.5h13.2m-6.6-6.6v13.2M14.3-13.2l9.4 7.4m0-7.4-9.4 7.4" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".7" opacity=".78"/><circle cx="19" cy="-15.4" r=".75" fill="var(--cycle-helmet,#e5d7ab)" opacity=".9"/></g><circle cx="19" cy="-9.5" r="1.5" fill="var(--cycle-frame,#b87540)"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${framePath}" stroke="var(--cycle-frame,#b87540)" stroke-width="2.9"/><path d="${framePath}" stroke="url(#cycle-light)" stroke-width="2.9"/></g><path d="M-12.2-29.8q1.5-1.5 4.3-1.2l4.4.5q1.4.2 1.2 1.1l-6.7.4q-3 .1-3.2-.8Z" fill="var(--cycle-wheel,#20372f)"/><path d="M-11.3-29.9q1.6-1 3.9-.6l3.5.4" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".55" stroke-linecap="round" opacity=".55"/><g data-crank=""><circle cx="0" cy="-9" r="3.7" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".85" opacity=".85"/><circle cx="0" cy="-9" r="2.4" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".45" stroke-dasharray=".9 1.4" opacity=".65"/><path d="M-4.5-9h9" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width="1.35" stroke-linecap="round" opacity=".9"/><circle cx="0" cy="-9" r="1.8" fill="var(--cycle-frame,#b87540)"/><circle cx="0" cy="-9" r=".65" fill="var(--cycle-helmet,#e5d7ab)" opacity=".8"/></g><path data-near-upper="" d="" fill="none" stroke="var(--cycle-trousers,#526459)" stroke-width="4.4" stroke-linecap="round"/><path data-near-lower="" d="" fill="none" stroke="var(--cycle-trousers,#526459)" stroke-width="3.8" stroke-linecap="round"/><path data-near-pedal="" d="" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width="1.2" stroke-linecap="round"/><g data-near-shoe=""><path d="${shoePath}" fill="var(--cycle-wheel,#20372f)"/><path d="M-1.7-.5 1.7-.1" fill="none" stroke="var(--cycle-helmet,#e5d7ab)" stroke-width=".45" stroke-linecap="round" opacity=".4"/></g><g data-torso=""><path d="${coatPath}" fill="var(--cycle-coat,#cf7845)"/><path d="${coatPath}" fill="url(#cycle-light)"/><path d="${coatPath}" fill="url(#cycle-grain)" opacity=".5"/><path d="M8.1-9.8q1.7 2.7.4 5.9M2.2-6.2q1.2 2.6-.4 5.2" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".65" stroke-linecap="round" opacity=".28"/><path d="M8.9-14.2q2.3-.8 4.1 1.2l-1 .9q-1.4-1.3-3.4-.7Z" fill="var(--cycle-helmet,#e5d7ab)" opacity=".6"/></g><path data-neck="" d="" fill="none" stroke="var(--cycle-skin,#cfa67c)" stroke-width="2.9" stroke-linecap="round"/><path data-arm-upper="" d="" fill="none" stroke="var(--cycle-coat,#cf7845)" stroke-width="3.7" stroke-linecap="round"/><path data-arm-lower="" d="" fill="none" stroke="var(--cycle-skin,#cfa67c)" stroke-width="2.9" stroke-linecap="round"/><g data-hand=""><circle r="1.7" fill="var(--cycle-skin,#cfa67c)"/></g><g data-head=""><path d="M-4.1-.5q-1.5 1.6-.4 3.6 1.3-.2 2.1-1.6Z" fill="var(--cycle-wheel,#20372f)" opacity=".8"/><circle r="4.7" fill="var(--cycle-skin,#cfa67c)"/><circle r="4.7" fill="url(#cycle-light)" opacity=".55"/><circle cx="-2" cy=".6" r=".85" fill="var(--cycle-skin,#cfa67c)" stroke="var(--cycle-frame,#b87540)" stroke-width=".4" opacity=".85"/><path d="M2.8.6h1.7" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".65" stroke-linecap="round" opacity=".85"/><path d="${helmetPath}" fill="var(--cycle-helmet,#e5d7ab)"/><path d="${helmetPath}" fill="url(#cycle-light)" opacity=".6"/><path d="M1.3-6.2q.4 2.4 2 4.4" fill="none" stroke="var(--cycle-coat,#cf7845)" stroke-width=".9" stroke-linecap="round" opacity=".72"/><path d="M-5.4.3 5.9-.4" fill="none" stroke="var(--cycle-wheel,#20372f)" stroke-width=".55" stroke-linecap="round" opacity=".45"/></g></g></g>`;
export function initialize(){
 const state=window.riverMotion,scene=document.querySelector('.landscape');
 if(state&&scene&&!state.cyclistFrame){
  const parsed=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${cyclistMarkup}</svg>`,'image/svg+xml');const layer=document.importNode(parsed.documentElement,true);layer.classList.add('bridge-cyclist-layer');layer.setAttribute('aria-hidden','true');layer.setAttribute('preserveAspectRatio','none');scene.append(layer);
  // All nodes are found once. One fixed schedule record; no per-frame arrays,
  // layout reads, selectors, timers, RAFs, filters or network fetches.
  const rider=layer.querySelector('[data-rider]'),rear=layer.querySelector('[data-rear-spokes]'),front=layer.querySelector('[data-front-spokes]'),crank=layer.querySelector('[data-crank]'),near=layer.querySelector('[data-near-upper]'),nearLower=layer.querySelector('[data-near-lower]'),far=layer.querySelector('[data-far-upper]'),farLower=layer.querySelector('[data-far-lower]'),nearShoe=layer.querySelector('[data-near-shoe]'),farShoe=layer.querySelector('[data-far-shoe]'),nearPedal=layer.querySelector('[data-near-pedal]'),farPedal=layer.querySelector('[data-far-pedal]'),farArm=layer.querySelector('[data-far-arm]'),armUpper=layer.querySelector('[data-arm-upper]'),armLower=layer.querySelector('[data-arm-lower]'),hand=layer.querySelector('[data-hand]'),neck=layer.querySelector('[data-neck]'),torso=layer.querySelector('[data-torso]'),head=layer.querySelector('[data-head]'),crop=scene.querySelector('.lamp-repairs');
  const pose={};
  const params=new URLSearchParams(location.search),forced=params.get('cyclist')==='midpoint';let seed=Number(params.get('cyclist-seed'))||crypto.getRandomValues(new Uint32Array(1))[0];const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  let start=5,direction=random()<.5?1:-1,visible=false,lastCrop='',disposed=false,first=true;const debug={active:false,start,duration:crossingDuration,direction,x:0,y:0};state.cyclist=debug;
  function hide(){if(visible){layer.style.visibility='hidden';visible=false;}debug.active=false;}
  function paint(time){if(disposed)return;if(state.reduced||state.visible===false||document.hidden){hide();return;}while(time>=start+crossingDuration){start+=crossingDuration+6+random()*5;direction=random()<.5?1:-1;first=false;}if(!forced&&!first&&time>=start&&state.flag?.active)start=state.flag.end+2+random()*2;debug.start=start;debug.direction=direction;if(!forced&&time<start){hide();return;}
   const progress=forced?.5:(time-start)/crossingDuration;
   updateCyclistPose(pose,progress,direction);
   if(!visible){layer.style.visibility='visible';visible=true;}const box=crop.getAttribute('viewBox');if(box!==lastCrop){layer.setAttribute('viewBox',box);lastCrop=box;}
   rider.setAttribute('transform',`translate(${pose.x} ${pose.y}) rotate(${pose.roadAngleDeg}) scale(${direction*cyclistScale} ${cyclistScale})`);
   rear.setAttribute('transform',`rotate(${pose.wheelDeg} -18 -9.5)`);front.setAttribute('transform',`rotate(${pose.wheelDeg} 19 -9.5)`);crank.setAttribute('transform',`rotate(${pose.crankDeg} 0 -9)`);
   near.setAttribute('d',`M${pose.hipX} ${pose.hipY}L${pose.nearKneeX} ${pose.nearKneeY}`);nearLower.setAttribute('d',`M${pose.nearKneeX} ${pose.nearKneeY}L${pose.nearAnkleX} ${pose.nearAnkleY}`);
   far.setAttribute('d',`M${pose.hipX} ${pose.hipY}L${pose.farKneeX} ${pose.farKneeY}`);farLower.setAttribute('d',`M${pose.farKneeX} ${pose.farKneeY}L${pose.farAnkleX} ${pose.farAnkleY}`);
   nearShoe.setAttribute('transform',`translate(${pose.nearAnkleX} ${pose.nearAnkleY}) rotate(${pose.nearShoeDeg})`);farShoe.setAttribute('transform',`translate(${pose.farAnkleX} ${pose.farAnkleY}) rotate(${pose.farShoeDeg})`);
   nearPedal.setAttribute('d',`M${pose.nearPedalX-1.8} ${pose.nearPedalY}H${pose.nearPedalX+1.8}`);farPedal.setAttribute('d',`M${pose.farPedalX-1.8} ${pose.farPedalY}H${pose.farPedalX+1.8}`);
   farArm.setAttribute('d',`M${pose.shoulderX} ${pose.shoulderY}L${pose.farElbowX} ${pose.farElbowY}L${pose.farHandX} ${pose.farHandY}`);
   armUpper.setAttribute('d',`M${pose.shoulderX} ${pose.shoulderY}L${pose.nearElbowX} ${pose.nearElbowY}`);armLower.setAttribute('d',`M${pose.nearElbowX} ${pose.nearElbowY}L${pose.handX} ${pose.handY}`);
   hand.setAttribute('transform',`translate(${pose.handX} ${pose.handY})`);
   neck.setAttribute('d',`M${pose.neckBaseX} ${pose.neckBaseY}L${pose.neckTopX} ${pose.neckTopY}`);
   torso.setAttribute('transform',`translate(${pose.hipX} ${pose.hipY}) rotate(${pose.torsoSwayDeg})`);
   head.setAttribute('transform',`translate(${pose.headX} ${pose.headY}) rotate(${pose.headTiltDeg})`);
   debug.active=true;debug.x=pose.x;debug.y=pose.y;debug.progress=pose.progress;
  }
  state.cyclistFrame=paint;paint(state.time||0);
  function cleanup(){if(disposed)return;disposed=true;removeEventListener('pagehide',pageHide);document.removeEventListener('astro:before-swap',cleanup);state.cyclistFrame=null;layer.remove();}function pageHide(event){if(!event.persisted)cleanup();}addEventListener('pagehide',pageHide);return cleanup;
 }
}

if(typeof document!=='undefined'){if(globalThis.riverLifecycle)globalThis.riverLifecycle.register('cyclistFrame',initialize);else initialize();}
