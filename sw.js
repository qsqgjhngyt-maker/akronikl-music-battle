// Retire the old cache-first edition for returning players.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await caches.delete('music-battle-2027-v1')
  await self.clients.claim()
  await self.registration.unregister()
})()))
