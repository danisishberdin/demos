function createSelection(){
 const key='interer.bookmarks.v1',files=new Map(),saved=new Set()
 const mark='<svg width="20" height="22" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 3h12v18l-6-4-6 4z"/></svg>'
 for(const type of ['style','collection','project']){
  for(const [id,d] of Object.entries(catalog[type])){
   const base='#/'+type+'/'+id+'/photo/'
   // The winter cover changes the index. Only accept links to catalogued files.
   d.photos.forEach((src,i)=>files.set(src,{name:d.name,caption:frameCaption(d,id,i),pos:i,hash:base+encodeURIComponent(src.split('/').pop())}))
   if(type==='style'&&!d.winterCover){
    files.set(coverPath(id),{name:d.name,caption:'Зимняя гостиная',pos:0,hash:base+id+'.jpg'})
   }
  }
 }
 for(const [season,photos] of Object.entries(heroEditions)){
  photos.forEach((src,i)=>files.set(src,{name:'Свет в гостиной',caption:captions[i],pos:i,hash:'#/hero/'+(i+1)+'/'+season}))
 }
 const links=new Map([...files].map(([src,d])=>[d.hash,src]))
 const otherSeason=[]
 let persistent=true
 try{for(const path of JSON.parse(localStorage.getItem(key)||'[]'))if(files.has(path))saved.add(path);else if(typeof path==='string' && /^media\/(winter\/edition|editorial)\//.test(path))otherSeason.push(path)}catch{persistent=false}
 const panel=document.createElement('dialog')
 panel.className='selection'
 panel.setAttribute('aria-labelledby','selectionTitle')
 panel.innerHTML='<div class="selectionBar"><small>Интерьер</small></div><div class="selectionBody"></div>'
 document.body.append(panel)
 const body=panel.lastChild
 button(panel.firstChild,'Закрыть',svg('close',22),()=>panel.close())
 const library=button(header,'Моё вдохновение',mark,()=>open(savedView),'libraryButton')
 header.insertBefore(library,header.querySelector('.player'))
 function refresh(){
  label(library,'Моё вдохновение · '+saved.size,mark+(saved.size?'<span>'+saved.size+'</span>':''))
  document.querySelectorAll('.savePhoto').forEach(b=>{
   const active=saved.has(b.dataset.fileId)
   b.setAttribute('aria-pressed',String(active))
   b.title=active?'Убрать из избранного':'Сохранить фотографию'
   b.setAttribute('aria-label',b.title)
  })
 }
 function toggle(path){
  if(!files.has(path))return
  if(saved.has(path))saved.delete(path);else saved.add(path)
  try{localStorage.setItem(key,JSON.stringify([...new Set([...otherSeason,...saved])]))}catch{persistent=false}
  refresh()
 }
 function pin(parent){
  const b=button(parent,'Сохранить фотографию',mark,()=>toggle(b.dataset.fileId),'savePhoto')
  b.onpointerdown=e=>e.stopPropagation()
  return b
 }
 function bind(b,path){b.dataset.fileId=path;refresh()}
 function open(view){
  setMenu(false)
  current.suspend()
  root.querySelector('#furnishing video')?.pause()
  panel.showModal();document.dispatchEvent(new Event('journalimmersive'))
  updateClips();view()
 }
 panel.onclose=()=>{current.restart();updateClips()}
 panel.onclick=e=>{if(e.target===panel)panel.close()}
 function page(title,kicker){
  panel.querySelector('small').textContent=kicker
  body.innerHTML='<h2 id="selectionTitle" tabindex="-1"></h2>'
  body.firstChild.textContent=title
  body.firstChild.focus({preventScroll:true})
  panel.scrollTop=0
 }
 function line(text){
  const p=document.createElement('p');p.textContent=text;body.append(p);return p
 }
 function group(cls='picks'){
  const el=document.createElement('div');el.className=cls;body.append(el);return el
 }
 function visit(path){
  const d=files.get(path)
  panel.close();savePosition()
  history.pushState({},'',d.hash)
  render({})
  root.focus({preventScroll:true})
 }
 function photo(parent,path,title,action){
  const b=button(parent,title,'',action,'pick')
  const img=new Image()
  img.alt='';img.loading='lazy';picture(img,path,'(max-width:620px) 85vw, 440px')
  const span=document.createElement('span');span.textContent=title
  b.append(img,span)
 }
 function card(parent,path,remove=false){
  const d=files.get(path),wrap=document.createElement('div')
  wrap.className='pickWrap';parent.append(wrap)
  photo(wrap,path,d.name,()=>visit(path))
  const hint=document.createElement('small');hint.textContent=d.caption;wrap.append(hint)
  const b=pin(wrap);bind(b,path)
  if(remove)b.onclick=()=>{const y=panel.scrollTop;toggle(path);savedView();panel.scrollTop=y}
 }
 function savedView(){
  page('Моё вдохновение','Избранное · '+saved.size)
  if(!persistent)line('В этом браузере подборка доступна только до перезагрузки.')
  if(!saved.size)line('Нажмите на закладку в углу фотографии, чтобы сохранить её здесь.')
  const controls=group('pickActions')
  button(controls,'Подобрать стиль','Подобрать стиль',()=>quiz([]))
  if(!saved.size)return
  const share=button(controls,'Скопировать подборку','Скопировать подборку',async()=>{
   const base=location.protocol.startsWith('http')?location.href.split('#')[0]:null
   const text=['Моё вдохновение',...[...saved].map(path=>{
    const d=files.get(path)
    const url=base?base+d.hash:''
    return d.name+' · '+d.caption+' · кадр '+(d.pos+1)+(url?'\n'+url:'')
   })].join('\n\n')
   try{await navigator.clipboard.writeText(text);share.textContent='Скопировано'}
   catch{
    let t=body.querySelector('textarea')
    if(!t){t=document.createElement('textarea');t.setAttribute('aria-label','Текст подборки');controls.after(t)}
    t.value=text;t.focus();t.select()
   }
  })
  const grid=group()
  for(const path of [...saved].reverse())card(grid,path,true)
 }
 // Each digit identifies the closest choice for one of the five questions.
 const profiles={
  contemporary:'00000',loft:'31233',minimalism:'00010',classic:'22121',artnouveau:'12122',
  neoclassic:'20121',artdeco:'32223',eco:'11002',hitech:'00310',industrial:'31333',
  provence:'21101',midcentury:'13230',scandi:'01000',japandi:'11010',wabisabi:'31012',
  boho:'13302',bohochic:'13102',chalet:'31202',mediterranean:'23101',country:'21201',
  victorian:'32221',empire:'22321',baroque:'32121',rococo:'22122',colonial:'31222',
  moroccan:'13122',ethnic:'13332',fusion:'03223',retro:'13231',vintage:'21122',
  biophilic:'11022',constructivism:'00333',steampunk:'31323',tropical:'11102'
 }
 const questions=[
  ['В какой гостиной хочется остаться?',0,['minimalism','eco','classic','loft'],['Свет и простор','Близость к природе','Классическая симметрия','Глубокие тона']],
  ['Какие материалы ближе?',4,['contemporary','wabisabi','artdeco','boho'],['Светлый камень','Дерево и керамика','Латунь и бархат','Цветной текстиль']],
  ['Какую кухню выберете?',1,['japandi','artnouveau','midcentury','industrial'],['Лаконичная','С плавными линиями','В духе шестидесятых','С открытыми конструкциями']],
  ['Где приятнее просыпаться?',2,['scandi','minimalism','victorian','constructivism'],['Мягкий свет','Минимум деталей','Насыщенные цвета','Чёткая геометрия']],
  ['Какой образ завершит интерьер?',3,['hitech','classic','biophilic','loft'],['Стекло и свет','Классические формы','Зелень у окна','Кирпич и металл']]
 ]
 function quiz(answers){
  const n=answers.length
  if(n===questions.length){
   const ranked=order.map(id=>({id,score:answers.reduce((v,a,i)=>v+(+profiles[id][i]===a?2:0)+(questions[i][2][a]===id?1:0),0)})).sort((a,b)=>b.score-a.score).slice(0,3)
   page('Ваши три стиля','По вашим ответам')
   line('Откройте интерьер, чтобы рассмотреть его в деталях. Нажмите на закладку, чтобы сохранить фото.')
   const grid=group('picks matches')
   ranked.forEach(({id})=>{
    card(grid,catalog.style[id].photos[0])
    const matches=answers.flatMap((a,i)=>+profiles[id][i]===a?[questions[i][3][a]]:[])
    const hint=grid.lastChild.querySelector('small')
    hint.textContent=matches.length?matches.slice(0,3).join(' · '):observations[id][0]
    hint.className='matchNotes'
   })
   const actions=group('pickActions')
   button(actions,'Моё вдохновение','Моё вдохновение',savedView)
   button(actions,'Пройти ещё раз','Пройти ещё раз',()=>quiz([]))
   return
  }
  const [title,index,ids,labels]=questions[n]
  page(title,'Выбор стиля · '+(n+1)+' / 5')
  const grid=group('picks choices')
  ids.forEach((id,i)=>{
   const wrap=document.createElement('div');wrap.className='pickWrap';grid.append(wrap)
   const path=(catalog.style[id].originalPhotos||catalog.style[id].photos)[index]
   photo(wrap,path,labels[i],()=>quiz([...answers,i]))
   bind(pin(wrap),path)
  })
  if(n)button(body,'Назад','← Назад',()=>quiz(answers.slice(0,-1)))
 }
 refresh()
 return {pin,bind,resolve:hash=>links.get(hash),get open(){return panel.open},close(){panel.close()},attach(){
  const place=root.querySelector('#quiz .quizCopy')
  if(place)button(place,'Подобрать стиль','Подобрать стиль '+svg('open',16),()=>open(()=>quiz([])),'quizStart')
 }}
}
