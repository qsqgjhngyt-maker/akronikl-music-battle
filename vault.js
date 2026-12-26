'use strict'
// Media blobs remain in this browser's origin. Nothing here contacts the internet.
const vault=(()=>{
 let connection
 function database(){
   if(connection)return connection
   connection=new Promise((resolve,reject)=>{
     const req=indexedDB.open('akronikl-private-songs',1)
     req.onupgradeneeded=()=>req.result.createObjectStore('songs',{keyPath:'name'})
     req.onerror=()=>reject(req.error)
     req.onblocked=()=>reject(Error('Другая вкладка использует фонотеку'))
     req.onsuccess=()=>resolve(req.result)
   })
   return connection
 }
 async function transaction(mode,start){
   const db=await database()
   return new Promise((resolve,reject)=>{
    const tx=db.transaction('songs',mode)
    tx.onabort=()=>reject(tx.error)
    tx.onerror=()=>reject(tx.error)
    const result=start(tx.objectStore('songs'))
    tx.oncomplete=()=>resolve(result?.result)
   })
 }
 return {
   read:()=>transaction('readonly',store=>store.getAll()),
   save:rows=>transaction('readwrite',store=>{for(const r of rows)store.put({name:r.name,title:r.title,artist:r.artist,blob:r.blob})}),
   clear:()=>transaction('readwrite',store=>store.clear())
 }
})()
const festival=[
 ['jingle','Jingle Bells','Джеймс Пирпонт'],['deck','Deck the Halls','Валлийская песня'],
 ['fir','О, ёлочка!','O Tannenbaum'],['sugar','Танец феи Драже','Пётр Чайковский'],
 ['flowers','Вальс цветов','Пётр Чайковский'],['march','Марш из «Щелкунчика»','Пётр Чайковский'],
 ['silent','Тихая ночь','Франц Грубер'],['friends','Auld Lang Syne','Шотландская песня'],
 ['ode','Ода к радости','Людвиг ван Бетховен'],['trepak','Трепак','Пётр Чайковский'],
 ['joy','Радуйся, мир','Лоуэлл Мейсон'],['elise','К Элизе','Людвиг ван Бетховен']
].map(([id,title,artist])=>({title,artist,src:'assets/gala/'+id+'.mp3',gala:true}))
