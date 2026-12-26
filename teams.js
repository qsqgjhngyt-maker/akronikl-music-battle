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
 const emblems=['Пламя','Снежинка','Звезда','Корона','Ёлка','Молния','Музыка','Бриллиант'].map(name=>[name])
 const fresh=()=>[0,1].map(i=>({name:titles[i],color:i,mark:i,ready:false,stamp:0}))
 const paint=i=>'--clr:'+palette[i][1]+';--deep:'+palette[i][2]+';--glow:'+palette[i][1]+'55'
 // Three local atlases share a 4 x 3 grid. No network resources required.
 const jewel=(atlas,i,cls='')=>'<i aria-hidden="true" class="jewel '+atlas+'Art '+cls+'" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%"></i>'
 const glyph=i=>jewel('crest',i,'crest')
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
 style.textContent+='.jewel{display:inline-block;flex:none;vertical-align:middle;pointer-events:none;width:1.38em;height:1.38em;background-size:400% 300%;background-repeat:no-repeat;filter:drop-shadow(0 .08em .1em #0804148f)}.crestArt{background-image:url("assets/crest.webp")}.swatches .jewel.crest{height:79%;width:79%}.profileMark .crest{height:78%;width:78%}.colors span{background:radial-gradient(ellipse 60% 39% at 42% 16%,#fffa,transparent),radial-gradient(circle at 41% 26%,var(--clr) 14%,var(--deep) 78%,#061537 110%);box-shadow:inset 0 0 0 1px #ffe8b999,0 2px 4px #0008}.editor .swatches.shapes button{border-color:#e5c287}.editor .swatches button[aria-pressed=true]{outline-color:#ffe3ac;box-shadow:0 0 .6em var(--glow)}'
 document.head.append(style)
 return {fresh,paint,jewel,glyph,clean,preset,valid,conflict,editor,titles}
})()
