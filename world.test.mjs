import {test} from 'node:test'
import assert from 'node:assert/strict'
import {roster,day,update} from './public/world.js'
import {Ni} from './public/engine.js'
const start=Date.UTC(2026,11,12,21,5)
test('residents, visitor calendar and reset',()=>{
 assert.equal(day(start)-day(start-1),1)
 for(let d=0;d<800;d++){
 const visitors=new Set()
 for(let n=0;n<6;n++){
 const t=start+d*86400000+n*14400000,p=roster(t)
 assert.equal(new Set(p.map(x=>x.species)).size,3)
 assert.notEqual(p[2].species,roster(t-1)[2].species)
 visitors.add(p[2].species)
 }
 assert.equal(visitors.size,4)
 }
})
test('18 breeds and 62 coats',()=>{
 assert.equal(Object.values(Ni).flat().length,18)
 assert.equal(Object.values(Ni).flatMap(a=>a.flatMap(b=>b.pal)).length,62)
})
test('finite motion across rooms, activities and visitor handoffs',()=>{
 const r={},sites=new Set
 for(let i=0;i<20000;i++){
 r.event=i%150<60?Math.floor(i/150)%8:null
 const s=update(r,start+i*1000,[1,5,50,500,130000][Math.floor(i/400)%5])
 sites.add(s.variant)
 for(const p of s.pets)assert.ok([p.from.x,p.from.z,p.to.x,p.to.z,p.start,p.until].every(Number.isFinite))
 }
 assert.equal(sites.size,8)
})
