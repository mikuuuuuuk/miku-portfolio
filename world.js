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
  const droplets=new T.InstancedMesh(bead,glass,12)
  const dummy=new T.Object3D()
  for(const item of [droplets]){item.frustumCulled=false;scene.add(item)}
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
            alpha=fold*(.49+.49*sin(a*120.+t))*(1.3-c*.8);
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
  const particles=dust(1250,false),nebula=dust(12500,true)
  // A single GLB with three indexed meshes. The tree occupies world space behind the orbit.
  const canopy=new T.Group(), treeFade={value:0}
  scene.add(canopy)
  function loadTree(){
    if(!window.canopyData)return
    const buf=Uint8Array.from(atob(window.canopyData),s=>s.charCodeAt(0)).buffer
    window.canopyData=null
    new T.GLTFLoader().parse(buf,'',asset=>{
      for(const part of asset.scene.children){
        const isLeaf=part.name==='Petals',line=part.name==='Filaments'
        part.material.dispose()
        part.material=new T.ShaderMaterial({
          uniforms:{time:clock,opacity:treeFade,leaf:{value:isLeaf?1:0},filament:{value:line?1:0}},
          side:T.DoubleSide,transparent:true,vertexColors:true,
          vertexShader:`
           varying vec3 n,v,c,o;
           uniform float time,leaf;
           void main(){
             vec3 p=position;
             float a=time*.88+position.z*1.38+position.x*1.93;
             p.x+=sin(a)*.026*leaf; p.y+=cos(a*.85)*.027*leaf;
             vec4 mv=modelViewMatrix*vec4(p,1.);
             c=color; v=-mv.xyz; n=normalMatrix*normal; o=p;
             gl_Position=projectionMatrix*mv;
           }`,
          fragmentShader:`
           uniform float time,opacity,leaf,filament;
           varying vec3 n,v,c,o;
           void main(){
             vec3 N=normalize(n),V=normalize(v);
             if(dot(N,V)<0.)N=-N;
             vec3 R=reflect(-V,N);
             float fres=pow(1.-abs(dot(N,V)),2.2);
             float key=max(0.,dot(N,normalize(vec3(.55,.9,.28))));
             float sky=smoothstep(-.48,.97,R.y);
             float coat=pow(max(0.,dot(R,normalize(vec3(.52,.82,.34)))),12.);
             vec3 fog=vec3(.045,.054,.095);
             vec3 light=mix(vec3(.98,.5,.42),vec3(.22,.91,1.),.5+.5*sin(2.*o.y+time*.34));
             vec3 col=c*(.27+.48*sky+key*.54)+light*(fres*.54+coat*.75);
             col+=vec3(.9,.76,1.)*pow(abs(R.x+.08*R.y),24.)*.39;
             col+=leaf*c*.29*(.5+.5*cos(3.*o.x+1.8*o.z+time));
             col=mix(col,c*1.5,filament);
             col=mix(col,fog,smoothstep(7.5,12.,v.z)*.76);
             gl_FragColor=vec4(col,opacity*(1.-.13*leaf));
           }`
        })
        part.material.forceSinglePass=true
        part.renderOrder=isLeaf?3:line?2:1
      }
      canopy.add(asset.scene)
      canvas.dispatchEvent(new Event('canopyready'))
    },()=>{document.getElementById('tree-toggle').hidden=true})
  }
  window.addEventListener('load',()=>{if('requestIdleCallback' in window)requestIdleCallback(loadTree,{timeout:1200});else setTimeout(loadTree,180)},{once:true})

  let aspect=1,mobile=false,quality=1,slow=0,elapsed=0,frames=0,limit=1
  function resize(w,h){
    aspect=w/h;mobile=w<=740 || aspect<.87
    limit=Math.min(window.devicePixelRatio||1,Math.sqrt((mobile?650000:1150000)/(w*h)),1.55)
    ratio.value=quality*limit
    renderer.setPixelRatio(ratio.value);renderer.setSize(w,h,false)
    camera.aspect=aspect;camera.updateProjectionMatrix()
  }
  function paint({t,x,y,spin,about,work,exit,step,burst,quiet,dt=0,explore=0,orbit=0,tilt=0}){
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
    const bio=about-work,atHome=1-about+exit,active=work-exit
    const opening=quiet?0:Math.max(0,1-t/1.3)
    clock.value=t;spring.value=active;wheel.value=step;tide.value=burst
    show.value=atHome+bio*(mobile?.16:.35)
    const sc=(mobile?Math.min(.71,aspect*1.32):1.01)
    const scale=sc*(.84+bio*.68+burst*.92+exit*.15-opening*.14)
    emblem.position.set((mobile?0:exit*.17*aspect*height)+x*.068, .63-bio*.67+Math.sin(t*.82)*.058+y*.055,0)
    emblem.scale.setScalar(scale)
    emblem.rotation.set(.13+.085*Math.sin(t*.43)+y*.26, .06+.31*Math.sin(t*.66)+spin+x*.5+about*tau+work*PI+exit*PI-opening**3*.76,.035*Math.cos(t*.7)+x*.075)
    logo.rotation.z=exit*.12
    tails.visible=atHome>.07
    emblem.visible=show.value>.01
    particles.position.set(emblem.position.x+x*.14,y*.16-.12,0)
    particles.visible=active<.985 && about>.03 && exit<.99
    nebula.visible=active>.01;
    canopy.visible=active>.001
    if(canopy.visible){
      const fit=Math.min(.64,aspect*.61)
      const display=mobile?Math.min(1.03,aspect*1.7):1.085
      const z=display+(fit-display)*explore
      canopy.position.set(x*.09,-.125-.105*explore,-.12)
      canopy.scale.setScalar(z)
      canopy.rotation.set(.12-.2*y+tilt*explore, t*.13+step*1.06+x*.52+orbit+work*1.31+explore*.7, .024*Math.cos(t*.42))
      treeFade.value=active*((mobile?.54:.68)+explore*(mobile?.46:.32))
      nebula.rotation.y=canopy.rotation.y*.38
      nebula.scale.setScalar(.92+.25*explore)
      spring.value=active*(.86-.46*explore)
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
