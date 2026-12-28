/* Bloom and colour grading for the 3D hall */
function makeFX(gl){
 const T=THREE,RT=gl.capabilities.isWebGL2?T.WebGLMultisampleRenderTarget:T.WebGLRenderTarget;
 const full=new RT(4,4),a=new T.WebGLRenderTarget(4,4),b=a.clone(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));scene.add(quad);
 const mat=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
 const bright=mat('uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;gl_FragColor=vec4(c*smoothstep(.78,1.15,max(c.r,max(c.g,c.b))),1.);}',{t:{value:null}});
 const blur=mat('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;for(int i=1;i<5;i++){float w=i==1?.195:i==2?.122:i==3?.054:.016;c+=(texture2D(t,v+d*float(i)).rgb+texture2D(t,v-d*float(i)).rgb)*w;}gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
 const mix=mat('uniform sampler2D t,g;void main(){vec4 s=texture2D(t,v);vec3 c=s.rgb+texture2D(g,v).rgb*.45;c=(c-.5)*1.08+.5;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.12);c*=mix(vec3(.94,.98,1.08),vec3(1.06,1.,.93),smoothstep(.1,.8,l));c*=1.-.45*smoothstep(.35,.85,distance(v,vec2(.5)));gl_FragColor=vec4(c*s.a,s.a);}',{t:{value:null},g:{value:null}});
 const size=new T.Vector2();let W=0,H=0;
 const pass=(m,target)=>{quad.material=m;gl.setRenderTarget(target);gl.render(scene,cam)};
 return(world,view)=>{gl.getDrawingBufferSize(size);if(size.x!=W||size.y!=H){W=size.x;H=size.y;full.setSize(W,H);a.setSize(W>>2,H>>2);b.setSize(W>>2,H>>2)}
  if(view.near<1){view.near=1;view.updateProjectionMatrix()}
  gl.setRenderTarget(full);gl.render(world,view);bright.uniforms.t.value=full.texture;pass(bright,a);
  for(const s of[1,2]){blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(s/(W>>2),0);pass(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.d.value.set(0,s/(H>>2));pass(blur,a)}
  mix.uniforms.t.value=full.texture;mix.uniforms.g.value=a.texture;pass(mix,null)}
}
