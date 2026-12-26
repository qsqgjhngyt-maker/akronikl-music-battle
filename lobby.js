'use strict'
// Screen owns the two teams. Independent revision numbers let both captains save at once.
const kit=ClubKit
let clubs=kit.fresh(),owners=['',''],refused=null
let extra=[null,null],studioPin='',studioOnline=false
const names=clubs.map(c=>c.name)
const hostName=i=>i?'Снегурочка':'Дед Мороз'
const clubIcon=i=>kit.glyph(clubs[i].mark)
const clubStyle=i=>'style="'+kit.paint(clubs[i].color)+'"'
const systemVoice=()=>window.BattleTV?.hasRussian?.()||window.speechSynthesis?.getVoices?.().some(v=>v.localService&&/^ru\b/i.test(v.lang))
function voiceLabel(i){
 if(extra[i])return 'QwenTTS · готово'
 if(kit.preset(names[i])>=0)return hostName(i)
 if(studioPin)return studioOnline?'Идёт озвучка…':'Ждём ПК'
 return systemVoice()?'Голос устройства':'Общее приветствие'
}
function publicTeams(){
 return clubs.map((c,i)=>({...c,recorded:!!extra[i]}))
}
function notifyTeams(){
 broadcast()
 if(!dialog.hidden&&dialogName==='pad')refreshCards()
}
function replaceClub(i,d,owner='',nonce=''){
 const name=kit.clean(d.name)
 if(name!==names[i]){
  if(extra[i])URL.revokeObjectURL(extra[i])
  extra[i]=null
 }
 names[i]=name;owners[i]=owner
 clubs[i]={name,color:d.color,mark:d.mark,ready:true,stamp:clubs[i].stamp+1,saved:nonce}
 refused=null
 notifyTeams()
}
window.receiveClub=payload=>{
 if(phase!=='home'||typeof payload!=='string'||payload.length>2400)return
 try{
  const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0))))
  const i=d.slot
  if((i!==0&&i!==1)||!kit.valid(d)||!/^[a-f0-9]{24}$/.test(d.owner)||!/^[a-f0-9]{24}$/.test(d.nonce))return
  const error=clubs[i].stamp!==d.stamp?'Команда изменилась. Выберите её снова.':
   clubs[i].ready&&owners[i]!==d.owner?'Эта команда уже готова':kit.conflict(d,clubs[1-i])
  if(error){refused={nonce:d.nonce,text:error};notifyTeams();return}
  replaceClub(i,d,d.owner,d.nonce)
 }catch{}
}
window.receiveStudio=payload=>{
 if(phase!=='home'||!studioPin||typeof payload!=='string'||payload.length>320000)return
 const [pin,slot,stamp,audio]=payload.split('.')
 if(pin!==studioPin)return
 if(slot==='hello'){if(!studioOnline){studioOnline=true;notifyTeams()}return}
 const i=Number(slot)
 if((i!==0&&i!==1)||Number(stamp)!==clubs[i].stamp||!clubs[i].ready||!audio||audio.length<900||extra[i]||kit.preset(names[i])!==-1)return
 try{
  const data=Uint8Array.from(atob(audio),c=>c.charCodeAt(0))
  if(!(data[0]===73&&data[1]===68&&data[2]===51)&&data[0]!==255)return
  extra[i]=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}))
  studioOnline=true;notifyTeams()
 }catch{}
}
function openEditor(i){
 const before=clubs[i].stamp
 modal('teamEdit',brow(hostName(i)+' · Команда '+(i+1))+'<div class="editor"></div>')
 const ui=kit.editor($('#dialog .editor'),clubs[i],()=>clubs[1-i],d=>{
  if(clubs[i].stamp!==before){pad();toast('Игрок уже сохранил команду. Откройте карточку ещё раз.');return}
  const err=kit.conflict(d,clubs[1-i]);if(err)return ui.note(err)
  replaceClub(i,d,owners[i],clubs[i].saved||'')
  pad()
 },pad)
 focusIndex=0;useFocus()
}
function card(i){
 const c=clubs[i]
 return '<div class="medal">'+clubIcon(i)+'</div><strong>'+esc(c.name)+'</strong><small>'+(c.ready?'✓ Готовы':'Выбрать команду')+'</small><span>'+voiceLabel(i)+'</span>'
}
function refreshCards(){
 for(let i=0;i<2;i++){
  const b=el('card'+i)
  if(b){b.style.cssText=kit.paint(clubs[i].color);b.innerHTML=card(i)}
 }
 const txt=el('lobbyNote')
 if(txt)txt.textContent=studioPin?(studioOnline&&clubs.every((c,i)=>kit.preset(c.name)>=0||extra[i])?'Озвучка готова. Теперь можно начинать шоу.':studioOnline?'ПК подключён. Дождитесь отметки «QwenTTS · готово».':'На ПК откройте «ГОЛОСА КОМАНД.cmd» и введите адрес ниже.'):padURL?'Один QR для обоих телефонов. Подключитесь к одной сети Wi-Fi.':'Выберите карточку команды. Для телефонов нужен APK или запуск через ЗАПУСТИТЬ.cmd.'
}
function pad(){
 if(nativePad){padURL=BattleTV.url();broadcast()}
 let center='<div class="versus">VS</div>'
 if(padURL){
  const qr=qrcode(0,'M');qr.addData(padURL);qr.make()
  center='<div id="qr">'+qr.createSvgTag({cellSize:4,scalable:true})+'</div>'
 }
 const tile=i=>button('editor-'+i,'','clubCard','','id="card'+i+'"')
 const pc=studioPin?'<div class="pcAddress">'+esc(padURL.split('pad.html')[0].replace('http://','').replace(/\/$/,''))+'#'+studioPin+'</div>':''
 modal('pad',brow('Перед эфиром')+'<h2>Представление команд</h2><div class="pair">'+tile(0)+center+tile(1)+'</div><p id="lobbyNote"></p>'+pc+'<div class="row">'+button('back','Готово','primary')+(padURL?button('studio',studioPin?'Отключить ПК':'QwenTTS на ПК','sub','sound'):'')+button('resetTeams','Сбросить','sub')+'</div>')
 refreshCards()
 focusIndex=2;useFocus()
}
function toggleStudio(){
 studioOnline=false
 studioPin=studioPin?'':String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000)
 pad();broadcast()
}
function resetTeams(){
 let fresh=kit.fresh()
 for(let i=0;i<2;i++){
  if(extra[i])URL.revokeObjectURL(extra[i])
  fresh[i].stamp=clubs[i].stamp+1;names[i]=fresh[i].name
 }
 clubs=fresh;extra=[null,null];owners=['',''];refused=null
 pad();broadcast()
}
let talking=false,ttsGuard=0
function hush(){
 clearTimeout(ttsGuard)
 if(talking){
  talking=false
  if(window.BattleTV?.silence)BattleTV.silence()
  else window.speechSynthesis?.cancel()
 }
 window.endSpeech=null
}
function announce(i,done){
 const pick=kit.preset(names[i])
 if(extra[i]||pick>=0)return say(extra[i]||'team'+i+'-'+pick,done)
 const fallback=()=>say('welcome'+i,done)
 if(!systemVoice()||muted)return fallback()
 const words='Команда «'+names[i]+'»!'
 const id=epoch
 talking=true;level()
 const finish=ok=>{
  if(!talking||id!==epoch)return
  hush();level();if(ok)done();else fallback()
 }
 window.endSpeech=(token,ok)=>{if(token===id)finish(ok)}
 ttsGuard=setTimeout(()=>finish(false),5300)
 try{
  if(window.BattleTV?.sayName){BattleTV.sayName(words,id);return}
  const line=new SpeechSynthesisUtterance(words)
  line.lang='ru-RU';line.voice=speechSynthesis.getVoices().find(v=>v.localService&&/^ru\b/i.test(v.lang))
  if(!line.voice)return finish(false)
  line.onend=()=>finish(true);line.onerror=()=>finish(false)
  speechSynthesis.speak(line)
 }catch{finish(false)}
}
function introduce(i=0){
 transition('teams')
 if(i===0){scene('studio');theme()}
 celebrate=performance.now()+1450
 const badge='<div class="sealTeam" '+clubStyle(i)+'>'+clubIcon(i)+'</div>'
 show(screen(brow(hostName(i)+' представляет')+badge+'<h1>'+esc(names[i])+'</h1><div class="callSign">Команда '+(i+1)+'</div>'+button('skip','К конкурсам','sub','next'),'squad'))
 const t0=performance.now(),id=epoch
 const finish=()=>{
   if(id!==epoch)return
   clearTimeout(blink)
   blink=setTimeout(()=>{if(epoch===id)i?nextRound():introduce(1)},Math.max(550,3100-performance.now()+t0))
 }
 blink=setTimeout(finish,8500)
 announce(i,finish)
}
