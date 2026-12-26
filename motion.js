'use strict'
// The bridge can be unavailable when the LAN server is offline. The bundled
// WebView must still get the same lightweight effects in that case.
const tvMode=!!window.BattleTV||location.pathname.startsWith('/android_asset/')
let quietTV=false
if(tvMode){
 document.documentElement.classList.add('tv')
 try{quietTV=localStorage.getItem('ny.quietTV')==='on'}catch{}
 document.documentElement.classList.toggle('quietTV',quietTV)
}
// All scenery is local. Only the visual layers move. Game and remote state stay live.
const motion=(()=>{
 const worlds=document.getElementById('worlds')
 const bridge=document.getElementById('bridge')
 const root=document.getElementById('show')
 let live=null
 const art=(tvMode?['crest','tools']:['family','friends','boughs','games','crest','tools']).map(key=>{const img=new Image();img.src='assets/'+key+'.webp';return img})
 const skyline={
  family:[[0,0],[230,0],[230,345],[278,410],[303,413],[348,393],[393,411],[440,421],[463,414],[497,394],[535,402],[585,382],[604,373],[621,379],[634,368],[656,374],[683,370],[722,383],[758,386],[777,381],[804,387],[834,405],[898,416],[921,415],[955,404],[965,405],[995,392],[1012,397],[1027,385],[1041,392],[1066,395],[1088,382],[1120,397],[1153,400],[1180,408],[1216,402],[1267,428],[1308,429],[1367,416],[1411,432],[1419,356],[1493,380],[1480,275],[1561,76],[1672,0]],
  friends:[[0,0],[130,0],[282,221],[318,355],[349,489],[338,545],[416,547],[438,531],[449,548],[472,555],[498,579],[577,568],[606,552],[616,537],[630,505],[640,537],[676,561],[694,585],[804,584],[883,538],[893,477],[903,537],[979,581],[1001,588],[1181,570],[1245,563],[1267,576],[1333,563],[1376,576],[1397,445],[1413,304],[1432,445],[1461,547],[1493,486],[1570,224],[1672,50]]
 }
 const masks=Object.fromEntries(Object.entries(skyline).map(([k,v])=>[k,'polygon('+v.map(([x,y])=>(x/16.72).toFixed(2)+'% '+(y/9.41).toFixed(2)+'%').join(',')+',100% 100%,0 100%)']))
 const names={family:'Для семьи',friends:'Для компании'}
 const scenes={pad:['family','Перед эфиром','Команды'],setup:['family','Музыкальное шоу','Настройки'],library:['friends','Музыкальное шоу','Фонотека']}
 function head(world,title,kicker){
  const h=document.createElement('div')
  h.className='skyTitle'
  const line=document.createElement('div')
  line.className='skyOver';line.textContent=kicker
  const text=document.createElement('strong')
  text.className='skyText'
  const length=Array.from(title.toUpperCase()).length
  const family=world.dataset.art==='family'
  text.style.fontSize=Math.min(family?5.56:5.0,(family?49:43)/Math.max(1,length))+'em'
  text.textContent=title.toUpperCase()
  h.append(line,text)
  const old=world.querySelector('.skyTitle:not(.dropTitle)')
  if(old){old.style.bottom=getComputedStyle(old).bottom;old.classList.add('dropTitle');old.setAttribute('aria-hidden','true');retire(old,420)}
  const ridge=world.querySelector('.ridge')
  ridge.before(h)
  world.dataset.title=title
 }
 function retire(node,t){
  if(reduceMotion.matches||quietTV)node.remove()
  else setTimeout(()=>node.remove(),tvMode?Math.min(t,390):t)
 }
 function build(art,title,kicker){
  const w=document.createElement('div')
  w.className='panorama';w.dataset.art=art
  w.innerHTML='<div class="vista"><div class="sky"></div><div class="polarLight"></div><div class="ridge"></div></div><div class="footlights"></div><div class="frost"></div><div class="spruce"></div>'
  w.querySelector('.ridge').style.clipPath=masks[art]
  head(w,title,kicker)
  w.querySelector('.skyTitle').classList.add('openingTitle')
  return w
 }
 function clearDeparted(){
  if(!live)return
  // Rapid arrow presses must not bring a previous title back into the frame.
  for(const h of live.querySelectorAll('.dropTitle'))h.remove()
 }
 function take(art,kicker,title){
  clearDeparted()
  if(live&&live.dataset.art===art){
   if(live.dataset.title!==title)head(live,title,kicker)
   return
  }
  const old=live,back=!!old&&art==='family'
  const w=build(art,title,kicker)
  for(const prev of [...worlds.children])if(prev!==old)prev.remove()
  if(old){
   old.classList.remove('arriving','reverseIn')
   old.classList.add(back?'reverseOut':'departing')
   old.setAttribute('aria-hidden','true')
   retire(old,1020)
  }else{
   root.classList.add('exploring')
   syncHosts()
  }
  w.classList.add(back?'reverseIn':'arriving')
  worlds.append(w);live=w
 }
 function close(instant=false){
  const w=live
  clearDeparted()
  live=null
  root.classList.remove('exploring')
  delete dialog.dataset.world;delete dialog.dataset.view
  if(instant||!w||reduceMotion.matches||quietTV){worlds.replaceChildren();if(!instant)syncHosts();return}
  for(const child of [...worlds.children])if(child!==w)child.remove()
  w.classList.remove('arriving','reverseIn')
  w.classList.add('returning')
  retire(w,790)
  syncHosts()
 }
 function sheet(name,details){
  dialog.dataset.view=name
  const data=details||scenes[name]
  dialog.removeAttribute('aria-label')
  if(data){
   dialog.dataset.world=data[0]
   dialog.setAttribute('aria-label',data[2])
   take(...data)
   live.dataset.kind=name
   const current=live.querySelector('.skyTitle:not(.dropTitle)')
   if(!current.querySelector('.jewel')){
    const art=name==='rules'?emblem(data[3]):name==='library'?decoration('library'):name==='pad'?decoration('phone'):name==='setup'?decoration('settings'):''
    if(art)current.insertAdjacentHTML('afterbegin',art)
   }
  }else if(live)dialog.dataset.world='overlay'
  else delete dialog.dataset.world
 }
 function category(key){
  sheet('games',[key,'Игры',names[key]])
  const counter=dialog.querySelector('.sceneNo')
  if(counter)counter.innerHTML='<b>'+(key==='family'?'01':'02')+'</b><i></i>02'
 }
 function round(item){
  const w=build(item.r<2?'family':'friends',item.rule[0],item.r===3?'Суперфинал':'Раунд 0'+(item.r+1))
  const points=document.createElement('div')
  const prop=[decoration('music'),decoration('snow'),ClubKit.jewel('crest',10),emblem('relay')][item.r]
  w.querySelector('.skyTitle').insertAdjacentHTML('afterbegin',prop)
  points.className='roundValue'
  points.textContent=item.rule[5]+' очков за ответ'
  w.append(points)
  bridge.replaceChildren(w)
 }
 function page(state){
  root.dataset.phase=state
  if(state!=='cut')bridge.replaceChildren()
  if(state==='home'&&live)close(true)
 }
 function chapter(){
  if(reduceMotion.matches||tvMode)return
  const old=el('flare')
  if(old)old.remove()
  const gloss=document.createElement('div')
  gloss.id='flare'
  root.insertBefore(gloss,el('stage'))
  retire(gloss,1650)
 }
 const marks='winter memory odd clues count letters mime three taboo relay signal truth'.split(' ')
 function emblem(id){
  const i=marks.indexOf(id)
  return i<0?'':ClubKit.jewel('games',i,'prop')
 }
 return {sheet,category,round,close,page,chapter,emblem,active:()=>!!live}
})()
