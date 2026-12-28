/* Seated audience (instanced) that walks out when the show ends */
function makeCrowd(scene,mesh){
 const T=THREE,mat=new T.MeshStandardMaterial({roughness:.85});
 const make=(g,color)=>{const m=new T.InstancedMesh(g,mat,560);m.frustumCulled=false;for(let i=0;i<560;i++)m.setColorAt(i,new T.Color(color(i)));m.count=0;scene.add(m);return m};
 const shirt=i=>[0x2f4f8f,0x8f2f3a,0xb08a3e,0x35664c,0x5a3f7a,0xcfc8bc,0x252b36,0x4a6d7c][(i*5+(i>>3))%8],skin=i=>[0xe8b995,0xc68b64,0xa06a48,0x7a4b33,0xd9a57f][(i*3)%5],hair=i=>[0x17100d,0x2b1a10,0x4a2c1a,0x0c0c0e,0x8a8580][(i*7)%5],pants=i=>[0x1f2433,0x2c2c2c,0x3a4a63,0x4b3f33][i%4];
 const ball=(r,sx,sy,sz)=>new T.SphereGeometry(r,14,12).scale(sx,sy,sz),limb=(a,b,h)=>new T.CylinderGeometry(a,b,h,8);
 /* geometry, colour, x, height seated, height walking, z, tilt seated, tilt walking */
 const parts=[[limb(.29,.23,.7),shirt,0,1.12,1.08,0,0,0],[ball(.31,1.15,.55,.75),shirt,0,1.46,1.42,0,0,0],[limb(.08,.09,.16),skin,0,1.66,1.62,0,0,0],[ball(.2,.95,1.15,1),skin,0,1.88,1.84,0,0,0],
  [new T.SphereGeometry(.225,14,10,0,Math.PI*2,0,Math.PI*.55),hair,0,1.91,1.87,.025,.35,.35],
  ...[-1,1].flatMap(k=>[[limb(.085,.065,.68),shirt,k*.38,1.16,1.12,-.08,.45,0],[ball(.075,1,1,1),skin,k*.38,.84,.74,-.24,0,0],[limb(.13,.1,.66),pants,k*.14,.66,.36,-.28,Math.PI/2,0]])]
  .map(p=>({m:make(p[0],p[1]),p}));
 const o=new T.Object3D();let people=[],key='',clock=-1;
 function path(id){const p=mesh[id].position,R=Math.hypot(p.x,p.z+24),q=Math.atan2(p.x,p.z+24),side=q<0?-1:1,aisle=side*16.9/R,y=p.y-.45;
  const at=(r,a,h)=>new T.Vector3(Math.sin(a)*r,h,-24+Math.cos(a)*r);
  return[at(R,q,y),at(R-1.4,q,y),at(R-1.4,aisle,y),at(38,side*16.9/38,0),new T.Vector3(side*37,0,-15)]}
 function place(i,v,angle,walking,bob){const size=.93+(i*37%11)/80,c=Math.cos(angle),n=Math.sin(angle);
  parts.forEach(({m,p})=>{const[,,x,hs,hw,z,rs,rw]=p;if(v)o.position.set(v.x+(x*c+z*n)*size,v.y+(walking?hw:hs)*size+bob,v.z+(z*c-x*n)*size);else o.position.set(0,-50,0);
   o.rotation.set(walking?rw:rs,angle,0,'YXZ');o.scale.setScalar(v?size:0);o.updateMatrix();m.setMatrixAt(i,o.matrix)})}
 const flush=()=>parts.forEach(({m})=>{m.count=people.length;m.instanceMatrix.needsUpdate=true});
 const sit=()=>{clock=-1;people.forEach((p,i)=>place(i,p.path[0],p.face,false,0));flush()};
 return{
  set(taken){const k=[...taken].sort().join();if(k==key)return;key=k;people=[...taken].filter(id=>mesh[id]).map(id=>({path:path(id),face:mesh[id].rotation.y,wait:Math.random()*4}));sit()},
  leave(){if(clock<0&&people.length)clock=0},reset:sit,get left(){return clock>=0},
  update(dt){if(clock<0||clock>30)return;clock+=dt;people.forEach((p,i)=>{let d=(clock-p.wait)*7;if(d<=0)return;
    for(let s=1;s<p.path.length;s++){const a=p.path[s-1],b=p.path[s],len=a.distanceTo(b);if(d<=len){const v=a.clone().lerp(b,d/len);return place(i,v,Math.atan2(a.x-b.x,a.z-b.z),true,Math.abs(Math.sin(clock*9+i))*.08)}d-=len}
    place(i,null,0,false,0)});flush()}}
}
/* Full screen and end-show buttons */
document.addEventListener('click',e=>{const a=e.target.dataset.hall;if(!a)return;const box=document.getElementById('three');
 if(a=='end')return window.hallEnd?.();
 const big=a=='full';box.classList.toggle('big',big);box.querySelector('.close')?.remove();
 if(big){const b=document.createElement('button');b.className='close';b.dataset.hall='small';b.textContent='Exit full screen';box.append(b);box.requestFullscreen?.().catch(()=>{})}else if(document.fullscreenElement)document.exitFullscreen()});
document.addEventListener('fullscreenchange',()=>{const c=document.querySelector('#three .close');if(!document.fullscreenElement&&c)c.click()});
document.head.insertAdjacentHTML('beforeend','<style>#three.big{position:fixed!important;inset:0;z-index:99;width:100%!important;height:100%!important;max-height:none!important;border-radius:0!important}#three .close{position:absolute;right:12px;top:12px;z-index:5;width:auto;margin:0}</style>');
