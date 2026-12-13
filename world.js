/* A hand-built glass letter, ribbon tails and a double helix of light. */
window.createWorld = function(canvas) {
  const T=window.THREE, V=T.Vector3, PI=Math.PI, tau=2*PI
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.1,65)
  const height=5.2
  camera.position.z=height/2/Math.tan(35*PI/360)
  const clock={value:0}, show={value:1}, spring={value:0}, wheel={value:0}, ratio={value:1}, tide={value:0}
  const glass=new T.ShaderMaterial({
    uniforms:{time:clock,fade:show},transparent:true,side:T.DoubleSide,
    vertexShader:`
      varying vec3 n,v,p;
      void main(){
        vec4 point=vec4(position,1.);
        vec3 nl=normal;
        #ifdef USE_INSTANCING
          point=instanceMatrix*point;
          nl=mat3(instanceMatrix)*nl;
        #endif
        vec4 pos=modelViewMatrix*point;
        n=normalize(normalMatrix*nl); v=-pos.xyz; p=position;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 n,v,p;
      uniform float time,fade;
      float band(float x,float center,float w){return 1.-smoothstep(0.,w,abs(x-center));}
      vec3 env(vec3 r){
        float a=atan(r.z,r.x)+time*.12, b=r.y;
        float z=sin(3.*a+2.*b+.8*cos(b*5.));
        vec3 hue=.55+.43*cos(vec3(0.,2.1,4.2)+a*2.+b*6.+p.y*2.);
        vec3 c=mix(vec3(.06,.115,.17),vec3(.43,.24,.54),.5+.5*sin(a*4.+b*5.));
        c+=.10*hue+.35*vec3(.45,.81,.73)*smoothstep(.3,.91,b);
        c+=vec3(.95,.96,1.)*(.74*band(z,.82,.23)+.67*band(b,.9,.12));
        c+=vec3(1.,.81,.58)*band(r.x+.52*b,.32,.12)*.85;
        c+=vec3(.59,1.,.92)*.6*band(z,-.55,.27);
        c+=vec3(1.,.8,1.)*band(b+.4*cos(a*4.),-.57,.035);
        return c;
      }
      void main(){
        vec3 N=normalize(n),V=normalize(v); if(dot(N,V)<0.)N=-N;
        float f=max(0.,1.-dot(N,V));
        vec3 R=reflect(-V,N);
        vec3 color=env(R);
        vec3 disp=.53+.47*cos(vec3(.15,2.25,4.55)+f*9.+N.y*2.-p.x*3.-p.y*3.+time*.43);
        vec3 glassBase=mix(vec3(.13,.22,.32),vec3(.71,.54,.84),.5+.5*sin(3.*p.y-2.*p.x+time*.24));
        vec3 light=mix(glassBase*(disp*.48+.54),color,.49+.48*f);
        light+=.13*disp+.39*disp*band(f,.54,.25);
        light+=pow(f,4.)*vec3(1.55,1.8,1.9)+band(f,.32,.046)*(.3+.35*disp);
        float flash=pow(max(0.,dot(R,normalize(vec3(-.6,.74,.24)))),42.);
        light+=flash*2.5;
        gl_FragColor=vec4(light,fade*min(.995,.76+f*.36+flash*.3));
      }`
  })
  // Sweep a round-bevelled rectangular cross section around an arbitrary path.
  function ribbon(points,width,depth,closed=false,taper=false,twist=0){
    const curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)),closed,'centripetal'), verts=[],indices=[]
    const segments=closed?(points.length>20?128:84):(taper?60:12), sides=18
    for(let i=0;i<=segments;i++){
      const u=i/segments, c=curve.getPointAt(u), axis=curve.getTangentAt(u)
      const right=new V(-axis.y,axis.x,0).normalize().applyAxisAngle(axis,twist*u)
      const front=new V().crossVectors(axis,right).normalize()
      const k=taper?Math.max(.015,Math.pow(1.-u,.88)):1
      const flat=x=>Math.sign(x)*Math.pow(Math.abs(x),taper?.92:.56)
      for(let j=0;j<sides;j++){
        const a=tau*j/sides
        const pt=c.clone().addScaledVector(right,k*width*flat(Math.cos(a))).addScaledVector(front,k*depth*flat(Math.sin(a)))
        verts.push(pt.x,pt.y,pt.z)
        if(i<segments){
          const l=i*sides+j,r=i*sides+(j+1)%sides
          indices.push(l,r,l+sides,r,r+sides,l+sides)
        }
      }
    }
    if(!closed){
      const off=segments*sides
      for(let j=1;j<sides-1;j++) indices.push(0,j+1,j,off,off+j,off+j+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    g.setIndex(indices);g.computeVertexNormals()
    return new T.Mesh(g,glass)
  }
  const emblem=new T.Group(), logo=new T.Group()
  scene.add(emblem);emblem.add(logo)
  const ring=Array.from({length:48},(_,i)=>[.91*Math.cos(tau*i/48),.91*Math.sin(tau*i/48),0])
  logo.add(ribbon(ring,.068,.108,true))
  // A separate fine inner bevel catches a thin edge highlight.
  logo.add(ribbon(ring.map(([x,y])=>[x*.918,y*.918,.058]),.009,.017,true))
  const p=[[.02,.47,.03],[.218,.464,.03],[.379,.31,.03],[.382,.098,.03],[.21,-.078,.03],[-.215,-.078,.03],[-.267,-.018,.03],[-.262,.324,.03],[-.11,.464,.03]]
  const letter=new T.Group()
  letter.add(ribbon(p,.084,.123,true))
  letter.add(ribbon([[-.265,.12,.03],[-.265,-.072,.03],[-.265,-.29,.03],[-.265,-.53,.03]],.084,.123))
  letter.rotation.z=-.165;letter.position.x=.025;logo.add(letter)
  const tails=new T.Group()
  const thread=glass.clone()
  thread.uniforms=glass.uniforms
  thread.fragmentShader=glass.fragmentShader.replace('fade*min(.995','fade*(.09+.91*smoothstep(-2.14,-1.26,p.y))*min(.995')
  for(let i of [-1,1]){
    const arc=[[.84,-.346,0],[.63,-.74,.016],[.19,-1.28,.072],[-.28,-1.92,.17],[-.53,-2.51,.12],[-.32,-3.08,-.01],[.52,-3.86,-.09],[1.55,-4.8,-.28]]
    const strand=ribbon(arc.map(([x,y,z])=>[x*i,y,z*i]),.037,.039,false,true,2.7)
    strand.material=thread;tails.add(strand)
  }
  emblem.add(tails)
  let seed=4388
  function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  
  const bead=new T.SphereGeometry(1,10,7)
  const petalMaterial=glass.clone()
  petalMaterial.uniforms.time=clock;petalMaterial.uniforms.fade={value:0}
  petalMaterial.forceSinglePass=true
  const gems=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),petalMaterial,112)
  const droplets=new T.InstancedMesh(bead,glass,12)
  const dummy=new T.Object3D()
  for(const item of [gems,droplets]){item.frustumCulled=false;scene.add(item)}
  const seeds=Array.from({length:136},()=>[rng(),rng(),rng(),rng(),rng()])
  function dust(N,galaxy){
    const g=new T.BufferGeometry(),pos=[],colors=[]
    for(let i=0;i<N;i++){
      pos.push(rng(),rng(),rng()); colors.push(rng(),rng(),rng())
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('randoms',new T.Float32BufferAttribute(colors,3))
    const m=new T.ShaderMaterial({uniforms:{time:clock,turn:wheel,dpr:ratio,fold:spring,up:tide,galaxy:{value:galaxy?1:0}},
      vertexShader:`
        uniform float time,dpr,fold,up,turn,galaxy;
        attribute vec3 randoms;
        varying vec3 tint;
        varying float alpha,spark;
        void main(){
          float t=time, a=position.x, b=position.y, c=position.z;
          vec3 p;
          float size;
          if(galaxy<.5){
            float h=fract(a+t*(.018+randoms.z*.022));
            float orbit=6.28318*b+sin(6.*h+t*.2)+t*.13;
            float rad=.32+pow(c,2.)*2.4+.47*sin(h*9.+t*.38);
            p=vec3(cos(orbit)*rad, h*5.4-3., sin(orbit)*rad);
            if(randoms.x>.89)p.x*=2.8;
            p.x+=.25*sin(h*8.+t*.21);
            p.y+=sin(b*46.+t*.36)*.14;
            float shimmer=pow(.5+.5*cos(c*600.+t*(1.1+5.*b)),3.);
            tint=mix(vec3(1.,.64,.29),vec3(1.,.96,.79),b);
            if(c>.78)tint=vec3(.67,.89,1.);
            size=(.9+randoms.y*1.9+pow(randoms.z,18.)*6.)*(.74+.65*shimmer);
            alpha=(.22+.9*shimmer)*smoothstep(0.,.16,h)*(1.-smoothstep(.67,1.,h))*(1.-fold*.88);
            alpha*=.6+.92*(1.-smoothstep(.24,.85,h));
            p*=1.+up*1.3;
          } else{
            float y=fract(a+t*.024+turn*.11)*8.-4.;
            float angle= y*1.87+turn*1.95+t*.29+step(.5,b)*3.14159+randoms.x*1.5;
            float radius=.83+.5*sin(y*1.7-t*.55)+.98*c*c+randoms.z*.36;
            p=vec3(cos(angle)*radius,y+sin(b*34.)*.22,sin(angle)*radius);
            p.x+=sin(3.*y+randoms.z+t*.3)*.2+(randoms.x-.5)*.22;
            tint=.58+.42*cos(vec3(.7,2.7,4.8)+y*1.65+turn*.72+randoms.z*1.5);
            tint+=vec3(.1,.05,.24);
            alpha=fold*(.53+.53*sin(a*120.+t))*(1.3-c*.8);
            size=1.1+2.6*randoms.y+pow(b,21.)*4.;
          }
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_PointSize=max(1.,dpr*size*8./-mv.z);
          gl_Position=projectionMatrix*mv;
          spark=randoms.z;
        }`,
      fragmentShader:`varying vec3 tint;varying float alpha,spark;
        void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
          float light=1.-smoothstep(0.,.49,d);
          if(spark>.92) light=pow(light,3.)+.19*light;
          gl_FragColor=vec4(tint,light*max(0.,alpha));
        }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
    const mesh=new T.Points(g,m);mesh.frustumCulled=false;scene.add(mesh);return mesh
  }
  glass.forceSinglePass=true;thread.forceSinglePass=true;
  const particles=dust(1250,false),nebula=dust(47000,true)
  // A crown of glass and fine spun wire, with a suspended knot of light.
  // All of its parts use the same perspective camera as the garden and the helix.
  const chamber=new T.Group(), lens=new T.Group(), spool=new T.Group()
  scene.add(chamber);chamber.add(lens,spool)
  const luminous={value:0}, mineral=glass.clone()
  mineral.uniforms={time:clock,fade:luminous}
  mineral.forceSinglePass=true
  mineral.fragmentShader=glass.fragmentShader.replace('vec4(light,fade','vec4(light*vec3(.62,1.,.93)+vec3(.025,.13,.09),fade')
  const glimmer=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    uniforms:{time:clock,fade:luminous},vertexShader:`
    varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 P;uniform float time,fade;void main(){
      float c=.48+.36*cos(7.*P.x+P.y+time)+.16*sin(P.z*8.+time);
      gl_FragColor=vec4(mix(vec3(.33,.9,.83),vec3(.96,1.,.92),c),fade*(.24+.5*c));}`
  })
  // Batch the fine wire curves, including the leads that trail out of frame.
  const lines=[],faces=[]
  function cable(fn,r=.005,n=64){
    const off=lines.length/3
    for(let i=0;i<=n;i++){
      const u=i/n,pt=fn(u),v=fn(u+.0001).sub(pt).normalize()
      const side=new V().crossVectors(v,Math.abs(v.z)<.9?new V(0,0,1):new V(1,0,0)).normalize().multiplyScalar(r)
      const cross=new V().crossVectors(v,side)
      for(const shift of [side,cross,side.clone().negate(),cross.clone().negate()])lines.push(pt.x+shift.x,pt.y+shift.y,pt.z+shift.z)
      if(i<n)for(let k=0;k<4;k++){
        const a=off+i*4+k,b=off+i*4+(k+1)%4
        faces.push(a,b,b+4,a,b+4,a+4)
      }
    }
  }
  for(const s of [-1,1]){
    for(const [h,r,b] of [[1.44,1.43,.046],[1.54,1.56,.021],[1.69,1.32,.075],[1.91,1.09,.019]]){
      const rim=new T.Mesh(new T.TorusGeometry(r,b,10,96),mineral)
      rim.rotation.x=PI*.5;rim.position.y=s*h;lens.add(rim)
      cable(u=>new V(Math.cos(tau*u)*r,s*(h-b*.88),Math.sin(tau*u)*r),.009,118)
    }
    for(let i=0;i<42;i++){
      const a=tau*i/42
      cable(u=>new V(Math.cos(a)*(.55+.9*u),s*(1.43+.45*(1-u)**2),Math.sin(a)*(.55+.9*u)),.0038,14)
    }
    for(let i=0;i<9;i++){
      const a=tau*i/9+s*.1
      cable(u=>{
        const theta=a+.64*u,rad=1.46+u*2.6
        return new V(Math.cos(theta)*rad,s*(1.53-(.5+.09*i)*Math.sin(u*PI)+1.5*u**3),Math.sin(theta)*rad)
      },.0038,50)
    }
  }
  for(let i=0;i<13;i++){
    const a=tau*i/13
    if(Math.sin(a)>.19)continue
    cable(u=>new V(Math.cos(a+.03*Math.sin(u*tau))*1.42,2.91*(u-.5),Math.sin(a)*1.42),.006,44)
  }
  const frame=new T.BufferGeometry()
  frame.setAttribute('position',new T.Float32BufferAttribute(lines,3));frame.setIndex(faces)
  lens.add(new T.Mesh(frame,glimmer))
  const knotGeo=new T.BufferGeometry(),knots=[]
  for(let i=0;i<24500;i++)knots.push(rng(),rng(),rng())
  knotGeo.setAttribute('position',new T.Float32BufferAttribute(knots,3))
  const knot=new T.Points(knotGeo,new T.ShaderMaterial({
    uniforms:{time:clock,fade:luminous,dpr:ratio},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float time,dpr,fade;varying vec3 C;varying float A;
     void main(){
      float p=position.x*6.2831853,q=position.y*6.2831853,w=position.z;
      float a=p*2.,b=p*3.+time*.32;
      float fil=.083+.041*sin(p*6.+time)+.064*w*w;
      float r=.69+.27*cos(b)+fil*cos(q+4.*p);
      vec3 v=vec3(r*cos(a),r*sin(a),.42*sin(b)+fil*sin(q+4.*p));
      v*=.99+.035*cos(time+p*3.);
      C=mix(vec3(1.,.16,.08),vec3(.98,.84,.36),smoothstep(-.72,.4,v.y));
      C=mix(C,vec3(.16,.96,1.),smoothstep(-.4,.2,v.z+.4*v.x));
      if(w>.935){
        v=vec3(sin(q+time*.07)*1.38,fract(position.x+time*.051)*3.2-1.6,cos(q+time*.07)*1.38);
        C=vec3(.52,.92,.85);
      }
      A=fade*(.61+.36*sin(p*19.+time*1.4+q));
      vec4 pos=modelViewMatrix*vec4(v,1.);
      gl_Position=projectionMatrix*pos;gl_PointSize=dpr*(1.8+3.1*w*w)*8./-pos.z;
     }`,
    fragmentShader:`varying vec3 C;varying float A;void main(){
       float p=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(C,A*p*p*1.46);}`
  }))
  knot.frustumCulled=false;spool.add(knot)
  // Small light trails preserve depth cues during the glide into and out of the garden.
  const haloGeo=new T.BufferGeometry(),field=[]
  for(let i=0;i<6400;i++)field.push(rng(),rng(),rng())
  haloGeo.setAttribute('position',new T.Float32BufferAttribute(field,3))
  const path={value:0},hush={value:0},awake={value:0}
  const pollen=new T.Points(haloGeo,new T.ShaderMaterial({
    uniforms:{time:clock,fly:path,flash:tide,bright:awake,dpr:ratio,fold:spring,turn:wheel,lab:hush},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float time,fly,flash,bright,dpr,fold,turn,lab; varying vec3 C;varying float A;
    void main(){
      float a=position.x,b=position.y,c=position.z,u=6.28318*b;
      float h=fract(a+time*.014+fly*.65+turn*.035);
      float angle=u+sin(h*6.+time*.28)+fly*1.5;
      float r=.56+c*c*3.6+.34*sin(angle*3.+h*6.-time*.4);
      vec3 v=vec3(cos(angle)*r,(h-.5)*6.8,sin(angle)*r+1.);
      v.z+=flash*2.4;
      v.x+=.3*sin(3.*v.y+time*.17);
      if(fold>.001){
        float k=1.85*(h*8.-4.)+turn*1.95+time*.29+step(.5,b)*3.14159;
        float rad=1.36+.56*sin(h*13.6-6.8-time*.55)+.84*c;
        vec3 ring=vec3(cos(k+u*.36)*rad,(h-.5)*7.9+sin(u*4.)*.21,sin(k+u*.36)*rad);
        v=mix(v,ring,fold);
      }
      vec4 mv=modelViewMatrix*vec4(v,1.);
      float depth=clamp(8./-mv.z,.6,3.);
      float dust=pow(fract(a*523.3),10.);
      C=mix(vec3(1.,.63,.23),vec3(.92,1.,.84),b);
      C=mix(C,vec3(.28,.91,.85),lab);
      C=mix(C,.54+.46*cos(vec3(.36,2.74,4.96)+v.y*1.65+turn*.72+c),fold);
      float spark=.59+.41*sin(a*249.+time*(1.+c*2.));
      A=(.16+.84*bright)*spark*(.34+.58*dust)*smoothstep(.0,.12,h)*(1.-smoothstep(.86,1.,h));
      float size=1.8+5.*dust;
      if(c>.82){
        size=(17.+46.*dust)*(1.+flash*.5);A*=.095+.24*fold+.35*flash;
      }
      gl_PointSize=clamp(size*dpr*depth,1.,78.);
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`varying vec3 C;varying float A; void main(){
      float f=max(0.,1.-2.*length(gl_PointCoord-.5)); gl_FragColor=vec4(C,A*f*f);}`
  }))
  pollen.frustumCulled=false;scene.add(pollen)

  let aspect=1,mobile=false,quality=1,slow=0,elapsed=0,frames=0,limit=1
  function resize(w,h){
    aspect=w/h;mobile=w<=740 || aspect<.87
    limit=Math.min(window.devicePixelRatio||1,Math.sqrt((mobile?650000:1150000)/(w*h)),1.55)
    ratio.value=quality*limit
    renderer.setPixelRatio(ratio.value);renderer.setSize(w,h,false)
    camera.aspect=aspect;camera.updateProjectionMatrix()
  }
  function paint({t,x,y,spin,about,work,exit,step,burst,returning=0,roll=0,quiet,dt=0,explore=0,orbit=0,tilt=0}){
    // Scale the drawing buffer only after sustained GPU pressure. DOM type stays crisp.
    if(!quiet && dt>0){
      frames++;elapsed+=dt
      if(elapsed>1.45){
        const rate=frames/elapsed
        slow=rate<39?slow+1:0
        if(slow>=2 && quality>.67){
          quality=Math.max(.66,quality*.8)
          ratio.value=quality*limit
          renderer.setPixelRatio(ratio.value)
          slow=0
        }
        elapsed=0;frames=0
      }
    }
    const bio=about-work,atHome=1-about+returning,active=work-exit,study=exit-returning
    const opening=quiet?0:Math.max(0,1-t/1.3)
    const enter=Math.sin(PI*work),leave=Math.sin(PI*exit),homebound=Math.sin(PI*returning)
    const dive=burst*.91+enter*.32+leave*.38+.82*homebound
    camera.position.set(x*.14+Math.sin(step*1.13)*active*.15,y*.09,height/2/Math.tan(35*PI/360)-dive)
    camera.rotation.z=quiet?0:burst*.065-enter*.08+leave*.092-homebound*.061
    clock.value=t;spring.value=active;wheel.value=step;tide.value=burst
    path.value=about+work+exit+returning
    awake.value=quiet?.18:Math.min(1,.23*atHome+burst+.85*enter+.54*active+.88*leave+homebound)
    hush.value=study
    pollen.visible=about>.001
    luminous.value=study
    chamber.visible=study>.001
    if(chamber.visible){
      const fit=mobile?Math.min(.89,aspect*1.37):1.04
      chamber.scale.setScalar(fit*(.84+.16*study))
      chamber.position.set(0,(exit+returning-1)*5.4+.08*Math.sin(t*.87),-.3)
      lens.rotation.set(.12+.33*(1-exit)-.43*returning-.12*y,.26*Math.sin(t*.25)+roll*.12,-.08+.1*x+.04*Math.sin(t*.38))
      spool.rotation.set(.33*Math.sin(t*.57)-y*.45,roll+t*.36+x*.6+exit*PI,-.39+t*.18)
    }
    show.value=atHome+bio*(mobile?.17:.48)+.21*enter
    const sc=(mobile?Math.min(.71,aspect*1.32):1.01)
    const scale=sc*(.89+bio*.69+burst*.83+returning*.17-opening*.13)
    emblem.position.set((mobile?0:returning*.17*aspect*height)+x*.17+.19*burst,
       .63-bio*.67+Math.sin(t*.82)*.058+y*.085+4.3*work*(1-exit)-3.3*study,0)
    emblem.scale.setScalar(scale)
    emblem.rotation.set(.13+.085*Math.sin(t*.43)+y*.26-.38*burst, .06+.31*Math.sin(t*.66)+spin+x*.5+about*tau+work*PI+returning*PI-opening**3*.64,.035*Math.cos(t*.7)+x*.075)
    logo.rotation.z=returning*.12
    tails.visible=atHome>.02||enter>.12
    emblem.visible=show.value>.01
    particles.position.set(emblem.position.x+x*.14,y*.16-.12,0)
    particles.visible=active<.985 && about>.03 && study<.78 && returning<.99
    nebula.visible=active>.005
    gems.visible=nebula.visible
    petalMaterial.uniforms.fade.value=active*(mobile?.54:.73)
    if(gems.visible){
      const zone=(work+exit-1)
      nebula.position.set(.17*Math.sin(t*.27+step*.87),zone*4.86,.28+.34*Math.sin(step+.04*t))
      nebula.scale.setScalar(1+.22*(enter+leave))
      nebula.rotation.set(tilt*explore,orbit*explore+.22*enter-.28*leave,.07*Math.sin(step+t*.23))
      gems.position.copy(nebula.position)
      gems.scale.copy(nebula.scale)
      gems.rotation.copy(nebula.rotation)
      for(let i=0;i<gems.count;i++){
        const [a,b,c,d,e]=seeds[i+24], h=((a+t*.028+step*.155)%1+1)%1*8-4
        const angle=3.4*h+step*1.02+t*.27+b*2.7, r=(.22+c*c*.85)*(.82+.22*Math.sin(step+h))
        dummy.position.set(Math.sin(angle)*r,h,Math.cos(angle)*r)
        dummy.rotation.set(t*.27+c*9,h+t*.43,b*11+step*.69)
        const w=(.021+e*e*.147)*(mobile?.65:1)
        dummy.scale.set(w,w*(1.1+2.2*d),w*.59)
        dummy.updateMatrix();gems.setMatrixAt(i,dummy.matrix)
      }
      gems.instanceMatrix.needsUpdate=true
    }
    droplets.visible=emblem.visible && quality>.7
    if(droplets.visible){
      for(let i=0;i<droplets.count;i++){
        const [a,b,c,d,e]=seeds[i], ang=a*tau+t*(.04+.075*b)+spin*.3
        const radius=sc*(1.1+1.55*c)
        dummy.position.set(emblem.position.x+Math.cos(ang)*radius,emblem.position.y+Math.sin(ang)*radius-.29,Math.cos(d*6.)+.3)
        dummy.scale.setScalar(sc*(.009+.042*Math.pow(e,3.)))
        dummy.updateMatrix();droplets.setMatrixAt(i,dummy.matrix)
      }
      droplets.instanceMatrix.needsUpdate=true
    }
    renderer.render(scene,camera)
  }
  return {resize,paint}
}
