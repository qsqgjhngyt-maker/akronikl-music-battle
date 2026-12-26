'use strict'
const movie=document.getElementById('presenter'), lower=document.getElementById('lower')
let reel=null
function clearReel(){
 if(reel)clearTimeout(reel.watchdog)
 reel=null
 movie.onended=movie.onplaying=movie.onerror=movie.ontimeupdate=null
 movie.pause()
 if(tvMode&&movie.hasAttribute('src')){movie.removeAttribute('src');movie.load()}
 advance.hidden=true
 el('show').classList.remove('inFilm')
 focusIndex=0
 lower.classList.remove('on');movie.classList.remove('on')

}
const hasFilm=new Set(['one','two','three','four','demo','win0','win1','crown0','crown1','tie'])
function fly(key,kind,caption,done,err){
 clearReel()
 const task={speaking:!!caption};reel=task;hosts.pause()
 advance.textContent=phase==='rulesfilm'?'К игре  ›':phase==='intro'?'К конкурсам  ›':phase==='round'?'Слушать  ›':'К итогам  ›'
 advance.hidden=false;useFocus()
 const finish=f=>{
   if(task!==reel)return
   clearReel()
   level()
   if(!f){stage.classList.add('returned');motion.chapter()}
   f?.();syncHosts();useFocus()
   if(phase==='final'&&!reel)finishShowFX()
 }
 lower.replaceChildren()
 if(caption){
  const first=document.createElement('span'),second=document.createElement('strong')
  first.textContent=kind;second.textContent=caption
  lower.append(first,second);titleMotion(lower)
 }
 movie.onended=()=>finish(done)
 movie.onerror=()=>finish(err)
 movie.onplaying=()=>{
   if(reel!==task)return
   clearTimeout(task.watchdog)
   task.watchdog=setTimeout(()=>finish(err),((movie.duration||14)+6)*1000)
   el('show').classList.add('inFilm');movie.classList.add('on')
   if(key==='opening')el('curtains').classList.remove('hold')
   if(caption)lower.classList.add('on')
   level()
 }
 movie.ontimeupdate=()=>{
   if(movie.duration-movie.currentTime<.46)lower.classList.remove('on')
   if(movie.duration-movie.currentTime<.19)movie.classList.remove('on')
 }
 const version=key==='opening'?232:220
 movie.src='assets/film/'+key+'.mp4'+(location.protocol==='https:'?'?v='+version:'')
 movie.muted=muted
 movie.volume=muted?0:1
 task.watchdog=setTimeout(()=>finish(err),5500)
 movie.play().catch(()=>finish(err))
}
function roll(key,after){
 if(!hasFilm.has(key)||!['round','intro','final'].includes(phase))return say(key,after)
 const role=phase==='round'?(q.r===3?'Суперфинал':'Раунд '+(q.r+1)):'С Новым годом!'
 const cap=phase==='round'?q.rule[0]:key==='tie'?'Ничья!':names[key.endsWith('0')?0:1]
 fly(key,role,cap,after,()=>say(key,after))
}
