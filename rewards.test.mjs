import {Home} from './src/worker/app.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('public attendance, tier holds, FIFO, wallet retry and new day',async()=>{
 const real=Date.now
 let time=Date.UTC(2026,11,15,12),grants=[]
 try{
 Date.now=()=>time
 const home=new Home({waitUntil(){},storage:{put(){}}},{DB:{prepare:()=>({bind:()=>({run(){}})})},WALLET:{fetch:async(url,req)=>{grants.push(JSON.parse(req.body));return {ok:true}}}})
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
 for(const c of [guest,player,player])await home.receive(c,'{"claim":0}')
 assert.equal(grants.length,1)
 time+=86400000;tick()
 assert.deepEqual(player.data.ready,[])
 }finally{Date.now=real}
})
