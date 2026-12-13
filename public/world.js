import {Ni,ma,js,ku,Vu,sl} from './engine.js'
const shift=10500000
export const day=t=>Math.floor((t+shift)/86400000)
function pick(n,k){let x=Math.sin(n*793.11+41)*98723;return Math.floor((x-Math.floor(x))*k)}
function animal(species,n){
 const breed=species==='redpanda'?(pick(n+11,50)===0?2:pick(n,2)):pick(n,3)
 return {species,breed,pal:pick(n+4,Ni[species][breed].pal.length)}
}
export function roster(t){
 const d=new Date(t+shift),m=(d.getUTCFullYear()-2026)*12+d.getUTCMonth()-11
 const species=['redpanda','otter','guineapig','dog','squirrel','cat']
 // Alternating halves ensure the boundary pair never duplicates.
 const resident=i=>{
 const ix=(i%6+6)%6, base=ix<3?0:3
 const slot=Math.floor(i/6)===0?ix:base+(ix+pick(17*Math.floor(i/6)+base,3))%3
 return animal(species[slot],i*277)
 }
 const pair=[resident(m),resident(m+1)]
 const pool=ma.filter(s=>!pair.some(p=>p.species===s))
 const slot=Math.floor((t+shift)/14400000),k=slot%6
 const offset=pick(day(t),4)
 const order=[0,1,2,3,1,2].map(j=>(j+offset)%4)
 if(k<2&&pool[order[0]]===roster(t-(k+1)*14400000)[2].species)[order[0],order[1]]=[order[1],order[0]]
 return [...pair,animal(pool[order[k]],slot*19)]
}
export const tiers=[3,6,15,30,50,100,500,1000,20000,50000,100000,120000]
export const names=['Living room','Bedroom','Bathroom','Park and pond','Lakeside camp','Glasshouse','Snow cabin','Seaside cottage']
export function update(room,t,count){
 const tick=Math.floor((t+shift)/180000),variant=[0,3,1,5,2,4,6,7][(tick%8*(1+2*pick(Math.floor(tick/8),4)))%8],site=['living','bedroom','bath','park','lake','park','living','living'][variant]
 const tier=tiers.filter(x=>count>=x).length
 const pets=roster(t)
 if(room.tick!==tick){
  const pos=({living:[[.6,-1],[-.65,-1.28],[1.83,-1.14]],bath:[[0,.1],[-1.2,-.12],[1.22,-.12]],bedroom:[[0,.2],[-1.22,.05],[1.23,.04]],park:[[-2.8,1.3],[-4.15,1],[-1.5,1]],lake:[[0,-3],[-1.35,-3.15],[1.35,-3.18]]})[site].map(([x,z])=>({x,z}))
  room.tier=tier;room.tick=tick;room.pets=pets.map((p,i)=>({...p,slot:i,action:'sit',from:pos[i],to:pos[i],queue:[],start:t,until:t+1000+i*500}))
 }
 if(count<120000)room.high=0
 else room.high ||= t
 const swarm=!!room.high&&t-room.high>=120000
 const actions=['sit','wave','eat','sleep','dance','sit','walk','rush']
 const event=room.event
 room.pets=room.pets.map((p,j)=>{
  if(t<p.until&&room.tier===tier&&event===room.lastEvent)return p
  let at=sl(p,t)
  if(room.tier!==tier||event!==room.lastEvent)p.queue=[]
  if(!p.queue.length){
   const others=room.pets.filter(q=>q!==p).map(q=>({...q.to,species:q.species}))
   let level=[0,0,1,2,3,3,4,5][Math.min(7,tier)]
   p.queue=ku(p,at,site,level,others)
   if(tier<2)p.queue=[{action:Math.random()<(tier?.55:.15)?'sit':'sleep',sec:7}]
   if(tier===4&&p.queue.some(a=>a.action==='leap'))p.queue=[{action:'hop',sec:4}]
   if(tier>=8&&Math.floor(t/15000)%5===0)p.queue=[{action:'dance',sec:5}]
   if(event!=null&&event<6)p.queue=[{action:actions[event],sec:6}]
   if(event===7||event===5||event===0||event===6&&p.species==='otter'){
    const dest=event===6?site==='park'?{x:-5,z:-4}:{x:0,z:-7.35}:event===7?ballAt(site,t):{x:0,z:0}
    const to={x:dest.x+[0,-1.14,1.14][j],z:dest.z+(j===0?.55:0)}
    if(js(site,at,to,p.species)&&Math.hypot(at.x-to.x,at.z-to.z)>.24)p.queue=[{action:event===7?'rush':'walk',sp:event===7?2:1,to}]
   }
  }
  return Vu(p,p.queue.shift(),t)
 })
 room.tier=tier;room.lastEvent=event
 return {now:t,variant,site,viewers:count,tier:Math.min(6,[0,0,1,2,3,3,4,5,6][Math.min(8,tier)]),level:tier,swapAt:(Math.floor((t+shift)/14400000)+1)*14400000-shift,swarm,pets:room.pets.map(({queue,...p})=>p)}
}

export function ballAt(site,t){return {x:Math.sin(Math.floor(t/3700)*2.1)*.52,z:site==='lake'?-2:site==='living'?-1:.32}}
