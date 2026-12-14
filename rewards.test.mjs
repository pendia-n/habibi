import {Home} from './src/worker/app.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('public attendance, tier holds, FIFO, wallet retry and new day',async()=>{
 const real=Date.now
 let time=Date.UTC(2026,11,15,12),grants=[],jobs=[]
 try{
 Date.now=()=>time
 const home=new Home({waitUntil(job){jobs.push(job)},storage:{put(){}}},{DB:{prepare:()=>({bind:()=>({run(){}})})},WALLET:{fetch:async(url,req)=>{grants.push(JSON.parse(req.body));return {ok:grants.length>1}}}})
 const client=(id,member)=>({id,member,last:time,ws:{send(){},close(){}}})
 const player=client('a',true),guest=client('b',false)
 for(const c of [player,guest,client('c',false)])home.clients.set(c.id,c)
 const tick=()=>{for(const c of home.clients.values())c.last=time;home.tick();time+=1000}
 tick()
 await home.receive(player,'{"vote":0}');tick();tick()
 await home.receive(player,'{"vote":3}')
 assert.equal(home.world.event,0);assert.deepEqual(home.queue,[3])
 for(let i=0;i<298;i++)tick()
 assert.equal(player.data.ready[0],true)
 assert.equal(player.data.ready[1],undefined)
 await Promise.all(jobs)
 assert.equal(grants.length,1)
 assert.equal(player.data.paid[0],undefined)
 for(let i=0;i<20;i++)tick()
 await Promise.all(jobs)
 assert.equal(player.data.paid[0],true)
 assert.deepEqual(grants[0],grants[1])
 for(const c of [guest,player])await home.receive(c,'{"claim":0}')
 tick()
 await Promise.all(jobs)
 assert.equal(grants.length,2)
 player.data.time=5400000
 player.data.qualified=Array(7).fill(true)
 tick();tick()
 await Promise.all(jobs)
 assert.deepEqual(grants.slice(1).map(g=>g.tier),[0,1,2,3,4,5,6])
 assert.ok(grants.every(g=>g.userId==='a'))
 time+=86400000;tick()
 assert.deepEqual(player.data.ready,[])
 }finally{Date.now=real}
})

import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
test('all reactions and text persist through restarts, then expire only by FIFO',async()=>{
 const sql=new DatabaseSync(':memory:')
 for(const f of ['schema.sql','chat.sql'])sql.exec(readFileSync(f,'utf8'))
 const DB={prepare(q){const stmt=sql.prepare(q);return {all:()=>({results:stmt.all()}),bind:(...args)=>({run:()=>stmt.run(...args)})}}}
 let room=new Home({},{DB})
 const reactions=[]
 const c={name:'Guest',id:'guest',last:Date.now(),ws:{send(data){reactions.push(JSON.parse(data).reaction)}}}
 room.clients.set(c.id,c)
 const post=msg=>room.receive(c,JSON.stringify(msg))
 for(let vote=0;vote<8;vote++)await post({vote})
 await post({text:'hello room'})
 assert.equal(room.feed.length,9)
 assert.deepEqual(room.queue,[])
 assert.deepEqual(reactions.slice(0,8),[0,1,2,3,4,5,6,7])
 await post({report:room.feed[0].id})
 assert.equal(sql.prepare('select count(*) n from reports').get().n,1)
 room=new Home({},{DB});await room.loadChat()
 assert.equal(room.feed.at(-1).text,'hello room')
 c.times=[]
 for(let i=0;i<7;i++)await post({text:String(i)})
 assert.equal(room.feed.length,15)
 assert.equal(room.feed[0].text,'👋')
 assert.equal(sql.prepare('select count(*) n from room_chat').get().n,15)
 assert.equal(sql.prepare('select count(*) n from reports').get().n,0)
 sql.close()
})
