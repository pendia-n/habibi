import {Hono} from 'hono'
import {getCookie,setCookie} from 'hono/cookie'
import {day,update} from '../../public/world.js'
const app=new Hono(), origin='https://habibi.balagan.live',hub='https://balagan.live',game='habibi'
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
const rand=()=>crypto.randomUUID().replaceAll('-','')
const cookie=(c,k,v,maxAge)=>setCookie(c,k,v,{httpOnly:true,secure:true,sameSite:'Lax',path:'/',maxAge})
app.get('/auth/start',async c=>{
 const state=rand(),proof=rand()+rand()
 cookie(c,'proof'+state,proof,600)
 const challenge=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proof)))
 return c.redirect(hub+'/api/authorize?'+new URLSearchParams({game,state,challenge,prompt:c.req.query('silent')?'none':'login'}))
})
app.get('/auth/callback',async c=>{
 const {state,code}=c.req.query()
 if(!/^[a-f0-9]{32}$/.test(state))return c.text('Invalid sign-in',400)
 const proof=getCookie(c,'proof'+state)
 if(!getCookie(c,'__Host-visit'))cookie(c,'__Host-visit',rand(),86400)
 if(!proof||!code)return c.redirect('/')
 cookie(c,'proof'+state,'',0)
 const r=await c.env.HUB.fetch(hub+'/api/exchange',{method:'POST',headers:{'X-Balagan-Game':game,'X-Balagan-Code':code,'X-Balagan-Proof':proof}})
 if(!r.ok)return c.redirect('/?retry=1')
 const data=await r.json();cookie(c,'__Host-habibi',data.token,Math.floor(data.expiresAt-Date.now()/1000))
 return c.redirect('/')
})
app.get('/status',async c=>{
 const r=await c.env.ROOM.getByName('public').fetch('https://room/status')
 return new Response(r.body,{headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':hub,'Cache-Control':'public,max-age=10'}})
})
app.get('/live',async c=>{
 if(c.req.header('Origin')!==origin||c.req.header('Upgrade')!=='websocket')return c.text('Invalid',403)
 let user=null
 const token=getCookie(c,'__Host-habibi')
 if(token){
 const r=await c.env.HUB.fetch(hub+'/api/session',{headers:{'X-Balagan-Game':game,Authorization:'Bearer '+token,'X-Balagan-Visit':'1'}})
 if(r.ok)user=await r.json()
 }
 const room='public'
 const id=user?.id||'guest'+(getCookie(c,'__Host-visit')||rand())
 return c.env.ROOM.getByName(room).fetch('https://room/',{headers:{Upgrade:'websocket',id,member:user?'yes':'no',room,name:encodeURIComponent(user?.username||'Guest '+id.slice(-5))}})
})
export default app
const awards=[1,1,2,3,5,8,10], thresholds=[3,10,30,100,500,1000,10000], holds=[1,2,3,5,5,10,10], mins=[5,10,20,30,45,60,90]
export class Home{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.clients=new Map;this.world={};this.feed=[];this.votes=new Map;this.queue=[];this.history=[]}
 async loadChat(){
   const {results}=await this.env.DB.prepare('SELECT id,name,message AS text FROM room_chat ORDER BY seq DESC LIMIT 15').all()
   this.feed=results.reverse()
 }
 async fetch(req){
 if(new URL(req.url).pathname==='/status')return Response.json({people:this.clients.size,site:this.variant??null,visitor:this.world.pets?.[2]?.species})
 await (this.chatLoaded??=this.loadChat().catch(error=>{this.chatLoaded=null;throw error}))
 const {0:client,1:ws}=new WebSocketPair(),h=req.headers,id=h.get('id'),auth=h.get('member')==='yes'
 this.public=h.get('room')==='public'
 const member=auth&&this.public
 const journal=auth?(await this.env.DB.prepare('SELECT appearance FROM sightings WHERE owner=?').bind(id).all()).results.map(x=>x.appearance):[]
 const data=member?await this.ctx.storage.get(id):null
 const c={id,ws,auth,member,name:decodeURIComponent(h.get('name')),data,last:Date.now(),seen:new Set(journal)}
 ws.accept()
 const old=this.clients.get(id)
 if(old){c.data=old.data;old.ws.close(4001,'Another tab')}
 this.clients.set(id,c)
 ws.send(JSON.stringify({name:c.name,auth,member,journal}))
 ws.addEventListener('message',e=>{if(this.clients.get(id)===c&&typeof e.data==='string'&&e.data.length<400)this.receive(c,e.data).catch(()=>{})})
 const close=c.close=()=>{if(this.clients.get(id)===c){this.clients.delete(id);if(member&&c.data)this.save(c)}}
 ws.addEventListener('close',close);ws.addEventListener('error',close)
 if(!this.timer)this.timer=setInterval(()=>this.tick(),1000)
 return new Response(null,{status:101,webSocket:client})
 }
 save(c){
 const d=c.data
 this.ctx.storage.put(c.id,d)
 if(!d.session)return
 const v=d.session
 this.ctx.waitUntil(this.env.DB.prepare('INSERT INTO visits VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET updated=max(updated,excluded.updated),active_ms=max(active_ms,excluded.active_ms),closed=max(closed,excluded.closed)').bind(v.id,c.id,v.opened,v.updated,v.time,v.closed?1:0).run())
 }
 pending=new Set()
 credit(c,d,i,now){
   const key=c.id+':'+d.day+':'+i
   if(this.pending.has(key)||now<(c.retry?.[i]||0))return
   this.pending.add(key)
   this.ctx.waitUntil((async()=>{
     try{
       // Persist eligibility before calling the idempotent wallet endpoint.
       await this.ctx.storage.put(c.id,d)
       const r=await this.env.WALLET.fetch('https://wallet/habibi',{
         method:'POST',body:JSON.stringify({userId:c.id,day:d.day,tier:i}),
         signal:AbortSignal.timeout(10000)
       })
       if(!r.ok)throw Error('Wallet unavailable')
       const active=this.clients.get(c.id)
       const latest=active?.data||d
       if(latest.day!==d.day||day(Date.now())!==d.day)return
       latest.paid[i]=true
       await this.ctx.storage.put(c.id,latest)
       if(active?.ws.readyState===1)active.ws.send(JSON.stringify({credit:awards[i]}))
     }catch{
       c.retry??=[]
       c.retry[i]=Date.now()+10000
     }finally{this.pending.delete(key)}
   })())
 }
 async receive(c,text){
 const msg=JSON.parse(text),now=Date.now()
 if(now-c.last>16000)return
 if(msg.ping){c.last=now;return}
 if(msg.leave){if(msg.quit&&c.data?.session)c.data.session.closed=true;c.close();c.ws.close();return}
 if(msg.claim!==undefined)return
 if(msg.seen&&c.auth&&this.world.pets?.some(p=>key(p)===msg.seen)&&!c.seen.has(msg.seen)){
 c.seen.add(msg.seen);await this.env.DB.prepare('INSERT OR IGNORE INTO sightings VALUES(?,?,?)').bind(c.id,msg.seen,now).run();return
 }
 const tell=error=>c.ws.send(JSON.stringify({chatError:error}))
 c.times=(c.times||[]).filter(time=>now-time<5000)
 if(c.times.length>=10)return tell('Slow down for a moment and try again.')
 c.times.push(now)
 if(msg.report){let item=this.feed.find(x=>x.id===msg.report);if(item)await this.env.DB.prepare('INSERT OR IGNORE INTO reports SELECT id,?,? FROM room_chat WHERE id=?').bind(JSON.stringify(item),now,item.id).run();return}
 let message=String(msg.text||'').trim().slice(0,80)
 if(Number.isInteger(msg.vote)&&msg.vote>=0&&msg.vote<8){
 const i=msg.vote
 if(this.allowed(i)&&!this.queue.includes(i)&&this.world.event!==i){
 let v=this.votes.get(i)||{need:[1,3,5,15,40,100][[6,21,101,1001,10001].filter(x=>this.clients.size>=x).length],ids:new Set,end:now+120000}
 v.ids.add(c.id);this.votes.set(i,v)
 if(v.ids.size>=v.need&&this.queue.length<3){this.queue.push(i);this.votes.delete(i)}
 }
 message=['❤️','👋','🍎','💤','🎵','🐾','💦','🎾'][i]
 }
 if(!message||/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/u.test(message)||/https?:|www\.|kill|porn|sex|fuck|nigg|rape|murder|nazi/i.test(message.normalize('NFKC')))return tell('Message not sent. Please rephrase.')
 const item={name:c.name,text:message,id:rand()}
 this.writing=(this.writing||Promise.resolve()).then(async()=>{
   await this.env.DB.prepare('INSERT INTO room_chat(id,name,message) VALUES(?,?,?)').bind(item.id,item.name,item.text).run()
   this.feed.push(item)
   if(this.feed.length>15)this.feed.shift()
   if(Number.isInteger(msg.vote)&&msg.vote>=0&&msg.vote<8)c.ws.send(JSON.stringify({reaction:msg.vote}))
   if(msg.text)c.ws.send(JSON.stringify({sentText:msg.text}))
 }).catch(()=>{try{tell('Could not send. Please retry.')}catch{}})
 await this.writing
 }
 allowed(i){return this.clients.size>=[2,12,2,2,20,2,2,5][i]&&(i!==6||([3,4,5].includes(this.variant)&&this.world.pets.some(p=>p.species==='otter')))}
 tick(){
 const t=Date.now()
 for(const c of this.clients.values())if(t-c.last>16000){c.close();c.ws.close()}
 const count=this.clients.size
 if(!count){this.queue=[];this.votes.clear();clearInterval(this.timer);this.timer=null;this.world={};return}
 for(const [i,v] of this.votes)if(t>=v.end)this.votes.delete(i)
 this.history=this.history.filter(x=>t-x<600000)
 if(t>=this.end||this.world.event!=null&&!this.allowed(this.world.event))this.world.event=null
 if(this.queue.length&&(!this.end||t>this.end+30000)&&this.history.length<3){
 const i=this.queue.shift()
 if(this.allowed(i)){this.world.event=i;this.history.push(t);this.end=t+60000}
 }
 const state=update(this.world,t,count);this.variant=state.variant
 const votes=[...this.votes].map(([i,v])=>[i,v.ids.size,v.need])
 for(const c of this.clients.values()){
 if(c.member){
 if(c.data?.day!==day(t))c.data={day:day(t),time:0,ready:[],paid:[]}
 const d=c.data,dt=Math.min(1500,t-(c.prev||t));c.prev=t;d.time+=dt
 if(!d.session||d.session.closed||t-d.session.updated>=300000)d.session={id:rand(),opened:t,time:0}
 d.session.time+=dt;d.session.updated=t
 if(c.holdDay!==d.day){c.holdDay=d.day;c.hold=[];c.retry=[]}
 thresholds.forEach((v,i)=>{
 c.hold[i]=count>=v?(c.hold[i]||0)+dt:0
 d.qualified??=[]
 if(c.hold[i]>=holds[i]*60000)d.qualified[i]=true
 if(d.qualified[i]&&d.time>=mins[i]*60000)d.ready[i]=true
 if(d.ready[i]&&!d.paid[i])this.credit(c,d,i,t)
 })
 if(!c.saved||t-c.saved>=10000){this.save(c);c.saved=t}
 }
 try{c.ws.send(JSON.stringify({state,chat:this.feed,votes,event:this.world.event,queue:this.queue,data:c.member?{time:c.data.time,ready:c.data.ready,paid:c.data.paid}:null,allowed:awards.concat(0).map((_,i)=>this.allowed(i))}))}catch{}
 }
 }
}
function key(p){return [p.species,p.breed,p.pal].join(':')}
