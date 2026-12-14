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

import {Affection} from './public/affection.js'
import {nextUnlock,tiers,natural} from './public/world.js'

test('natural actions respect thresholds and solo pets walk',()=>{
 assert.deepEqual(tiers,[2,3,5,8,12,20,100,500])
 assert.equal(nextUnlock(3),'2 more for playful runs')
 const pet=update({},start,1).pets[0]
 for(const n of [1,2,3,5,8,12,20]){
   const actions=new Set()
   for(let j=0;j<800;j++)for(const a of natural(pet,pet.to,'living',n,[]))actions.add(a.action)
   assert.ok(actions.has('walk'))
   for(const [name,min] of Object.entries({eat:2,hop:3,rush:5,leap:8,wave:12,dance:20})){
     if(n<min)assert.ok(!actions.has(name),name)
   }
 }
})
test('synchronized dancing and two-minute swarm require their own thresholds',()=>{
 const t=Math.floor(start/75000)*75000,r={}
 assert.ok(update(r,t,100).pets.every(p=>p.action==='dance'))
 assert.equal(update(r,t+1,99).coordinated,false)
 update(r,t+10,500)
 assert.equal(update(r,t+120009,500).swarm,false)
 assert.equal(update(r,t+120010,500).swarm,true)
 assert.equal(update(r,t+120011,499).swarm,false)
 assert.equal(update(r,t+120012,500).swarm,false)
})
test('affection is per viewer, carries across scenery and resets on departure',()=>{
 const viewer={x:0,z:1.6,yaw:0},a=new Affection(),b=new Affection(),room={}
 for(const [sec,cue] of [[0,'notice'],[30,'look'],[60,'near'],[180,'wave'],[300,'beside'],[600,'follow'],[900,'nuzzle'],[1800,'nap']]){
   const state=update(room,start+sec*1000,1),before=structuredClone(state)
   a.update(state,viewer)
   assert.equal(a.actor.cue,cue)
   assert.deepEqual(state,before)
   assert.equal(b.index,0)
 }
 a.reset()
 a.update(update(room,start+1810000,1),viewer)
 assert.equal(a.actor.cue,'notice')
})
test('personal emoji are rate limited independently from group actions',()=>{
 const a=new Affection(),state=update({},start,1),view={x:0,z:1,yaw:0}
 a.update(state,view)
 a.react(4,start)
 assert.equal(a.update({...state,now:start+1000},view).state.pets[0].action,'sway')
 assert.ok(a.react(1,start+2000))
 assert.equal(a.react(1,start+12000),'')
 assert.equal(a.update({...state,now:start+13000},view).state.pets[0].action,'wave')
})
