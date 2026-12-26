'use strict'
const $=s=>document.querySelector(s), el=id=>document.getElementById(id)
const stage=el('stage'), board=el('board'), dialog=el('dialog'), tools=el('tools'), cut=el('cut')
const names=['Огоньки','Снежинки']
const icons={
 play:'<path d="M6 3 21 12 6 21Z"/>', pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 settings:'<path d="M3 6h4m5 0h9M3 12h10m5 0h3M3 18h4m5 0h9"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><circle cx="9.5" cy="18" r="2.5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM15 9q3 3 0 6M18 5q6 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 music:'<path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="5.5" cy="17.5" rx="3.5" ry="2.7"/><ellipse cx="17.5" cy="15.5" rx="3.5" ry="2.7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 star:'<path d="m12 1 2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5Z"/>',
 snow:'<path d="M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3M2 10l4-1-1-4m14 14-1-4 4-1m-3-9-1 4 4 1M5 19l1-4-4-1"/>',
 replay:'<path d="M4 9a9 9 0 1 1 1 8M4 3v6h6"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>'
}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function button(a,t,cls='',icon='',attrs=''){return '<button class="'+cls+'" data-action="'+a+'" '+attrs+'>'+(icon?svg(icon):'')+t+'</button>'}
function icon(a,k,label){return button(a,'','icon',k,'aria-label="'+label+'" title="'+label+'"')}
const screen=(s,c='')=>'<section class="screen '+c+'">'+s+'</section>'
const brow=s=>'<div class="eyebrow">'+s+'</div>'
const short=s=>s.replace(/ \((?:Live|Новогодняя версия)\)$/i,'').trim()
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const demo=[['Jingle Bells','Джеймс Пирпонт','jingle'],['Тихая ночь','Франц Грубер','silent'],['К Элизе','Людвиг ван Бетховен','elise'],['Радуйся, мир','Лоуэлл Мейсон','joy']].map(([title,artist,id])=>({title,artist,src:'assets/pd-'+id+'.mp3'}))
const rounds=[
 ['Узнай песню','Название песни','Угадайте песню по отрывку. Кто первым нажмёт на кнопку, тот и отвечает.','studio','one',100],
 ['Ледяная перемотка','Какая песня звучит наоборот?','Мы развернули запись задом наперёд. Узнаете песню?','aurora','two',150],
 ['Голос танцпола','Кто поёт?','Назовите исполнителя. Вспомните, чей голос вы слышите.','disco','three',200],
 ['Три секунды','Узнайте песню за три секунды','Всего три секунды музыки и один шанс у каждой команды.','finale','four',300]
]
const trial=['Узнай мелодию','Что звучит?','Четыре мелодии. Нажмите кнопку своей команды и выберите название.','studio','demo',100]
const atHome=!!window.HOME_TRACKS?.length
const lan=location.protocol==='http:'&&/^\/\d{6}\/$/.test(location.pathname)
let padURL='', feed,revision=0
let lib=atHome?window.HOME_TRACKS:demo, size=3, scores=[0,0], deck=[],pos=0,q,phase='',team=-1,blocked=-1,muted=false,paused=false,epoch=0,ready=false
let timer=0,limit=0,end=0,saved=0,timeoutFn,dialogName='',focusIndex=0,toastId,blink=0
let currentScene='',celebrate=0,clipLimit=0,clipStart=0,ctx,player,voiceEnd=null,delayId
const bed=new Audio(), voice=new Audio(), tune=new Audio()
for(const m of [bed,voice,tune])m.preload='auto'
function scene(id){
 if(currentScene===id)return
 currentScene=id
 el('scenery').style.backgroundImage='url("assets/'+id+'.webp")'
 el('show').classList.toggle('home',id==='cover')
}
function toast(t){clearTimeout(toastId);el('toast').textContent=t;toastId=setTimeout(()=>el('toast').textContent='',3400)}
function audioOn(){
 if(!ctx&&window.AudioContext)ctx=new AudioContext()
 if(ctx?.state==='suspended'&&!paused)ctx.resume().catch(()=>{})
}
function level(){
 bed.volume=muted?0:(voiceEnd?.active ? .13 : .42)
 voice.volume=muted?0:.98
 tune.volume=muted?0:(voiceEnd?.active ? .12 : .87)
}
function stopVoice(){voiceEnd=null;voice.pause();voice.onended=voice.onerror=null;clearTimeout(delayId);level()}
function say(id,after){
 stopVoice()
 const item={active:true};voiceEnd=item
 const finish=()=>{if(item!==voiceEnd)return;stopVoice();if(after)after()}
 voice.src='assets/voice/'+id+'.mp3';voice.onended=finish
 voice.onerror=()=>{if(item===voiceEnd)delayId=setTimeout(finish,1500)}
 level()
 voice.play().catch(()=>{if(voiceEnd===item)delayId=setTimeout(finish,1500)})
}
function theme(win=false){
 if(!atHome)return
 bed.src='assets/music/'+(win?'win':'theme')+'.mp3';bed.loop=!win;level();bed.play().catch(()=>{})
}
function stopTune(){tune.pause();tune.onended=tune.ontimeupdate=tune.onerror=null;clipLimit=0}
function transition(state){
 epoch++;phase=state;clearInterval(timer);timer=0;stopVoice();stopTune();ready=false
 clearTimeout(blink);blink=0
 if(state!=='intro')el('curtains').classList.remove('go')
 if(state!=='cut'){cut.pause();cut.classList.remove('go')}
 if(phase!=='final')celebrate=0
}
function show(s){
 stage.innerHTML=s;toolbar();focusIndex=0;useFocus();broadcast()
}
function toolbar(){
 const playing=['listening','answer'].includes(phase)
 tools.innerHTML=(playing?icon('pause','pause','Пауза'):'')+(lan&&phase==='home'?icon('pad','phone','Пульты команд'):'')+icon('volume',muted?'mute':'sound',muted?'Включить звук':'Выключить звук')+icon('fullscreen','full','На весь экран')
}
function hud(active=-1){
 const side=i=>'<div class="team '+(i?'blue ':'')+(i===active?'active':'')+'">'+svg(i?'snow':'star')+'<span>'+names[i]+'</span><b class="score">'+scores[i]+'</b></div>'
 board.innerHTML='<div class="hud">'+side(0)+'<div class="centerhud">'+(q?((lib===demo?'Разминка':q.r===3?'Финал':'Раунд '+(q.r+1))+' &nbsp;·&nbsp; '+q.n+' / '+q.count):'Финал')+'</div>'+side(1)+'</div>'
}
function home(){
 transition('home');paused=false;dialog.hidden=true;bed.pause();board.innerHTML='';scene('cover');scores=[0,0];q=null
 show('<div id="entry">'+button('start','Начать шоу','primary','play')+'<div class="row">'+button('setup','Настройки','sub','settings')+button('library','Музыка','sub','music')+'</div></div>')
}
function modal(name,s){dialogName=name;dialog.innerHTML='<div class="modal">'+s+'</div>';dialog.hidden=false;focusIndex=0;useFocus()}
function dismiss(){dialog.hidden=true;dialog.innerHTML='';dialogName='';focusIndex=0;useFocus()}
function setup(){
 const opt=[1,3,5,8].map(n=>button('size-'+n,n*4,n===size?'picked':'','',4*n>lib.length?'disabled':'')).join('')
 modal('setup',brow('Правила игры')+'<h2>Две команды</h2><p>Слушайте песню. Нажмите <b>1</b> за Огоньки или <b>2</b> за Снежинок. На пульте выберите команду стрелками и нажмите ОК.</p><p>На ответ даётся 10 секунд. Если ошибётесь, у соперников будет 7 секунд на перехват.</p>'+(lib===demo?'<p class="small">Сейчас доступна разминка. Добавьте песни для четырёх конкурсов.</p>':'<div class="opt">Песен за игру &nbsp;'+opt+'</div>')+'<div class="row">'+button('back','Готово','primary')+(lan?button('pad','Пульты','sub','phone'):'')+'</div>')
}
function library(note=''){
 modal('library',brow('Фонотека')+'<h2>'+(lib===demo?'Четыре мелодии':lib.length+' '+(lib.length%10===1&&lib.length%100!==11?'запись':[2,3,4].includes(lib.length%10)&&![12,13,14].includes(lib.length%100)?'записи':'записей'))+'</h2><p>'+(lib===demo?'Для разминки уже есть четыре классические мелодии. Для полного шоу выберите от четырёх песен.':'Готовы четыре конкурса. В одной партии песни не повторяются.')+'</p><p class="small">Выберите ZIP или аудиофайлы с названиями «Исполнитель - Песня». Их можно добавить сразу несколько. Файлы остаются на устройстве до закрытия страницы.</p>'+(note?'<p>'+esc(note)+'</p>':'')+'<div class="row">'+button('files','Добавить музыку','primary','music')+button('back','Готово')+'</div>'+((atHome&&lib!==window.HOME_TRACKS)||(!atHome&&lib!==demo)?button('resetLib',atHome?'Вернуть домашнюю подборку':'Вернуть разминку','sub'):''))
}
let imported=[]
async function loadFiles(files){
 if(!files.length)return
 modal('busy','<h2>Читаем фонотеку…</h2>')
 const old=imported.length
 try{
   function add(name,blob){
     const s=name.split(/[\\/]/).pop().replace(/\.(mp3|m4a|ogg|wav)$/i,'').trim()
     if(!s||blob.size<4000||blob.size>32000000||imported.length>=120||imported.some(x=>x.name===s))return
     const a=s.split(/\s+[-–—]\s+/)
     imported.push({name:s,title:(a.length>1?a.slice(1).join(' - '):s).slice(0,66),artist:a.length>1?a[0].slice(0,55):'',src:URL.createObjectURL(blob),user:true})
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
   if(imported.length>=4){lib=imported;size=Math.min(size,lib.length>=12?3:1)}
   library(imported.length<4?'Добавлено '+imported.length+' из необходимых четырёх.':'Добавлено '+(imported.length-old))
 }catch{library('Не удалось прочитать архив. Попробуйте выбрать MP3 отдельно.')}
 el('files').value=''
}
el('files').onchange=e=>loadFiles([...e.target.files])
function pad(){
 if(!padURL)return toast('Запустите игру через домашний сервер')
 const qr=qrcode(0,'M');qr.addData(padURL);qr.make()
 modal('pad',brow('Домашняя сеть')+'<h2>Кнопки команд</h2><div id="qr">'+qr.createSvgTag({cellSize:4,scalable:true})+'</div><p>Отсканируйте код двумя телефонами в той же сети Wi-Fi. На каждом выберите свою команду.</p><span class="small">'+esc(padURL)+'</span>'+button('back','Готово','primary'))
}
function connect(){
 if(!lan)return
 feed=new EventSource('events?host=yes')
 feed.onmessage=e=>{
   const m=JSON.parse(e.data)
   if(m.kind==='replaced'){feed.close();padURL='';toast('Телевизор подключён. Пульты управляют им.');return}
   if(m.kind==='ready'){padURL=m.url;broadcast();return}
   if(!paused&&m.id===revision){if(m.kind==='buzz')buzz(m.team);if(m.kind==='pick'&&team===m.team)pick(m.choice)}
 }
}
function broadcast(){
 revision++
 if(!padURL)return
 const msg={id:revision,phase:paused?'pause':phase,scores,team,blocked,options:phase==='answer'?q.options:[]}
 fetch('state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(msg)}).catch(()=>{})
}
function build(){
 const per=lib===demo?4:Math.min(size,Math.floor(lib.length/4))
 const pool=shuffle(lib),seen=[]
 const hits=/елочка|ёлочка|юность|снежинк|мандаринк|игрушк|венера|last christmas|jingle bells|новогодняя \(live\)|танцпол везде/i
 const take=r=>{
   let choices=pool.filter(t=>!seen.includes(short(t.title).toLowerCase()))
   if(!choices.length)choices=pool
   const vocal=t=>t.artist&&!/Phil Ginzburg|Ajoura|DJ Valer|Алексей Батыченко|Stashion|BASXHKZIR/i.test(t.artist)
   if(r===2&&choices.some(vocal))choices=choices.filter(vocal)
   if(lib!==demo&&(r===1||r===3||!seen.length)&&choices.some(t=>hits.test(t.title)))choices=choices.filter(t=>hits.test(t.title))
   const t=choices[0];pool.splice(pool.indexOf(t),1);seen.push(short(t.title).toLowerCase());return t
 }
 const groups=lib===demo?[0]:[0,1,2,3]
 deck=[]
 for(const r of groups)for(let i=0;i<per;i++){
   const track=take(r)
   const byArtist=r===2&&track.artist&&new Set(lib.map(t=>t.artist).filter(Boolean)).size>=3
   const rule=lib===demo?trial:r===2&&!byArtist?['Танцпол','Узнайте песню','Как называется эта песня?','disco','demo',200]:rounds[r]
   const value=x=>byArtist?x.artist:short(x.title)
   const same=s=>s.toLowerCase().replace(/ё/g,'е').trim()
   const correct=value(track),alt=[]
   for(const x of shuffle(lib)){
     const v=value(x)
     if(v&&same(v)!==same(correct)&&!alt.some(y=>same(v)===same(y)))alt.push(v)
     if(alt.length===2)break
   }
   for(const x of ['Звёздная ночь','Серебро зимы','Сказка декабря'])if(alt.length<2&&!alt.includes(x)&&x!==correct)alt.push(x)
   deck.push({track,rule,r,n:i+1,count:per,options:shuffle([correct,...alt]),correct})
 }
}
function start(){
 dismiss();build();pos=0;scores=[0,0];team=blocked=-1;transition('intro');scene('studio');el('curtains').classList.add('go');theme()
 const intro=i=>{
  show(screen(brow(i?'Снегурочка':'Дед Мороз')+'<h2>'+(i?'Кто быстрее?':'Добрый вечер, друзья!')+'</h2><p>'+(i?'Нажмите кнопку своей команды, как только узнаете песню.':'Проверим, кто из вас лучше всех знает новогодние песни?')+'</p><div class="teams"><span class="badge">1 &nbsp; Огоньки</span><span class="badge">2 &nbsp; Снежинки</span></div>'+button('skip','К конкурсам','sub','next')))
  say('intro'+i,()=>i?nextRound():intro(1))
 }
 blink=setTimeout(()=>intro(0),700);stage.innerHTML='';toolbar();broadcast()
}
function nextRound(){
 bed.pause();q=deck[pos];team=blocked=-1
 if(!q)return finale()
 if(q.n!==1)return listen()
 transition('cut');board.innerHTML=stage.innerHTML='';toolbar();broadcast()
 if(atHome){bed.src='assets/music/win.mp3';bed.loop=false;bed.volume=muted?0:.35;bed.play().catch(()=>{})}
 const done=()=>{
   if(phase!=='cut')return
   bed.pause();transition('round');scene(q.rule[3]);hud()
   show(screen(brow(lib===demo?'Разминка':q.r===3?'Суперфинал':'Раунд '+(q.r+1))+'<h2>'+q.rule[0]+'</h2><p>'+q.rule[2]+'</p><div class="badge">'+q.rule[5]+' очков за ответ</div>'+button('listen','Слушать','primary','play')))
   if(q.r===3&&scores[0]!==scores[1])say('catch',()=>say(q.rule[4]))
   else say(q.rule[4])
   prepare(q)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
 cut.currentTime=0;cut.onended=done;cut.classList.add('go');blink=setTimeout(done,3100)
 cut.play().catch(done)
}
async function prepare(item){
 if(item.r!==1||item.reverse||item.pending)return item.pending
 item.pending=(async()=>{
   if(location.protocol==='file:'&&item.track.local){
     item.reverse=item.track.src.replace('/t','/r');return
   }
   if(!ctx)throw Error('AudioContext')
   const raw=await fetch(item.track.src).then(r=>r.arrayBuffer())
   const buffer=await ctx.decodeAudioData(raw)
   const sr=buffer.sampleRate
   item.offset=item.track.user?Math.min(36,Math.floor(buffer.duration*.23)):0
   const n=Math.max(1,Math.floor(Math.min(buffer.duration-item.offset,12)*sr))
   const wav=new ArrayBuffer(44+n*2),v=new DataView(wav)
   function str(i,s){for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k))}
   str(0,'RIFF');v.setUint32(4,36+n*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true)
   const a=buffer.getChannelData(0)
   for(let i=0;i<n;i++)v.setInt16(44+2*i,Math.max(-1,Math.min(1,a[item.offset*sr+n-1-i]))*32767,true)
   item.reverse=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
 })().catch(()=>{item.failed=true})
 return item.pending
}
function timerHTML(small=false){
 return '<div id="timer" class="'+(small?'mini':'')+'"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="48"/><circle id="arc" cx="52" cy="52" r="48"/></svg><strong id="seconds">–</strong></div>'
}
function clock(seconds,fn){
 limit=seconds;timeoutFn=fn;end=performance.now()+seconds*1000
 function tick(){
   if(paused)return
   const left=Math.max(0,(end-performance.now())/1000)
   if(!el('timer'))return
   el('seconds').textContent=Math.ceil(left);el('arc').style.strokeDashoffset=301.6*(1-left/limit);el('timer').classList.toggle('last',left<3)
   if(left<=0){clearInterval(timer);timer=0;fn()}
 }
 timer=setInterval(tick,70);tick()
}
function playTrack(reverse=false,duration=12,ok=()=>{},error=()=>{}){
 const token=epoch;stopTune()
 tune.src=reverse?q.reverse:q.track.src
 clipLimit=duration
 tune.onloadedmetadata=()=>{
   if(token!==epoch)return
   clipStart=(!reverse&&q.track.user)?Math.min(36,Math.floor(tune.duration*.23)):0
   if(clipStart)tune.currentTime=clipStart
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
   phase='listening';ready=true
   show(screen(brow(q.rule[0])+'<h3>'+q.rule[1]+'</h3>'+timerHTML()+'<div id="bars">'+'<i></i>'.repeat(43)+'</div><div class="teams">'+names.map((n,i)=>button('buzz-'+i,n+'<small>'+(i+1)+' &nbsp;·&nbsp; Я знаю!</small>','buzz '+(i?'blue':''))).join('')+'</div>','playing'))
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
 team=i;ask(false)
}
function ask(steal){
 transition('answer');hud(team)
 show(screen(brow((steal?'Перехват · ':'')+names[team])+timerHTML(true)+'<h3>'+q.rule[1]+'</h3><div class="answers">'+q.options.map((s,i)=>button('pick-'+i,'<b>'+['А','Б','В'][i]+'</b><span>'+esc(s)+'</span>','','',i===blocked?'disabled':'')).join('')+'</div>'))
 say(steal?'steal':team?'blue':'red')
 clock(steal?7:10,()=>steal?reveal(-1,'time'):pass(-2))
}
function pass(i){blocked=i;team=1-team;ask(true)}
function pick(i){
 if(phase!=='answer'||paused||blocked===i||!q.options[i])return
 if(q.options[i]===q.correct)return reveal(team)
 if(blocked===-1)return pass(i)
 reveal(-1,'no')
}
function reveal(winner,remark){
 transition('result')
 if(winner>=0){
  const before=scores[winner]-scores[1-winner]
  scores[winner]+=q.rule[5];celebrate=performance.now()+2100
  remark=before<0&&before+q.rule[5]>0?'lead':pos%2?'yes2':'yes'
 }
 hud(winner)
 const last=pos===deck.length-1
 const title=winner<0?(remark==='time'?'Время вышло':'Верный ответ'):names[winner]+'  +'+q.rule[5]
 show(screen(brow(title)+'<h2 class="answer-title">'+esc(q.track.title)+'</h2><p class="artist">'+esc(q.track.artist)+'</p><div class="row">'+button('next',last?'Итоги':deck[pos+1].n===1?'Следующий раунд':'Дальше','primary','next')+button('replay','Ещё раз','sub','replay')+'</div>'))
 say(remark);playTrack(false,16)
}
function finale(){
 transition('final');scene('finale');hud();celebrate=Infinity
 const win=scores[0]===scores[1]?-1:scores[1]>scores[0]?1:0
 show(screen(brow(win<0?'Победили обе команды':'Победители')+'<h1>'+ (names[win]||'Ничья!')+'</h1><h2>'+scores.join(' : ')+'</h2><p>С Новым годом!</p>'+button('home','Сыграть ещё','primary','replay')))
 theme(true);say(win<0?'tie':'win'+win)
}

let previous=[]
function pauseGame(){
 if(paused||!['listening','answer'].includes(phase))return
 paused=true;saved=end-performance.now();previous=[voice,tune].filter(a=>!a.paused);previous.forEach(a=>a.pause());broadcast()
 modal('pause',brow('Пауза')+'<h2>'+scores.join(' : ')+'</h2>'+button('resume','Продолжить','primary','play')+button('leave','Завершить игру','sub'))
}
function resume(){
 if(!paused)return
 dismiss();end=performance.now()+saved;paused=false;previous.forEach(a=>a.play().catch(()=>{}));broadcast()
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
 case 'setup':setup();break
 case 'size':size=i;setup();focusIndex=buttons().findIndex(b=>b.dataset.action===s);useFocus();break
 case 'library':library();break
 case 'files':el('files').click();break
 case 'resetLib':imported.forEach(t=>URL.revokeObjectURL(t.src));imported=[];lib=atHome?window.HOME_TRACKS:demo;size=3;library();break
 case 'pad':pad();break
 case 'back':dismiss();break
 case 'volume':muted=!muted;level();toolbar();useFocus();break
 case 'fullscreen':fullscreen();break
 case 'skip':nextRound();break
 case 'listen':listen();break
 case 'buzz':buzz(i);break
 case 'pick':pick(i);break
 case 'next':pos++;nextRound();break
 case 'replay':stopVoice();playTrack(false,18);break
 case 'retry':q.pending=null;q.failed=false;listen();break
 case 'pause':pauseGame();break
 case 'resume':resume();break
 case 'leave':modal('leave','<h2>Завершить игру?</h2><p>Текущий счёт будет сброшен.</p>'+button('resume','Вернуться в игру','primary')+button('home','В главное меню','sub'));break
 case 'home':
   for(const item of deck)if(item.reverse?.startsWith('blob:'))URL.revokeObjectURL(item.reverse)
   home();break
 }
}
function buttons(){return [...document.querySelectorAll(dialog.hidden?'#stage button:not(:disabled),#tools button:not(:disabled)':'#dialog button:not(:disabled)')]}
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
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(e.detail)document.body.classList.remove('keys')
 act(b.dataset.action)
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.key
 const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
 if(!dirs[key]&&!['Enter',' ','Escape','Backspace','1','2','3','p','P','f','F','Tab','MediaPlayPause'].includes(key))return
 e.preventDefault()
 if(e.repeat&&!dirs[key])return
 document.body.classList.add('keys');useFocus()
 if(key==='Escape'||key==='Backspace'){
  if(paused)resume()
  else if(!dialog.hidden)dismiss()
  else if(phase==='intro')nextRound()
  else if(phase==='listening'||phase==='answer')pauseGame()
  else if(phase!=='home'&&phase!=='cut')modal('menu','<h2>Выйти из игры?</h2>'+button('back','Остаться','primary')+button('home','В главное меню','sub'))
  return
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
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
function effects(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const cv=el('fx'),g=cv.getContext('2d')
 cv.width=1440;cv.height=810
 const particles=Array.from({length:238},(_,i)=>({x:Math.random()*1440,y:Math.random()*810,a:Math.random()*6.28,d:Math.random()*1.8+.35,color:['#fbe185','#f4b337','#fff3b9','#99d7ff'][i%4]}))
 let prev=0
 function frame(now){
  requestAnimationFrame(frame)
  if(now-prev<32||paused||document.hidden)return
  const dt=Math.min((now-prev)/32,2);prev=now
  g.clearRect(0,0,1440,810)
  const fire=now<celebrate
  for(let i=0;i<(fire?238:85);i++){
   const s=particles[i]
   s.a+=.016*dt*s.d;s.x=(s.x+dt*(.5+Math.sin(s.a)*.65)+1440)%1440
   s.y=(s.y+dt*(fire?3:1)*s.d)%815
   g.globalAlpha=(.38+.26*Math.sin(s.a*2))*((s.x>420&&s.x<1020)? .52:1)
   g.fillStyle=fire?s.color:'#fff'
   if(fire){g.save();g.translate(s.x,s.y);g.rotate(s.a*5);g.fillRect(-4,-2,9,Math.cos(s.a*4)*6);g.restore()}
   else{g.beginPath();g.arc(s.x,s.y,s.d,0,Math.PI*2);g.fill()}
  }
 }
 requestAnimationFrame(frame)
}
setInterval(()=>{
 if(phase!=='listening'||paused)return
 const bar=el('bars');if(!bar)return
 for(let i=0;i<bar.children.length;i++)bar.children[i].style.height=(tune.paused?12:14+Math.random()*81*(1-Math.abs(i-21)/32))+'%'
},130)
home();connect();effects()
for(const name of ['studio','aurora','disco','finale']){const img=new Image();img.src='assets/'+name+'.webp'}
