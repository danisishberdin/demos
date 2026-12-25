// Loaded before journal.js. No media or observers when the switch is off.
window.winter = window.NEW_YEAR ? (() => {
  const base='media/winter/'
  const sheet=document.createElement('link')
  sheet.rel='stylesheet'
  sheet.href='assets/winter.css?v=1'
  document.head.append(sheet)
  document.documentElement.classList.add('new-year')
  const sprig=document.createElement('span')
  sprig.className='firSprig'
  sprig.ariaHidden='true'
  document.querySelector('header .brand').append(sprig)

  // Everything in the scene uses the same 1672 by 941 photo coordinates.
  function scene(box,interactive=false){
    const layer=document.createElement('div')
    layer.className='winterLayer'
    layer.setAttribute('aria-hidden','true')
    layer.innerHTML='<canvas class="snowPane" width="370" height="585"></canvas><div class="fir"><canvas width="410" height="615"></canvas></div>'
    box.append(layer)
    const snow=layer.firstChild.getContext('2d'), bulbs=layer.lastChild.firstChild.getContext('2d')
    const flakes=Array.from({length:122},()=>[Math.random()*370,Math.random()*585,.55+Math.random()*2,Math.random()*6])
    let step=6, evening=false, visible=false, raf=0, last=0, elapsed=0, lit=''
    const resize=new ResizeObserver(()=>{
      const w=box.clientWidth,h=box.clientHeight
      const scale=Math.max(w/1672,h/941)
      const photo=box.querySelector('img')
      const [x,y]=getComputedStyle(photo).objectPosition.split(' ').map(parseFloat)
      Object.assign(layer.style,{width:1672*scale+'px',height:941*scale+'px',
        left:(w-1672*scale)*x/100+'px',top:(h-941*scale)*y/100+'px'})
    })
    resize.observe(box)
    function paint(){
      const t=elapsed/1000
      snow.clearRect(0,0,370,585)
      if(step>=5){
        snow.fillStyle='#fff'
        for(const [x,y,r,p] of flakes){
          snow.globalAlpha=.38+r*.17
          snow.beginPath()
          snow.arc(x+Math.sin(t*.57+p)*12,(y+t*(17+r*16))%590,r,0,Math.PI*2)
          snow.fill()
        }
      }
      // Repaint the bulbs only when the scene changes.
      const state=step+':'+evening
      if(lit===state)return
      lit=state
      bulbs.clearRect(0,0,410,615)
      if(step<2)return
      for(let row=0;row<8;row++){
        const count=4+row*2
        for(let i=0;i<count;i++){
          const u=i/(count-1),x=201+(u-.5)*(45+row*41)+6*Math.sin(i*3+row)
          const y=68+row*56+29*Math.sin(u*Math.PI)+9*Math.cos(i*5+row)
          if((i+row*2)%5===0){
            bulbs.fillStyle=(i+row)%2?'#a45736':'#d7ad6d'
            bulbs.beginPath();bulbs.arc(x,y+9,7,0,Math.PI*2);bulbs.fill()
            bulbs.fillStyle='#f9e3b2';bulbs.fillRect(x-3,y+5,3,2)
          }
          if(step<3)continue
          bulbs.globalAlpha=.83+.17*Math.sin(i*17+row)
          bulbs.fillStyle='#fff8ce'
          bulbs.shadowColor='#ffad39';bulbs.shadowBlur=evening?12:5
          bulbs.beginPath();bulbs.arc(x,y,evening?2.8:1.9,0,Math.PI*2);bulbs.fill()
          if(evening)bulbs.fill()
          bulbs.shadowBlur=0;bulbs.globalAlpha=1
        }
      }
    }
    function tick(now){
      if(now-last>32){
        elapsed+=Math.min(70,now-last);last=now;paint()
      }
      raf=requestAnimationFrame(tick)
    }
    function run(){
      cancelAnimationFrame(raf)
      paint()
      const running=visible && !document.hidden && !reduced.matches && (interactive || box.parentNode?.classList.contains('running'))
      layer.classList.toggle('sparkle',running && step>=3)
      if(running && step>=5)raf=requestAnimationFrame(tick)
    }
    function update(value){
      if(interactive)step=value
      evening=interactive?step===6:value>=3
      layer.dataset.step=step
      layer.classList.toggle('dusk',evening)
      run()
    }
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()})
    io.observe(box)
    reduced.addEventListener('change',run)
    document.addEventListener('visibilitychange',run)
    cleanups.push(()=>{cancelAnimationFrame(raf);resize.disconnect();io.disconnect();reduced.removeEventListener('change',run);document.removeEventListener('visibilitychange',run)})
    return update
  }

  function decorateRoom(){
    const area=document.getElementById('furnishing'),tabs=area.querySelector('.rooms')
    const video=area.querySelector('video')
    const stage=document.createElement('div')
    stage.className='winterStage'
    stage.innerHTML='<img loading="lazy" alt="Гостиная у окна"><img loading="lazy" alt="">'
    const [day,night]=stage.children
    picture(day,catalog.hero[2]);picture(night,catalog.hero[4])
    video.after(stage)
    const update=scene(stage,true)
    const tools=document.createElement('div')
    tools.className='winterTools'
    tools.innerHTML='<output aria-live="polite"></output><input type="range" min="0" max="6" step="1" value="0" aria-label="Новогоднее оформление"><div><button type="button">Сначала</button><button type="button"></button></div>'
    stage.after(tools)
    const [reset,next]=tools.querySelectorAll('button'),range=tools.querySelector('input')
    const actions=['Поставить ёлку','Повесить шары','Зажечь гирлянду','Добавить подарки','Пустить снег','Зажечь камин','Повторить']
    const status=['Украсим гостиную','Ель у окна','Золотые шары','Тёплые огни','Подарки под ёлкой','Снег за окном','Новогодний вечер']
    function show(i){
      range.value=i
      tools.querySelector('output').textContent=i+' / 6 · '+status[i]
      range.setAttribute('aria-valuetext',status[i])
      next.textContent=actions[i]
      reset.disabled=!i
      stage.classList.toggle('night',i===6)
      update(i)
    }
    next.onclick=()=>show((+range.value+1)%7)
    reset.onclick=()=>show(0)
    range.oninput=()=>show(+range.value)
    const tab=document.createElement('button')
    tab.type='button';tab.textContent='Новый год'
    tabs.append(tab)
    tab.onclick=()=>{
      video.pause()
      area.classList.add('winterOpen')
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b===tab))
    }
    tabs.addEventListener('click',e=>{
      if(e.target.closest('button') && e.target!==tab)area.classList.remove('winterOpen')
    })
    show(0);tab.click()
  }

  function home(){
    decorateRoom()
    const about=document.querySelector('#about img')
    about.src=base+'chalet.webp';about.alt='Новогодняя ель у панорамного окна в шале'
    const plate=document.querySelector('#inspiration img')
    plate.alt='Еловые ветви, свечи и стеклянные шары у камина'
    const end=document.createElement('section')
    end.id='winterWish'
    end.innerHTML='<img loading="lazy" src="'+base+'chalet.webp" alt="Зимний вечер в гостиной с камином"><div><h2>Пусть в новом году дома будет особенно тепло.</h2><p>С заботой, команда «Интерьер»</p></div>'
    document.querySelector('#estimate').after(end)
    // Keep the text layers still; crossfade only the photo underneath.
    for(const id of ['questions','process','about','inspiration']){
      const el=document.getElementById(id)
      const panel=document.createElement('span')
      panel.className='winterBackdrop';panel.ariaHidden='true'
      const original=el.querySelector(':scope > img')
      if(original){original.before(panel);panel.append(original)}
      else el.prepend(panel)
      const second=document.createElement('img')
      second.loading='lazy';second.alt=''
      second.src=base+(['questions','inspiration'].includes(id)?'chalet':'eve')+'.webp'
      panel.append(second)
      const pause=document.createElement('button')
      pause.type='button';pause.className='winterPause'
      panel.append(pause)
      let visible=false,paused=reduced.matches
      function sync(){
        panel.classList.toggle('moving',visible&&!paused&&!document.hidden&&!el.querySelector('details[open]'))
        label(pause,paused?'Включить смену фона':'Остановить смену фона',svg(paused?'play':'pause',16))
      }
      function preference(){paused=reduced.matches;sync()}
      pause.onclick=()=>{paused=!paused;sync()}
      const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
      observer.observe(panel)
      el.addEventListener('toggle',sync,true)
      document.addEventListener('visibilitychange',sync)
      reduced.addEventListener('change',preference)
      cleanups.push(()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',preference)})
      sync()
    }
  }
  return {scene,home,track:base+'evening.wav',plate:base+'eve.webp'}
})() : null
