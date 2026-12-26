'use strict'
const $=s=>document.querySelector(s), el=id=>document.getElementById(id)
const stage=el('stage'), board=el('board'), dialog=el('dialog'), tools=el('tools'), cut=el('cut')

const icons={home:0,gamepad:1,phone:2,sound:3,mute:4,full:5,yes:6,close:7,next:8,replay:9,library:10,add:11}
const gold={play:8,settings:9,music:6,star:2,snow:1,trophy:11}
const decoration=k=>k==='pause'?'<i class="pauseBars" aria-hidden="true"></i>':
 k in gold?ClubKit.jewel('crest',gold[k],'symbol '+k):ClubKit.jewel('tools',icons[k],'symbol '+k)
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function button(a,t,cls='',icon='',attrs=''){return '<button class="'+cls+'" data-action="'+a+'" '+attrs+'>'+(icon?decoration(icon):'')+t+'</button>'}
function icon(a,k,label){return button(a,'','icon',k,'aria-label="'+label+'" title="'+label+'"')}
const screen=(s,c='')=>'<section class="screen '+c+'">'+s+'</section>'
const brow=s=>'<div class="eyebrow">'+s+'</div>'
const short=s=>s.replace(/ \((?:Live|Новогодняя версия)\)$/i,'').trim()
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const advance=el('advance')
const rounds=[
 ['Узнай песню','Название песни','Угадайте песню по отрывку. Кто первым нажмёт на кнопку, тот и отвечает.','studio','one',100],
 ['Ледяная перемотка','Какая песня звучит наоборот?','Мы развернули запись задом наперёд. Узнаете песню?','aurora','two',150],
 ['Голос танцпола','Кто поёт?','Назовите исполнителя. Вспомните, чей голос вы слышите.','disco','three',200],
 ['Три секунды','Узнайте песню за три секунды','Всего три секунды музыки и один шанс у каждой команды.','finale','four',300]
]
const speedRound=['На ускорении','Какая мелодия звучит?','Ускорили запись на четверть. Узнайте мелодию по первым нотам.','disco','demo',200]
const atHome=!!window.HOME_TRACKS?.length
const nativePad=!!window.BattleTV
const lan=nativePad||location.protocol==='http:'&&/^\/\d{6}\/$/.test(location.pathname)
let padURL='', feed,revision=0
let lib=atHome?window.HOME_TRACKS:festival, size=5, scores=[0,0], deck=[],pos=0,q,phase='',team=-1,blocked=-1,muted=false,paused=false,epoch=0,ready=false
let timer=0,limit=0,end=0,saved=0,timeoutFn,dialogName='',focusIndex=0,toastId,blink=0
let startEffects=()=>{}
let currentScene='',celebrate=0,clipLimit=0,clipStart=0,ctx,player,voiceEnd=null,delayId
const sizes=[1,3,5,8,11]
const timed=()=>['listening','answer','acting','memorize'].includes(phase)
const hosts=el('hosts'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let liveHosts=true
try{
 const savedSize=Number(localStorage.getItem('ny.size'))
 if(sizes.includes(savedSize))size=savedSize
 liveHosts=localStorage.getItem('ny.hosts')!=='off'
}catch{}
function syncHosts(){
 const enabled=liveHosts&&!reduceMotion.matches
 if(!enabled||hosts.dataset.scene!==currentScene){
   hosts.pause();hosts.classList.remove('visible')
   if(!enabled){
     if(hosts.hasAttribute('src')){hosts.removeAttribute('src');hosts.load();delete hosts.dataset.scene}
     return
   }
   hosts.dataset.scene=currentScene;hosts.muted=true
   hosts.src='assets/film/hosts-'+currentScene+'.mp4'
 }
 if(!appActive||document.hidden||paused||reel||motion.active()||phase==='intro'||phase==='cut'){hosts.pause();return}
 if(hosts.paused)hosts.play().catch(()=>{})
}
hosts.onplaying=()=>{if(hosts.dataset.scene===currentScene)hosts.classList.add('visible')}
hosts.onerror=()=>hosts.classList.remove('visible')
reduceMotion.addEventListener?.('change',syncHosts)
const bed=new Audio(), voice=new Audio(), tune=new Audio()
for(const m of [bed,voice,tune])m.preload='auto'
const menuMusic=new Audio('assets/menu.mp3')
menuMusic.loop=true
menuMusic.volume=.001
let appActive=true,menuBlocked=false,menuFade=0
function inMenu(){return phase==='home'&&!muted&&appActive&&!document.hidden}
function menuPrompt(blocked){
 if(menuBlocked===blocked)return
 menuBlocked=blocked
 if(phase==='home'){toolbar();useFocus()}
}
function fadeMenu(target,ms){
 cancelAnimationFrame(menuFade)
 const from=menuMusic.volume,start=performance.now()
 function step(t){
  const p=Math.min(1,Math.max(0,(t-start)/ms))
  menuMusic.volume=Math.max(0,Math.min(1,from+(target-from)*p*p*(3-2*p)))
  if(p<1)menuFade=requestAnimationFrame(step)
  else if(!target)stopMenu()
 }
 menuFade=requestAnimationFrame(step)
}
function stopMenu(){
 cancelAnimationFrame(menuFade)
 menuMusic.pause()
 menuMusic.volume=.001
 if(phase!=='home'&&menuMusic.currentTime)menuMusic.currentTime=0
}
function syncMenu(){
 if(!inMenu()){stopMenu();return}
 if(!menuMusic.paused)return
 menuMusic.play().catch(e=>{
  if(!inMenu()||!menuMusic.paused||e.name==='AbortError')return
  if(e.name==='NotAllowedError')menuPrompt(true)
  else toast('Не удалось загрузить музыку меню')
 })
}
menuMusic.onplaying=()=>{
 if(!inMenu()){stopMenu();return}
 menuPrompt(false)
 fadeMenu(.32,1100)
}
function setAppActive(active){
 appActive=active
 if(!active)pauseGame()
 syncMenu();syncHosts()
}
function scene(id){
 if(currentScene===id)return syncHosts()
 currentScene=id
 el('scenery').style.backgroundImage='url("assets/'+id+'.webp")'
 el('show').classList.toggle('home',id==='cover');syncHosts()
}
function toast(t){clearTimeout(toastId);el('toast').textContent=t;toastId=setTimeout(()=>el('toast').textContent='',3400)}
function audioOn(){
 if(!ctx&&window.AudioContext)ctx=new AudioContext()
 if(ctx?.state==='suspended'&&!paused)ctx.resume().catch(()=>{})
}
function level(){
 movie.muted=muted
 movie.volume=muted?0:1
 bed.volume=muted?0:(voiceEnd?.active||reel?.speaking||talking ? .115 : q?.extra ? .23 : .43)
 voice.volume=muted?0:.98
 tune.volume=muted?0:(voiceEnd?.active ? .12 : .87)
}
function stopVoice(){voiceEnd=null;voice.pause();voice.onended=voice.onerror=null;clearTimeout(delayId);level()}
function say(id,after){
 stopVoice()
 const item={active:true};voiceEnd=item
 const finish=()=>{if(item!==voiceEnd)return;stopVoice();if(after)after()}
 voice.src=id.startsWith('blob:')?id:'assets/voice/'+id+'.mp3'+(location.protocol==='https:'?'?v=220':'');voice.onended=finish
 voice.onerror=()=>{if(item===voiceEnd)delayId=setTimeout(finish,1500)}
 level()
 voice.play().catch(()=>{if(voiceEnd===item)delayId=setTimeout(finish,1500)})
}
function theme(win=false){
 bed.src=atHome?'assets/music/'+(win?'win':'theme')+'.mp3':'assets/gala/'+(win?'trepak':'deck')+'.mp3';bed.loop=!win;level();bed.play().catch(()=>{})
}
function stopTune(){tune.pause();tune.onended=tune.ontimeupdate=tune.onerror=null;clipLimit=0}
function transition(state){
 hush();clearReel();epoch++;phase=state;motion.page(state);clearInterval(timer);timer=0;stopVoice();stopTune();ready=false
 clearTimeout(blink);blink=0
 if((state==='intro'||state==='rulesfilm')&&!menuMusic.paused&&menuMusic.volume>.001)fadeMenu(0,360)
 else stopMenu()
 if(state!=='home')menuBlocked=false
 if(state!=='intro')el('curtains').classList.remove('go','hold')
 if(state!=='cut'){cut.pause();cut.classList.remove('go')}
 if(phase!=='final')celebrate=0
 if(state==='cut'||state==='intro')hosts.pause()
 else if(!['home','round','final','card'].includes(state))syncHosts()
}
// Keep accessible titles intact. Only animate short, plain-text titles.
function titleMotion(root){
 if(tvMode||reduceMotion.matches)return
 for(const title of root.querySelectorAll('h1,h2,h3,#lower strong')){
  if(title.childElementCount||!title.textContent.trim()||title.textContent.length>70)continue
  const words=title.textContent.split(/(\s+)/)
  if(words.length>19||words.some(word=>word.length>17))continue
  title.classList.add('titleMotion')
  title.replaceChildren(...words.map((word,i)=>{
   if(!word.trim())return word
   const piece=document.createElement('span')
   piece.className='titlePart'
   piece.style.setProperty('--beat',Math.min(240,i*26)+'ms')
   piece.textContent=word
   return piece
  }))
 }
}
function show(s){
 stage.classList.remove('returned')
 const prev=stage.firstElementChild
 if(!tvMode&&prev?.classList.contains('screen')&&performance.now()-Number(prev.dataset.live)>320&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const ghost=prev.cloneNode(true)
  ghost.classList.add('depart')
  ghost.querySelectorAll('[id],button').forEach(b=>{b.removeAttribute('id');b.removeAttribute('data-action');b.tabIndex=-1})
  el('exit').replaceChildren(ghost);setTimeout(()=>ghost.remove(),185)
 }
 stage.innerHTML=s;stage.dataset.page=phase
 if(phase==='result'){
  const answer=stage.querySelector('h2')
  if(answer&&/^\S{1,11}$/.test(answer.textContent))answer.classList.add('shortAnswer')
 }
 titleMotion(stage)
 const label=stage.querySelector('.eyebrow')
 if(label&&phase==='final')label.insertAdjacentHTML('afterbegin',decoration('trophy'))
 if(label&&q&&['memorize','card','listening'].includes(phase)&&q.kind!=='signal')label.insertAdjacentHTML('afterbegin',motion.emblem(q.kind))
 if(['home','teams','round','result','final'].includes(phase))motion.chapter();if(stage.firstElementChild)stage.firstElementChild.dataset.live=performance.now();toolbar();focusIndex=0;useFocus();broadcast()
}
function toolbar(){
 const playing=timed()
 const sound=phase==='home'&&menuBlocked&&!muted
  ?button('enableMusic','Включить музыку','menuButton enableMusic','music')
  :icon('volume',muted?'mute':'sound',muted?'Включить звук':'Выключить звук')
 tools.innerHTML=(phase!=='home'?button('menu','В меню','menuButton','home'):'')+(playing?icon('pause','pause','Пауза'):'')+sound+icon('fullscreen','full','На весь экран')
}
let lastScore=[0,0]
function hud(active=-1){
 const side=i=>'<div class="team '+(i?'blue ':'')+(i===active?'active':'')+'" '+clubStyle(i)+'>'+clubIcon(i)+'<span>'+esc(names[i])+'</span><b class="score">'+scores[i]+'</b></div>'
 board.innerHTML='<div class="hud">'+side(0)+'<div class="centerhud">'+(q?((q.extra?'Задание':q.r===3?'Финал':'Раунд '+(q.r+1))+' &nbsp;·&nbsp; '+q.n+' / '+q.count):'Финал')+'</div>'+side(1)+'</div>'
 board.querySelectorAll('.score').forEach((node,i)=>{
  const from=lastScore[i],to=scores[i]
  if(to<=from||quietTV||reduceMotion.matches)return
  node.parentElement.classList.add('pulse')
  const start=performance.now()
  let previousFrame=0
  function count(t){
    if(!node.isConnected)return
    if(tvMode&&previousFrame&&t-previousFrame<45){requestAnimationFrame(count);return}
    previousFrame=t
    const p=Math.min(1,Math.max(0,(t-start)/630))
    node.textContent=Math.round(to-(to-from)*(1-p)**3)
    if(p<1)requestAnimationFrame(count)
  }
  count(start)
 })
 lastScore=scores.slice()
}
function home(){
 lastScore=[0,0]
 transition('home');paused=false;dialog.hidden=true;bed.pause();board.innerHTML='';scene('cover');scores=[0,0];q=null
 show('<div id="entry"><div class="row gameModes">'+button('start','Начать шоу','primary','play')+button('games','Игры','gamesDoor','gamepad')+'</div><div class="row">'+button('pad','Команды','sub','phone')+button('setup','Настройки','sub','settings')+button('library','Музыка','sub','music')+'</div></div>')
 syncMenu()
}
function modal(name,s,details){
 const repeat=!dialog.hidden&&dialogName===name
 dialogName=name;motion.sheet(name,details);dialog.innerHTML='<div class="modal">'+s+'</div>';const box=dialog.firstElementChild
 box.classList.toggle('catalog',name==='games')
 box.classList.toggle('steady',repeat)
 if(!repeat)titleMotion(box)
 dialog.hidden=false;focusIndex=0;useFocus()
}
function dismiss(instant=false){motion.close(instant===true);dialog.hidden=true;dialog.innerHTML='';dialogName='';focusIndex=0;useFocus()}
function setup(){
 const opt=sizes.map(n=>button('size-'+n,n*4,n===size?'picked':'')).join('')
 const n=Math.min(4*size,lib.length),more=4*size-n
 const visuals=tvMode?button('effects','Эффекты · '+(quietTV?'минимум':'лёгкие'),quietTV?'':'picked'):''
 const summary='Музыкальных фрагментов — '+n+(more?', вопросов о музыке — '+more:'')+'.'
 modal('setup',brow('Музыкальное шоу')+'<h2>Две команды</h2><p>Нажмите 1 за «'+esc(names[0])+'» или 2 за «'+esc(names[1])+'». На пульте используйте стрелки и ОК. На ответ даётся 10 секунд, на перехват — 7.</p><div class="opt">Заданий за игру '+opt+'</div><p class="small">'+summary+'<br>Сначала идут несыгранные задания.</p><div class="opt">'+button('hosts','Мимика ведущих · '+(reduceMotion.matches?'снижено движение':liveHosts?'вкл':'выкл'),liveHosts&&!reduceMotion.matches?'picked':'','',reduceMotion.matches?'disabled':'')+visuals+'</div><div class="row">'+button('back','Готово','primary')+(lan?button('pad','Пульты','sub','phone'):'')+'</div>')
}
let imported=[],stored=true,reading=true
const selection='newyear.library'
function choose(collection){
 lib=collection
 try{localStorage.setItem(selection,lib===festival?'festival':lib===imported?'mine':'home')}catch{}
}
async function restore(){
 try{
  const rows=await vault.read()
  imported=rows.map(t=>({...t,user:true,src:URL.createObjectURL(t.blob)}))
  const id=localStorage.getItem(selection)
  if(phase==='home'&&id==='mine'&&imported.length>=4)choose(imported)
  if(phase==='home'&&id==='festival')choose(festival)
 }catch{stored=false}
 reading=false
 if(!dialog.hidden&&dialogName==='library')library()
}
function library(note=''){
 const option=(id,list,title)=>button('lib-'+id,title+' · '+list.length,lib===list?'picked':'','',list.length<4?'disabled':'')
 const heading=lib===festival?'Праздничная коллекция':lib===imported?'Мои песни':'Домашняя подборка'
 modal('library',brow('Фонотека')+'<h2>'+heading+'</h2><div class="opt">'+option('gala',festival,'Праздничная')+(atHome?option('home',window.HOME_TRACKS,'Домашняя'):'')+option('mine',imported,'Мои песни')+'</div><p>'+(lib===festival?'12 мелодий. В длинных играх к ним добавятся вопросы о музыке.':'Четыре раунда. Если записей меньше, чем заданий, добавятся вопросы о музыке.')+'</p><p class="small">Добавьте от 4 песен в ZIP или выберите файлы «Исполнитель - Песня». '+(stored?'Песни сохраняются в этом браузере. Очистка данных сайта удалит их.':'В этом окне песни доступны до перезагрузки.')+'</p>'+(note?'<p class="notice">'+esc(note)+'</p>':'')+'<div class="row">'+button('files',reading?'Открываем…':'Добавить музыку','','library',reading?'disabled':'')+button('back','Готово','primary')+'</div>'+(imported.length?button('resetLib','Удалить мои песни','sub'):''))
}
async function removeSongs(){
 try{await vault.clear()}catch{if(stored)return library('Браузер не дал очистить фонотеку.')}
 imported.forEach(t=>URL.revokeObjectURL(t.src))
 if(lib===imported)choose(atHome?window.HOME_TRACKS:festival)
 imported=[];library('Мои песни удалены.')
}
async function loadFiles(files){
 if(!files.length)return
 modal('busy','<h2>Читаем фонотеку…</h2>')
 const old=imported.length
 try{
   function add(name,blob){
     const s=name.split(/[\\/]/).pop().replace(/\.(mp3|m4a|ogg|wav)$/i,'').trim()
     if(!s||blob.size<4000||blob.size>32000000||imported.length>=120||imported.some(x=>x.name===s))return
     const a=s.split(/\s+[-–—]\s+/)
     imported.push({blob,name:s,title:(a.length>1?a.slice(1).join(' - '):s).slice(0,66),artist:a.length>1?a[0].slice(0,55):'',src:URL.createObjectURL(blob),user:true})
   }
   for(const f of files){
     if(f.size>450000000)throw Error('Архив больше 450 МБ')
     if(/\.zip$/i.test(f.name)){
       let total=0
       const data=fflate.unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:item=>{
         if(!/\.(mp3|m4a|ogg|wav)$/i.test(item.name)||item.originalSize>32000000)return false
         total+=item.originalSize;if(total>470000000)throw Error('Слишком большой архив')
         return true
       }})
       for(const [name,bytes] of Object.entries(data))add(name,new Blob([bytes],{type:'audio/'+(/\.mp3$/i.test(name)?'mpeg':name.split('.').pop())}))
     }else if(/\.(mp3|m4a|ogg|wav)$/i.test(f.name))add(f.name,f)
   }
 }catch{
   for(const t of imported.splice(old))URL.revokeObjectURL(t.src)
   el('files').value=''
   return library('Не удалось прочитать архив. Попробуйте выбрать MP3 отдельно.')
 }
 if(imported.length>=4)choose(imported)
 try{
   await vault.save(stored?imported.slice(old):imported)
   stored=true
   navigator.storage?.persist?.().catch(()=>{})
 }catch{stored=false}
 library(imported.length<4?'Добавлено '+imported.length+' из необходимых четырёх.':(stored?'Сохранено в браузере · ':'Только до перезагрузки · ')+imported.length)
 el('files').value=''
}
el('files').onchange=e=>loadFiles([...e.target.files])
window.receivePad=(id,t,c)=>{
 if(paused||id!==revision)return
 if(c===-1)buzz(t)
 else if(team===t)pick(c)
}
function connect(){
 if(nativePad){padURL=BattleTV.url();broadcast();return}
 if(!lan)return
 feed=new EventSource('events?host=yes')
 feed.onmessage=e=>{
   const m=JSON.parse(e.data)
   if(m.kind==='replaced'){feed.close();padURL='';toast('Телевизор подключён. Пульты управляют им.');return}
   if(m.kind==='ready'){padURL=m.url;broadcast();return}
   if(m.kind==='club'){window.receiveClub(m.payload);return}
   if(m.kind==='studio'){window.receiveStudio(m.payload);return}
   if(!paused&&m.id===revision){if(m.kind==='buzz')buzz(m.team);if(m.kind==='pick'&&team===m.team)pick(m.choice)}
 }
}
function broadcast(){
 revision++
 if(!padURL)return
 const msg={id:revision,quiz:!!q?.kind,signal:q?.kind==='signal',clubs:publicTeams(),refused,studio:!!studioPin,studioOnline,phase:paused?'pause':phase,scores,team,blocked,options:phase==='answer'?q.options:[]}
 if(nativePad){BattleTV.state(JSON.stringify({...msg,seq:revision}),revision,msg.phase,team,blocked);return}
 fetch('state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(msg)}).catch(()=>{})
}
function build(){
 const per=size, tracks=games.tracks(),bonus=games.questions()
 deck=[]
 for(const r of [0,1,2,3])for(let i=0;i<per;i++){
   if(i>=tracks[r].length){deck.push(games.bonus(bonus,r,i));continue}
   const {track,ids}=tracks[r][i]
   const byArtist=lib!==festival&&r===2&&track.artist&&new Set(lib.map(t=>t.artist).filter(Boolean)).size>=3
   const rule=r===2&&!byArtist?speedRound:rounds[r]
   const value=x=>byArtist?x.artist:short(x.title)
   const same=s=>s.toLowerCase().replace(/ё/g,'е').trim()
   const correct=value(track),alt=[]
   for(const x of shuffle(lib)){
     const v=value(x)
     if(v&&same(v)!==same(correct)&&!alt.some(y=>same(v)===same(y)))alt.push(v)
     if(alt.length===2)break
   }
   for(const x of ['Звёздная ночь','Серебро зимы','Сказка декабря'])if(alt.length<2&&!alt.includes(x)&&x!==correct)alt.push(x)
   deck.push({track,ids,rule,r,n:i+1,count:per,options:shuffle([correct,...alt]),correct})
 }
}
function start(){
 if(studioPin&&clubs.some((c,i)=>c.ready&&!extra[i]&&kit.preset(c.name)<0)){
   modal('waiting',brow('Голоса команд')+'<h2>Ещё идёт подготовка</h2><p>Для своей команды можно дождаться реплики с ПК или начать с доступной озвучкой.</p>'+button('pad','К командам','primary')+button('begin','Начать сейчас','sub'))
   return
 }
 begin()
}
function begin(){
 studioOnline=false;studioPin=''
 dismiss(true);build();pos=0;scores=[0,0];team=blocked=-1;transition('intro');scene('studio');el('curtains').classList.add('go','hold')
 const intro=i=>{
  show(screen(brow(i?'Снегурочка':'Дед Мороз')+'<h2>'+(i?'Кто быстрее?':'Добрый вечер, друзья!')+'</h2><p>'+(i?'Нажмите кнопку своей команды, как только узнаете песню.':'Проверим, кто из вас лучше всех знает новогодние песни?')+'</p><div class="teams"><span class="badge">1 &nbsp; '+esc(names[0])+'</span><span class="badge">2 &nbsp; '+esc(names[1])+'</span></div>'+button('skip','К конкурсам','sub','next')))
  say('intro'+i,()=>i?introduce():intro(1))
 }
 stage.innerHTML='';toolbar();broadcast()
 fly('opening','','',introduce,()=>{el('curtains').classList.remove('hold');theme();intro(0)})
}
function nextRound(){
 q=deck[pos];team=blocked=-1
 if(!q?.extra)bed.pause()
 if(!q)return finale()
 if(q.kind)return games.task()
 if(q.n!==1)return listen()
 transition('cut');board.innerHTML=stage.innerHTML='';toolbar();broadcast()
 {bed.src=atHome?'assets/music/win.mp3':'assets/gala/flowers.mp3';bed.loop=false;bed.volume=muted?0:.35;bed.play().catch(()=>{})}
 const done=()=>{
   if(phase!=='cut')return
   bed.pause();transition('round');scene(q.rule[3]);hud()
   show(screen(brow(q.r===3?'Суперфинал':'Раунд '+(q.r+1))+'<h2>'+q.rule[0]+'</h2><p>'+q.rule[2]+'</p><div class="badge">'+q.rule[5]+' очков за ответ</div>'+button('listen','Слушать','primary','play')))
   if(q.r===3&&scores[0]!==scores[1])say('catch',()=>roll(q.rule[4]))
   else roll(q.rule[4])
   prepare(q)
 }
 if(quietTV||reduceMotion.matches)return done()
 motion.round(q);blink=setTimeout(done,2420)
}
async function prepare(item){
 if(item.r!==1||item.reverse||item.pending)return item.pending
 item.pending=(async()=>{
   if(item.track.gala){item.reverse=item.track.src.replace('/gala/','/gala/rev-');return}
   if(item.track.local){
     item.reverse=item.track.src.replace('/t','/r');return
   }
   if(!ctx)throw Error('AudioContext')
   const raw=await fetch(item.track.src).then(r=>r.arrayBuffer())
   const buffer=await ctx.decodeAudioData(raw)
   const sr=buffer.sampleRate
   item.offset=item.track.user&&buffer.duration>30?Math.min(36,Math.floor(buffer.duration*.23)):0
   const n=Math.max(1,Math.floor(Math.min(buffer.duration-item.offset,12)*sr))
   const channels=Math.min(2,buffer.numberOfChannels),stride=2*channels
   const wav=new ArrayBuffer(44+n*stride),v=new DataView(wav)
   function str(i,s){for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k))}
   str(0,'RIFF');v.setUint32(4,36+n*stride,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sr,true);v.setUint32(28,sr*stride,true);v.setUint16(32,stride,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*stride,true)
   for(let ch=0;ch<channels;ch++){
     const a=buffer.getChannelData(ch)
     for(let i=0;i<n;i++)v.setInt16(44+stride*i+2*ch,Math.max(-1,Math.min(1,a[item.offset*sr+n-1-i]))*32767,true)
   }
   item.reverse=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
 })().catch(()=>{item.failed=true})
 return item.pending
}
function timerHTML(small=false){
 return '<div id="timer" class="'+(small?'mini':'')+'"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="48"/><circle id="arc" cx="52" cy="52" r="48"/></svg><strong id="seconds">–</strong></div>'
}
function clock(seconds,fn,progress){
 limit=seconds;timeoutFn=fn;end=performance.now()+seconds*1000
 function tick(){
   if(paused)return
   const left=Math.max(0,(end-performance.now())/1000)
   if(!el('timer'))return
   progress?.(left)
   const digits=el('seconds'),label=String(Math.ceil(left))
   if(digits.textContent!==label)digits.textContent=label
   if(!tvMode||!tick.lastDraw||performance.now()-tick.lastDraw>=125||!left){
    el('arc').style.strokeDashoffset=301.6*(1-left/limit)
    tick.lastDraw=performance.now()
   }
   el('timer').classList.toggle('last',left<3)
   if(left<=0){clearInterval(timer);timer=0;fn()}
 }
 timer=setInterval(tick,70)
 if(!dialog.hidden&&dialogName==='leave'||!appActive||document.hidden){
   const leaving=!dialog.hidden&&dialogName==='leave'
   pauseGame()
   if(leaving)menu()
 }else tick()
}
function playTrack(reverse=false,duration=12,ok=()=>{},error=()=>{}){
 const token=epoch;stopTune()
 tune.src=reverse?q.reverse:q.track.src
 clipLimit=duration
 tune.onloadedmetadata=()=>{
   if(token!==epoch)return
   clipStart=(!reverse&&q.track.user&&tune.duration>30)?Math.min(36,Math.floor(tune.duration*.23)):0
   if(clipStart)tune.currentTime=clipStart
   tune.playbackRate=q.rule===speedRound&&phase==='loading'?1.25:1
   tune.ontimeupdate=()=>{if(clipLimit&&tune.currentTime>=clipStart+clipLimit)tune.pause()}
   level();tune.play().then(()=>{if(token===epoch)ok()}).catch(()=>{if(token===epoch)error()})
 }
 tune.onerror=()=>{if(token===epoch)error()}
 tune.load()
}
async function listen(){
 transition('loading');team=blocked=-1;hud()
 show(screen(brow('Слушайте внимательно')+'<h2>Музыка!</h2>'))
 const item=q,token=epoch
 if(q.r===1)await prepare(q)
 if(token!==epoch)return
 if(item.failed)return problem()
 const duration=q.r===3?3:12
 playTrack(q.r===1,duration,()=>{
   phase='listening';ready=true;games.mark(q)
   show(screen(brow(q.rule[0])+'<h3>'+q.rule[1]+'</h3>'+timerHTML()+'<div id="bars">'+'<i></i>'.repeat(tvMode?19:43)+'</div>'+games.buzzers(),'playing'))
   clock(duration+(q.r===3?5:3),()=>reveal(-1,'time'))
   if(q.r===3)blink=setTimeout(()=>{if(phase==='listening'&&!paused)tune.pause()},3000)
   broadcast()
 },problem)
}
function problem(){
 transition('error');show(screen('<h2>Не слышно музыку</h2><p>Попробуйте ещё раз или пропустите этот фрагмент.</p>'+button('retry','Повторить','primary')+button('next','Пропустить','sub')))
}
function buzz(i){
 if(paused||!ready||phase!=='listening'||(i!==0&&i!==1))return
 if(q.kind==='signal')return games.catchStar(i)
 team=i;ask(false)
}
function ask(steal){
 transition('answer');hud(team)
 show(screen(brow((steal?'Перехват · ':'')+esc(names[team]))+timerHTML(true)+'<h3>'+q.rule[1]+'</h3><div class="answers">'+q.options.map((s,i)=>button('pick-'+i,'<b>'+['А','Б','В'][i]+'</b><span>'+esc(s)+'</span>','','',i===blocked?'disabled':'')).join('')+'</div>'))
 say(steal?(q.kind?'game-passTurn':'steal'):names[team]!==kit.titles[team]?'your'+team:team?'blue':'red')
 clock(steal?7:10,()=>steal||q.kind==='truth'?reveal(-1,'time'):pass(-2))
}
function pass(i){blocked=i;team=1-team;ask(true)}
function pick(i){
 if(phase!=='answer'||paused||blocked===i||!q.options[i])return
 if(q.options[i]===q.correct)return reveal(team)
 if(blocked===-1&&q.kind!=='truth')return pass(i)
 reveal(-1,'no')
}
function reveal(winner,remark){
 transition('result')
 if(winner>=0){
  const before=scores[winner]-scores[1-winner]
  scores[winner]+=q.rule[5];celebrate=performance.now()+(tvMode?1450:2100);startEffects()
  remark=before<0&&before+q.rule[5]>0?'lead':pos%2?'yes2':'yes'
 }
 hud(winner)
 const last=pos===deck.length-1
 if(q.kind){
  const text=winner>=0?names[winner]+'  +'+q.rule[5]:q.prompt?'Ход завершён':remark==='time'?'Время вышло':'Верный ответ'
  games.result(winner,esc(text))
  say(q.early?'game-early':winner<0?(remark==='time'?'game-expired':'game-mistake'):(remark==='lead'?'lead':pos%2?'game-great':'game-correct'))
  return
 }
 const title=winner<0?(remark==='time'?'Время вышло':'Верный ответ'):names[winner]+'  +'+q.rule[5]
 show(screen(brow(esc(title))+'<h2 class="answer-title">'+esc(q.track.title)+'</h2><p class="artist">'+esc(q.track.artist)+'</p><div class="row">'+button('next',last?'Итоги':deck[pos+1].n===1?'Следующий раунд':'Дальше','primary','next')+button('replay','Ещё раз','sub','replay')+'</div>'))
 say(remark);playTrack(false,16)
}
function finale(){
 transition('final');scene('finale');hud();celebrate=tvMode?0:Infinity
 const win=scores[0]===scores[1]?-1:scores[1]>scores[0]?1:0
 show(screen(brow(win<0?'Победили обе команды':'Победители')+(win<0?'':'<div class="sealTeam winnerMark" '+clubStyle(win)+'>'+clubIcon(win)+'</div>')+'<h1>'+esc(names[win]||'Ничья!')+'</h1><h2>'+scores.join(' : ')+'</h2><p>С Новым годом!</p>'+button('home','Сыграть ещё','primary','replay')))
 theme(true);roll(win<0?'tie':(names[win]===kit.titles[win]?'win':'crown')+win)
}

let previous=[]
function pauseGame(){
 if(paused||!timed())return
 paused=true;syncHosts();saved=end-performance.now();previous=[voice,tune,bed].filter(a=>!a.paused);previous.forEach(a=>a.pause());broadcast()
 modal('pause',brow('Пауза')+'<h2>'+scores.join(' : ')+'</h2>'+button('resume','Продолжить','primary','play')+button('leave','Завершить игру','sub'))
}
function resume(){
 if(!paused)return
 dismiss();end=performance.now()+saved;paused=false;syncHosts();previous.forEach(a=>a.play().catch(()=>{}));broadcast()
}
function menu(){
 if(phase==='home')return
 if(phase==='final'){act('home');return}
 if(timed())pauseGame()
 modal('leave','<h2>Вернуться в меню?</h2><p>Счёт этой игры будет сброшен. Названия, цвета и эмблемы команд сохранятся.</p>'+button(paused?'resume':'back','Продолжить игру','primary','play')+button('home','В главное меню','sub','home'))
}
function fullscreen(){
 const root=document.documentElement
 if(document.fullscreenElement)document.exitFullscreen()
 else if(root.requestFullscreen)root.requestFullscreen().catch(()=>toast('Используйте полноэкранный режим браузера'))
 else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen()
 else toast('Полный экран доступен через меню браузера')
}
function act(s){
 audioOn()
 const [a,k]=s.split('-'),i=Number(k)
 switch(a){
 case 'start':start();break
 case 'begin':begin();break
 case 'setup':setup();break
 case 'effects':
  if(!tvMode)break
  quietTV=!quietTV;document.documentElement.classList.toggle('quietTV',quietTV)
  try{localStorage.setItem('ny.quietTV',quietTV?'on':'off')}catch{}
  setup();focusIndex=buttons().findIndex(b=>b.dataset.action==='effects');useFocus();break
 case 'hosts':liveHosts=!liveHosts;try{localStorage.setItem('ny.hosts',liveHosts?'on':'off')}catch{}syncHosts();setup();focusIndex=buttons().findIndex(b=>b.dataset.action==='hosts');useFocus();break
 case 'size':size=i;try{localStorage.setItem('ny.size',size)}catch{}setup();focusIndex=buttons().findIndex(b=>b.dataset.action===s);useFocus();break
 case 'library':library();break
 case 'files':el('files').click();break
 case 'lib':choose(k==='gala'?festival:k==='mine'?imported:window.HOME_TRACKS);library();break
 case 'resetLib':modal('confirmClear','<h2>Удалить мои песни?</h2><p>Из фонотеки этого браузера исчезнут выбранные песни. Ваши файлы на устройстве останутся.</p>'+button('library','Отмена','primary')+button('remove','Удалить','sub'));break
 case 'remove':removeSongs();break
 case 'fast':
  if(phase==='intro'||phase==='rulesfilm')nextRound()
  else if(phase==='round')listen()
  else if(phase==='final'){clearReel();level();syncHosts();finishShowFX();focusIndex=0;useFocus()}
  break
 case 'pad':pad();break
 case 'editor':openEditor(i);break
 case 'studio':toggleStudio();break
 case 'resetTeams':modal('resetTeams','<h2>Сбросить команды?</h2><p>Оба названия, цвета и эмблемы вернутся к исходным. Игроки смогут выбрать их заново.</p>'+button('pad','Назад','primary')+button('clearTeams','Сбросить','sub'));break
 case 'clearTeams':resetTeams();break
 case 'back':{const catalog=dialogName==='games';dismiss();if(catalog){focusIndex=buttons().findIndex(b=>b.dataset.action==='games');useFocus()}break}
 case 'enableMusic':syncMenu();break
 case 'volume':muted=!muted;syncMenu();if(muted&&talking)window.endSpeech?.(epoch,true);level();toolbar();useFocus();break
 case 'fullscreen':fullscreen();break
 case 'skip':nextRound();break
 case 'listen':listen();break
 case 'buzz':buzz(i);break
 case 'pick':pick(i);break
 case 'next':pos++;nextRound();break
 case 'replay':stopVoice();playTrack(false,18);break
 case 'retry':q.pending=null;q.failed=false;listen();break
 case 'menu':menu();break
 case 'pause':pauseGame();break
 case 'resume':resume();break
 case 'leave':modal('leave','<h2>Завершить игру?</h2><p>Текущий счёт будет сброшен.</p>'+button('resume','Вернуться в игру','primary')+button('home','В главное меню','sub'));break
 case 'home':
   for(const item of deck)if(item.reverse?.startsWith('blob:'))URL.revokeObjectURL(item.reverse)
   home();break
 default:games.handle(s)
 }
}
function buttons(){if(dialog.hidden&&!advance.hidden)return [advance,...tools.querySelectorAll('button')];return [...document.querySelectorAll(dialog.hidden?'#stage button:not(:disabled),#tools button:not(:disabled)':'#dialog button:not(:disabled),#dialog input')]}
function useFocus(){
 const a=buttons();if(!a.length)return
 if(focusIndex<0||focusIndex>=a.length)focusIndex=0
 document.querySelectorAll('.focus').forEach(b=>b.classList.remove('focus'))
 if(document.body.classList.contains('keys')){a[focusIndex].classList.add('focus');a[focusIndex].focus({preventScroll:true})}
}
function move(dx,dy){
 const a=buttons()
 if(!a.length)return
 function xy(b){const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 let [x,y]=xy(a[focusIndex]||a[0]),best=Infinity,next=-1
 a.forEach((b,j)=>{
   const [u,v]=xy(b),f=(u-x)*dx+(v-y)*dy,h=Math.abs((u-x)*dy-(v-y)*dx)
   if(f>4&&f+2*h<best){best=f+2*h;next=j}
 })
 if(next>=0)focusIndex=next
 else if((dx>0||dy>0)&&focusIndex===a.length-1)focusIndex=0
 useFocus()
}
// A cursor parked on a different card must not compete with the remote.
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&document.body.classList.contains('keys')){
  document.body.classList.remove('keys')
  useFocus()
 }
},{passive:true})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(inMenu()&&menuMusic.paused&&!['start','begin','volume','enableMusic'].includes(b?.dataset.action))syncMenu()
 if(!b||b.disabled||!b.dataset.action)return
 if(e.detail)document.body.classList.remove('keys')
 act(b.dataset.action)
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.key
 if(inMenu()&&menuMusic.paused&&key!=='Enter'&&key!==' ')syncMenu()
 if(e.target?.tagName==='INPUT'){
   if(key==='Escape'||key==='ArrowDown'||key==='Tab'){e.preventDefault();focusIndex=1;document.body.classList.add('keys');useFocus()}
   return
 }
 const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
 if(!dirs[key]&&!['Enter',' ','Escape','Backspace','1','2','3','p','P','f','F','Tab','MediaPlayPause'].includes(key))return
 e.preventDefault()
 if(e.repeat&&!dirs[key])return
 document.body.classList.add('keys');useFocus()
 if(key==='Escape'||key==='Backspace'){
  if(paused)resume()
  else if(!dialog.hidden){if(dialogName==='rules')games.handle('return');else if(dialogName==='games')act('back');else if(dialogName==='teamEdit'||dialogName==='resetTeams')pad();else if(dialogName!=='busy')dismiss()}
  else if(timed())pauseGame()
  else if(phase!=='home')menu()
  return
 }
 if(dialogName==='games'&&!dialog.hidden&&dirs[key]){
  const btn=buttons()[focusIndex],tab=btn?.classList.contains('tab')
  const grid=dialog.querySelector('.gameShelf')
  const cards=[...grid.children],slot=cards.indexOf(btn)
  if(key==='ArrowUp'&&slot>=0&&slot<3){focusIndex=buttons().indexOf(dialog.querySelector('[aria-pressed=true]'));return useFocus()}
  if(key==='ArrowDown'&&tab){focusIndex=buttons().indexOf(cards[1]);return useFocus()}
 }
 if(dirs[key])return move(...dirs[key])
 if(key==='Tab'){focusIndex=(focusIndex+(e.shiftKey?-1:1)+buttons().length)%buttons().length;useFocus();return}
 if(key==='Enter'||key===' '){buttons()[focusIndex]?.click();return}
 if(key==='f'||key==='F')return fullscreen()
 if(['p','P','MediaPlayPause'].includes(key))return paused?resume():pauseGame()
 if(!dialog.hidden)return
 if(['1','2','3'].includes(key)&&phase==='answer')pick(+key-1)
 else if(key==='1'||key==='2')buzz(+key-1)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();syncMenu();syncHosts()})
window.addEventListener('pagehide',()=>{stopMenu();hosts.pause()})
window.addEventListener('pageshow',()=>{if(!menuBlocked)syncMenu();syncHosts()})
// Light positions in the 960 × 540 reference frame, outside the hosts' faces.
function stageLights(g){
 const pink='#ff346a',violet='#b568ff',blue='#5dbbff',gold='#ffbe51',mint='#45ffce'
 const rigs={
  cover:[[302,353,blue],[368,358,blue],[435,358,blue],[526,358,blue],[587,358,blue],[656,353,blue]],
  studio:[[300,358,blue],[416,380,gold],[545,380,gold],[658,358,blue]],
  disco:[[306,379,violet],[372,382,pink],[422,382,violet],[539,382,violet],[587,382,pink],[654,380,violet]],
  finale:[[303,358,gold],[366,359,gold],[415,358,gold],[458,364,gold],[522,364,gold],[549,358,gold],[619,359,gold],[673,358,gold]]
 }
 const stars={
  cover:[[257,183],[481,85],[597,272],[701,214],[399,82],[482,273]],
  studio:[[230,5],[168,31],[298,308],[730,5],[708,256],[648,310]],
  aurora:[[33,64],[296,322],[615,320],[367,452],[679,424],[646,517]],
  disco:[[54,37],[190,53],[787,43],[910,25],[365,28],[592,28]],
  finale:[[232,181],[561,79],[331,27],[718,201],[593,365],[662,35]]
 }
 const sprites=new Map()
 function glow(x,y,w,h,tint,alpha){
  if(!sprites.has(tint)){
   const sprite=document.createElement('canvas'),c=sprite.getContext('2d')
   sprite.width=sprite.height=128
   const grad=c.createRadialGradient(64,64,0,64,64,64)
   grad.addColorStop(0,'white');grad.addColorStop(.09,tint+'dd')
   grad.addColorStop(.36,tint+'55');grad.addColorStop(1,tint+'00')
   c.fillStyle=grad;c.fillRect(0,0,128,128);sprites.set(tint,sprite)
  }
  g.globalAlpha=alpha;g.drawImage(sprites.get(tint),x-w,y-h,w*2,h*2)
 }
 return t=>{
  g.save();g.scale(1.5,1.5)
  const id=currentScene
  if(id==='aurora'){
   for(let i=0;i<2;i++){
    const k=Math.sin(t*.73+i*2)
    glow(i?743+k*8:235+k*8,68+k*28,28,100,mint,.28+.15*k)
    glow(i?697:263,188+k*24,56,33,mint,.11+.09*k)
   }
  }
  rigs[id]?.forEach(([x,y,color],i)=>{
   const k=.5+.5*Math.sin(t*(id==='disco'?3.3:1.7)-i*1.34)
   glow(x,y,18+k*27,18+k*27,color,.23+k*.52)
   glow(x,y,54,2.8,color,.1+.34*k)
   glow(x,461,14,75,color,.05+.19*k)
  })
  stars[id]?.forEach(([x,y],i)=>{
   const shine=Math.max(0,Math.sin(t*(1.22+i*.065)+i*2.4))**10
   if(shine<.02)return
   glow(x,y,15,15,gold,.58*shine)
   glow(x,y,22,1.55,'#fff7d3',shine)
   glow(x,y,1.4,14,'#fff7d3',shine)
  })
  g.restore()
 }
}
function finishShowFX(){
 if(tvMode&&phase==='final'){celebrate=performance.now()+5000;startEffects()}
}
function effects(){
 if(reduceMotion.matches)return
 const cv=el('fx'),g=cv.getContext('2d')
 cv.width=tvMode?640:1440;cv.height=tvMode?360:810
 g.setTransform(cv.width/1440,0,0,cv.height/810,0,0)
 const light=tvMode?null:stageLights(g)
 const particles=Array.from({length:tvMode?60:238},(_,i)=>({x:Math.random()*1440,y:Math.random()*810,a:Math.random()*6.28,d:Math.random()*1.8+.35,color:['#fbe185','#f4b337','#fff3b9','#99d7ff'][i%4]}))
 let prev=0,painted=false,scheduled=false
 startEffects=()=>{
  if(!scheduled&&!quietTV){scheduled=true;requestAnimationFrame(frame)}
 }
 function frame(now){
  scheduled=false
  const fire=now<celebrate
  // TV already decodes the full-screen host movie. Composite only short
  // celebrations, then leave a clean, idle canvas between answers.
  if(tvMode&&(!fire||quietTV)){
   if(painted){g.clearRect(0,0,1440,810);painted=false}
   return
  }
  startEffects()
  if(now-prev<(tvMode?47:32)||paused||!appActive||document.hidden||motion.active()||reduceMotion.matches||reel||phase==='intro'||phase==='cut')return
  const dt=Math.min((now-prev)/32,2);prev=now
  g.clearRect(0,0,1440,810);painted=true
  if(light)light(now/1000)
  for(let i=0;i<(fire?particles.length:85);i++){
   const s=particles[i]
   s.a+=.016*dt*s.d;s.x=(s.x+dt*(.5+Math.sin(s.a)*.65)+1440)%1440
   s.y=(s.y+dt*(fire?3:1)*s.d)%815
   if(s.y<391&&(s.x<340||s.x>1100))continue
   g.globalAlpha=(.38+.26*Math.sin(s.a*2))*((s.x>420&&s.x<1020)? .52:1)
   g.fillStyle=fire?s.color:'#fff'
   if(fire){g.save();g.translate(s.x,s.y);g.rotate(s.a*5);g.fillRect(-4,-2,9,Math.cos(s.a*4)*6);g.restore()}
   else{g.beginPath();g.arc(s.x,s.y,s.d,0,Math.PI*2);g.fill()}
  }
 }
 if(!tvMode)startEffects()
}
setInterval(()=>{
 if(phase!=='listening'||paused||quietTV||document.hidden||!appActive)return
 const bar=el('bars');if(!bar)return
 const n=bar.children.length
 for(let i=0;i<n;i++){
  const h=tune.paused?12:14+Math.random()*81*(1-Math.abs(i-(n-1)/2)/(n*.75))
  if(tvMode)bar.children[i].style.transform='scaleY('+(h/100)+')'
  else bar.children[i].style.height=h+'%'
 }
},tvMode?170:130)
home();restore();connect();effects()
if(!tvMode)for(const name of ['studio','aurora','disco','finale']){const img=new Image();img.src='assets/'+name+'.webp'}
