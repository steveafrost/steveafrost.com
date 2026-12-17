import test from 'node:test';
import assert from 'node:assert/strict';
import {crossingDuration,bridgeSlope,bridgeAngle,bridgeY,crossingX,cyclistScale,wheelRadius,wheelbase,gearRatio,limb,riderGeometry,cyclistPose,cyclistMarkup} from '../public/river-assets/bridge-cyclist.mjs';
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('crossing keeps the original span, direction reversal and road contact',()=>{
 assert.equal(crossingDuration,18);assert.equal(crossingX(0),680);assert.equal(crossingX(1),1240);assert.equal(crossingX(0,-1),1240);assert.equal(crossingX(1,-1),680);
 for(const direction of [1,-1])for(const p of [0,.1,.5,.9,1]){const pose=cyclistPose(p,direction),rad=pose.roadAngleDeg*Math.PI/180;
  close(pose.x,crossingX(p,direction));close(pose.y,bridgeY(pose.x));close(rad,bridgeAngle);assert.equal(pose.direction,direction);
  for(const lx of [riderGeometry.rearX,riderGeometry.frontX]){const wx=pose.x+direction*cyclistScale*Math.cos(rad)*lx,wy=pose.y+direction*cyclistScale*Math.sin(rad)*lx;close(wy,bridgeY(wx));}
 }
});
test('wheels roll by travelled arc length and crank follows the gear ratio',()=>{
 assert.equal(wheelbase,riderGeometry.frontX-riderGeometry.rearX);
 for(const p of [0,.2,.5,.8,1])for(const direction of [1,-1]){const pose=cyclistPose(p,direction),angle=p*560*Math.hypot(1,bridgeSlope)/(cyclistScale*wheelRadius);
  close(pose.wheelDeg,(angle*180/Math.PI)%360);close(pose.crank,angle*gearRatio);close(pose.crankDeg,(pose.crank*180/Math.PI)%360);
  close(Math.abs(pose.nearPedalX-riderGeometry.bottomBracketX),Math.abs(Math.cos(pose.crank)*limb.crank));close(pose.nearPedalX+pose.farPedalX,riderGeometry.bottomBracketX*2);close(pose.nearPedalY+pose.farPedalY,riderGeometry.bottomBracketY*2);
  close(Math.hypot(pose.nearPedalX-riderGeometry.bottomBracketX,pose.nearPedalY-riderGeometry.bottomBracketY),limb.crank);
  close(Math.hypot(pose.farPedalX-riderGeometry.bottomBracketX,pose.farPedalY-riderGeometry.bottomBracketY),limb.crank);
 }
});
test('legs and arms keep fixed segment lengths through every crank phase',()=>{
 for(let i=0;i<=180;i++){const pose=cyclistPose(i/180);
  for(const [ax,ay,bx,by,len] of [
   [pose.hipX,pose.hipY,pose.nearKneeX,pose.nearKneeY,limb.thigh],[pose.nearKneeX,pose.nearKneeY,pose.nearAnkleX,pose.nearAnkleY,limb.shin],
   [pose.hipX,pose.hipY,pose.farKneeX,pose.farKneeY,limb.thigh],[pose.farKneeX,pose.farKneeY,pose.farAnkleX,pose.farAnkleY,limb.shin],
   [pose.shoulderX,pose.shoulderY,pose.nearElbowX,pose.nearElbowY,limb.upperArm],[pose.nearElbowX,pose.nearElbowY,pose.handX,pose.handY,limb.forearm],
   [pose.shoulderX,pose.shoulderY,pose.farElbowX,pose.farElbowY,limb.upperArm],[pose.farElbowX,pose.farElbowY,pose.farHandX,pose.farHandY,limb.forearm]
  ])close(Math.hypot(ax-bx,ay-by),len,1e-5);
  const values=Object.values(pose);assert.ok(values.every(value=>typeof value!=='number'||Number.isFinite(value)));
 }
});
test('cyclist markup keeps the painted palette hooks and clip enclosure intact',()=>{
 assert.ok(cyclistMarkup.includes('clip-path="url(#cycle-bridge-road)"'));
 for(const token of ['--cycle-wheel','--cycle-frame','--cycle-coat','--cycle-trousers','--cycle-skin','--cycle-helmet'])assert.ok(cyclistMarkup.includes(token));
 assert.ok(!/NaN|undefined/.test(cyclistMarkup));
});
