/* One isolated round per server. Only the named game files are served. */
const http=require('node:http'), os=require('node:os'), path=require('node:path'), fs=require('node:fs'), {randomInt}=require('node:crypto')
const {spawn}=require('node:child_process')
const port=Number(process.env.BATTLE_PORT||8765)
const local=process.argv.includes('--test')
const ips=Object.entries(os.networkInterfaces()).flatMap(([name,a])=>a.map(x=>({...x,name}))).filter(x=>x.family==='IPv4'&&!x.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))
ips.sort((a,b)=>Number(/virtual|vethernet|vpn|vmware|wsl|tap|tun/i.test(a.name))-Number(/virtual|vethernet|vpn|vmware|wsl|tap|tun/i.test(b.name))||Number(!a.address.startsWith('192.168.'))-Number(!b.address.startsWith('192.168.')))
const ip=local?'127.0.0.1':ips[0]?.address||'127.0.0.1'
const code=String(randomInt(100000,1000000)),base='/'+code+'/',address='http://'+ip+':'+port+base
const types={js:'text/javascript; charset=utf-8',css:'text/css',html:'text/html; charset=utf-8',mp3:'audio/mpeg',webp:'image/webp',mp4:'video/mp4'}
let state={phase:'home',scores:[0,0]}, host=null,last=0,seq=0,claimed=false
const eventClients=new Set()
function send(r,obj){r.write('data: '+JSON.stringify(obj)+'\n\n')}
function publish(obj){state=obj;for(const r of eventClients)send(r,state)}
const app=http.createServer((req,res)=>{
 const end=(s,data='')=>{res.writeHead(s);res.end(data)}
 let url
 try{url=new URL(req.url,'http://localhost')}catch{return end(400)}
 if(url.pathname==='/favicon.ico')return end(204)
 if(req.headers.host!==ip+':'+port||!url.pathname.startsWith(base))return end(404)
 const file=url.pathname.slice(base.length)||'index.html'
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 if(file==='events'){
   res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'})
   const isHost=url.searchParams.get('host')==='yes'
   if(isHost){state={phase:'home',scores:[0,0]};if(host){send(host,{kind:'replaced'});host.end()}host=res;send(host,{kind:'ready',url:address+'pad.html'})}
   else{eventClients.add(res);send(res,state)}
   const beat=setInterval(()=>res.write(': ping\n\n'),15000)
   res.on('close',()=>{clearInterval(beat);eventClients.delete(res);if(host===res){host=null;publish({phase:'off',scores:[0,0]})}})
   return
 }
 if(file==='snapshot'&&req.method==='GET'){
   res.setHeader('Content-Type','application/json')
   return end(200,JSON.stringify(state))
 }
 if(file==='club'||file==='studio'){
   if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||!req.headers['content-type']?.startsWith('text/plain'))return end(403)
   const max=file==='club'?2400:320000
   if(!host||state.phase!=='home'||(file==='studio'&&!state.studio))return end(409)
   let payload=''
   req.on('data',d=>{payload+=d;if(payload.length>max)req.destroy()})
   req.on('end',()=>{
    if(!host||state.phase!=='home'||!/^[A-Za-z0-9+/=.]+$/.test(payload)||payload.length>max)return end(400)
    send(host,{kind:file,payload});end(204)
   });return
 }
 if(file==='state'||file==='press'){
   if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return end(403)
   let body=''
   req.on('data',d=>{body+=d;if(body.length>4096)req.destroy()})
   req.on('end',()=>{
    try{
     const data=JSON.parse(body)
     if(file==='state'){
       if(!host)return end(409)
       if(data.id<state.id)return end(409)
       if(data.id!==state.id){claimed=false;last=Date.now();seq++}
       publish({...data,seq})
     }else{
       const {team,choice}=data
       if(!host||!Number.isInteger(team)||team<0||team>1||data.seq!==seq||claimed||Date.now()-last>45000)return end(409)
       const buzz=state.phase==='listening'&&choice===-1
       const answer=state.phase==='answer'&&team===state.team&&Number.isInteger(choice)&&choice>=0&&choice<state.options.length&&choice!==state.blocked
       if(!buzz&&!answer)return end(409)
       claimed=true;send(host,{kind:buzz?'buzz':'pick',team,choice,id:state.id})
     }
     end(204)
    }catch{end(400)}
   });return
 }
 if(!/^(?:index\.html|(?:show|motion)\.(?:css|js)|(?:qrcode|cinema|vault|teams|lobby|games)\.js|fflate\.js|pad\.html|assets\/(?:voice\/|music\/|film\/|gala\/)?[\w-]+\.(?:js|webp|mp3|mp4))$/.test(file))return end(404)
 const src=path.join(__dirname,file)
 fs.stat(src,(e,st)=>{
   if(e||!st.isFile())return end(404)
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
   const start=range?Number(range[1]):0, stop=range&&range[2]?Math.min(st.size-1,Number(range[2])):st.size-1
   if(start>stop)return end(416)
   res.setHeader('Content-Type',types[path.extname(src).slice(1)])
   res.setHeader('Accept-Ranges','bytes')
   res.setHeader('Content-Length',stop-start+1)
   if(range)res.setHeader('Content-Range','bytes '+start+'-'+stop+'/'+st.size)
   res.writeHead(range?206:200)
   if(req.method==='HEAD')return res.end()
   const stream=fs.createReadStream(src,{start,end:stop})
   stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res)
 })
})
app.on('error',e=>{console.error('Не удалось запустить игру.',e.message);process.exitCode=1})
app.listen(port,ip,()=>{
 console.log('Телевизор или компьютер  '+address)
 console.log('Пульты команд            '+address+'pad.html')
 console.log('Одна домашняя сеть. Оставьте это окно открытым до конца игры.')
 if(!local&&process.platform==='win32')spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{windowsHide:true})
})
