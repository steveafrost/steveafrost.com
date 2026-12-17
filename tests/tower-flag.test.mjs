import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flagDuration,flagAnchor,clothRegion,towerOutline,flagPose,clothPoint,clothOutline,flagMarkup} from '../public/river-assets/tower-flag.mjs';
const root=new URL('../',import.meta.url);
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('flag keeps the original hoist, pole and lift timing',()=>{
 assert.equal(flagDuration,23);assert.deepEqual(flagAnchor,{x:1393,baseY:303,raisedY:248,width:36,height:24});
 const phases=[0,1.2,2.5,3,5.5,8,10,15,17.5,20,20.3,21.5,22.9].map(t=>flagPose(t));
 assert.deepEqual(phases.map(p=>p.phase),['pole-extend','pole-extend','pole-settle','raise','raise','hold','hold','lower','lower','furl','furl','pole-retract','pole-retract']);
 close(flagPose(0).poleTip,303);close(flagPose(2.4).poleTip,243);close(flagPose(8).y,248);close(flagPose(8).height,1);close(flagPose(8).width,1);
 close(flagPose(20).y,303);close(flagPose(20).height,0);close(flagPose(20).width,.14);close(flagPose(23).poleTip,303);
 close(flagPose(3).envelope,0);close(flagPose(8).envelope,1);close(flagPose(20).envelope,0);
});
test('cloth is pinned at the hoist and moves as a travelling, twisting fabric',()=>{
 for(const t of [0,2.5,3,5,8,9,10,12,15,18,20,21,22,23]){
  const p=flagPose(t),hoist=clothPoint(p,0,{}),fly=clothPoint(p,1,{});
  for(const value of [p.poleTip,p.amp,p.lag,p.droop,hoist.x,hoist.top,hoist.bottom,hoist.light,fly.x,fly.top,fly.bottom,fly.light])assert.ok(Number.isFinite(value),`non-finite at ${t}`);
  close(hoist.x,flagAnchor.x);close(hoist.top,p.y);close(hoist.bottom,p.y+24);
  assert.ok(fly.x>=hoist.x&&fly.x<=flagAnchor.x+36+p.amp*.45);
 }
 const a=flagPose(10),b=flagPose(10.35),oa=clothOutline(a,28),ob=clothOutline(b,28);
 const maxShift=Math.max(...oa.map((pt,i)=>Math.abs(pt[1]-ob[i][1])+Math.abs(pt[2]-ob[i][2])));
 assert.ok(maxShift>.2,`flag motion too stiff: ${maxShift}`);
 const heights=oa.map(pt=>pt[2]-pt[1]);
 assert.ok(Math.max(...heights)-Math.min(...heights)>.35,'cloth should twist, not shear as a flat board');
 assert.ok(Math.max(...oa.map(pt=>Math.abs(pt[3])))>.25,'cloth needs fold lighting');
 const amp=flagPose(10).amp;assert.ok(amp>1.5&&amp<3.5,`wave amplitude ${amp}`);
});
test('raised cloth stays inside its painted region and markup keeps the painted pole and cover',()=>{
 for(let t=8;t<=15;t+=.2){
  const p=flagPose(t),outline=clothOutline(p,28);
  for(const [x,top,bottom] of outline){
   assert.ok(x>=clothRegion.x&&x<=clothRegion.x+clothRegion.width,`x ${x} at ${t}`);
   assert.ok(top>=clothRegion.y&&bottom<=clothRegion.y+clothRegion.height,`y ${top}..${bottom} at ${t}`);
  }
 }
 assert.match(flagMarkup,/data-pole=""/);assert.match(flagMarkup,/data-pole-light=""/);assert.match(flagMarkup,/data-rope=""/);assert.match(flagMarkup,/data-tower-cover=""/);
 assert.ok(flagMarkup.includes(towerOutline));
 const module=readFileSync(new URL('public/river-assets/tower-flag.mjs',root),'utf8');assert.ok(!module.includes('innerHTML'));
 const layout=readFileSync(new URL('src/layouts/MainLayout.astro',root),'utf8');assert.match(layout,/tower-flag\.mjs\?v=cloth-flag-1/);
});
