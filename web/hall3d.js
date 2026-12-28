/* Same 3D hall as the staff page */
const PER=28,TOTAL=560,mesh={};let goSeat=()=>{},mats,redraw=()=>{},tex;
const isVip=x=>'JKLM'.includes(x[0]),current=()=>P&&P.movies.find(m=>m.name==cur.movie);
function hall3d(){
 const box=$("three"),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,500),gl=new THREE.WebGLRenderer({antialias:true,alpha:true});gl.setPixelRatio(Math.min(devicePixelRatio,1.5));
 box.append(gl.domElement);scene.add(new THREE.HemisphereLight(0xfff0dd,0x140c0a,.8));const glow=new THREE.PointLight(0xbfd4ff,.7,75,2);glow.position.set(0,13,-4);scene.add(glow);const lamp=new THREE.DirectionalLight(0xffd9b0,.38);lamp.position.set(0,30,-20);scene.add(lamp);
 mats=[0xc62f45,0xff3b5c,0xffc14d,0x1f8a80].map((c,i)=>i==1||i==2?new THREE.MeshBasicMaterial({color:c,fog:false}):new THREE.MeshStandardMaterial({color:c}));
 const seat=new THREE.BoxGeometry(.9,.3,.85),back=(()=>{const p=new THREE.Shape(),w=.46,h=.52,r=.25;p.moveTo(-w,-h);p.lineTo(w,-h);p.lineTo(w,h-r);p.quadraticCurveTo(w,h,w-r,h);p.lineTo(r-w,h);p.quadraticCurveTo(-w,h,-w,h-r);const g=new THREE.ExtrudeGeometry(p,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:2});g.translate(0,0,-.07);return g})(),top=new THREE.BoxGeometry(.6,.24,.16),arm=new THREE.BoxGeometry(.13,.2,.85),leg=new THREE.BoxGeometry(.3,.4,.3),dark=new THREE.MeshStandardMaterial({color:0x15101a}),list=[];
 const merge=parts=>{const p=[],n=[],u=[];for(const[g,x,y,z,rx=0]of parts){const c=g.index?g.toNonIndexed():g.clone();c.rotateX(rx);c.translate(x,y,z);p.push(...c.attributes.position.array);n.push(...c.attributes.normal.array);u.push(...c.attributes.uv.array)}const o=new THREE.BufferGeometry();o.setAttribute("position",new THREE.Float32BufferAttribute(p,3));o.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));o.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));return o};
 const soft=merge([[seat,0,0,0],[back,0,.62,.42,.1],[top,0,.93,.34]]),frame=merge([[arm,-.55,.28,0],[arm,.55,.28,0],[leg,0,-.3,0]]),hit=new THREE.BoxGeometry(1.35,1.6,1.2).translate(0,.45,0);
 const inst=(g,m)=>{const x=new THREE.InstancedMesh(g,m,TOTAL);x.frustumCulled=false;x.count=0;scene.add(x);return x},states=mats.map(m=>inst(soft,m)),frames=inst(frame,dark);
 ROWS.forEach((r,i)=>{
  const R=40+i*3.5,y=i*.5,arc=(r1,r2,h,m)=>{const x=new THREE.Mesh(new THREE.RingGeometry(r1,r2,64,1,Math.PI/2-36/R,72/R),m);x.rotation.x=Math.PI/2;x.position.set(0,h,-24);scene.add(x)};
  arc(R-1.55,R+1.55,y+.2,new THREE.MeshStandardMaterial({color:0x2a1d21,side:2}));arc(R-1.55,R-1.45,y+.22,new THREE.MeshBasicMaterial({color:0xff5500,side:2}));
  for(let n=1;n<=PER;n++){const id=r+n,o=new THREE.Mesh(hit),q=((n-14.5)*2.2+(n>21?3:n<8?-3:0))/R;o.position.set(Math.sin(q)*R,y+.45,-24+Math.cos(q)*R);o.rotation.y=q;o.updateMatrix();o.updateMatrixWorld();o.userData.id=id;list.push(o);mesh[id]=o;frames.setMatrixAt(frames.count++,o.matrix)}});
 const cv=document.createElement("canvas");cv.width=1280;cv.height=600;const c=cv.getContext("2d");c.scale(2,2),tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(44,20),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,fog:false}));screen.position.set(0,12,-14);scene.add(screen);
 scene.background=new THREE.Color(0x1a0b12);
 try{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.3;
  const env=new THREE.Scene();env.background=new THREE.Color(0x160d10);[[0xffd9a0,0,20,0],[0x8fb4ff,0,6,-20],[0xff6a7a,-20,8,0],[0xffc46b,20,8,0]].forEach(([col,x,y,z])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);env.add(m)});
  scene.environment=new THREE.PMREMGenerator(gl).fromScene(env,.04).texture;
  mats.concat(dark).forEach(m=>{if(m.isMeshStandardMaterial){m.roughness=.55;m.metalness=.25}});
  const gc=document.createElement("canvas");gc.width=gc.height=128;const g2=gc.getContext("2d"),gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"#fff");gr.addColorStop(1,"#0000");g2.fillStyle=gr;g2.fillRect(0,0,128,128);const gt=new THREE.CanvasTexture(gc);
  const glowAt=(col,x,y,z,sz,op)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op,fog:false}));sp.position.set(x,y,z);sp.scale.set(sz,sz,1);scene.add(sp)};
  for(let i=0;i<6;i++)for(const x of[-40,40])glowAt(0xffb45a,x,6+i*2.2,i*11-4,7,.7);
  glowAt(0x6f9bff,0,12,-15,70,.18)}catch(e){console.warn(e)}scene.fog=new THREE.Fog(0x1a0b12,120,260);
 const drape=document.createElement("canvas");drape.width=256;drape.height=4;const d2=drape.getContext("2d");for(let x=0;x<256;x++){d2.fillStyle=`hsl(350,70%,${15+13*Math.sin(x/256*Math.PI*16)}%)`;d2.fillRect(x,0,1,4)}
 const curtain=new THREE.MeshStandardMaterial({roughness:.92,map:new THREE.CanvasTexture(drape),side:2}),flat=col=>new THREE.MeshBasicMaterial({color:col,side:2,fog:false});
 const add=(geo,m,x,y,z,ry=0,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);scene.add(o);return o};
 add(new THREE.PlaneGeometry(150,170),new THREE.MeshStandardMaterial({color:0x3b1620}),0,-.1,25,0,-Math.PI/2);
 add(new THREE.PlaneGeometry(110,44),curtain,0,21,-17);
 for(const x of[-46,46]){add(new THREE.PlaneGeometry(100,44),curtain,x,21,32,Math.PI/2);for(let z=-6;z<70;z+=14){add(new THREE.SphereGeometry(.55,12,12),flat(0xffc978),x*.975,11,z);add(new THREE.PlaneGeometry(1.4,7),new THREE.MeshBasicMaterial({color:0xffa94d,transparent:true,opacity:.18,side:2}),x*.98,13,z,Math.PI/2)}}
 for(const x of[-27.5,27.5])add(new THREE.BoxGeometry(9,30,2),curtain,x,13,-13);
 add(new THREE.BoxGeometry(64,4,1.5),curtain,0,26,-13);add(new THREE.BoxGeometry(46.5,22,.4),new THREE.MeshStandardMaterial({color:0xd4a24c,metalness:1,roughness:.28}),0,12,-14.4);add(new THREE.BoxGeometry(60,1.6,7),new THREE.MeshStandardMaterial({color:0x4a2a1c}),0,0,-12);
 for(let x=-28;x<=28;x+=4)add(new THREE.SphereGeometry(.22,8,8),flat(0xffd68a),x,.9,-8.4);
 const tile=(w,h,draw,rx,ry)=>{const k=document.createElement("canvas");k.width=w;k.height=h;draw(k.getContext("2d"));const x=new THREE.CanvasTexture(k);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rx,ry);return x};
 const carpet=tile(128,128,g=>{g.fillStyle="#ddd";g.fillRect(0,0,128,128);for(let i=0;i<2600;i++){const v=120+Math.random()*135|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*128,Math.random()*128,2,2)}},24,28);
 scene.traverse(o=>{const m=o.material;if(m&&m.color&&m.color.getHex()==0x3b1620){m.map=carpet;m.needsUpdate=true}});
 const panels=new THREE.MeshStandardMaterial({side:2,map:tile(128,256,g=>{g.fillStyle="#191413";g.fillRect(0,0,128,256);g.fillStyle="#2a201d";g.fillRect(8,12,112,232);for(let x=14;x<116;x+=9){g.fillStyle="#1e1715";g.fillRect(x,16,3,224)}},9,1)});
 for(const x of[-45.7,45.7])add(new THREE.PlaneGeometry(100,44),panels,x,21,32,x<0?Math.PI/2:-Math.PI/2);
 const sign=new THREE.MeshBasicMaterial({fog:false,map:tile(128,48,g=>{g.fillStyle="#0a5a2c";g.fillRect(0,0,128,48);g.fillStyle="#d9ffe6";g.font="bold 30px Arial";g.textAlign="center";g.fillText("EXIT",64,35)},1,1)});
 for(const x of[-37,37])add(new THREE.PlaneGeometry(4,1.5),sign,x,8,-16.8);
 const from=new THREE.Vector3(0,30,66),beam=new THREE.Mesh(new THREE.ConeGeometry(13,82,4,1,true),new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.014,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.set(0,12,-14).lerp(from,.5);beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),from.clone().sub(new THREE.Vector3(0,12,-14)).normalize());scene.add(beam);
 const video=document.createElement("video");video.muted=video.loop=video.playsInline=true;const img=new Image();let vs="",is="";
 function film(t){t/=1000;const m=current();
  if((m?.video||"")!=vs){vs=m?.video||"";if(vs){video.src=vs;video.play().catch(()=>{})}else video.removeAttribute("src")}
  if((m?.poster||"")!=is){is=m?.poster||"";if(is)img.src=is;else img.removeAttribute("src")}
  if(vs&&video.readyState>1){c.drawImage(video,0,0,640,300);return}
  if(is&&img.complete&&img.width){c.fillStyle="#000";c.fillRect(0,0,640,300);const z=Math.min(640/img.width,300/img.height)*(1+Math.sin(t/4)*.03);c.drawImage(img,320-img.width*z/2,150-img.height*z/2,img.width*z,img.height*z);return}
  c.save();const sky=c.createLinearGradient(0,0,0,210);sky.addColorStop(0,"#1b1a4a");sky.addColorStop(.6,"#c2476b");sky.addColorStop(1,"#ffb45e");c.fillStyle=sky;c.fillRect(0,0,640,300);
  c.shadowColor="#ffd27a";c.shadowBlur=40;c.fillStyle="#ffe3a1";c.beginPath();c.arc(430,185+Math.sin(t/8)*14,44,0,7);c.fill();c.shadowBlur=0;
  const hill=(base,amp,speed,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,300);for(let x=0;x<=640;x+=8){const u=x+t*speed;c.lineTo(x,base+Math.sin(u/70)*amp+Math.sin(u/29)*amp/3)}c.lineTo(640,300);c.fill()};
  hill(175,22,5,"#5b2a5e");hill(198,14,12,"#35204b");
  const sea=c.createLinearGradient(0,210,0,300);sea.addColorStop(0,"#d96a5c");sea.addColorStop(1,"#101035");c.fillStyle=sea;c.fillRect(0,212,640,88);
  c.fillStyle="#ffd99a88";for(let i=0;i<40;i++){const y=216+i*2.1,w=50-i+Math.sin(t*2+i)*14;c.fillRect(430-w/2+Math.sin(t+i*2)*10,y,w,1.2)}
  const x=(t*22)%800-80,y=232+Math.sin(t*1.6)*3;c.fillStyle="#120b1c";c.beginPath();c.moveTo(x,y);c.lineTo(x+90,y);c.lineTo(x+74,y+17);c.lineTo(x+14,y+17);c.fill();c.fillRect(x+44,y-52,3,52);c.beginPath();c.moveTo(x+47,y-52);c.quadraticCurveTo(x+92,y-30,x+47,y-8);c.moveTo(x+43,y-44);c.lineTo(x+12,y-6);c.lineTo(x+43,y-6);c.fill();
  c.strokeStyle="#1a1030";c.lineWidth=2;for(let i=0;i<5;i++){const bx=(t*35+i*47)%720-40,by=70+i*11+Math.sin(t+i)*6,f=Math.sin(t*7+i)*5;c.beginPath();c.moveTo(bx-9,by-f);c.lineTo(bx,by);c.lineTo(bx+9,by-f);c.stroke()}
  c.fillStyle="#fff";c.textAlign="center";c.shadowColor="#000";c.shadowBlur=8;c.font="bold 38px Georgia";c.fillText((m?m.name:"Add your first movie").toUpperCase(),320,58);c.font="14px Arial";c.fillText("NOW SHOWING • MUZAMMIL CINEMA",320,82);c.restore()}
 gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.1;gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
 const studio=new THREE.Scene(),panel=(col,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)};
 studio.background=new THREE.Color(0x120c0a);panel(0xffe2b8,9,8,8,0,12,0);panel(0xffffff,14,2,2,-8,9,6);panel(0xbcd0ff,8,2,9,11,5,5);panel(0xffb066,3,3,10,-12,3,2);panel(0xffb066,3,3,10,12,3,2);panel(0x9fbcff,2.5,14,7,0,4,-12);panel(0xffd9a8,1.2,10,3,0,2,12);
 scene.environment=new THREE.PMREMGenerator(gl).fromScene(studio,.04).texture;
 const key=new THREE.SpotLight(0xffdcb0,.9,0,.95,.8,0);key.position.set(-28,75,5);key.target.position.set(4,0,32);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=20;key.shadow.camera.far=170;key.shadow.bias=-.0004;key.shadow.radius=4;scene.add(key,key.target);
 scene.children.forEach(l=>{if(l.isHemisphereLight)l.intensity=.35});
 const luxe=new Set;scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshStandardMaterial)return;o.receiveShadow=true;m.envMapIntensity=.6;luxe.add(m)});
 states.forEach(o=>{o.castShadow=o.receiveShadow=true;if(o.material.isMeshStandardMaterial){o.material.roughness=.78;o.material.metalness=.05;o.material.envMapIntensity=.9;luxe.add(o.material)}});
 frames.castShadow=true;dark.metalness=.85;dark.roughness=.3;dark.envMapIntensity=1.4;luxe.add(dark);
 const weave=(()=>{const k=document.createElement("canvas");k.width=k.height=64;const g=k.getContext("2d");for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){const v=((x+y)%4?250:170)-Math.random()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,2,2)}const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t})();
 window.hallTexture=on=>{[mats[0],mats[3]].forEach(m=>{m.map=m.bumpMap=on?weave:null;m.bumpScale=.06;m.needsUpdate=true});gl.shadowMap.needsUpdate=true};window.hallTexture(true);
 /* rear wall, stage reflection, light shafts */
 const rear=new THREE.Mesh(new THREE.PlaneGeometry(94,44),new THREE.MeshStandardMaterial({color:0x3a211c,roughness:.8}));rear.position.set(0,21,90);rear.rotation.y=Math.PI;scene.add(rear);
 const port=new THREE.Mesh(new THREE.PlaneGeometry(7,3),new THREE.MeshBasicMaterial({color:0xdfeaff,fog:false}));port.position.set(0,30,89.8);port.rotation.y=Math.PI;scene.add(port);
 const mirrorTex=tex;const mirror=new THREE.Mesh(new THREE.PlaneGeometry(44,20),new THREE.MeshBasicMaterial({map:mirrorTex,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));mirror.rotation.x=Math.PI/2;mirror.position.set(0,.05,1.5);scene.add(mirror);
 const fade=document.createElement("canvas");fade.width=4;fade.height=128;const fg=fade.getContext("2d"),grad=fg.createLinearGradient(0,0,0,128);grad.addColorStop(0,"#fff");grad.addColorStop(1,"#000");fg.fillStyle=grad;fg.fillRect(0,0,4,128);
 const shaft=new THREE.MeshBasicMaterial({color:0xffd2a0,alphaMap:new THREE.CanvasTexture(fade),transparent:true,opacity:.07,depthWrite:false,side:2,blending:THREE.AdditiveBlending});
 for(const x of[-38,38])for(const z of[2,30,58]){const c=new THREE.Mesh(new THREE.ConeGeometry(6,30,24,1,true),shaft);c.position.set(x,21,z);scene.add(c)}
 const fx=makeFX(gl);
 /* wide screen with black masking, audience */
 const crowd=makeCrowd(scene,mesh);let lastTk=new Set();
 screen.scale.set(1.36,1.36,1);screen.position.y=15.6;mirror.scale.set(1.36,1.36,1);mirror.position.z=6;
 scene.traverse(o=>{const g=o.geometry&&o.geometry.parameters;if(!g||!o.isMesh)return;
  if(g.width==46.5){o.scale.set(1.32,1.29,1);o.position.y=15.6;o.material=new THREE.MeshBasicMaterial({color:0x020202,fog:false})}
  if(g.width==9&&g.height==30){o.position.x=Math.sign(o.position.x)*36;o.position.y=15}
  if(g.width==64&&g.height==4){o.scale.x=1.3;o.position.y=33}});
 window.hallEnd=()=>{crowd.leave();redraw(lastTk)};window.hallReset=()=>{crowd.reset();redraw(lastTk)};
 /* photoscanned materials (CC0, Poly Haven), volumetric light, cascaded shadows */
 const loader=new THREE.TextureLoader(),scan=(n,rx,ry)=>{const t=loader.load("/tex/"+n+".jpg");t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||rx);t.anisotropy=8;return t};
 const skinIt=(m,map,n,r,depth)=>{m.map=map;m.normalMap=n;m.roughnessMap=r;m.bumpMap=null;m.normalScale.set(depth,depth);m.needsUpdate=true};
 window.hallTexture=()=>{};[mats[0],mats[3]].forEach(m=>{skinIt(m,scan("seat",2),scan("seat_n",2),scan("seat_r",2),1);m.roughness=1;m.metalness=0});
 dark.normalMap=scan("leather_n",1);dark.roughnessMap=scan("leather_r",1);dark.needsUpdate=true;
 scene.traverse(o=>{const g=o.geometry&&o.geometry.parameters;if(!g||!o.isMesh||!o.material.isMeshStandardMaterial)return;
  if(g.width==150)skinIt(o.material,scan("carpet",30,34),scan("carpet_n",30,34),null,1.2);
  if((g.width==100&&Math.abs(Math.abs(o.position.x)-45.7)<.1)||g.width==94){o.material=o.material.clone();o.material.color.set(0xd4b094);skinIt(o.material,scan("wood",6,2),scan("wood_n",6,2),null,.3);o.material.roughness=.55}});
 const volume=(apex,to,len,rad,strength,color)=>{const axis=to.clone().sub(apex).normalize(),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,
   uniforms:{apex:{value:apex},axis:{value:axis},len:{value:len},rad:{value:rad},k:{value:strength},col:{value:new THREE.Color(color)},time:{value:0}},
   vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
   fragmentShader:`varying vec3 w;uniform vec3 apex,axis,col;uniform float len,rad,k,time;
   void main(){vec3 rd=normalize(w-cameraPosition),c=apex+axis*len*.5,oc=cameraPosition-c;float R=length(vec2(len*.5,rad)),b=dot(oc,rd),h=b*b-dot(oc,oc)+R*R;if(h<0.)discard;h=sqrt(h);
   float t0=max(0.,-b-h),t1=min(length(w-cameraPosition),-b+h),st=max(0.,t1-t0)/24.,sum=0.;
   for(int i=0;i<24;i++){vec3 p=cameraPosition+rd*(t0+st*(float(i)+.5)),q=p-apex;float d=dot(q,axis);if(d<0.||d>len)continue;float r=length(q-axis*d)/(rad*d/len+.3);
    float dust=.8+.2*sin(p.x*.9+time)*sin(p.y*1.1-time*.7)*sin(p.z*.8+time*.5);sum+=max(0.,1.-r*r)*(1.-.7*d/len)*dust*st;}
   gl_FragColor=vec4(col,clamp(sum*k,0.,.5));}`});
  const cone=new THREE.Mesh(new THREE.ConeGeometry(rad,len,24,1,false),m);cone.position.copy(apex).addScaledVector(axis,len/2);cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),axis);scene.add(cone);return m};
 scene.children.filter(o=>o.isMesh&&o.material===shaft).forEach(o=>scene.remove(o));beam.visible=false;
 const vols=[volume(new THREE.Vector3(0,30,89),new THREE.Vector3(0,15.6,-14),103,15,.006,0xcfe0ff)];
 for(const x of[-38,38])for(const z of[2,30,58])vols.push(volume(new THREE.Vector3(x,36,z),new THREE.Vector3(x,0,z),34,7,.065,0xffd2a0));
 scene.remove(key,lamp);gl.shadowMap.autoUpdate=true;
 const csm=new CSM({camera:cam,parent:scene,cascades:3,shadowMapSize:1024,maxFar:220,mode:"practical",lightDirection:new THREE.Vector3(.35,-1,.45).normalize(),lightIntensity:.3});
 csm.lights.forEach(l=>{l.color.set(0xffe0bc);l.shadow.bias=-.0004;l.shadow.normalBias=.04});
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){csm.setupMaterial(o.material);o.receiveShadow=true;if(o.isInstancedMesh)o.castShadow=true}});
 let lens="";const cascade=t=>{const now=[cam.fov,cam.aspect,cam.near].join();if(now!=lens){lens=now;csm.updateFrustums()}csm.update(cam.matrixWorld);csm.lights.forEach(l=>l.intensity=.3*(1-.9*dim));vols.forEach(m=>m.uniforms.time.value=t/1000)};
 window.hallIntro=()=>{pos.set(0,95,200);look.set(0,10,0)};
 const solid=screen.material,hole=new THREE.MeshBasicMaterial({color:0,opacity:0,blending:THREE.NoBlending,fog:false});
 const paint={};scene.traverse(o=>{const m=o.material;if(m&&m.color&&!mats.includes(m)&&m!==solid){const h=m.color.getHex();(paint[h]=paint[h]||new Set).add(m)}});
 const sp=new THREE.BufferGeometry(),pts=[];for(let i=0;i<350;i++)pts.push(Math.random()*90-45,34+Math.random()*10,Math.random()*85-12);sp.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(sp,new THREE.PointsMaterial({color:0xffd9a0,size:.2})));
 let dim=0,dimTo=0,shown=-1,base=[],drawn=0,prev=0;let pulseSeats=()=>{};
 const lights=scene.children.filter(o=>o.isLight).map(l=>[l,l.intensity]),grab=()=>{base=[...new Set(Object.values(paint).flatMap(x=>[...x]))].filter(m=>m!==beam.material).map(m=>[m,m.color.clone()]);shown=-1};
 function shade(dt){dim+=(dimTo-dim)*(1-Math.exp(-dt*2.5));if(Math.abs(dim-shown)<.002)return;shown=dim;lights.forEach(([l,v])=>l.intensity=v*(1-.9*dim));base.forEach(([m,c])=>m.color.copy(c).multiplyScalar(1-.9*dim));luxe.forEach(m=>m.envMapIntensity=(m===dark?1.4:.7)*(1-.85*dim));scene.background.setHex(0x070606).multiplyScalar(1-.8*dim)}
 window.hallDark=on=>{dimTo=on?1:0;document.body.classList.toggle("cinema",on)};
 window.hallShot=v=>{shot=v;since=performance.now();seatView=null};
 let shot="",since=0;
 window.hallTheme=t=>{if(base.length)base.forEach(([m,c])=>m.color.copy(c));const seatc={classic:0x8c2630,leather:0x80502f,light:0x8c2630,studio:0x45454f}[t];
  scene.background.set(0x070606);scene.fog.color.set(0x070606);[[0x3b1620,0x2b1c1b],[0x2a1d21,0x241a19],[0xff5500,0xffb45c]].forEach(([k,c])=>paint[k]?.forEach(m=>m.color.set(c)));mats[0].color.set(seatc);
  for(let x=0;x<256;x++){const w=Math.sin(x/256*Math.PI*24)+.35*Math.sin(x/256*Math.PI*62);d2.fillStyle=`hsl(354,68%,${14+9*w}%)`;d2.fillRect(x,0,1,4)}curtain.map.needsUpdate=true;grab()};
 window.hallFront=()=>{seatView=null;yaw=0;pitch=.22;dist=72;shot="";$("shot").value=""};
 window.hallSound=()=>{if(!video.getAttribute("src"))return false;video.muted=false;video.currentTime=0;video.play();return true};
 window.hallMute=()=>video.muted=true;
 function place(){const el2=$("onscreen");screen.material=el2?hole:solid;if(!el2)return;const away=cam.getWorldDirection(new THREE.Vector3()).z>-.35;el2.style.visibility=away?"hidden":"";if(away){screen.material=solid;return}
  const p=[[-30,29.2],[30,29.2],[30,2],[-30,2]].map(([x,y])=>{const v=new THREE.Vector3(x,y,-14).project(cam);return[(v.x+1)/2*box.clientWidth,(1-v.y)/2*box.clientHeight]});
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p,dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den,W=960,H=436;
  el2.style.transform=`matrix3d(${(x1-x0+g*x1)/W},${(y1-y0+g*y1)/W},0,${g/W},${(x3-x0+h*x3)/H},${(y3-y0+h*y3)/H},0,${h/H},0,0,1,0,${x0},${y0},0,1)`}
 const pcam=new THREE.PerspectiveCamera(65,1.6,.1,500),pos=new THREE.Vector3(0,45,75),look=new THREE.Vector3(0,5,8),wp=new THREE.Vector3(),wl=new THREE.Vector3();let seatView=null;
 const eyeAt=(id,v)=>v.copy(mesh[id].position).add(new THREE.Vector3(0,1.7,0));
 let lx=0,ly=0;goSeat=id=>{seatView=id;if(!id)return;const p=mesh[id].position,dx=-p.x,dz=-14-p.z;lx=Math.atan2(dx,-dz);ly=Math.atan2(11-p.y-1.7,Math.hypot(dx,dz))};
 let yaw=0,pitch=.24,dist=76,down=null,moved=0;const el=gl.domElement;
 el.onpointerdown=e=>{shot="";$("shot").value="";down=[e.clientX,e.clientY];moved=0;el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!down)return;const x=e.clientX-down[0],y=e.clientY-down[1];moved+=Math.abs(x)+Math.abs(y);if(seatView){lx-=x*.008;ly=Math.max(-1.2,Math.min(1.2,ly+y*.006));down=[e.clientX,e.clientY];return}yaw=Math.max(-1,Math.min(1,yaw-x*.005));pitch=Math.max(.12,Math.min(1.3,pitch+y*.005));down=[e.clientX,e.clientY]};
 el.onpointerup=e=>{const was=down;down=null;if(!was||moved>6)return;const b=el.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);const hit=ray.intersectObjects(list)[0];if(hit)toggle(hit.object.userData.id)};
 el.onwheel=e=>{e.preventDefault();dist=Math.max(26,Math.min(105,dist+e.deltaY*.03))};
 (function loop(t=0){requestAnimationFrame(loop);const w=box.clientWidth,h=box.clientHeight,dt=Math.min(.05,(t-prev)/1000);prev=t;if(!w)return;
  if(el.width!=Math.floor(w*gl.getPixelRatio())||el.height!=Math.floor(h*gl.getPixelRatio())){gl.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
  if(seatView){eyeAt(seatView,wp);wl.set(wp.x+Math.sin(lx)*Math.cos(ly)*20,wp.y+Math.sin(ly)*20,wp.z-Math.cos(lx)*Math.cos(ly)*20)}else{wp.set(Math.sin(yaw)*Math.cos(pitch)*dist,6+Math.sin(pitch)*dist,18+Math.cos(yaw)*Math.cos(pitch)*dist);wl.set(0,6,22)}
  if(shot&&!seatView){const a=(t-since)/1000,e=.5-.5*Math.cos(Math.min(1,a/9)*Math.PI);wl.set(0,9,0);
   if(shot=="orbit"){const q=Math.sin(a*.22)*.7;wp.set(Math.sin(q)*68,30,14+Math.cos(q)*68)}
   else if(shot=="dolly")wp.set(0,26-12*e,98-72*e);
   else if(shot=="crane")wp.set(0,8+38*e,66+20*e);
   else wp.set(-34+68*e,18,52)}
  const fov=seatView?80:(cam.aspect<1.5?Math.min(80,82.5/cam.aspect):55);if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}
  const k=1-Math.exp(-dt*(t<2000?1:3.2));pos.lerp(wp,k);look.lerp(wl,k);cam.position.copy(pos);cam.lookAt(look);
  pulseSeats(t);shade(dt);crowd.update(dt);
  if(t-drawn>32){film(t);tex.needsUpdate=true;drawn=t}gl.setScissorTest(false);gl.setViewport(0,0,w,h);cam.updateMatrixWorld();cascade(t);place();fx(scene,cam);
  const last=[...sel].pop(),show=false;$("pip").style.display=show?"block":"none";
  if(show){const pw=w*.34,ph=h*.32;eyeAt(last,pcam.position);pcam.lookAt(0,11,-14);pcam.aspect=pw/ph;pcam.updateProjectionMatrix();$("pip").textContent="Seat "+last+" view";
   gl.setScissorTest(true);gl.setScissor(w-pw-10,10,pw,ph);gl.setViewport(w-pw-10,10,pw,ph);gl.render(scene,pcam)}
 })();
 let picks=[];const dummy=new THREE.Object3D();
 pulseSeats=t=>{const k=1+Math.sin(t/220)*.1;picks.forEach(([id,i])=>{dummy.position.copy(mesh[id].position);dummy.rotation.copy(mesh[id].rotation);dummy.scale.setScalar(k);dummy.updateMatrix();states[2].setMatrixAt(i,dummy.matrix)});states[2].instanceMatrix.needsUpdate=true};
 redraw=tk=>{lastTk=tk;crowd.set(tk);if(crowd.left)tk=new Set();states.forEach(m=>m.count=0);picks=[];for(const id in mesh){const k=tk.has(id)?1:sel.has(id)?2:isVip(id)?3:0,m=states[k];if(k==2)picks.push([id,m.count]);m.setMatrixAt(m.count++,mesh[id].matrix)}states.forEach(m=>m.instanceMatrix.needsUpdate=true);gl.shadowMap.needsUpdate=true};

 window.hallTheme("studio");window.hallCanvas=gl.domElement;
}
