const $=s=>document.querySelector(s), root=$('#journal'), header=$('header')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), order=Object.keys(catalog.style)
const asset=path=>typeof embedded==='undefined'?path:embedded[path]
// Embedded browsers can resize their layout viewport as the toolbar slides.
if(navigator.maxTouchPoints || matchMedia('(pointer:coarse)').matches){
 let width=0
 function measurePage(){
  if(!innerHeight||!innerWidth||width===innerWidth)return
  width=innerWidth
  const probe=document.createElement('div')
  probe.style.cssText='position:fixed;visibility:hidden;height:100vh;height:100svh;pointer-events:none'
  document.body.append(probe)
  const height=probe.offsetHeight||innerHeight
  probe.remove()
  root.style.setProperty('--page-unit',height/100+'px')
 }
 measurePage()
 addEventListener('resize',measurePage,{passive:true})
}
function previewSize(crop){
 // Supply the width of the covered photo in CSS pixels. srcset applies screen density.
 const width=crop.clientWidth||innerWidth
 return Math.ceil(Math.max(width,crop.clientHeight*1.78,Math.min(800,width*1.5)/(devicePixelRatio||1)))+'px'
}
function picture(img,path,sizes='100vw'){
 const set=typeof pictures==='undefined'||typeof embedded!=='undefined'?null:pictures[path]
 if(set){
  img.sizes=sizes
  img.srcset=set.map(([width,url])=>url+' '+width+'w').join(', ')
 }
 img.src=asset(path)
}
const pad=i=>String(i).padStart(2,'0')
const icons={
 prev:'M21 12H3m8-8-8 8 8 8', next:'M3 12h18m-8-8 8 8-8 8', down:'M12 3v18m-8-8 8 8 8-8',
 pause:'M9 5v14m6-14v14',play:'M7 4v16l12-8z', close:'M4 4l16 16M20 4 4 20',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',open:'M5 19 19 5M6 5h13v13'
}
function svg(key,w=22){
 return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45"><path d="'+icons[key]+'"/></svg>'
}
function label(btn,name,html){
 btn.setAttribute('aria-label',name);btn.title=name;btn.innerHTML=html
}
function button(parent,name,html,fn,cls=''){
 const b=document.createElement('button')
 b.className=cls;label(b,name,html);b.onclick=fn;parent.append(b)
 return b
}
const families=['contemporary minimalism hitech constructivism loft industrial steampunk','classic neoclassic victorian empire baroque rococo artnouveau artdeco','eco japandi wabisabi scandi biophilic chalet country provence','boho bohochic ethnic moroccan mediterranean colonial tropical','fusion vintage retro midcentury']
catalog.project={}
for(const [id,name,area,count,cover] of [
 ['q1','Офис «Кладовая»','130 м²',9,6],
 ['q2','Дизайн-проект офиса','24,5 м²',9,1],
 ['q3','Офис на шесть рабочих мест','92,4 м²',15,1],
 ['q4','Реставрация дома на Калинина, 12','163 м²',4,1],
 ['q5','Студия на Аделя Кутуя, 86а','15,7 м²',6,1]
]){
 const photos=Array.from({length:count},(_,i)=>'img/'+id+'-'+pad(i+1)+'.jpg')
 catalog.project[id]={name,caption:area+' · 2026',photos,thumb:photos[cover-1]}
}
catalog.project.q3.description=`<h2>От входа до рабочего места</h2><p>У входа посетителей встречает стойка с отделкой под дерево. Рядом можно присесть и дождаться встречи. Шесть рабочих мест расположены слева вдоль окон, а справа собраны шесть экспозиций с образцами отделки.</p><p>Светлая минеральная штукатурка объединяет стены и колонны. На её фоне особенно заметна фактура тёмного натурального камня. Для пола выбрали коммерческий линолеум, чтобы приглушить звук шагов.</p>`
function roomBackground(selector,rooms){
 const section=root.querySelector(selector)
 const scope=section.closest('.depthStory')||section
 const layer=document.createElement('div')
 layer.className='roomBackground'
 layer.setAttribute('aria-hidden','true')
 const frames=rooms.map(room=>{
  const img=new Image()
  img.alt='';img.decoding='async'
  img.dataset.file=room.endsWith('.jpg')?room:'media/editorial/'+room+(/-\d$/.test(room)?'.jpg':'-1.jpg')
  img.onload=()=>{if([...layer.children].every(f=>f.naturalWidth))layer.classList.add('ready')}
  layer.append(img)
  return img
 })
 section.append(layer)
 let visible=false,stopped=reduced.matches
 const control=button(section,'Пауза','',()=>{stopped=!stopped;sync()},'roomPause')
 function sync(){
  layer.classList.toggle('running',visible&&!document.hidden&&!stopped&&!tour.open&&!scope.querySelector('details[open]'))
  label(control,stopped?'Включить смену фона':'Остановить смену фона',svg(stopped?'play':'pause',16))
 }
 function preference(){stopped=reduced.matches;sync()}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 observer.observe(section)
 scope.addEventListener('toggle',sync,true)
 document.addEventListener('visibilitychange',sync)
 document.addEventListener('journalimmersive',sync)
 reduced.addEventListener('change',preference)
 tour.addEventListener('close',sync)
 sync()
 cleanups.push(()=>{
  observer.disconnect()
  document.removeEventListener('visibilitychange',sync)
  document.removeEventListener('journalimmersive',sync)
  reduced.removeEventListener('change',preference)
  tour.removeEventListener('close',sync)
 })
}
function studioFilm(){
 const wrap=$('#studioFilm'),reel=photoReel(catalog.style.contemporary.photos,true)
 reel.el.setAttribute('aria-hidden','true')
 wrap.prepend(reel.el)
 let visible=false,hold=reduced.matches||!!navigator.connection?.saveData
 const pause=button(wrap,'Пауза','',()=>{hold=!hold;sync()},'roomPause')
 reel.onend=()=>{hold=true;sync()}
 function sync(){
  const play=visible&&!hold&&!document.hidden&&!selection.open&&!tour.open
  if(play)reel.play()
  else reel.pause()
  reel.el.classList.toggle('running',play)
  label(pause,hold?'Включить смену фотографий':'Остановить смену фотографий',svg(hold?'play':'pause',18))
 }
 function preference(){hold=reduced.matches||!!navigator.connection?.saveData;sync()}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
 io.observe(wrap)
 const listeners=[[document,'visibilitychange',sync],[reduced,'change',preference],[tour,'close',sync],[document,'journalimmersive',sync],[$('.selection'),'close',sync]]
 listeners.forEach(([el,event,fn])=>el.addEventListener(event,fn,{passive:true}))
 sync()
 cleanups.push(()=>{
  io.disconnect();listeners.forEach(([el,event,fn])=>el.removeEventListener(event,fn))
  reel.destroy()
 })
}
function company(){
 return `<section id="about">
 <img loading="lazy" src="media/editorial/houses-3.jpg" alt="Лестница в загородном доме"><div><small>III · О компании</small><h2>Интерьер</h2>
 <p>В Казани мы проектируем и ремонтируем квартиры, дома и офисы. Можем начать с планировки или работать по вашему проекту.</p>
 <p>За объект отвечает один прораб. До начала работ вы получаете смету и график с тремя приёмками.</p>
 <a href="#/" data-to="estimate">Договориться о замере ↗</a></div>
 </section>
 <section id="team" aria-labelledby="teamTitle" hidden>
  <div><h2 id="teamTitle">Команда</h2></div>
  <div class="teamMembers"></div>
 </section>
 <section id="process"><div><small>Как работаем</small><h2>Пять этапов</h2></div>
 <ol><li><strong>Встреча на объекте</strong>Бесплатно измеряем помещения и обсуждаем ваши планы.</li>
 <li><strong>Смета за 48 часов</strong>После замера рассчитываем стоимость работ и материалов для каждой комнаты.</li>
 <li><strong>Договор и график</strong>Фиксируем объём работ, цену, сроки и порядок оплаты.</li>
 <li><strong>Ремонт</strong>Прораб сверяет работы с графиком и показывает результат на объекте.</li>
 <li><strong>Сдача и гарантия</strong>Вместе проверяем комнаты по списку и оформляем акт приёмки.</li></ol>
 </section>
 <section id="questions"><div><small>Перед началом ремонта</small><h2>Частые вопросы</h2></div><div>
 ${[
 ['Сколько стоит замер?','Выезд и замер в Казани и пригороде бесплатны. Время согласуем с вами заранее.'],
 ['Может ли измениться смета?','При прежнем объёме работ цена остаётся фиксированной. Изменения, например замену материала, согласуем с вами и оформляем дополнительным соглашением.'],
 ['Когда нужна предоплата?','Аванс нужен для первой закупки материалов. Далее вы оплачиваете каждый этап после приёмки.'],
 ['Кто покупает материалы?','Мы закупаем материалы по смете и показываем накладные. Если вы предпочитаете покупать сами, оставим в смете только работы.'],
 ['На что действует гарантия?','Гарантия распространяется на все работы. Исключения — механические повреждения и вмешательство третьих лиц. Замечания по списку устраняем в течение двух недель.']
 ].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}
 </div></section>`
}
function related(type,key){
 const list=type==='style'?families.map(g=>g.split(' ')).find(g=>g.includes(key)):Object.keys(catalog[type])
 const i=list.indexOf(key)
 return list.slice(i+1).concat(list.slice(0,i)).filter(k=>catalog[type][k].status!=="soon").slice(0,3)
}
const themes={
contemporary:'f4efe6 394633',loft:'f4e9de 633524',minimalism:'f1f0eb 40453f',classic:'f8f0e2 563b30',artnouveau:'f3efdb 394b24',neoclassic:'edf1f3 385065',artdeco:'f4ecde 113f43',eco:'edf0e3 414f29',hitech:'edf2f6 283947',industrial:'eee9e4 43352e',provence:'f5eff4 604660',midcentury:'f6ebd6 74451d',scandi:'f3f2ea 455d58',japandi:'f2ebdf 594931',wabisabi:'eee5d9 54483b',boho:'f8e9dc 833f26',bohochic:'f9ebea 784452',chalet:'f4e9dd 443023',mediterranean:'eff5f8 164675',country:'f3efde 525630',victorian:'edece0 203c32',empire:'f3eedc 244535',baroque:'f6e8df 63232c',rococo:'fbefeb 844957',colonial:'f2ebdd 503a24',moroccan:'eaf3ed 14524b',ethnic:'faebdf 783827',fusion:'edf0f7 233e67',retro:'f9e9d7 82381a',vintage:'f7ece6 71434a',biophilic:'ebf2e7 224930',constructivism:'f5ece4 792721',steampunk:'f2e6d9 4b2e22',tropical:'ecf3e5 295137'}
const materials={
 stone:'contemporary minimalism classic neoclassic empire baroque wabisabi',
 mineral:'loft industrial hitech constructivism steampunk',
 linen:'provence boho bohochic country colonial ethnic vintage',
 wood:'chalet midcentury retro scandi',
 silk:'artdeco artnouveau victorian rococo fusion moroccan',
 paper:'japandi eco mediterranean biophilic tropical'
}
function tint(key,el=document.body){
 const [paper,accent]=(themes[key]||'fbf6ec 1f3a2e').split(' ')
 el.style.setProperty('--paper','#'+paper)
 el.style.setProperty('--accent','#'+accent)
 if(el===document.body){
  el.dataset.style=key
  el.dataset.material=Object.keys(materials).find(m=>materials[m].split(' ').includes(key))||''
 }
}


// The first play request always comes directly from a sound button.
const audio=$('#music'),level=$('#level'),sound=$('#sound')
let musicKey='',enabled=false,fadeTimer,changeToken=0
let volume=.045
try{
 const prefs=JSON.parse(localStorage.getItem('journalSound'))
 if(prefs&&prefs.volume>=0&&prefs.volume<=1)volume=Number(prefs.volume)
 audio.muted=prefs?.muted??true
}catch{audio.muted=true}
const gain=()=>volume*.24
let context,output,actualGain=gain()
function applyGain(value){
 actualGain=Math.min(1,Math.max(0,value))
 if(output){
  output.gain.setTargetAtTime(actualGain,context.currentTime,.012)
 }else audio.volume=actualGain
}
function prepareSound(){
 // Mobile WebViews can ignore HTMLMediaElement.volume. Keep local files on native playback.
 const Engine=window.AudioContext||window.webkitAudioContext
 if(!context && Engine && location.protocol!=='file:'){
  try{
   const ctx=new Engine(),node=ctx.createGain()
   node.gain.value=0
   node.connect(ctx.destination)
   ctx.createMediaElementSource(audio).connect(node)
   context=ctx;output=node
   audio.volume=1
  }catch{ /* Native playback remains available without Web Audio. */ }
 }
 if(context&&context.state!=='running')context.resume().catch(()=>{})
}
applyGain(actualGain)
function indicator(){
 const on=enabled&&!audio.muted&&volume>0
 for(const b of [sound,quiet]){
  b.setAttribute('aria-pressed',String(on))
  b.title=on?'Выключить музыку':'Включить музыку'
  b.setAttribute('aria-label',b.title)
  b.querySelector('path:last-child').style.display=on?'none':''
 }
 for(const s of [level,slider]){
  s.step='.005'
  if(s.valueAsNumber!==volume)s.value=volume
  s.setAttribute('aria-valuetext',Math.round(volume*100)+' %')
 }
}
function remember(){
 try{localStorage.setItem('journalSound',JSON.stringify({volume,muted:!enabled}))}catch{}
 indicator()
}
function startTrack(token){
 if(audio.dataset.path!==musicKey){
  audio.dataset.path=musicKey
  audio.src=asset(musicKey)
 }
 return audio.play().catch(()=>{
  if(token===changeToken){enabled=false;remember()}
 })
}
function chooseMusic(path){
 if(musicKey===path)return
 musicKey=path
 const token=++changeToken
 clearInterval(fadeTimer)
 if(!enabled)return
 function fade(from,to,duration,done){
  const t=performance.now()
  fadeTimer=setInterval(()=>{
   const f=Math.min(1,(performance.now()-t)/duration)
   applyGain(from+(to-from)*f)
   if(f===1){clearInterval(fadeTimer);done?.()}
  },30)
 }
 fade(actualGain,0,850,async()=>{
  await startTrack(token)
  if(token===changeToken&&enabled)fade(0,gain(),1200)
 })
}
function setSound(on){
 clearInterval(fadeTimer)
 changeToken++
 enabled=on
 if(on&&!volume)volume=.045
 audio.muted=!on
 if(on){
  prepareSound()
  applyGain(0)
  startTrack(changeToken)
  const start=performance.now()
  fadeTimer=setInterval(()=>{
   const t=Math.min(1,(performance.now()-start)/1000)
   applyGain(gain()*t)
   if(t===1)clearInterval(fadeTimer)
  },30)
 }
 else audio.pause()
 remember()
}
sound.onclick=()=>setSound(!enabled)
function changeVolume(e){
 volume=+e.target.value
 if(!volume)setSound(false)
 else{
  if(!enabled||audio.dataset.path!==musicKey)setSound(true)
  else{clearInterval(fadeTimer);applyGain(gain());remember()}
 }
}
level.oninput=changeVolume

function swipe(el,move){
 let start
 el.ondragstart=e=>e.preventDefault()
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  if(e.target.closest('button'))return
  start=e
  el.setPointerCapture(e.pointerId)
 }
 el.onpointercancel=()=>{start=null}
 el.onpointerup=e=>{
  if(!start||start.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
  start=null
  if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.25))move(dx<0?1:-1)
 }
}
function enterButton(parent,key){
 return button(parent,'Погружение',svg('expand',19)+'Погружение',()=>openTour(key),'enterTour')
}
let current,heroPaused=reduced.matches
const styleFrames=['Гостиная','Кухня и столовая','Спальня','Ванная','Детали']
function frameCaption(d,key,i){
 if(!d)return captions[i]
 if(roomCaptions[key])return roomCaptions[key][i]
 if(observations[key])return i===4?observations[key][0]:styleFrames[i]
 return d.caption
}
const captions=['Рассвет','Утро','День','Закат','Вечер','Ночь']
function photoReel(files,loop=false){
 const el=document.createElement('span')
 el.className='photoReel'
 const layers=[new Image(),new Image()]
 if(!loop){
  const line=document.createElement('i')
  line.className='reelLine'
  line.style.setProperty('--length',((files.length-1)*(reduced.matches?3:4.4)+3.2)+'s')
  el.append(line)
 }
 layers.forEach(pic=>{pic.alt='';pic.decoding='async';el.append(pic)})
 let slot=0,index=0,version=0,timer,fade,paused=true
 layers[0].loading=loop?'lazy':'eager'
 if(loop)layers[0].src=asset(files[0])
 layers[1].style.opacity='0'
 function pause(){
  paused=true;version++;clearTimeout(timer);fade?.pause()
 }
 async function advance(){
  const stamp=++version,next=(index+1)%files.length,top=layers[1-slot]
  if(!loop&&!next){timer=setTimeout(()=>api.onend?.(),3200);return}
  top.style.opacity='0';top.style.zIndex=1
  top.loading='eager';top.src=asset(files[next])
  try{await Promise.all([top.decode(),new Promise(resolve=>{timer=setTimeout(resolve,3000)})])}
  catch{if(stamp===version){pause();api.onend?.()}return}
  if(stamp!==version||paused)return
  fade=top.animate([{opacity:0},{opacity:1}],{duration:reduced.matches?0:1400,easing:'ease-in-out',fill:'forwards'})
  fade.onfinish=()=>{
   top.style.opacity='1';top.style.zIndex=0
   layers[slot].style.opacity='0';fade.cancel();fade=null
   slot=1-slot;index=next
   if(!paused)advance()
  }
 }
 const api={el,pause,get paused(){return paused},play(){
  if(!paused)return
  paused=false
  if(!layers[slot].hasAttribute('src'))layers[slot].src=asset(files[index])
  if(fade)fade.play();else advance()
 },destroy(){pause();fade?.cancel();fade=null;el.remove()}}
 return api
}
function comparison(){
 const el=document.createElement('section')
 el.className='duet';el.id='space'
 el.innerHTML='<small>II · Пространство</small><h2>Пять стилей одной гостиной</h2><div class="pair"><img loading="lazy" alt=""><img loading="lazy" alt=""></div><div class="pairTools"><select aria-label="Слева"></select><input type="range" aria-label="Граница сравнения" value="50"><select aria-label="Справа"></select></div>'
 const [right,left]=el.querySelectorAll('img'),range=el.querySelector('input')
 const pair=el.querySelector('.pair'),menus=[...el.querySelectorAll('select')]
 function updateMenus(){
  menus.forEach((select,i)=>{
   for(const option of select.options)option.disabled=option.value===menus[1-i].value
  })
 }
 el.querySelectorAll('select').forEach((sel,i)=>{
  for(const k of Object.keys(catalog.compare))sel.add(new Option(catalog.style[k].name,k))
  sel.selectedIndex=i
  sel.onchange=()=>{
   if(sel.value===menus[1-i].value)sel.value=[...sel.options].find(o=>o.value!==menus[1-i].value).value
   const img=i?right:left
   img.alt=catalog.style[sel.value].name
   picture(img,catalog.compare[sel.value])
   updateMenus()
  }
 })
 menus.forEach(sel=>sel.onchange())
 range.oninput=()=>{
  left.style.clipPath='inset(0 '+(100-range.value)+'% 0 0)'
  pair.style.setProperty('--split',range.value+'%')
 }
 let gesture,frame=0
 function paintSplit(){
  frame=0
  if(!gesture)return
  range.value=(gesture.x-gesture.left)*100/gesture.width
  range.oninput()
 }
 pair.ondragstart=()=>false
 pair.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const {left,width}=pair.getBoundingClientRect()
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left,width,active:e.pointerType==='mouse'}
  pair.setPointerCapture(e.pointerId)
  if(gesture.active)paintSplit()
 }
 pair.onpointermove=e=>{
  if(gesture?.id!==e.pointerId)return
  if(!gesture.active){
   const dx=Math.abs(e.clientX-gesture.x),dy=Math.abs(e.clientY-gesture.y)
   if(Math.max(dx,dy)<6)return
   if(dy>dx){gesture=null;return}
   gesture.active=true
  }
  gesture.x=e.clientX
  if(!frame)frame=requestAnimationFrame(paintSplit)
 }
 pair.onpointercancel=pair.onlostpointercapture=pair.onpointerup=e=>{
  if(gesture?.id!==e.pointerId)return
  cancelAnimationFrame(frame);frame=0
  if(e.type==='pointerup'){gesture.x=e.clientX;paintSplit()}
  gesture=null
 }
 cleanups.push(()=>cancelAnimationFrame(frame))
 range.oninput()
 el.insertAdjacentHTML('beforeend','<div class="spaceLinks"><span>Потяните за разделитель</span><a href="#/" data-to="collections">К подборкам ↓</a></div>')
 return el
}
function gallery(d,key,initial=0){
 let paused=d?reduced.matches:heroPaused
 const home=!d,photos=d?.photos||catalog.hero,count=photos.length
 const frame=document.createElement('figure')
 frame.className=home?'cover':'album'
 frame.innerHTML='<div class="frame"></div><figcaption class="bar"><div class="label"><small></small><span></span></div><div class="controls"></div></figcaption>'
 const box=frame.firstChild,bar=frame.lastChild,controls=bar.lastChild
 let pos=initial,requested=pos,token=0,timer,film,filmButton,visible=true
 const images=photos.map((src,i)=>{
  const img=new Image()
  if(home)img.style.setProperty('--focus',[38,39,40,41,42,43][i]+'%')
  img.alt=home?'Гостиная с камином · '+captions[i]:d.name+' · '+frameCaption(d,key,i)+' · '+(i+1)
  if(i===pos){img.className='current';img.fetchPriority='high';picture(img,src)}
  box.append(img);return img
 })
 const pin=selection.pin(box)
 const dots=[],thumbs=[]
 function sync(){
  const playing=!!film
  pin.hidden=playing;selection.bind(pin,photos[pos])
  frame.querySelector('small').textContent=home?'Дизайн и ремонт в Казани':pad(pos+1)+' / '+pad(count)
  frame.querySelector('.label span').textContent=playing?'Фототур':frameCaption(d,key,pos)
  dots.forEach((b,i)=>b.setAttribute('aria-current',i===pos))
  thumbs.forEach((b,i)=>b.setAttribute('aria-current',i===pos))
  if(filmButton)label(filmButton,playing?'Закрыть фототур':'Смотреть фототур',playing?svg('close',17)+'Закрыть':svg('play',17)+'Фототур')
  const hold=playing?film.paused:paused
  frame.classList.toggle('filmPaused',hold)
  label(toggle,hold?'Продолжить':'Пауза',svg(hold?'play':'pause',21))
  restart()
 }
 function restart(){
  clearTimeout(timer)
  const running=!selection.open&&!paused&&visible&&!document.hidden&&!tour.open&&!film
  frame.classList.toggle('running',running)
  if(running)timer=setTimeout(()=>show(requested+1,true),home?5000:6800)
  const next=(pos+1)%count
  if(running&&!images[next].hasAttribute('src')){images[next].fetchPriority='low';picture(images[next],photos[next])}
 }
 function endFilm(){
  if(!film)return
  film.destroy();film=null;frame.classList.remove('inFilm','filmIdle')
  sync()
 }
 async function show(index,automatic=false){
  if(home&&!automatic){paused=heroPaused=true;clearTimeout(timer)}
  endFilm()
  const id=++token,i=requested=(index+count)%count
  clearTimeout(timer)
  if(!images[i].hasAttribute('src'))picture(images[i],photos[i])
  try{await images[i].decode()}catch{if(id===token)restart();return}
  if(id!==token||!frame.isConnected)return
  if(i!==pos){
   for(const img of images)img.className=''
   images[pos].className='previous'
   images[i].className='current'
   pos=i
  }
  sync()
 }
 function move(step){show(requested+step)}
 button(controls,'Предыдущий кадр',svg('prev',26),()=>move(-1),'arrow')
 if(!home){
  const group=document.createElement('div')
  group.className='dots';controls.append(group)
  photos.forEach((_,i)=>dots.push(button(group,'Кадр '+(i+1),'',()=>show(i))))
 }
 button(controls,'Следующий кадр',svg('next',26),()=>move(1),'arrow')
 const toggle=button(controls,'Пауза','',()=>{
  if(film){
   if(film.paused)film.play()
   else film.pause()
  }else{paused=!paused;if(home)heroPaused=paused}
  sync()
 },'toggle')
 swipe(box,move)
 if(home){
  const links=document.createElement('div');links.className='actions'
  links.innerHTML='<a href="#/" data-to="styles">Все стили '+svg('down',18)+'</a>'
  enterButton(links);bar.append(links)
 }else{
  const strip=document.createElement('div')
  strip.className='strip'
  photos.forEach((src,i)=>{
   const b=button(strip,'Показать кадр '+(i+1),'',()=>show(i))
   const pic=new Image();pic.alt='';pic.decoding='async';picture(pic,src.replace('editorial/','editorial/thumb-'),'180px')
   b.append(pic);thumbs.push(b)
  })
  frame.append(strip)
  if(d.video){
   filmButton=button(controls,'Смотреть фототур','',()=>{
    if(film){endFilm();return}
    token++
    film=photoReel(photos.slice(pos).concat(photos.slice(0,pos)))
    film.onend=endFilm
    film.el.setAttribute('aria-label','Фототур')
    let idle
    const wake=()=>{
     clearTimeout(idle)
     frame.classList.remove('filmIdle')
     idle=setTimeout(()=>{if(film&&!film.paused&&!reduced.matches)frame.classList.add('filmIdle')},2800)
    }
    const destroy=film.destroy
    film.destroy=()=>{clearTimeout(idle);frame.onpointermove=frame.onpointerdown=frame.onfocusin=null;destroy()}
    frame.onpointermove=frame.onpointerdown=frame.onfocusin=wake
    wake()
    frame.classList.add('inFilm')
    box.append(film.el);film.play();sync()
   },'film')
  }
 }
 const observer=new IntersectionObserver(([e])=>{
  if(!frame.isConnected)return
  visible=e.isIntersecting
  if(!visible&&film){film.pause();sync()}
  restart()
 })
 observer.observe(box)
 current={move,frame,restart,sync,stop(){paused=true},get pos(){return pos},
  suspend(){clearTimeout(timer);film?.pause()},
  destroy(){observer.disconnect();token++;this.suspend();film?.destroy()}
 }
 sync();return frame
}

function cards(type,keys=Object.keys(catalog[type])){
 return '<div class="grid">'+keys.map(k=>{
  const d=catalog[type][k]
  const meta=type==='project'?d.caption+' · '+d.photos.length+' фото':type==='style'?styleLines[k]:''
  const title=type==='style'?d.caption||d.name:d.name
  return '<a class="tile" href="#/'+type+'/'+k+'"><div class="crop"><img decoding="async" loading="lazy" data-file="'+(type==='project'?d.thumb:d.photos[0])+'" alt=""></div><b>'+title+svg('open',18)+(meta?'<small>'+meta+'</small>':'')+'</b></a>'
 }).join('')+'</div>'
}
function heading(name,n){
 return '<div class="title"><small>'+n+'</small><h2>'+name+'</h2></div>'
}
function portfolio(){
 const section=document.createElement('section')
 section.id='projects'
 section.innerHTML=`<h2>Реализованные объекты</h2>${cards('project')}`
 return section
}
const cleanups=[],clips=[]
function updateClips(){
 const active=document.hidden||tour.open||selection.open?null:clips.filter(c=>c.visible&&!c.hold).sort((a,b)=>b.visible-a.visible)[0]
 for(const c of clips){
  const play=c===active
  if(c.playing===play)continue
  c.playing=play
  if(!play)c.vid.pause()
  label(c.stop,play?'Пауза':'Смотреть',play?svg('pause',18)+'Пауза':svg('play',18)+'Смотреть')
 }
 if(active)active.vid.play()
}
function localScene(id,photos){
 const el=document.createElement('span'),video=document.createElement('video')
 el.className='portraitScene'
 video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true
 video.preload='none';video.dataset.file=photos[0]
 el.append(video)
 let backup,playing=false,disposed=false
 function fallback(){
  if(disposed||backup)return
  backup=photoReel(photos,true)
  video.replaceWith(backup.el)
  video.pause()
  if(playing)backup.play()
 }
 video.onerror=fallback
 return {el,play(){
  if(playing||disposed)return
  playing=true
  if(backup)return backup.play()
  if(!video.src)video.src='media/TikVideo.App_'+id+'-hd'+(id==='7700254737567911200'?'-stream':'-avc')+'.mp4'
  video.play().catch(err=>{if(playing&&err.name!=='AbortError')fallback()})
 },pause(){
  playing=false;video.pause();backup?.pause()
 },destroy(){
  disposed=true;video.onerror=null;this.pause();video.removeAttribute('src');video.load();backup?.destroy()
 }}
}
function interludes(){
 const tiles=root.querySelectorAll('#styles .tile')
 tiles.forEach((tile,i)=>{
  tile.dataset.number=pad(i+1)
  tile.querySelector('b').dataset.number=pad(i+1)
  if([1,10,21,23,26,31,34].includes(i+1))tile.classList.add('wide')
  if([14,30].includes(i+1))tile.classList.add('spread')
 })
 const scenes=[
  [8,'city','contemporary','7699828137856732468','Город за стеклом'],
  [20,'fire','chalet','7700254737567911200','Тепло шале'],
  [26,'coast','mediterranean','7573289264834743570','Свет и лён']
 ]
 for(const [after,name,key,n,alt] of scenes){
  const wrap=document.createElement('div'),d=catalog.style[key]
  wrap.className='interlude '+name
  const photos=[d.photos[0],d.photos[name==='coast'?3:2],d.photos[4]]
  const vid=localScene(n,photos)
  wrap.classList.add('portraitPair')
  vid.el.setAttribute('aria-label',alt)
  const detail=new Image()
  detail.alt='';detail.loading='lazy';detail.dataset.file=d.photos[1]
  const foot=document.createElement('div')
  foot.innerHTML='<a href="#/style/'+key+'">'+alt+' · '+d.name+' '+svg('open',16)+'</a>'
  const c={vid,hold:reduced.matches||!!navigator.connection?.saveData,visible:0}
  c.stop=button(foot,'Смотреть','',()=>{c.hold=!c.hold;updateClips()})
  clips.push(c)
  wrap.append(vid.el,detail,foot);tiles[after-1].after(wrap)
  const observer=new IntersectionObserver(([e])=>{
   c.visible=e.intersectionRatio>=.18?e.intersectionRatio:0
   updateClips()
  },{threshold:[0,.18,.4,.6,.8,1]})
  observer.observe(vid.el)
  cleanups.push(()=>{observer.disconnect();vid.destroy()})
 }
}
function paletteRoom(){
 const section=document.createElement('section')
 section.id='palette'
 section.className='duet studio'
 section.innerHTML=`<div class="paletteHeading"><small>Выберите цвет стены</small><h2>Одна гостиная, шесть оттенков</h2></div>
 <div class="paintRoom"><img loading="lazy" alt="Гостиная с рельефным панно и панорамным окном">
 <svg aria-hidden="true" viewBox="0 0 800 450">
 <path fill-rule="evenodd" d="M160 16H800V314H794Q797 273 785 277L789 276V61H696V315H659V276Q657 269 641 267Q632 259 612 259L617 249L586 251L560 249L555 260H311L309 252L286 254L266 249L246 252L221 250L229 267Q197 269 195 278V315H176V173L229 165V172L209 183H250L231 172V162L174 171V315H160Z M237 71H626V235H237Z"/>
 </svg></div><div class="studioTools"><div class="samples" role="group" aria-label="Цвет стены"></div><output aria-live="polite"></output></div>`
 picture(section.querySelector('img'),catalog.compare.minimalism)
 const group=section.querySelector('.samples'),wall=section.querySelector('path')
 const colors=[['Лён','#ffffff'],['Шалфей','#a0b595'],['Терракота','#cb795c'],['Сланец','#839eb3'],['Хвоя','#406a60'],['Графит','#565663']]
 for(const [name,color] of colors){
  const b=button(group,name,'',()=>{
   for(const item of group.children)item.setAttribute('aria-pressed',String(item===b))
   wall.style.fill=color
   section.style.setProperty('--wash',color==='#ffffff'?'#d1bba4':color)
   section.querySelector('output').textContent=name
  })
  b.style.setProperty('--sample',color==='#ffffff'?'#d1bba4':color)
 }
 group.firstChild.click()
 return section
}
function furnishing(){
 const section=document.createElement('section')
 section.id='furnishing'
 section.className='duet studio furnishing'
 section.innerHTML=`<div><small>От пустой комнаты до интерьера</small><h2>Как оживает комната</h2>
 <div class="rooms" role="group" aria-label="Выберите комнату"></div></div>
 <video playsinline muted preload="metadata" aria-label="Обустройство комнаты"></video>
 <div class="timeline"><div class="studioTools"><button type="button"></button><output></output></div>
 <input type="range" min="0" max="1000" value="0" aria-label="Этап обустройства">
 <div class="studioTools"><button>В начале</button><button>Готовый интерьер</button></div></div>`
 const v=section.querySelector('video'),tabs=section.querySelector('.rooms'),range=section.querySelector('input')
 const [toggle,start,end]=section.querySelectorAll('.timeline button'),out=section.querySelector('output')
 let disposed=false,pending=null
 function sync(){
  const name=v.ended?'Повторить':v.paused?'Смотреть':'Пауза'
  label(toggle,name,svg(v.paused?'play':'pause',18)+name)
 }
 function progress(t=v.duration?v.currentTime/v.duration:0){
  const value=Math.round(t*1000)
  if(range.valueAsNumber!==value)range.value=value
  out.textContent=Math.round(t*100)+' %'
  range.setAttribute('aria-valuetext',out.textContent)
 }
 function applySeek(){
  if(pending===null||!Number.isFinite(v.duration))return
  const time=v.duration*pending
  pending=null
  v.currentTime=time
 }
 function seek(value,immediate=false){
  v.pause()
  progress(value)
  pending=value
  if(immediate||!v.seeking)applySeek()
 }
 range.oninput=()=>seek(range.value/1000)
 range.onchange=applySeek
 start.onclick=()=>seek(0,true);end.onclick=()=>seek(1,true)
 toggle.onclick=()=>{
  if(!v.paused){progress();return v.pause()}
  applySeek()
  if(v.ended||v.currentTime>=v.duration-.05)v.currentTime=0
  v.play().catch(err=>{if(!disposed&&err.name!=='AbortError')out.textContent='Видео недоступно'})
 }
 v.onplay=v.onpause=sync
 v.onended=()=>{sync();if(v.ended)progress(1)}
 v.onseeked=()=>{if(!v.seeking)applySeek();sync()}
 v.ontimeupdate=()=>{if(!v.paused&&!v.seeking)progress()}
 v.onloadedmetadata=()=>{range.disabled=start.disabled=end.disabled=false;progress()}
 v.onerror=()=>{out.textContent='Видео недоступно';toggle.disabled=true}
 function addRoom(name,src){
  const b=button(tabs,name,name,()=>{
   if(b.getAttribute('aria-pressed')==='true')return
   for(const item of tabs.children)item.setAttribute('aria-pressed',String(item===b))
   pending=null
   v.pause();v.muted=true
   v.setAttribute('aria-label',name+' — обустройство')
   v.poster=src.replace(/(-avc|-stream)?[.]mp4$/,'.jpg')
   v.src=src
   range.disabled=start.disabled=end.disabled=true;toggle.disabled=false
   sync();progress(0)
  })
 }
 const archive='media/TikVideo.App_'
 addRoom('Гостиная',archive+'7697965892004531469-hd-stream.mp4')
 addRoom('Спальня',archive+'7670260796974255390-hd-stream.mp4')
 addRoom('Гостиная с деревянной отделкой','media/living-wood-avc.mp4')
 addRoom('Детская','media/детская-stream.mp4')
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){if(!v.hasAttribute('src'))tabs.firstChild.click()}
  else v.pause()
 })
 observer.observe(section)
 const onHide=()=>{if(document.hidden||tour.open)v.pause()}
 document.addEventListener('visibilitychange',onHide);document.addEventListener('journalimmersive',onHide)
 cleanups.push(()=>{disposed=true;observer.disconnect()
  document.removeEventListener('visibilitychange',onHide);document.removeEventListener('journalimmersive',onHide);v.onerror=null;v.pause();v.removeAttribute('src');v.load()})
 return section
}
const openedSpreads=new Set()
function revealSpreads(restoring){
 // Touch scrolling can outrun IntersectionObserver. Never hide cards awaiting a reveal.
 if(reduced.matches||!Element.prototype.animate||matchMedia('(pointer:coarse)').matches)return
 let lastY=scrollY,lastTime=performance.now(),fastUntil=0
 const active=new Set()
 function track(){
  const now=performance.now(),delta=Math.abs(scrollY-lastY)
  if(delta>innerHeight*.32||delta/Math.max(16,now-lastTime)>1.65){
   fastUntil=now+170
   for(const a of active)a.finish()
  }
  lastY=scrollY;lastTime=now
 }
 function motion(node,frames,duration,delay,easing){
  const a=node.animate(frames,{duration,delay,easing,fill:'backwards'})
  active.add(a)
  a.onfinish=a.oncancel=()=>active.delete(a)
 }
 const ids=new Map()
 function show(el,instant=false,delay=0){
  const target=el.querySelector('.crop')||el
  if(!ids.has(el))return
  reveal.unobserve(el)
  openedSpreads.add(ids.get(el))
  ids.delete(el)
  if(instant||reduced.matches)return
  if(performance.now()<fastUntil)return
  const fade=[{opacity:.6},{opacity:1}],ease='cubic-bezier(.22,1,.36,1)'
  motion(target,fade,520,delay,ease)
  if(el!==target){
   motion(target.firstElementChild,[{transform:'scale(1.035)'},{transform:'scale(1)'}],1100,delay,ease)
   motion(el.lastElementChild,fade,460,delay,ease)
  }
 }
 const reveal=new IntersectionObserver(entries=>{
  let n=0
  for(const e of entries){
   if(!e.isIntersecting)continue
   show(e.target,e.boundingClientRect.top<innerHeight*.25,40*(n++%3))
  }
 },{rootMargin:'160px 0px'})
 for(const el of root.querySelectorAll('.tile,.interlude')){
  const id=route+'|'+(el.hash||'scene:'+el.querySelector('a').hash)
  if(openedSpreads.has(id))continue
  if(restoring&&el.getBoundingClientRect().top<innerHeight){openedSpreads.add(id);continue}
  ids.set(el,id)
  el.onfocusin=()=>show(el,true)
  reveal.observe(el)
 }
 function disable(){
  if(!reduced.matches)return
  for(const target of ids.keys())show(target,true)
  for(const a of active)a.cancel()
 }
 reduced.addEventListener('change',disable)
 addEventListener('scroll',track,{passive:true})
 cleanups.push(()=>{
  reveal.disconnect();removeEventListener('scroll',track)
  reduced.removeEventListener('change',disable)
  for(const a of active)a.cancel()
 })
}
function catalogBackground(selector,photos){
 const title=root.querySelector(selector)
 if(!title||photos.length!==3)return
 const label=document.createElement('div')
 label.className='chapterLabel'
 label.append(...title.childNodes)
 title.append(label)
 title.classList.add('chapterView')
 roomBackground(selector,photos)
}
function decorate(restoring){
 if(route==='#/'){
  catalogBackground('#styles > .title',['artdeco-4','japandi-5','contemporary-4'])
  catalogBackground('#collections > .title',['details-1','details-2','details-4'])
 }else{
  const previews=[...root.querySelectorAll('.folder + section .tile')].map(tile=>{
   const [,type,key]=tile.hash.split('/')
   const frames=catalog[type][key].photos
   return frames[Math.floor(frames.length/2)]
  })
  catalogBackground('.folder + section > .title',previews)
 }
 // Paint the small inlined photo straight away. Keep it as the current image while
 // the browser downloads the responsive candidate, even on a slow connection.
 const previews=typeof cardPreviews==='undefined'?{}:cardPreviews
 const pending=new Map()
 async function upgrade(el){
  pending.delete(el)
  lazy.unobserve(el)
  const path=el.dataset.file
  if(el.tagName==='VIDEO'){el.poster=asset(path);return}
  const crop=el.closest('.crop')
  if(!previews[path]){
   el.loading='eager'
   picture(el,path,crop?previewSize(crop):'100vw')
   return
  }
  // Changing srcset in place can clear the existing image before the new one paints.
  const full=el.cloneNode(false)
  picture(full,path,crop?previewSize(crop):'100vw')
  try{await full.decode()}catch{return}
  if(el.isConnected){
   el.replaceWith(full)
   if(full.parentElement.classList.contains('roomBackground'))el.onload?.()
  }
 }
 const ahead=Math.round(Math.max(800,Math.min(1500,innerHeight*1.5)))
 const lazy=new IntersectionObserver(entries=>{
  for(const {target:el,isIntersecting} of entries){
   clearTimeout(pending.get(el))
   pending.delete(el)
   if(!isIntersecting)continue
   // A quick flick past a card should not queue a full-size download.
   pending.set(el,setTimeout(()=>upgrade(el),70))
  }
 },{rootMargin:ahead+'px 0px'})
 const sizing=new ResizeObserver(entries=>{
  for(const {target} of entries){
   for(const img of target.querySelectorAll('img[srcset]')){
    const sizes=previewSize(target)
    if(img.sizes!==sizes)img.sizes=sizes
   }
  }
 })
 root.querySelectorAll('.tile .crop').forEach(el=>sizing.observe(el))
 cleanups.push(()=>sizing.disconnect())
 root.querySelectorAll('[data-file]').forEach(el=>{
  const preview=previews[el.dataset.file]
  if(preview){
   if(el.tagName==='VIDEO')el.poster=preview
   else{el.loading='eager';el.src=preview}
  }
  lazy.observe(el)
 })
 revealSpreads(restoring)
 cleanups.push(()=>{lazy.disconnect();for(const timer of pending.values())clearTimeout(timer)})
 let releasePreview
 for(const tile of root.querySelectorAll('.tile')){
 const [,type,slug]=tile.hash.split('/'),d=catalog[type][slug],crop=tile.querySelector('.crop')
 let cycle,overlay,seq=0,index=0
 function stop(){
 clearInterval(cycle);cycle=null;seq++
 if(overlay)overlay.classList.remove('lit')
 }
 function start(){
 if(cycle||reduced.matches||tour.open)return
 releasePreview?.();releasePreview=()=>{stop();if(overlay)overlay.getAnimations().forEach(a=>a.finish())}
 if(!overlay){overlay=new Image();overlay.alt='';overlay.className='peek';crop.append(overlay)}
 const id=++seq
 async function flip(){
 if(document.hidden||tour.open||tile.getBoundingClientRect().bottom<0||tile.getBoundingClientRect().top>innerHeight)return stop()
 if(overlay.classList.contains('lit')){overlay.classList.remove('lit');return}
 index=(index+1)%d.photos.length||1
 picture(overlay,d.photos[index],previewSize(crop))
 try{await overlay.decode();if(id===seq)overlay.classList.add('lit')}catch{}
 }
 cycle=setTimeout(()=>{cycle=setInterval(flip,4200);flip()},420)
 }
 tile.onpointerenter=e=>{if(e.pointerType==='mouse')start()}
 tile.onpointerleave=tile.onblur=stop
 tile.onfocus=()=>{if(tile.matches(':focus-visible'))start()}
 cleanups.push(stop)
 }
}
const tour=document.createElement('dialog')
tour.className='theatre'
tour.setAttribute('aria-label','Погружение')
tour.innerHTML='<div class="topTour"><div class="jump"><select aria-label="Выбрать стиль">'+order.map((k,i)=>'<option value="'+k+'">'+pad(i+1)+'   '+catalog.style[k].name+'</option>').join('')+'</select></div><button class="leave" aria-label="Выйти из погружения">'+svg('close',26)+'</button></div><div class="screen"><img alt=""><img alt=""></div><div class="bottomTour"><small></small><div class="steps"></div><div class="mini"><button>'+sound.innerHTML.replace('id="slash"','')+'</button><input aria-label="Громкость музыки" type="range" min="0" max="1" step=".01"></div></div>'
document.body.append(tour)
const screens=[...tour.querySelectorAll('img')],steps=$('.steps'),jump=$('.jump select')
const quiet=$('.mini button'),slider=$('.mini input')
quiet.onclick=sound.onclick;slider.oninput=changeVolume;indicator()
for(const button of [sound,quiet]){
 let hide
 const reveal=()=>{
  clearTimeout(hide)
  button.parentElement.classList.add('engaged')
  hide=setTimeout(()=>button.parentElement.classList.remove('engaged'),3600)
 }
 button.addEventListener('pointerdown',reveal)
 const control=button.parentElement.querySelector('input')
 for(const event of ['pointerdown','input','pointerup'])control.addEventListener(event,reveal)
}
let tourIndex=0,layer=0,turn=0,clock,halted,oldTrack,hideTimer,full=false
const touchTour=matchMedia('(pointer:coarse), (max-width:760px), (max-height:540px)')
function hideTourControls(){
 clearTimeout(hideTimer)
 if(tour.open)tour.classList.add('idle')
}
function revealControls(){
 clearTimeout(hideTimer)
 tour.classList.remove('idle')
 if(tour.open && (touchTour.matches||(!halted&&!reduced.matches))){
  hideTimer=setTimeout(()=>{
   if(tour.querySelector('input:active,button:active,select:active'))return
   hideTourControls()
  },touchTour.matches?1800:2500)
 }
}
matchMedia('(orientation:landscape)').addEventListener('change',()=>{
 if(tour.open && touchTour.matches)hideTourControls()
})
function schedule(){
 clearTimeout(clock)
 label(freeze,halted?'Продолжить':'Пауза',svg(halted?'play':'pause'))
 if(!halted&&tour.open&&!document.hidden)clock=setTimeout(()=>shiftTour(1),6800)
}
async function shiftTour(step){
 const id=++turn
 clearTimeout(clock)
 tourIndex=(tourIndex+step+order.length*5)%(order.length*5)
 const n=Math.floor(tourIndex/5),k=order[n],d=catalog.style[k],i=tourIndex%5
 const pic=screens[1-layer]
 picture(pic,d.photos[i])
 try{await pic.decode()}catch{if(id===turn)schedule();return}
 if(id!==turn||!tour.open)return
 tint(k,tour);pic.alt=d.name
 const first=!screens[layer].hasAttribute('src')
 screens[layer].className=first?'':'previous'
 pic.className=first?'front initial':'front';layer=1-layer
 jump.value=k
 selection.bind(selection.tourPin,d.photos[i])
 tour.style.setProperty('--tour-fill',((i+1)*20)+'%')
 for(const offset of [-1,1]){
  const j=(tourIndex+offset+order.length*5)%(order.length*5)
  const next=new Image()
  next.fetchPriority='low';picture(next,catalog.style[order[Math.floor(j/5)]].photos[j%5])
 }
 tour.querySelector('small').textContent=pad(i+1)+' / 05'
 chooseMusic(d.track);schedule()
}
const tourViewport=document.querySelector('meta[name="viewport"]')
const normalViewport=tourViewport.content
function openTour(k){
 if(navigator.maxTouchPoints)tourViewport.content=normalViewport+',viewport-fit=cover'
 oldTrack=musicKey
 current.suspend()
 tourIndex=Math.max(0,order.indexOf(k))*5+(k?current.pos:0)
 halted=reduced.matches
 tour.showModal();document.dispatchEvent(new Event('journalimmersive'))
 document.body.classList.add('watching')
 if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})
 updateClips();revealControls();shiftTour(0)
}
function closeTour(){
 if(!tour.open)return
 clearTimeout(clock);clearTimeout(hideTimer);turn++
 if(full&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
 full=false;tour.close();tourViewport.content=normalViewport;document.body.classList.remove('watching')
 screens.forEach(p=>{p.className='';p.removeAttribute('srcset');p.removeAttribute('src')})
 chooseMusic(oldTrack)
 current.restart();updateClips()
}
button(steps,'Предыдущий кадр',svg('prev',26),()=>shiftTour(-1))
const freeze=button(steps,'Пауза','',()=>{halted=!halted;schedule();revealControls()})
button(steps,'Следующий кадр',svg('next',26),()=>shiftTour(1))
jump.onchange=()=>{tourIndex=order.indexOf(jump.value)*5;shiftTour(0);revealControls()}
$('.leave').onclick=closeTour
tour.oncancel=e=>{e.preventDefault();closeTour()}
tour.onfocusin=revealControls
tour.onpointermove=tour.onpointerdown=tour.onpointerup=e=>{
 if(!touchTour.matches||!e.target.closest('.screen'))revealControls()
}
let touchOrigin
const photoSurface=tour.querySelector('.screen')
photoSurface.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&touchTour.matches)touchOrigin=[e.clientX,e.clientY]
})
photoSurface.addEventListener('pointercancel',()=>{touchOrigin=null})
photoSurface.addEventListener('pointerup',e=>{
 if(!touchOrigin||!e.isPrimary)return
 const distance=Math.hypot(e.clientX-touchOrigin[0],e.clientY-touchOrigin[1])
 touchOrigin=null
 if(distance<10 && tour.classList.contains('idle'))revealControls()
 else hideTourControls()
})
tour.onkeydown=e=>{
 e.stopPropagation()
 revealControls()
 if(e.key==='Escape'){e.preventDefault();closeTour();return}
 if(e.target===slider||e.target===jump)return
 if(e.key==='ArrowRight')shiftTour(1)
 if(e.key==='ArrowLeft')shiftTour(-1)
 if(e.code==='Space'){e.preventDefault();freeze.click()}
}
swipe($('.screen'),shiftTour)
document.addEventListener('fullscreenchange',()=>{
 if(tour.open&&document.fullscreenElement===document.documentElement)full=true
 else if(full)closeTour()
})
document.addEventListener('visibilitychange',()=>{
 if(tour.open)schedule()
 if(document.hidden||tour.open)current.suspend()
 else current.restart()
 updateClips()
})

const menu=$('#menu'),progress=document.createElement('i')
progress.className='reading';header.append(progress)
const burger=menu.innerHTML
function setMenu(open){
 menu.setAttribute('aria-expanded',open)
 menu.innerHTML=open?svg('close'):burger
 header.classList.toggle('expanded',open)
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('pointerdown',e=>{if(!header.contains(e.target)&&header.classList.contains('expanded'))setMenu(false)})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget)&&e.relatedTarget)setMenu(false)})
function scrollState(){
 header.classList.toggle('pinned',scrollY>54)
 progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'
}
// Keep the character of each heading while the individual web font loads.
function titleFamily(d){
 if(!d.font)return 'var(--serif)'
 const modern=['Unbounded','Commissioner','Exo 2','Oswald','Comfortaa','Manrope','Jost','Russo One','Golos Text','Rubik Mono One']
 const fallback=modern.includes(d.font)?'Onest,system-ui,sans-serif':'var(--serif)'
 return '"'+d.font+'",'+fallback
}
let route='',homePosition={y:0,pos:0},saving
history.scrollRestoration='manual'
function savePosition(){
 const state={y:scrollY,pos:current.pos,styleKey:route.split('/')[2],questions:[...root.querySelectorAll('#questions details')].map(e=>e.open),details:!!$('.folder details[open]')}
 if(route==='#/')homePosition=state
 history.replaceState({...state,home:homePosition},'')
}
let scrollFrame=0
addEventListener('scroll',()=>{
 if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;scrollState()})
 clearTimeout(saving)
 saving=setTimeout(()=>{if(!tour.open)savePosition()},150)
},{passive:true})
function render(state={},section){
 clearTimeout(saving)
 if(tour.open)closeTour()
 if(selection.open)selection.close()
 setMenu(false)
 current?.destroy()
 cleanups.splice(0).forEach(fn=>fn());clips.length=0
 const [,type,key]=(location.hash||'#/').split('/')
 const d=['style','collection','project'].includes(type)&&Object.hasOwn(catalog[type],key)?catalog[type][key]:null
 if(type==='projects'&&!section&&state.y==null)section='projects'
 route=d?location.hash:'#/'
 if(state.home)homePosition=state.home
 const frameNumber=Number(location.hash.split('/')[3])
 const pos=Math.min(state.pos??(Number.isInteger(frameNumber)&&frameNumber>0?frameNumber-1:0),(d?.photos||catalog.hero).length-1)
 chooseMusic(d?.track||'media/audio/mood-warm.ogg')
 document.title=d?d.name+' — Интерьер':'Интерьер — дизайн и ремонт в Казани'
 tint(d?key:'')
 root.replaceChildren()
 if(!d){
  root.append(gallery(null,null,pos))
  root.insertAdjacentHTML('beforeend','<section id="styles"><div class="title"><small>34 направления</small><h1>Стили</h1></div>'+cards('style')+'</section><section id="collections">'+heading('Подборки','По типу пространства')+cards('collection')+'</section>')
  root.insertAdjacentHTML('beforeend',`<section id="inspiration">
   <img width="1080" height="1080" alt="План гостиной и образцы дерева, металла и тканей">
   <div><h2>I · Вдохновение</h2>
   <p>Дизайн — искусство замечать детали. Как утренний свет ложится на дерево, как меняется оттенок ткани к вечеру, куда хочется поставить любимое кресло. С таких наблюдений начинается интерьер.</p></div>
  </section>`)
  const plate=$('#inspiration img')
  plate.onerror=()=>{
   plate.onerror=null
   plate.alt='Интерьер в стиле модерн'
   plate.src='media/img/atelier-0.jpg'
  }
  plate.src='media/фото для вдохновения.png'
  root.insertAdjacentHTML('beforeend',company())
  root.querySelectorAll('#questions details').forEach((el,i)=>el.open=!!state.questions?.[i])
  const styles=$('#styles')
  styles.before($('#inspiration'))
  estimate()
  styles.insertAdjacentHTML('afterend',`<section id="quiz"><div class="quizCopy"><small>Пять вопросов в фотографиях</small><h2>Какой интерьер вам близок?</h2><p>Выберите комнаты и детали, которые вам нравятся. Мы предложим три стиля.</p></div>
  <div class="quizPhotos" aria-hidden="true"><img loading="lazy" src="media/web/japandi-1-640.webp" alt=""><img loading="lazy" src="media/web/artdeco-4-640.webp" alt=""></div></section>`)
  $('#collections').insertAdjacentHTML('afterend',`<section id="studioFilm"><p>У каждого пространства своя история.<br>А у каждой истории — свой автор.</p></section>`)
  studioFilm()
  interludes()
  $('#team').after(portfolio())
  document.getElementById('collections').before(comparison(),paletteRoom(),furnishing())
  const sun=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('daylit',e.isIntersecting)
  })
  root.querySelectorAll('#furnishing').forEach(el=>sun.observe(el))
  cleanups.push(()=>sun.disconnect())
 }else{
  if(d.font&&!document.getElementById('font-'+key)){
   const link=document.createElement('link')
   link.rel='stylesheet';link.media='print';link.onload=()=>link.media='all';link.href=d.url.replace('display=swap','display=optional');link.id='font-'+key
   document.head.append(link)
  }
  root.style.setProperty('--display',titleFamily(d))
  const style=type==='style',q=d.quote
  root.innerHTML='<div class="row"><a href="#/" data-back>'+svg('prev',20)+'Назад</a><h1>'+d.name+'</h1></div><div class="folder '+(style?'series':'')+'"></div>'
  if(style)enterButton($('.row'),key)
  const folder=$('.folder')
  folder.append(gallery(d,key,pos))
  if(type==='project'){
   folder.insertAdjacentHTML('beforeend','<section class="projectInfo"><small>'+d.caption+'</small>'+(d.description||'')+'<a href="#contact">Обсудить проект ↗</a></section>')
  }
  if(style){
   const [detail,note]=observations[key]
   const intro=d.about.replace(/ (?:Для тех,|Подходит тем,).*$/,'')
   const citation=q?`<blockquote>«${q.text}»</blockquote><cite>${q.author}${key==='minimalism'?'':', '+q.source}</cite>`:''
   folder.insertAdjacentHTML('beforeend',`<details${state.details===false&&state.styleKey===key?'':' open'}><summary>О стиле</summary>
    <section class="notes"><div><p>${intro}</p>${citation}</div>
    <aside><small>${detail}</small><p>${note}</p></aside></section></details>`)
  }
  root.insertAdjacentHTML('beforeend','<section>'+heading(type==='project'?'Другие проекты':style?'Похожие стили':'Другие подборки','Смотреть дальше')+cards(type,related(type,key))+'</section>')
 }
 if(section)document.getElementById(section).scrollIntoView()
 else scrollTo(0,state.y||0)
 scrollState()
 decorate(!!state.y||!!section)
 selection.attach()
 if(!d&&!reduced.matches&&!state.y&&!section)root.animate([{opacity:.65},{opacity:1}],{duration:320,easing:'ease-out'})
 savePosition()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 e.preventDefault()
 setMenu(false)
 const section=a.dataset.to||(a.hash==='#contact'?'contact':null)
 if(a.hash==='#/projects'){
  savePosition()
  if(location.hash!==a.hash)history.pushState({},'',a.hash)
  if(route==='#/'){
   document.getElementById('projects').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
  }else render({},'projects')
  return
 }
 if(section==='contact'||a.hash===route){
  const behavior=reduced.matches?'instant':'smooth'
  if(location.hash==='#/projects')history.pushState({},'','#/')
  if(section)document.getElementById(section).scrollIntoView({behavior})
  else scrollTo({top:0,behavior})
  return
 }
 savePosition()
 const back=a.hasAttribute('data-back')
 const go=()=>{
  history.pushState({},'',a.hash)
  render(back?homePosition:{})
  root.focus({preventScroll:true})
 }
 if(a.matches('.tile')&&document.startViewTransition&&!reduced.matches){
  const from=a.querySelector('.crop')
  from.style.viewTransitionName='opening'
  let target
  const transition=document.startViewTransition(async()=>{
   go()
   target=root.querySelector('.album .frame')
   if(!target)return
   target.style.viewTransitionName='opening'
   await Promise.race([target.querySelector('.current').decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,300))])
  })
  transition.finished.finally(()=>{from.style.viewTransitionName='';if(target)target.style.viewTransitionName=''})
 }else go()
})
addEventListener('keydown',e=>{
 if(selection.open)return
 if(e.key==='Escape'&&header.classList.contains('expanded')){setMenu(false);menu.focus()}
 if(e.key==='Escape'&&$('.inFilm')){ $('.inFilm .film').click();return }
 if(!e.target.matches('input,select,textarea,button')&&['ArrowLeft','ArrowRight'].includes(e.key))current.move(e.key==='ArrowRight'?1:-1)
})
addEventListener('popstate',e=>render(e.state||{}))
reduced.addEventListener('change',()=>{
 if(reduced.matches){
  heroPaused=true;current.stop();halted=true;clips.forEach(c=>c.hold=true)
  if(tour.open){schedule();revealControls()}
  current.suspend();current.sync()
  current.sync();updateClips()
 }
})
const selection=createSelection()
render(history.state||{})

function estimate(){
 root.insertAdjacentHTML('beforeend',`<section id="estimate">
 <img src="media/editorial/japandi-3.jpg" loading="lazy" alt="">
 <div><small>Бесплатный замер в Казани</small><h2>Приедем на объект и посчитаем смету</h2>
 <p>Согласуем удобное время, обмерим помещения и обсудим ваши планы. В течение 48 часов подготовим смету. Замер ни к чему не обязывает.</p>
 <div class="estimateLinks"><button type="button">Оставить заявку</button><a href="https://wa.me/79033050054?text=Здравствуйте%21%20Хочу%20договориться%20о%20замере." target="_blank" rel="noopener">Написать в WhatsApp ↗</a></div></div>
 <dialog aria-labelledby="requestTitle"><button type="button" aria-label="Закрыть">×</button>
 <form><h3 id="requestTitle">Заявка на замер</h3>
 <label>Имя<input name="client" autocomplete="name" maxlength="60" required></label>
 <label>Телефон<input type="tel" name="phone" autocomplete="tel" maxlength="24" placeholder="+7" required></label>
 <p>Откроется Telegram с черновиком заявки. Проверьте текст и отправьте его в чате.</p>
 <button>Перейти в Telegram ↗</button></form></dialog></section>`)
 const modal=$('#estimate dialog'),form=modal.querySelector('form')
 $('.estimateLinks button').onclick=()=>modal.showModal()
 modal.querySelector('button').onclick=()=>modal.close()
 form.oninput=e=>e.target.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const {client,phone}=form.elements
  if(!client.value.trim())client.setCustomValidity('Введите имя')
  if(!/^[+0-9 ()-]+$/.test(phone.value)||!/^\d{10,15}$/.test(phone.value.replace(/\D/g,'')))phone.setCustomValidity('Проверьте номер телефона')
  if(!form.reportValidity())return
  const message='Здравствуйте! Хочу договориться о замере. Меня зовут '+client.value.trim()+'. Мой телефон '+phone.value.trim()
  window.open('https://t.me/+79033050054?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
 }
}

