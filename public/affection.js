import {Wt,js,sl,Vu} from './engine.js'
import {ballAt} from './world.js'

const milestones=[
 [0,'notice','Someone noticed you'],
 [30,'look','A curious glance'],
 [60,'near','A closer hello'],
 [180,'wave','A little wave'],
 [300,'beside','Company by your side'],
 [600,'follow','A walking companion'],
 [900,'nuzzle','A little nuzzle'],
 [1800,'nap','A nap beside you']
]
const reactions=['look','wave','eat','sleep','sway','follow','splash','ball']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const along=(viewer,offset,radius)=>({
 x:viewer.x-Math.sin(viewer.yaw+offset)*radius,
 z:viewer.z-Math.cos(viewer.yaw+offset)*radius
})

// One camera's temporary poses. Shared simulation and wallet time stay independent.
export class Affection {
 reset(){this.start=null;this.index=0;this.actor=null;this.request=null;this.cooldown=0;this.nextFollow=Infinity}
 constructor(){this.reset()}
 react(i,now){
   if(now<this.cooldown)return 'Let the pets rest for '+Math.ceil((this.cooldown-now)/1000)+'s'
   this.request=reactions[i]
   this.cooldown=now+12000
   return ''
 }
 hint(t){
   const next=milestones[this.index]
   if(!next)return ''
   const seconds=Math.max(0,Math.ceil(next[0]-(t-this.start)/1000))
   if(!seconds)return next[2]+' soon'
   return next[2]+' in '+(seconds<60?seconds+'s':Math.ceil(seconds/60)+' min')
 }
 update(state,viewer){
   const {now,site,variant,pets}=state
   this.start??=now
   if(state.swarm||state.coordinated)this.actor=null
   if(variant!==this.variant&&this.actor){
     const replacement=pets[this.actor.slot]
     if(this.actor.end<=now||this.actor.cue==='splash')this.actor=null
     else this.actor.pet=replacement
   }
   this.variant=variant
   if(state.swarm||state.coordinated)return {state,notice:''}
   const elapsed=(now-this.start)/1000
   let cue=this.request,notice=''
   this.request=null
   if(!cue&&this.index<milestones.length&&elapsed>=milestones[this.index][0]){
     const milestone=milestones[this.index++]
     cue=milestone[1];notice=milestone[2]
     if(cue==='follow')this.nextFollow=now+120000
   }else if(!cue&&now>=this.nextFollow&&!this.actor){
     cue='follow';this.nextFollow=now+120000
   }
   if(cue){
     const slot=cue==='splash'?pets.findIndex(p=>p.species==='otter'):0
     if(slot<0||cue==='splash'&&!['park','lake'].includes(site)){
       notice='Water play needs an otter at the pond or lake'
     }else{
       const pet=this.actor?.slot===slot?this.actor.pet:pets[slot]
       const duration=cue==='nap'?30:cue==='follow'?18:['notice','look','wave','sway'].includes(cue)?5:12
       this.actor={slot,cue,pet,end:now+duration*1000}
     }
   }
   const a=this.actor
   if(!a)return {state,notice}
   const shared=pets[a.slot],at=sl(a.pet,now)
   if(shared.species!==a.pet.species){this.actor=null;return {state,notice}}
   const returning=now>=a.end
   const target=sl(shared,now)
   if(returning&&distance(at,target)<.3){this.actor=null;return {state,notice}}
   let dest,action='sit',speed=1
   const clear=to=>distance(at,to)<.01||js(site,at,to,shared.species)
   const free=to=>clear(to)&&pets.every((other,i)=>i===a.slot||distance(to,sl(other,now))>.95)
   if(returning){
     dest=target;speed=1.6
   }else if(a.cue==='ball'){
     dest=ballAt(site,now);speed=2
   }else if(a.cue==='splash'){
     dest=site==='park'?{x:-5,z:-4}:{x:0,z:-7.35};action='hop'
   }else if(a.cue==='eat'){
     dest=Wt[site].foods.filter(free).sort((x,y)=>distance(at,x)-distance(at,y))[0];action='eat'
   }else if(['near','beside','follow','nuzzle','nap'].includes(a.cue)){
     const side=['beside','nap'].includes(a.cue) ? .6 : 0
     const radius=a.cue==='near'?1.85:1.35
     dest=[side,-side,.35,-.35,.8,-.8,1.3,-1.3].map(angle=>along(viewer,angle,radius)).find(free)
     if(a.cue==='nap')action='sleep'
     if(a.cue==='nuzzle')action='nuzzle'
   }else action=a.cue
   if(dest&&!clear(dest)){
     const via=Array.from({length:16},(_,i)=>along({...at,yaw:0},i*Math.PI/8,1.25))
       .filter(x=>free(x)&&js(site,x,dest,shared.species))
       .sort((x,y)=>distance(x,dest)-distance(y,dest))[0]
     dest=via
   }
   if(returning&&!dest){this.actor=null;return {state,notice}}
   const move=dest&&distance(at,dest)>.22
   if(move){
     action=speed===2?'rush':'walk'
     if(!a.pet.personal||a.pet.action!==action||distance(a.pet.to,dest)>.28||a.pet.until<=now){
       a.pet={...Vu({...shared,from:at,to:at,action:'sit'},{action,to:dest,sp:speed},now),personal:true}
     }
   }else{
     a.pet={...shared,from:at,to:at,action,start:now,until:now+1000,personal:true,splash:a.cue==='splash'}
   }
   return {state:{...state,pets:pets.map((p,i)=>i===a.slot?a.pet:p)},notice,ball:a.cue==='ball'&&!returning}
 }
}
