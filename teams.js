'use strict'
// Shared by the TV and the two phone remotes. Only safe tokens become markup.
const ClubKit=(()=>{
 const titles=['Огоньки','Снежинки','Мандарины','Ледоколы','Северное сияние','Пингвины','Снежные барсы','Звёздный десант','Метелица','Салют']
 const palette=[
  ['Рубиновый','#ff4667','#8e092e'],['Лазурный','#28a4ff','#0b408d'],
  ['Изумрудный','#20c598','#00664e'],['Фиолетовый','#b380ff','#58209c'],
  ['Янтарный','#ffb02e','#994600'],['Бирюзовый','#18ccd9','#025477'],
  ['Розовый','#ff6dc9','#8b126f'],['Лайм','#a0d841','#497312']
 ]
 const emblems=[
  ['Пламя','M13 2c1 6-4 6-2 10 2-1 4-2 5-5 6 6 4 15-4 15S2 13 7 8c0 3 1 4 2 4C7 7 13 6 13 2Z'],
  ['Снежинка','M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-4m12 12-1-4 4-1M18 6l-1 4 4 1M6 18l1-4-4-1'],
  ['Звезда','M12 2l3.1 6.2L22 9.3l-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1.1Z'],
  ['Корона','M4 17 2 6l6 5 4-8 4 8 6-5-2 11ZM5 21h14'],
  ['Ёлка','M12 2 6 9h3l-5 5h4l-6 5h20l-6-5h4l-5-5h3ZM12 19v3'],
  ['Молния','M14 2 4 14h7l-1 8L20 9h-7Z'],
  ['Музыка','M9 17V5l12-3v13M9 9l12-3M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 15a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0'],
  ['Бриллиант','M2 9l5-6h10l5 6-10 12ZM2 9h20M8 9l4-6 4 6-4 12Z']
 ]
 const fresh=()=>[0,1].map(i=>({name:titles[i],color:i,mark:i,ready:false,stamp:0}))
 const paint=i=>'--clr:'+palette[i][1]+';--deep:'+palette[i][2]+';--glow:'+palette[i][1]+'55'
 const glyph=i=>'<svg class="crest" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+emblems[i][1]+'"/></svg>'
 const clean=name=>typeof name==='string'?name.trim().replace(/\s+/g,' '):''
 const norm=name=>clean(name).toLowerCase().replace(/ё/g,'е')
 const preset=name=>titles.findIndex(x=>norm(x)===norm(name))
 const valid=x=>x&&typeof x.name==='string'&&/^[0-9A-Za-zА-Яа-яЁё][0-9A-Za-zА-Яа-яЁё !-]{0,17}$/.test(clean(x.name))&&Number.isInteger(x.color)&&!!palette[x.color]&&Number.isInteger(x.mark)&&!!emblems[x.mark]
 function conflict(x,y){
  if(!valid(x))return 'От 1 до 18 символов. Буквы, цифры, пробел, дефис или !'
  if(norm(x.name)===norm(y.name))return 'Так уже называются соперники'
  if(x.color===y.color)return 'Этот цвет у соперников'
  return ''
 }
 function editor(container,initial,opponent,save,back){
  let draft={name:initial.name,color:initial.color,mark:initial.mark}
  const group=(list,key)=>list.map(([label],i)=>'<button type="button" aria-label="'+label+'" title="'+label+'" data-'+key+'="'+i+'" style="'+(key==='color'?paint(i):'')+'">'+(key==='color'?'<span></span>':glyph(i))+'</button>').join('')
  container.innerHTML='<div class="identity"><div class="profileMark"></div><input id="clubName" aria-label="Название команды" autocomplete="off" maxlength="18" placeholder="Ваша команда"></div><div class="presets"><button type="button" aria-label="Назад по списку" data-shift="-1">‹</button><button type="button" class="choice" data-shift="1"></button><button type="button" aria-label="Дальше по списку" data-shift="1">›</button></div><div class="label">Эмблема</div><div class="swatches shapes">'+group(emblems,'mark')+'</div><div class="label">Цвет команды</div><div class="swatches colors">'+group(palette,'color')+'</div><div class="feedback" role="status"></div><div class="commands"><button type="button" data-cancel>Назад</button><button type="button" data-save>Мы готовы!</button></div>'
  const one=s=>container.querySelector(s),input=one('input'),feedback=one('.feedback')
  input.value=draft.name
  function refresh(){
   draft.name=clean(input.value)
   const p=preset(draft.name)
   one('.choice').textContent=p<0?'Выбрать из озвученных':titles[p]+'  ·  '+(p+1)+' / '+titles.length
   container.style.cssText=paint(draft.color)
   one('.profileMark').innerHTML=glyph(draft.mark)
   for(const b of container.querySelectorAll('[data-mark],[data-color]')){
    const key='mark' in b.dataset?'mark':'color'
    b.setAttribute('aria-pressed',draft[key]===+b.dataset[key])
    b.disabled=key==='color'&&opponent().color===+b.dataset.color
   }
   const error=conflict(draft,opponent())
   feedback.textContent=error||(p<0?'Своё название · озвучка зависит от экрана':'Озвучено ведущими')
   feedback.classList.toggle('issue',!!error)
   one('[data-save]').disabled=!!error
  }
  input.oninput=refresh
  const send=()=>{refresh();if(!one('[data-save]').disabled)save({...draft})}
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send()}}
  container.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   const d=b.dataset
   if('cancel'in d)return back()
   if('save'in d)return send()
   if('shift'in d){
    let p=preset(input.value);if(p<0)p=d.shift==='1'?-1:0
    do{p=(p+Number(d.shift)+titles.length)%titles.length}while(norm(titles[p])===norm(opponent().name))
    input.value=titles[p]
   }
   if('mark'in d)draft.mark=Number(d.mark)
   if('color'in d)draft.color=Number(d.color)
   refresh()
  }
  refresh()
  return {refresh,note:s=>{feedback.textContent=s;feedback.classList.add('issue')}}
 }
 const style=document.createElement('style')
 style.textContent='.crest{width:1.45em;height:1.45em;flex:none}.editor{width:100%;display:grid;gap:.55em;font-size:1em;text-align:left}.editor button{margin:0;padding:0;min-width:0;min-height:2.38em;height:auto;width:100%;font:inherit;font-weight:650;display:flex;align-items:center;justify-content:center;box-shadow:none;color:white;border-radius:.77em;border:1px solid #abc5ff47;background:#769cd41a;touch-action:manipulation}.editor .identity{display:flex;gap:.7em;align-items:center}.editor input{box-sizing:border-box;min-width:0;width:100%;font:inherit;font-weight:700;font-size:1.17em;background:#020b20b0;border:1px solid #91b6e665;border-radius:.65em;padding:.6em;color:white}.editor input:focus{outline:2px solid var(--clr)}.profileMark{border-radius:50%;background:linear-gradient(var(--clr),var(--deep));width:3em;height:3em;flex:none;display:grid;place-items:center}.editor .presets{display:grid;grid-template-columns:2.7em 1fr 2.7em;gap:.4em}.editor .choice{font-size:.82em;color:#ffe3a9}.editor .label{color:#c4d3ec;letter-spacing:.09em;text-transform:uppercase;font-size:.66em;margin-top:.65em}.swatches{display:grid;grid-template-columns:repeat(8,1fr);gap:.32em}.swatches button{aspect-ratio:1;min-height:0;border-radius:30%}.swatches .crest{width:60%;height:60%}.swatches button[aria-pressed=true]{background:var(--deep);outline:2px solid white;outline-offset:1px}.colors button{background:transparent;border:none;border-radius:50%}.colors span{width:100%;height:100%;border-radius:50%;background:linear-gradient(150deg,var(--clr),var(--deep));box-shadow:inset 0 1px 2px #ffffff85}.colors button:disabled{opacity:.19}.feedback{font-size:.77em;min-height:1.5em;color:#8aebdc;text-align:center}.feedback.issue{color:#ffd6a2}.commands{display:grid;grid-template-columns:1fr 2fr;gap:.55em}.commands [data-save]{background:linear-gradient(110deg,var(--clr),var(--deep));text-shadow:0 1px 3px #00153e66}.editor button:disabled{cursor:default}.editor [data-save]:disabled{opacity:.45}'
 document.head.append(style)
 return {fresh,paint,glyph,clean,preset,valid,conflict,editor,titles}
})()
