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
test('routes hide their start inside a leafy cover and end down on the open bank',()=>{
 const coverBounds=route=>{
  const nums=(route.cover.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  const xs=nums.filter((_,i)=>i%2===0),ys=nums.filter((_,i)=>i%2===1);
  return{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};
 };
 for(const route of woodlandRoutes){
  assert.match(route.cover,/C/,`${route.id} cover should have curved foliage edges`);
  const b=coverBounds(route);
  assert.ok(route.start[0]>b.minX&&route.start[0]<b.maxX&&route.start[1]>b.minY&&route.start[1]<b.maxY,`${route.id} start outside cover bounds`);
  assert.ok(route.end[0]>b.maxX&&route.end[1]>b.minY,`${route.id} end should be outside cover`);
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
  assert.match(block,/data-body=""/);assert.match(block,/data-head=/);assert.match(block,/data-leg="back"/);assert.match(block,/data-leg="front"/);assert.match(block,/data-neck=""/);
  assert.equal((block.match(/<ellipse\b/g)||[]).length,1,`${name} needs exactly one shadow ellipse`);
  assert.ok((block.match(/stroke="#[0-9a-f]{6}"/gi)||[]).length>=4,`${name} needs painted outlines`);
  assert.match(block,/<circle[^>]+fill="#f7eedb"/i,`${name} eye glint missing`);
  assert.match(block,/fill="none" stroke="#[0-9a-f]{6}"/i);
 }
});
test('homepage cache keys cover the painted visitors and their effect artwork',()=>{
 const layout=readFileSync(new URL('src/layouts/MainLayout.astro',root),'utf8');
 const module=readFileSync(new URL('public/river-assets/bank-visitors.mjs',root),'utf8');
 assert.match(layout,/bank-visitors\.mjs\?v=woods-3/);
 assert.match(module,/bank-visitors\.svg\?v=woods-3/);
 assert.match(module,/pixi-animal-layer\.mjs\?v=woods-3/);
});
