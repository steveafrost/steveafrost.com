import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {species,visitsBySpecies,drinkMouth,poseAt,shuffledBag} from '../public/river-assets/bank-visitors.mjs';
import {woodlandRoutes} from '../public/river-assets/animal-routes.mjs';
const root=new URL('../',import.meta.url);
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('visits start in the woods, drink at the water and keep mouth contact under the muzzle',()=>{
 for(const animal of species){
  const c=visitsBySpecies[animal],route=woodlandRoutes[0],start=poseAt(0,animal,route),drink=poseAt(c.approach+2.5,animal,route);
  close(start.x,route.start[0]);close(start.y,route.start[1]);
  assert.equal(drink.phase,'drink');assert.ok(drink.head>.9,`${animal} head ${drink.head}`);
  const mouth=drinkMouth[animal],mx=drink.x+drink.scale*mouth[0],my=drink.y+drink.scale*mouth[1];
  assert.ok(mx>drink.x+8&&mx<drink.x+32,`${animal} muzzle x ${mx}`);
  assert.ok(my>drink.y+3&&my<drink.y+12,`${animal} muzzle y ${my}`);
 }
});
test('routes lead from covered woods forward down to water and into a forward exit thicket',()=>{
 const bounds=d=>{
  const nums=(d.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  const xs=nums.filter((_,i)=>i%2===0),ys=nums.filter((_,i)=>i%2===1);
  return{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};
 };
 for(const route of woodlandRoutes){
  assert.match(route.cover,/C/,`${route.id} cover should have curved foliage edges`);
  assert.match(route.exitCover,/C/,`${route.id} exit cover should have curved foliage edges`);
  assert.ok(route.end[0]>route.start[0]&&route.end[1]>route.start[1],`${route.id} should walk forward down the bank to water`);
  const e=bounds(route.exitCover);
  assert.ok(route.exit.end[0]>e.minX&&route.exit.end[0]<e.maxX&&route.exit.end[1]>e.minY&&route.exit.end[1]<e.maxY,`${route.id} exit should finish inside exit cover`);
  assert.ok(route.exit.end[0]>route.end[0]&&route.exit.end[1]<route.end[1],`${route.id} should exit forward up the bank`);
  const approach=poseAt(1.5,'fox',route);
  assert.ok(approach.x>=route.start[0]&&approach.x<=route.end[0]);
 }
});
test('shuffled bag covers every species without repeating the previous animal',()=>{
 for(const previous of ['',...species]){
  const bag=shuffledBag(previous,()=>.37);
  assert.deepEqual([...bag].sort(),[...species].sort());
  assert.notEqual(bag[0],previous);
 }
});
test('visitor artwork carries painted shading, rig hooks and one shadow ellipse per species',()=>{
 const svg=readFileSync(new URL('public/river-assets/bank-visitors.svg',root),'utf8');
 const blocks={};
 for(const [i,name] of species.entries()){
  const start=svg.indexOf(`<g id="${name}">`),next=species.slice(i+1).find(n=>svg.indexOf(`<g id="${n}">`)>start),end=next?svg.indexOf(`<g id="${next}">`):svg.indexOf('</defs>');
  assert.ok(start>=0&&end>start,`${name} template missing`);blocks[name]=svg.slice(start,end);
 }
 for(const name of species){
  const block=blocks[name];
  assert.match(block,/data-body=""/);assert.match(block,/data-head=/);assert.match(block,/data-leg="back"/);assert.match(block,/data-leg="front"/);assert.match(block,/data-leg="far-back"/);assert.match(block,/data-leg="far-front"/);assert.match(block,/data-neck=""/);
  assert.equal((block.match(/data-leg=/g)||[]).length,4,`${name} needs four leg groups`);
  assert.equal((block.match(/<ellipse\b/g)||[]).length,1,`${name} needs exactly one shadow ellipse`);
  assert.ok((block.match(/stroke="#[0-9a-f]{6}"/gi)||[]).length>=4,`${name} needs painted outlines`);
  assert.match(block,/<circle[^>]+fill="#f7eedb"/i,`${name} eye glint missing`);
  assert.match(block,/fill="none" stroke="#[0-9a-f]{6}"/i);
 }
});
test('walking animals step with four phased legs, body bob and bank pitch before leveling to drink',()=>{
 for(const animal of species){
  const c=visitsBySpecies[animal],route=woodlandRoutes[0],samples=[];
  for(let t=.4;t<c.approach-.8;t+=.15)samples.push(poseAt(t,animal,route));
  for(const p of samples){
   assert.equal(p.phase,'approach');assert.ok(Number.isFinite(p.pitch));
   for(const key of ['back','front','far-back','far-front']){assert.ok(p.legs[key],`${animal} missing ${key}`);assert.ok(Number.isFinite(p.legs[key].angle)&&p.legs[key].lift>=0);}
  }
  assert.ok(samples.some(p=>Math.abs(p.pitch)>8),`${animal} should follow the bank slope`);
  const drink=poseAt(c.approach+2,animal,route);
  assert.equal(drink.phase,'drink');assert.ok(Math.abs(drink.pitch)<.01,`${animal} should level at the water`);
  if(animal!=='rabbit'){
   const back=samples.map(p=>p.legs.back.angle),front=samples.map(p=>p.legs.front.angle),farBack=samples.map(p=>p.legs['far-back'].angle);
   assert.ok(Math.max(...back.map(Math.abs))>7&&Math.max(...front.map(Math.abs))>7,`${animal} leg swing too small`);
   assert.ok(samples.some(p=>p.legs.front.lift>.02||p.legs.back.lift>.02),`${animal} swing feet should lift`);
   assert.ok(back.some((v,i)=>Math.abs(v-front[i])>4),`${animal} near legs should alternate`);
   assert.ok(back.some((v,i)=>Math.abs(v-farBack[i])>4),`${animal} near and far legs need separate phases`);
   assert.ok(samples.some(p=>p.bob>.15),`${animal} body should rise with the stride`);
   if(animal==='fox')assert.ok(samples.some(p=>Math.abs(p.legs.front.angle-p.legs['far-back'].angle)<.1&&Math.abs(p.legs.back.angle-p.legs['far-front'].angle)<.1),'fox trots in diagonal pairs');
  }else{
   const hops=samples.map(p=>p.hop);
   assert.ok(Math.max(...hops)>5,'rabbit should bound in full hops');
   assert.ok(samples.some(p=>p.legs['far-back'].angle>4),'rabbit extends hind legs in flight');
  }
 }
});
test('each animal finishes drinking and walks forward up the bank into the next thicket',()=>{
 for(const animal of species){
  const c=visitsBySpecies[animal],route=woodlandRoutes[0],departStart=c.approach+c.drink;
  assert.equal(poseAt(departStart-.02,animal,route).phase,'drink');
  assert.equal(poseAt(departStart+.03,animal,route).phase,'depart');
  let prev=poseAt(departStart,animal,route),moved=0,gaitMoved=false;
  for(let t=departStart;t<departStart+c.depart;t+=.02){
   const p=poseAt(t,animal,route);
   assert.equal(p.phase,'depart');assert.equal(p.facing,1);
   assert.equal(p.sideAlpha,undefined);assert.equal(p.frontAlpha,undefined);
   assert.ok(p.x>=prev.x-1e-6&&p.y<=prev.y+1e-6,`${animal} should keep walking forward up the bank`);
   if(Math.hypot(p.x-prev.x,p.y-prev.y)>.01)moved++;
   if(Math.abs(p.legs.front.angle-prev.legs.front.angle)>.05)gaitMoved=true;
   prev=p;
  }
  assert.ok(moved>10,`${animal} should walk a visible exit path`);
  assert.ok(gaitMoved,`${animal} should keep stepping through the exit`);
  const finish=poseAt(departStart+c.depart,animal,route);
  close(finish.x,route.exit.end[0]);close(finish.y,route.exit.end[1]);
  assert.ok(finish.x>route.end[0]&&finish.y<route.end[1]);
  const climbing=poseAt(departStart+.35,animal,route);
  assert.ok(climbing.pitch<-3,`${animal} should tilt uphill into the thicket (${climbing.pitch})`);
  const before=poseAt(departStart-.01,animal,route);
  assert.ok(Math.hypot(before.x-route.end[0],before.y-route.end[1])<.05);
 }
});
test('homepage cache keys cover the painted visitors and their effect artwork',()=>{
 const layout=readFileSync(new URL('src/layouts/MainLayout.astro',root),'utf8');
 const module=readFileSync(new URL('public/river-assets/bank-visitors.mjs',root),'utf8');
 assert.match(layout,/bank-visitors\.mjs\?v=woods-7/);
 assert.match(module,/bank-visitors\.svg\?v=woods-7/);
 assert.match(module,/pixi-animal-layer\.mjs\?v=woods-7/);
});
