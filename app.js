'use strict'
const PI=Math.PI
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
const ease=v=>(v=clamp(v),v*v*(3-2*v))
const pad=n=>String(n).padStart(2,'0')
// Hand-drawn capitals on a 64 by 84 unit grid.
const glyph={
 A:'M2 84V48L31 0H33L62 48V84 M3 54H61',
 B:'M2 84V0H52L61 9V32L51 41H2 M51 41L62 51V75L53 84H2',
 C:'M61 17V9L52 0H11L2 9V75L11 84H52L61 75V67',
 D:'M2 84V0H49L62 13V71L49 84Z',
 E:'M60 0H2V84H60 M4 41H50',F:'M60 0H2V84 M4 41H50',
 G:'M61 17V9L52 0H11L2 9V75L11 84H52L61 75V45H36',
 H:'M2 0V84 M62 0V84 M3 41H61',I:'M2 0H42M22 0V84M2 84H42',
 K:'M2 0V84M62 0L3 51M22 36L62 84',L:'M2 0V84H57',
 M:'M2 84V0H4L35 54L66 0H68V84',N:'M2 84V0H4L60 84H62V0',
 O:'M12 0H52L62 10V74L52 84H12L2 74V10Z',P:'M2 84V0H53L62 9V38L53 47H2',
 R:'M2 84V0H53L62 9V36L53 45H2 M34 45L62 84',
 S:'M60 15V8L52 0H11L2 9V32L11 41H53L62 50V75L53 84H11L2 75V68',
 T:'M0 0H64M32 0V84',U:'M2 0V74L12 84H52L62 74V0',V:'M0 0L31 84H33L64 0',
 W:'M0 0L13 84H15L38 34L61 84H63L76 0',X:'M1 0L63 84M63 0L1 84',
 Y:'M0 0L32 45L64 0 M32 45V84','’':'M6 0V12L0 20'
}
function lettering(el){
 let left=0, paths=''
 for(const c of el.dataset.text){
  if(c===' '){left+=40;continue}
  if(!glyph[c])return
  paths+='<path transform="translate('+left+' 0)" d="'+glyph[c]+'"/>'
  left+=({I:44,M:70,L:57,W:76,'’':9}[c]||64)+18
 }
 el.innerHTML='<svg aria-hidden="true" viewBox="-3 -4 '+(left-12)+' 92" fill="none" stroke="currentColor" stroke-width="6.2" stroke-linejoin="round" stroke-linecap="square">'+paths+'</svg>'
}
$$('.lettering').forEach(lettering)
const base='https://mikuuuuuuk.github.io/'
const items=[
 {name:'Afterimage',title:'AFTERIMAGE',tag:'3D',kind:'Interactive WebGL',img:'afterimage.jpg',cover:0,link:base+'afterimage-portfolio/',sub:'Seven rooms to play in',body:'Tug the rabbit’s ear and watch it spring back. The same drag gesture takes on a different meaning in each room, from stacking planets to stirring a field of stars.',tech:'Three.js · React · Canvas'},
 {name:'The Alley',title:'THE ALLEY',tag:'Web',kind:'Brand website',img:'alley.jpg',extra:'drinks.jpg',cover:'tea',sub:'A cup of brown sugar milk tea',body:'In this homepage concept for The Alley, a cup turns as you scroll. A hand reaches up to take it, making way for the drinks menu, the tea-making process and the brand’s collaborations.',tech:'Figma · HTML · CSS · JavaScript'},
 {name:'Sillage',title:'SILLAGE',tag:'3D',kind:'3D product',img:'sillage.jpg',cover:1,link:base+'perfume-demo-peiling/',sub:'Three studies in glass',body:'I designed a fictional fragrance house around three bottles. Turn one in the light, then move closer to see the ridges on the cap and the thickness of the glass.',tech:'Three.js · WebGL · JavaScript'},
 {name:'YGM',title:'YGM',tag:'3D',kind:'App story',img:'ygm-story.jpg',cover:2,link:base+'peiling-studio/ygm/',sub:'A growth story in four acts',body:'I worked on product planning and full-stack development for a youth growth platform. For its introduction, I used an unfolding flower to connect a single measurement to a longer history of growth.',tech:'Three.js · Product design · Full stack'},
 {name:'AIGC Playground',title:'AIGC|PLAYGROUND',tag:'AI',kind:'Learning tool',demo:'attention',cover:4,sub:'What does a word attend to?',body:'I turned eight chapters of my generative AI course into small experiments. Try this one on self-attention. Pick a word and see how the model distributes its attention across the sentence.',tech:'React · TypeScript · Three.js'},
 {name:'Move Select',title:'MOVE|SELECT',tag:'Web',kind:'E-commerce',img:'move.jpg',cover:5,sub:'From the track to the street',body:'A concept shop for Korean sportswear. Shoppers can filter by brand, choose a size and save items for later. The prototype keeps favorites and the shopping bag in the browser.',tech:'HTML · CSS · JavaScript'},
 {name:'AI Golf Coach',title:'AI GOLF|COACH',tag:'AI',kind:'Computer vision',demo:'golf',cover:'swing',sub:'A closer look at a half swing',body:'I wanted to see what a flat video might hide. The prototype pairs swing footage with a 3D pose that you can turn and pause. The pose is an estimate from one camera and still needs a coach’s review.',tech:'Computer vision · 3D pose · Motion analysis'}
]
const carousel=$('#carousel'), exhibition=$('.exhibition'), gallery=$('#work'), viewer=$('#viewer'), content=$('#content')
const home=$('#home'), about=$('#about'), end=$('#contact'), hero=$('.hero'), intro=$('.intro')
const nav=$$('.nav a'),ticks=$$('.rail b'),garden=$('#garden'),haze=$('#haze'),halo=$('#halo'),portrait=$('#portrait')
let tag='All',list=items,cards=[],dots=[],current=-1,section=-1,spacing=0,origin=0,h=0,w=0,mobile=false,offset=0,sliding=false,dirty=true
const study=$('#observatory'),well=$('#light-well'),loop=$('#turn-loop'),hello=$('.hello')
let cardPos=0,velocity=0,cardWidth=0,phase=0,angle=0,roll=0
let progress=-1,scrollSpeed=0,entry=0,leave=0
let exploring=false,orbit=0,tilt=0,explore=0
let scene,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,spin=0,turn=0,t=paused?2:0,mx=0,my=0,px=0,py=0
function flat(){scene=null;document.body.classList.add('fallback');$('#spin').hidden=true;$('#tree-toggle').hidden=true;dirty=true}
try{scene=createWorld($('#world'))}catch(e){flat()}
$('#world').addEventListener('webglcontextlost',flat)
const cover=item=>typeof item.cover==='number'?'<span class="cover" style="--cx:'+(item.cover%2)*100+'%;--cy:'+Math.floor(item.cover/2)*50+'%"></span>':'<span class="cover '+item.cover+'"></span>'
function arrange(){
 w=innerWidth;h=exhibition.offsetHeight;mobile=w<=740||w/innerHeight<.87
 spacing=Math.round(h*.78);origin=gallery.offsetTop
 gallery.style.height=(h+(list.length-1)*spacing)+'px'
 $$('.snap').forEach((el,i)=>el.style.top=i*spacing+'px')
 cardWidth=cards[0]?.offsetWidth||w*.52
 scene?.resize(w,innerHeight)
 dirty=true
}
function populate(){
 carousel.replaceChildren();$('.steps').replaceChildren();$$('.snap').forEach(el=>el.remove())
 current=-1;cardPos=0;velocity=0;phase=0
 cards=list.map((item,i)=>{
   const card=document.createElement('button')
   card.className='card';card.setAttribute('aria-label',item.name+' · '+item.sub)
   card.innerHTML='<span class="glass-back"></span><span class="bevel"></span><span class="glass-edge left"></span><span class="glass-edge right"></span><span class="glass-edge top"></span><span class="glass-edge bottom"></span><span class="surface">'+cover(item)+'<span class="veil"></span><span class="glint"></span></span><span class="card-name">'+item.title.split('|').map(s=>'<span class="lettering" data-text="'+s+'"></span>').join('')+'</span><span class="card-tag label">'+item.kind+'</span><span class="card-foot label">View project <b>+</b></span>'
   card.classList.toggle('golf-card',item.cover==='swing')
   card.querySelectorAll('.lettering').forEach(lettering)
   card.onclick=()=>{if(!sliding&&!exploring)i===current?detail(item):go(i)}
   carousel.append(card)
   let snap=document.createElement('div');snap.className='snap';gallery.append(snap)
   let dot=document.createElement('button');dot.setAttribute('aria-label',item.name);dot.onclick=()=>go(i);$('.steps').append(dot)
   return card
 })
 dots=$$('.steps button')
 $$('#filters button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tag===tag))
 arrange()
}
function goto(top,instant=false){window.scrollTo({top,behavior:paused||instant?'instant':'smooth'})}
function go(n,instant=false){
 const count=list.length,destination=(n+count)%count
 if(section===2&&count>=4&&Math.abs(destination-cardPos)>count-1.5){
   const loop=destination>cardPos?count:-count
   phase-=loop;cardPos+=loop;instant=true
 }
 goto(origin+destination*spacing,instant)
 dirty=true
}
function setCurrent(idx){
 current=idx
 cards.forEach((el,i)=>{
   el.classList.toggle('is-front',i===idx);el.tabIndex=idx===i?0:-1
   dots[i].setAttribute('aria-pressed',idx===i)
 })
 $('.count').textContent=pad(idx+1)+'  /  '+pad(list.length)
}
// Follow the scroll position on a curved track. Direct manipulation skips the spring.
function track(target,dt){
 const goal=target
 if(paused||sliding&&drag?.el===carousel||section!==2){
   cardPos=goal;velocity=0
 }else{
   const rate=14,delta=cardPos-goal,fall=Math.exp(-rate*dt)
   const impulse=(velocity+rate*delta)*dt
   cardPos=goal+(delta+impulse)*fall
   velocity=(velocity-rate*impulse)*fall
 }
 if(Math.abs(cardPos-goal)<.0005&&Math.abs(velocity)<.015){
   cardPos=target;velocity=0
 }
 return cardPos
}
function midFlight(incoming,outgoing){return clamp(incoming*3.4)*clamp((1-outgoing)*3.4)}
function pose(p,lookX=0,lookY=0){
 const count=list.length
 const idx=(Math.round(p)+count)%count
 if(current!==idx)setCurrent(idx)
 for(let i=0;i<count;i++){
   let d=i-p
   if(count>=4)d-=Math.round(d/count)*count
   const a=Math.abs(d),el=cards[i],sign=Math.sign(d)
   if(a>1.9){el.hidden=true;continue}
   el.hidden=false
   const arc=Math.min(a,1.35)*1.14,focus=1-ease(a/.8),rear=ease((a-1)/1.2)
   const beta=1-entry,delta=leave
   const x=sign*(Math.sin(arc)*(mobile?.96:1.05)+.54*rear-.14*rear*rear)+beta*.32-delta*.31
   const y=sign*(Math.sin(a*1.48)*23+Math.max(0,a-.8)*38)
   const z=((Math.cos(arc)-1)*1.14-1.8*rear-.94*(beta+delta))*cardWidth
   const yaw=sign*(53*Math.min(a,1.22)+5.8*Math.sin(PI*Math.min(a,1.2))-rear*89)+focus*lookX*10+beta*39-delta*41
   const pitch=-6*d-7*lookY*focus+beta*8-delta*8
   const lift=h*(beta*(1.32+.34*d)-delta*(1.32-.34*d))
   el.style.zIndex=String(Math.round(300-a*100))
   el.style.transform='translate3d('+(-50+x*100)+'%,calc('+(-50+y)+'% + '+lift+'px),'+z+'px) rotateY('+yaw+'deg) rotateX('+pitch+'deg) rotateZ('+(-d*3.4+beta*7-delta*6)+'deg)'
   el.style.setProperty('--fade',(1-ease((a-1.07)/.79))*ease(midFlight(entry,leave)))
   el.style.setProperty('--shade',.55*ease(a/1.18))
   el.style.setProperty('--ink',1-ease((a-1.03)/.3))
   el.style.setProperty('--label',(1-ease((a-.16)/.46))*entry*(1-leave))
   el.style.setProperty('--shine',(-57-yaw*2.72)+'%')
   el.style.pointerEvents=a<=1.1&&entry>.68&&leave<.3?'auto':'none'
 }
}
function scrollState(s=window.scrollY){
 const first=clamp(s/about.offsetTop),mid=clamp((s-about.offsetTop)/(origin-about.offsetTop))
 const edge=origin+(list.length-1)*spacing
 const last=clamp((s-edge)/h),back=scene?clamp((s-edge-h)/h):last
 const step=clamp((s-origin)/spacing,0,list.length-1)+offset
 if(mid===0||back===1)phase=0
 const a=ease(first),g=ease(mid),e=ease(last),r=ease(back)
 const burst=paused?0:Math.sin(PI*first)**4
 entry=ease((mid-.03)/.97);leave=ease(last)
 const active=mid>.025&&last<.98
 exhibition.style.visibility=active?'visible':'hidden'
 exhibition.style.pointerEvents=entry>.52&&leave<.48?'auto':'none'
 exhibition.inert=!active||entry<.43||leave>.47
 const ui=ease((mid-.67)/.33)*(1-ease(last/.34))
 exhibition.style.setProperty('--ui',ui)
 const lab=e-r
 well.style.opacity=lab
 well.style.transform='translate3d(0,'+(1-e-r)*92+'%,0) scale('+(1.24-.24*lab)+')'
 $('#aura').style.opacity=(g-e)*.96
 if(exploring&&(mid<.54||last>.44))treeMode(false)
 const sec=back>.45?3:mid>.51?2:first>.5?1:0
 if(sec!==section){
   section=sec
   nav.forEach((el,i)=>{if(i===sec)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');ticks[i].classList.toggle('is-here',sec===i)})
 }
 const follow=scrollY-s
 $('.scroll-cue').style.opacity=1-ease(first*4)
 $('.back-top').style.opacity=ease((back-.73)/.26)
 $('.credit').style.opacity=.8*ease((back-.73)/.26)
 $('.study-caption').style.opacity=ease((last-.68)/.32)*(1-ease(back*3.3))
 hero.style.opacity=1-ease(first*2.48)
 hero.style.transform='translate3d(-50%,'+(follow+first*h*.37)+'px,0) scale('+(1+burst*.14)+')'
 intro.style.opacity=ease((first-.32)/.53)*(1-ease((mid-.05)/.61))
 intro.style.transform='translate3d(0,'+(follow-h*(1-first)*.36+h*mid*.27)+'px,0)'
 hello.style.opacity=ease((back-.34)/.61)
 hello.style.transform='translate3d(0,'+(follow-h*(1-back)*.34)+'px,0)'
 study.style.transform='translate3d(0,'+follow+'px,0)'
 const bloom=1-a+r
 $('#motes').style.opacity=bloom
 garden.style.opacity=.76*bloom+.11*a*(1-g)+.28*lab
 haze.style.opacity=1-bloom*.79
 garden.style.transform='translate3d('+(mobile?0:r*16)+'vw,'+(-a*8*(1-r))+'vh,0) scale('+(1+.32*a*(1-r)+burst*.42)+')'
 halo.style.left=(50+(mobile?0:17)*r)+'%'
 halo.style.opacity=(.19+burst*.81)*(1-g+r)
 halo.style.transform='translate(-50%,-50%) scale('+(1+burst*1.55)+') rotate('+(27*burst)+'deg)'
 portrait.style.left=halo.style.left;portrait.style.top='43%';portrait.style.opacity=1-a*.76-g*.24+r
 return {about:a,work:g,exit:e,step,burst,returning:r}
}
let lastTime=0,values
function render(now){
 if((viewer.open||document.hidden||(!dirty&&(paused||now-lastTime<7.5)))){
   requestAnimationFrame(render);return
 }
 const dt=lastTime?clamp((now-lastTime)*.001,0,.1):.016;lastTime=now
 if(!viewer.open&&!document.hidden){
   if(!paused){t+=dt;const k=1-Math.exp(-dt*8);mx+=(px-mx)*k;my+=(py-my)*k;spin+=(turn-spin)*(1-Math.exp(-dt*(sliding?26:5.4)))}
   const goal=exploring?1:0
   explore=paused?goal:explore+(goal-explore)*(1-Math.exp(-7*dt))
   const native=scrollY,edge=origin+(list.length-1)*spacing
   const beforeProgress=progress
   if(paused||progress<0||Math.abs(native-progress)<.42||native>=origin&&native<=edge&&progress>=origin&&progress<=edge){
     progress=native;scrollSpeed=0
   }else{
     const rate=16,delta=progress-native,fall=Math.exp(-rate*dt)
     const impulse=(scrollSpeed+rate*delta)*dt
     progress=native+(delta+impulse)*fall
     scrollSpeed=(scrollSpeed-rate*impulse)*fall
   }
   const change=dirty||beforeProgress!==progress
   if(change){values=scrollState(progress);dirty=false}
   roll=paused?angle:roll+(angle-roll)*(1-Math.exp(-dt*12))
   const before=cardPos,position=track(values.step,dt)
   if(change||position!==before||!paused&&section===2&&(Math.abs(px-mx)>.0001||Math.abs(py-my)>.0001))
     pose(position,paused?0:mx,paused?0:my)
   if(change||!paused)scene?.paint({...values,step:position+phase,roll,t,x:mx,y:my,spin,quiet:paused,dt,explore,orbit,tilt})
 }
 requestAnimationFrame(render)
}
function motionState(){
 const btn=$('#motion');btn.setAttribute('aria-pressed',paused)
 btn.title=paused?'Play motion':'Pause motion';btn.setAttribute('aria-label',btn.title)
 document.body.classList.toggle('paused',paused)
 if(paused){t=Math.max(2,t);spin=turn}
 dirty=true
}
const treeButton=$('#tree-toggle')
treeButton.hidden=!scene
function treeMode(on){
 exploring=on
 treeButton.setAttribute('aria-pressed',on)
 treeButton.textContent=on?'Show work':'Particles'
 exhibition.classList.toggle('orbit-mode',on)
 for(const obj of [$('.work-ui'),$('.control')])obj.inert=on
 if(on){tilt=0;orbit=0}
 cards.forEach(el=>el.inert=on)
 dirty=true
}
treeButton.onclick=()=>treeMode(!exploring)
$('#motion').onclick=()=>{paused=!paused;motionState()}
$('#filters').onclick=ev=>{
 const choice=ev.target.closest('button')
 if(choice){tag=choice.dataset.tag;list=items.filter(item=>tag==='All'||item.tag===tag);populate();progress=origin;go(0,true)}
}
$('#next').onclick=()=>go(current+1)
$('#prev').onclick=()=>go(current-1)
$$('a[href^="#"]').forEach(el=>el.addEventListener('click',ev=>{
 ev.preventDefault();const target=$(el.hash)
 if(exploring)treeMode(false)
 if(target===gallery&&section===2){go(0);return}
 goto(target.offsetTop);history.replaceState(null,'',el.hash)
}))
function showBox(title){
 $('#dlg-label').textContent=title
 if(!viewer.open){viewer.showModal();document.documentElement.classList.add('open')}
 viewer.scrollTop=0;$('.close').focus({preventScroll:true})
}
function detail(item){
 releaseDemo()
 const idx=items.indexOf(item), next=items[(idx+1)%items.length]
 content.innerHTML='<div class="case"><div class="info"><div><h2 id="project-title">'+item.name+'</h2><div class="label skills">'+item.tech+'</div></div><div class="blurb"><h3>'+item.sub+'</h3><p>'+item.body+'</p>'+(item.link?'<a href="'+item.link+'" class="pill" rel="noopener noreferrer" target="_blank">'+(item.action||'Visit site')+'</a>':'')+'</div></div>'+
 (item.demo?'<div id="demo"></div>':'<figure><img alt="'+item.name+' preview" src="assets/work/'+item.img+'"></figure>')+(item.extra?'<figure><img alt="Signature drinks" src="assets/work/'+item.extra+'"></figure>':'')+
 '<div class="casenav"><button class="label" data-index>All projects</button><button data-next class="label">Next / '+next.name+'</button></div></div>'
 $('[data-index]').onclick=indexView;$('[data-next]').onclick=()=>detail(next)
 showBox(item.kind+'  /  2026')
 if(item.demo)launchDemo(item.demo)
}
function indexView(){
 releaseDemo()
 content.innerHTML='<div class="index"><h2 id="project-title">Selected work</h2>'+items.map((item,i)=>'<button data-detail="'+i+'"><span class="thumb">'+cover(item)+'</span><span>'+item.name+'</span><span class="label">'+item.kind+'</span><span>+</span></button>').join('')+'</div>'
 $$('[data-detail]').forEach(el=>el.onclick=()=>detail(items[el.dataset.detail]))
 showBox('Project index')
}
$('.index-btn').onclick=indexView
$('.close').onclick=()=>viewer.close()
viewer.addEventListener('close',()=>{releaseDemo();document.documentElement.classList.remove('open');dirty=true})
viewer.addEventListener('click',ev=>{if(ev.target===viewer){const r=viewer.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)viewer.close()}})
addEventListener('keydown',ev=>{
 if(viewer.open||ev.altKey||ev.metaKey||ev.ctrlKey)return
 const d=['ArrowRight','ArrowDown','PageDown'].includes(ev.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(ev.key)?-1:0
 if(exploring&&ev.key==='Escape'){treeMode(false);return}
 if(!d)return
 ev.preventDefault()
 if(exploring){if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){orbit+=d*.34;dirty=true;return}treeMode(false)}
 if(scene&&Math.abs(scrollY-study.offsetTop)<h*.49){
   if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){angle+=d*.45;dirty=true}
   else if(d<0)go(list.length-1)
   else goto(end.offsetTop)
   return
 }
 if(section===2&&scene&&d===1&&current===list.length-1&&ev.key!=='ArrowRight'){goto(study.offsetTop);return}
 if(section===2&&(ev.key==='ArrowLeft'||ev.key==='ArrowRight'||current+d>=0&&current+d<list.length))go(current+d)
 else if(section===3&&d<0)scene?goto(study.offsetTop):go(list.length-1)
 else goto([home,about,gallery,end][clamp(section+d,0,3)].offsetTop)
})
let drag=null
function dragStart(ev){
 if(ev.button!==0)return
 drag={el:ev.currentTarget,x:ev.clientX,y:ev.clientY,id:ev.pointerId,base:ev.currentTarget===loop?angle:turn,orbit,tilt}
 sliding=false
}
loop.onpointerdown=$('#spin').onpointerdown=carousel.onpointerdown=dragStart
loop.onclick=()=>{if(!sliding){angle+=PI*.86;dirty=true}}
$('#spin').onclick=()=>{if(!sliding){turn+=paused?PI/5:PI*2;if(paused){spin=turn;dirty=true}}}
addEventListener('pointermove',ev=>{
 if(ev.pointerType==='mouse'){px=ev.clientX/w-.5;py=ev.clientY/innerHeight-.5}
 if(!drag||ev.pointerId!==drag.id)return
 const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y
 if(exploring&&drag.el===carousel){
   if(!sliding){drag.el.setPointerCapture(ev.pointerId);sliding=true}
   orbit=drag.orbit+dx*.012;tilt=clamp(drag.tilt+dy*.008,-.52,.6)
   dirty=true;return
 }
 if(!sliding&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){
   sliding=true;drag.el.setPointerCapture(ev.pointerId);drag.el.classList.add('grabbing')
 }
 if(sliding){
   if(drag.el===carousel){
     const start=clamp((scrollY-origin)/spacing,0,list.length-1)
     offset=clamp(-dx/(w*(mobile?.72:.51)),list.length>=4?-1:Math.max(-1,-start),list.length>=4?1:Math.min(1,list.length-1-start))
   }
   else if(drag.el===loop)angle=drag.base+dx*.018
   else{turn=drag.base+dx*.018;if(paused)spin=turn}
   dirty=true
 }
})
function finish(ev){
 if(!drag||ev.pointerId!==drag.id)return
 if(sliding&&drag.el===carousel&&!exploring){
   const start=clamp((scrollY-origin)/spacing,0,list.length-1)
   const step=Math.abs(offset)>.14?Math.round(start)+Math.sign(offset):Math.round(start)
   offset=0;dirty=true;go(list.length>=4?step:clamp(step,0,list.length-1),true)
 }
 drag.el.classList.remove('grabbing');drag=null;setTimeout(()=>sliding=false,60)
}
addEventListener('pointerup',finish);addEventListener('pointercancel',finish)
let settle
addEventListener('scroll',()=>{
 dirty=true;clearTimeout(settle)
 if(!paused)settle=setTimeout(()=>{
   if(drag||viewer.open||exploring)return
   const at=(scrollY-origin)/spacing
   if(at>=0&&at<=list.length-1&&Math.abs(at-Math.round(at))>.015)go(Math.round(at))
 },175)
},{passive:true});addEventListener('resize',arrange)
// Oscillators only. No network requests or microphone.
let audio,bus
$('#sound').onclick=async function(){
 try{
  if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)()
    bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
    ;[110,164.81,220.22,329.63,415.3,493.88].forEach((freq,i)=>{
      const osc=audio.createOscillator(),v=audio.createGain(),lfo=audio.createOscillator(),gain=audio.createGain()
      osc.frequency.value=freq;v.gain.value=.16/(i+1);lfo.frequency.value=.03+i*.017;gain.gain.value=.14/(i+1)
      lfo.connect(gain).connect(v.gain);osc.connect(v).connect(bus);lfo.start();osc.start()
    })
  }
  await audio.resume()
  const on=this.getAttribute('aria-pressed')!=='true'
  bus.gain.setTargetAtTime(on?.38:0,audio.currentTime,on?.35:.07)
  this.setAttribute('aria-pressed',on);this.setAttribute('aria-label',on?'Disable sound':'Enable sound');$('#sound-label').textContent=on?'On':'Off'
 }catch{this.textContent='Audio unavailable';this.disabled=true}
}
// Two small, cached dust layers can drift on the compositor while the letter turns.
function seedMotes(){
 let seed=93
 const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 $$('#motes canvas').forEach((cv,k)=>{
  cv.width=950;cv.height=820
  const c=cv.getContext('2d')
  for(let i=0;i<1540;i++){
    const y=r()*800, x=(r()-.5)*(r()*865+180)+475+50*Math.sin(y*.016)
    const f=(1-Math.abs(y-470)/480)*Math.max(0,1-Math.abs(x-475)/453)
    c.globalAlpha=Math.min(1,Math.max(0,f*(.15+.83*r())))
    c.fillStyle=r()<.74?'#ffda94':'#d6f7ff'
    c.beginPath();c.arc(x,y,.42+r()**5*(k+1)*.91,0,PI*2);c.fill()
  }
 })
}
seedMotes();populate();motionState();requestAnimationFrame(render)

// The demos share the data and math of the original projects.
let releaseDemo=()=>{}
function launchDemo(name){
 const box=$('#demo')
 if(name==='attention'){
   box.innerHTML='<div class="lab"><h3>Self-attention</h3><div class="label">Select a query word</div><div class="tokens"></div><label>Temperature <output></output><input aria-label="Temperature" type="range" min=".2" max="2" step=".1" value="1"></label><p>Each bar shows an attention weight in a simplified, two-dimensional model.</p></div>'
   const X=[[.2,.1],[1.7,.4],[.6,1],[.12,.25],[1.4,1.6]],words=['The','cat','ate','the','fish']
   const btns=words.map((word,i)=>{
      const btn=document.createElement('button')
      btn.innerHTML='<b></b><span>'+word+'</span><small></small>'
      btn.onclick=()=>{index=i;paint()}
      $('.tokens').append(btn)
      return btn
   })
   let index=2
   const temp=$('.lab input')
   function paint(){
     const q=X[index],scores=X.map(([x,y])=>(x*q[0]+y*q[1])/Math.sqrt(2)/temp.value)
     const exp=scores.map(v=>Math.exp(v-Math.max(...scores))),sum=exp.reduce((a,b)=>a+b,0)
     btns.forEach((b,i)=>{
      const a=exp[i]/sum
      b.setAttribute('aria-pressed',index===i)
      b.querySelector('b').style.height=(a*100)+'%'
      b.querySelector('small').textContent=(a*100).toFixed(1)+'%'
     })
     $('.lab output').textContent=(+temp.value).toFixed(1)
   }
   temp.oninput=paint;paint()
 }else golf(box)
}
let golfer
async function golf(el){
 let removed=false,id,ro,renderer,model
 releaseDemo=()=>{
   removed=true;cancelAnimationFrame(id);ro?.disconnect()
   model?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()})
   renderer?.dispose();renderer?.forceContextLoss()
   releaseDemo=()=>{}
 }
 el.innerHTML='<div class="study"><div class="model"><canvas aria-label="Half swing, drag to rotate"></canvas><span class="caption label">Drag to rotate</span></div><div class="transport"><button class="pill">Play</button><input type="range" min="0" max="4.2" value="1.94" step=".01" aria-label="Swing time"><output>1.94s</output></div></div><p class="source">Original 3D rig from AI Golf Coach. Motion adapted from <a href="https://www.youtube.com/watch?v=-9v7kWCT7p8" target="_blank" rel="noopener noreferrer">OKSWING · The Best Way to Do the Half Swing</a> under <a href="https://www.youtube.com/t/creative_commons" target="_blank" rel="noopener noreferrer">Creative Commons Attribution</a>.</p>'
 try{
   golfer??=new Promise((ok,no)=>{
     const script=document.createElement('script')
     script.src='assets/work/swing.js';script.onload=ok;script.onerror=no;document.head.append(script)
   })
   await golfer
   if(removed)return
   const T=window.THREE,canvas=$('.model canvas')
   const buf=Uint8Array.from(atob(window.halfSwing),ch=>ch.charCodeAt(0)).buffer
   const asset=await new T.GLTFLoader().parseAsync(buf,'')
   if(removed)return
   model=asset.scene
   renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
   const world=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.02,50), mixer=new T.AnimationMixer(model)
   world.add(model)
   world.add(new T.HemisphereLight(0xdfffee,0xbdb9ad,1.85))
   const sun=new T.DirectionalLight(0xfff5db,2.2);sun.position.set(-2,5,-3);world.add(sun)
   const rim=new T.DirectionalLight(0xa6fff9,2.8);rim.position.set(2,3,1);world.add(rim)
   const clip=asset.animations.find(c=>c.name==='full')
   mixer.clipAction(clip).play()
   let angle=.48,playing=false,previous=0,dragX=null
   const seek=$('.transport input'),play=$('.transport button'),out=$('.transport output')
   function draw(){
     mixer.setTime(Number(seek.value))
     const radius=Math.max(4.14,3.6/cam.aspect)
     cam.position.set(Math.sin(angle)*radius,1.45,-Math.cos(angle)*radius);cam.lookAt(0,1,0)
     renderer.render(world,cam)
     out.textContent=Number(seek.value).toFixed(2)+'s'
   }
   ro=new ResizeObserver(()=>{
     if(removed)return
     const w=canvas.clientWidth,h=canvas.clientHeight
     if(!w||!h)return
     cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(w,h,false);draw()
   })
   ro.observe(canvas)
   function step(now){
     if(removed||!playing)return
     if(previous)seek.value=(+seek.value+Math.min(.08,(now-previous)/1000))%4.2
     previous=now;draw();id=requestAnimationFrame(step)
   }
   function stop(){playing=false;play.textContent='Play';cancelAnimationFrame(id)}
   seek.oninput=()=>{stop();draw()}
   play.onclick=()=>{if(playing){stop();return}playing=true;play.textContent='Pause';previous=0;id=requestAnimationFrame(step)}
   canvas.onpointerdown=ev=>{dragX=ev.clientX;canvas.setPointerCapture(ev.pointerId)}
   canvas.onpointermove=ev=>{if(dragX===null)return;angle+=(ev.clientX-dragX)*.012;dragX=ev.clientX;draw()}
   canvas.onlostpointercapture=()=>{dragX=null}
   canvas.tabIndex=0
   canvas.onkeydown=ev=>{if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();angle+=ev.key==='ArrowRight'?.15:-.15;draw()}}
 }catch(err){
   if(!removed){
     console.warn('Swing preview unavailable',err.message)
     el.querySelector('.study').innerHTML='<figure><img src="assets/swing.webp" alt="Illustration of a golf swing"></figure>'
   }
 }
}
