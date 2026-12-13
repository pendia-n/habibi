// Three constructors are supplied by the existing pet engine so every mesh uses the same renderer.
export function habitats({Mesh,Group,Geometry,Plane,Sphere,Box,Cylinder,Cone,Instances,Color,Standard,Basic,Point,texture,mesh,ground,sites}) {
 const sphere=new Sphere(1,12,9),cube=new Box(1,1,1),taper=new Cylinder(.76,1,1,12),cone=new Cone(1,1,10)
 const cloth=texture(256,256,(c,w,h)=>{
  c.fillStyle='#efe5d9';c.fillRect(0,0,w,h)
  for(let i=0;i<256;i+=3){c.fillStyle='#63351d33';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
  for(let i=0;i<5000;i++){c.fillStyle=Math.random()>.5?'#40240028':'#ffffff65';c.fillRect(Math.random()*w,Math.random()*h,2,1)}
 },[4,3])
 const shadow=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#2b100ad0');g.addColorStop(.4,'#29170c88');g.addColorStop(1,'#29170c00');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shade=new Basic({map:shadow,transparent:true,opacity:.66,depthWrite:false})
 function pad(group,w,d){
  const o=mesh(group,new Plane(w,d),shade,0,.022,0,{cast:false});o.rotation.x=-Math.PI/2;o.userData.passThrough=true;return o
 }
 function contact(pets,scene,site){
  for(const p of pets){
   const {x,y,z}=p.o.g.position
   if(!p.o.g.userData.pad){const l=p.o.sp.L*p.o.sp.sc;p.o.g.userData.pad=pad(scene,l*1.95,l*2.35)}
   const o=p.o.g.userData.pad,base=ground(site,x,z)
   o.visible=p.stage!==2&&Math.abs(y-base)<.35
   o.position.set(x,base+.029,z);o.rotation.z=p.o.g.rotation.y
  }
 }
 function dress(root,v,site){
  const [l,r,b,f]=sites[site].b, out=sites[site].outdoor,snow=v===6,coast=v===7,glass=v===5
  const cream=0xffecd0,oak=snow?0x693b29:0x9e5938,ink=0x284746,brass=0xc58b39
  let seed=127+v
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const batches=new Map(),tmp=new Group()
  function part(geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
   if(!batches.has(geo))batches.set(geo,[])
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
   batches.get(geo).push([tmp.matrix.clone(),new Color(color)])
  }
  const slat=(...args)=>part(cube,...args),oval=(...args)=>part(sphere,...args)
  function flush(){
   for(const [geo,list] of batches){
    const o=new Instances(geo,new Standard({roughness:.79}),list.length)
    list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
    o.castShadow=o.receiveShadow=true;root.add(o)
   }
  }
  function plant(x,y,z,s,bloom=false){
   part(taper,x,y+.16*s,z,.204*s,.32*s,.204*s,0xbe6945,Math.PI)
   part(taper,x,y+.31*s,z,.225*s,.06*s,.225*s,0xf5c794)
   oval(x,y+.34*s,z,.195*s,.04*s,.195*s,0x503423)
   for(let j=0;j<21;j++){
    const a=2.4*j,k=.15+.22*random(),h=.18+.4*random(),dx=Math.cos(a)*s,dz=-Math.sin(a)*s
    oval(x+dx*k*.58,y+s*(.34+h*.6),z+dz*k*.58,.07*s,h*s*.74,.035*s,[0x315e47,0x588543,0x92ac54,0x426b4c][j%4],0,a,-k*2)
    if(bloom&&j%3===0)for(let q=0;q<6;q++)oval(x+dx*k*.9+.04*s*Math.cos(q),y+s*(.52+h),z+dz*k*.9+.04*s*Math.sin(q),.044*s,.036*s,.044*s,q===0?0xffbe38:0xff9a86)
   }
  }
  function glow(x,y,z,color,power){
   const lamp=new Point(color,power,4,2);lamp.position.set(x,y,z);root.add(lamp)
  }
  function panorama(x,y,z,w,h){
   const view=texture(1024,512,(c,W,H)=>{
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,snow?'#55719a':'#77c6e4');g.addColorStop(.59,'#ffefcc');g.addColorStop(1,coast?'#159ca5':snow?'#d9ebff':'#8baa61');c.fillStyle=g;c.fillRect(0,0,W,H)
    function dot(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=color;c.fill()}
    for(let i=0;i<80;i++)dot(random()*W,random()*200,random()*90,random()*14,'#ffffff2a')
    for(let j=0;j<4;j++){
     c.fillStyle=['#a4b9b8','#829e9d','#608584','#3c6969'][j];c.beginPath();c.moveTo(0,H)
     for(let i=0;i<=W;i+=4)c.lineTo(i,192+j*49+55*Math.sin(i*.009+j*2)+18*Math.cos(i*.021)+random()*8)
     c.lineTo(W,H);c.fill()
    }
    if(coast||out){
     c.fillStyle=coast?'#53bcbb':'#539c9d';c.fillRect(0,298,W,H)
     for(let i=0;i<1300;i++)dot(random()*W,298+random()*220,random()*25,random()*1.7,'#fff6d54d')
    }else{
     for(let i=0;i<180;i++){
      const X=random()*W,Y=385+random()*124,Ht=60+random()*210
      for(let j=0;j<5;j++){c.fillStyle=snow?'#496477':'#5f8244';c.beginPath();c.moveTo(X,Y-Ht+j*Ht*.16);c.lineTo(X-20-j*4,Y-Ht*.64+j*Ht*.16);c.lineTo(X+20+j*4,Y-Ht*.64+j*Ht*.16);c.fill()
       if(snow)dot(X,Y-Ht*.7+j*Ht*.16,17+j*4,7,'#e5f1ff')}
     }
    }
    if(snow)for(let i=0;i<600;i++)dot(random()*W,random()*H,2,2,'#ffffffcc')
   })
   const panel=mesh(root,new Plane(w,h),new Basic({map:view,toneMapped:false}),x,y,z,{cast:false});panel.receiveShadow=false;return panel
  }
  if(!out){
   const wall=[0xe9c89e,0xb58074,0x538580,0,0,0,0x6a3827,0xf9eed5][v],H=sites[site].h
   const rear=b+.03
   slat(0,H/2,rear,r-l,H,.07,wall)
   for(let k=0;k<2;k++){
    const X=k?r:l
    slat(X,H/2,0,.06,H,f-b,wall)
    for(let j=b;j<f;j+=1.2)slat(X+(k?-.055:.055),.45,j,.05,.86,.036,oak)
    for(const y of [.09,.87,H-.11])slat(X+(k?-.07:.07),y,0,.09,.078,f-b,cream)
   }
   for(let i=l;i<r;i+=.42)slat(i,.4,b+.085,.403,.8,.059,v===2?0xa9d2c2:coast?0x6fabae:snow?oak:0x936245)
   for(const y of [.09,.81,H-.1])slat(0,y,b+.125,r-l,.063,.09,cream)
   const x=v===1?-1.77:v===2?-1.46:snow?-.05:-1.35,w=v===2?1.95:snow?2.45:3.37
   panorama(x,1.77,b+.142,w,1.66)
   for(let j=0;j<=4;j++)slat(x+w*(j/4-.5),1.77,b+.173,.045,1.72,.055,snow?oak:cream)
   for(let y of [.92,2.01,2.61])slat(x,y,b+.18,w+.13,.055,.077,snow?oak:cream)
   slat(x,.886,b+.23,w+.36,.08,.28,oak)
   for(const side of [-1,1]){
    for(let j=0;j<9;j++){
     const curtain=mesh(root,new Cylinder(.048,.076,2.3,9),new Standard({color:j%2?0xffdfad:cream,map:cloth}),x+side*(w/2-.05+j*.044),1.55,b+.213+Math.sin(j)*.04)
     curtain.rotation.z=side*.035
    }
    plant(x+side*(w*.5-.31),.93,b+.27,.54,true)
   }
   for(let j=0;j<6;j++)slat(l+.45+j*(r-l)/6,H-.13,0,.115,.22,f-b,oak)
   for(let j=0;j<30;j++){
    let X=l+.2+j*(r-l-.4)/29,Y=H-.28-.24*Math.abs(Math.sin(j*.33))
    part(taper,X,Y+.05,b+.32,.019,.1,.019,brass)
    mesh(root,sphere,new Basic({color:0xffe6a1}),X,Y,b+.32,{s:[.036,.051,.036],cast:false})
   }
   if(v!==2){
    const rug=texture(768,512,(ctx,w,h)=>{
     const colors=snow?['#883e34','#ffbd6b','#253e46']:coast?['#286c7e','#efe5be','#82b0ac']:v===1?['#b15853','#fbcb97','#794952']:['#587e70','#e9c595','#22453e']
     ctx.fillStyle=colors[0];ctx.fillRect(0,0,w,h)
     for(let i=0;i<6;i++){ctx.strokeStyle=colors[i%3];ctx.lineWidth=4;ctx.strokeRect(7*i,7*i,w-14*i,h-14*i)}
     for(let i=0;i<11;i++)for(let j=0;j<7;j++){
      ctx.save();ctx.translate(64+i*64,64+j*64);ctx.rotate(.7854)
      ctx.fillStyle=colors[1];ctx.fillRect(-13,-13,26,26);ctx.fillStyle=colors[2];ctx.fillRect(-9,-9,18,18);ctx.restore()
     }
     ctx.fillStyle='#fff3d924';for(let j=0;j<h;j+=2)ctx.fillRect(0,j,w,1)
    })
    mesh(root,new Plane(3.88,2.42),new Standard({map:rug,roughness:1,bumpMap:cloth,bumpScale:.044}),v===1?.1:.59,.012,v===1?.22:-1.1,{r:[-Math.PI/2,0,0],cast:false})
   }
   if(v===6){
    for(let j=0;j<17;j++)slat(-2.51,.1+j*.19,b+.27,1.7,.18,.23,j%2?0x70483b:0x835546)
    slat(-2.51,.68,b+.42,1.17,1.34,.12,0x241d24)
    slat(-2.51,1.41,b+.46,1.93,.11,.44,oak)
    for(let i=0;i<12;i++){
     const flame=mesh(root,cone,new Basic({color:i%2?0xff6532:0xffd770}),-2.95+i*.08,.54,b+.59,{s:[.12,.6,.07]})
     flame.onBeforeRender=()=>{flame.scale.y=.39+Math.sin(performance.now()*.006+i)*.16}
    }
    glow(-2.5,.9,b+1,0xff8829,6)
   }
   if(coast||snow||v===0){
    const cx=snow?-.62:-1.5,width=snow?1.38:3
    slat(cx,.255,b+.31,width,.48,.56,oak)
    for(let i=0;i<Math.floor(width*10);i++)slat(cx-width*.5+.05+i*.1,.245,b+.61,.082,.39,.036,coast?0xd4e8e4:snow?0x593223:0xc08757)
    mesh(root,new Geometry(width,.125,.54,4,.055),new Standard({map:cloth,color:cream}),cx,.51,b+.34)
    for(let j=0;j<(snow?2:5);j++){
     const cushion=mesh(root,new Geometry(.5,.4,.22,4,.10),new Standard({map:cloth,color:[0xd98b52,0xffde9d,0x689995,0xffd2a3,0x985e41][j]}),cx-width*.5+.3+j*.58,.74,b+.31)
     cushion.rotation.z=.12*Math.sin(j*4)
    }
    slat(4.29,1.19,b+.31,2.38,.078,.38,oak)
    for(let k=0;k<4;k++)plant(3.48+k*.53,1.24,b+.33,.7,true)
    for(let j=0;j<20;j++){
     let h=.17+random()*.21
     slat(3.22+j*.111,1.51+h/2,b+.31,.096,h,.17,[0xb56141,0x315e56,cream,brass][j%4])
    }
    slat(4.29,1.50,b+.31,2.43,.04,.3,oak)
    if(coast){
     for(let k=0;k<3;k++){
      const X=-4.5+4.5*k
      panorama(X,1.65,f-.07,2.5,2.5).rotation.y=Math.PI
      for(const sign of [-1,1])slat(X+sign*1.25,1.55,f-.13,.11,3,.13,cream)
     }
    }
   }
   if(v===1){
    for(let i=0;i<3;i++)mesh(root,new Geometry(.68,.25,.5,5,.11),new Standard({color:i===1?0xf9ab83:cream,map:cloth}),-3.13+i*.7,.9,-2.36)
    for(let i=0;i<22;i++)oval(-3.52+i*.103,.695,-1.47,.084,.085,.45,i%2?0xb36459:0xd68165)
    part(taper,-.67,1,-2.85,.18,.26,.18,0xffc886);glow(-.67,.94,-2.64,0xffb951,2)
   }
   if(v===2){
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)slat(-1.3+i*.23,.013,-.67+j*.21,.227,.018,.206,(i+j)%2?0x63aba8:0xa5dbcc)
    for(const x of [-2.42,-2.14])part(taper,x,.72,-1.7,.044,.4,.044,0xc99442)
    slat(-2.28,.92,-1.7,.36,.069,.078,0xc99442)
    slat(-2.28,.92,-1.54,.063,.071,.32,0xc99442)
    for(let j=0;j<4;j++)part(taper,-1.32+j*.18,.73,-1.85,.064,.24+random()*.08,.064,[cream,0xe68c58,0x538580,cream][j])
    const tubMat=new Standard({color:0xf9ead6,roughness:.2})
    for(const dir of [-1,1]){
     mesh(root,new Geometry(2.4,.62,.11,4,.05),tubMat,-1.5,.31,-1.4+dir*.455)
     mesh(root,new Geometry(.12,.62,.92,4,.05),tubMat,-1.5+dir*1.14,.31,-1.4)
    }
    for(let j=0;j<25;j++)slat(-2.635+j*.095,.28,-.885,.087,.55,.033,j%2?0xa66038:0xb9774b)
    mesh(root,new Plane(2.25,.84),new Standard({color:0x50cbbb,roughness:.14}),-1.5,.556,-1.4,{r:[-1.571,0,0]})
    for(let j=0;j<3;j++)slat(1.86,.94+j*.092,-1.92,.58,.087,.33,j%2?0x70b6ab:cream)
    for(let j=0;j<60;j++)oval(-1.5+.96*Math.cos(j)*random(),.56,-1.39+.32*Math.sin(j),.068,.046,.069,0xd4f7f5)
    plant(2.35,.86,-2.03,.7)
   }
   glow(x,1.7,b+.96,0xffdfa1,2.4)
  }else{
   for(const tree of sites[site].items.filter(o=>o.k==='tree')){
    const {x,z}=tree
    if(glass){
     part(taper,x,.38,z,.74,.78,.74,0xba7651,Math.PI)
     for(let j=0;j<36;j++){
      const a=j*2.39,h=.62+random()*1.14
      oval(x+Math.cos(a)*.52,.88+h*.46,z-Math.sin(a)*.52,.2,h*.57,.064,[0x17472f,0x39875b,0x6daa51][j%3],0,a,-.68)
     }
     continue
    }
    part(taper,x,1.8,z,.25,4,.25,0x5b3826)
    for(let j=0;j<14;j++){
     const a=j*2.3999,r=.42+random()*1.35,Y=2.1+random()*2
     part(taper,x+r*.48*Math.cos(a),Y-.46,z-r*.48*Math.sin(a),.067,Math.hypot(r,1.15),.067,oak,0,a,-Math.atan2(r,1.15))
     for(let k=0;k<13;k++)oval(x+r*Math.cos(a)+random()-.5,Y+random()*.72,z-r*Math.sin(a)+random()-.5,.48,.34,.43,[0x3e742c,0x75a33b,0x99b844,0x57781c][k%4])
    }
   }
   for(let j=0;j<420;j++){
    const x=random()*22-11,z=random()*22-11,y=ground(site,x,z)
    if(y<0)continue
    for(let k=0;k<10;k++)oval(x+random()*.23,y+.035,z+random()*.21,.014,.042+random()*.052,.008,k%2?0x90ad48:0x678e36,0,k,k*.14-.7)
   }
   // Group foliage into depth layers, with the brightest leaves on the tips.
   for(let i=0;i<112;i++){
    const a=i*2.39996,R=17+random()*16,x=R*Math.cos(a),z=R*Math.sin(a),h=2+random()*6
    if(v===4&&z< -8&&Math.abs(x)<14)continue
    part(taper,x,h*.34,z,.17,h*.85,.17,0x59382b)
    for(let j=0;j<6;j++){
     if(v===4)part(cone,x,h*(.42+.104*j),z,1.8-j*.22,h*.45,1.8-j*.22,0x264f43+j*0x050904)
     else oval(x+Math.cos(j*2.3),h*.6+.46*j,z+Math.sin(j*2.3),1.72,1.57,1.73,[0x254d38,0x406937,0x588438,0x8aac52,0x9ab648,0xc1bd58][j])
    }
   }
   for(let i=0;i<100;i++){
    const a=i*2.4,water=sites[site].items.find(o=>o.water),x=water.x+water.r*Math.cos(a),z=water.z+water.r*Math.sin(a)
    for(let j=0;j<4;j++)oval(x+random()*.23,.08,z+random()*.2,.018,.12+random()*.28,.018,0x678034,0,a,j*.19)
    if(i%4===0)oval(x,.04,z,.17,.12,.19,0xa19072)
   }
   if(glass){
    for(let i=-6;i<=6;i++){
     slat(i*1.1,2.9,-9,.072,6,.1,ink)
     slat(i*1.1,.38,-8.84,1.07,.72,.56,oak)
     plant(i*1.1,.75,-8.88,1.8,true)
    }
    for(let y of [.8,2.5,4])slat(0,y,-9,14,.08,.08,ink)
    for(let z=-14;z<=14;z+=2){
     for(let j=0;j<=18;j++){
      const a=j*Math.PI/18;slat(14*Math.cos(a),3+6*Math.sin(a),z,.095,2.52,.118,ink,0,0,Math.atan2(14*Math.sin(a),6*Math.cos(a)))
     }
     for(const side of [-1,1]){
      slat(14*side,1.5,z,.1,3,.1,ink);slat(13.45*side,.68,z,.82,.1,2,oak)
      plant(13.42*side,.76,z,1.9,true)
     }
    }
    for(let j=0;j<=18;j++){const a=j*Math.PI/18;slat(14*Math.cos(a),3+6*Math.sin(a),0,.1,.1,28,ink)}
    for(let j=-10;j<=10;j+=2){slat(j,5.5,-8,.018,4,.018,ink);plant(j,3.45,-8,1.8,true)}
    for(const side of [-1,1])mesh(root,new Plane(28,6),new Standard({transparent:true,opacity:.17,color:0xa3f2ea,side:2,depthWrite:false}),14*side,3,0,{r:[0,1.57,0],cast:false})
   }
   if(v===4){
    for(let j=0;j<90;j++){
     const x=random()*36-18,h=.5+random()*1.5+Math.abs(x)*.16,z=-19-random()*3
     for(let k=0;k<4;k++)part(cone,x,h*(.33+.18*k),z,.73-.13*k,h*.65,.73-.13*k,0x33404a+k*0x050404)
    }
    for(let j=0;j<23;j++){
     const a=j*Math.PI/23
     slat(-3.9+.34*j,2-.48*Math.sin(a),-5,.35,.017,.017,ink,0,0,-.19*Math.cos(a))
    }
    for(let j=0;j<12;j++)slat(-2.6,-.07,-6.7-j*.38,1.93,.13,.36,oak)
    for(const side of [-1,1]){
     slat(side*3.94,1,-5,.08,2,.08,oak)
     glow(side*3.94,1.25,-5,0xffac45,2)
    }
    for(let i=0;i<24;i++)mesh(root,sphere,new Basic({color:0xffdda4}),-3.9+.34*i,2-.48*Math.sin(i*Math.PI/23),-5,{s:[.043,.061,.043],cast:false})
   }
   for(let i=0;i<320;i++){
    const a=random()*6.28,d=2.4+random()*7,x=-2+Math.cos(a)*d,z=.3+Math.sin(a)*d,y=ground(site,x,z)
    if(y<0)continue
    for(let j=0;j<4;j++)oval(x+.035*Math.cos(j*1.57),y+.116,z+.035*Math.sin(j*1.57),.033,.019,.033,i%3?cream:0xff9565)
    oval(x,y+.135,z,.019,.013,.019,0xfabc28)
   }
  }
  flush()
 }
 return {dress,contact}
}
