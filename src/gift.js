// Build the text runs once per edit. The animation only advances their cut points.
const gift=(()=>{
 const dialog=$('maker'),entry=$('customize'),name=$('friend'),body=$('wishes'),by=$('sender')
 const defaults=C.wishes.join('\n'),letter=$('letter'),address=$('address')
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
 function units(text){
  if(segmenter)return Array.from(segmenter.segment(text),s=>s.segment)
  // Preserve combining marks, flags and joined emoji on older browsers.
  return text.match(/\p{Regional_Indicator}{2}|.[\p{M}\p{Emoji_Modifier}]*(?:\u200d.[\p{M}\p{Emoji_Modifier}]*)*/gsu)||[]
 }
 const encoded=document.body.dataset.card
 // A link pasted into this same tab can trigger only a fragment navigation.
 if(!encoded)window.addEventListener('hashchange',()=>{
  if(receiver||new URLSearchParams(location.hash.slice(1)).has('gift'))location.reload()
 })
 const fragment=new URLSearchParams(location.hash.slice(1))
 const params=encoded?new URLSearchParams(encoded):fragment.has('gift')?fragment:new URLSearchParams(location.search)
 const receiver=!!encoded||params.get('gift')==='1'
 // Share only the published project, including when opened from a preview or a file.
 const base=new URL(C.shareBase)
 const published=location.origin===base.origin &&
  (location.pathname===base.pathname||location.pathname===base.pathname+'index.html')
 let revision=0
 const notice=text=>{$('notice').textContent=text}
 const limit=160
 let runs=[],personal=false
 function values(){
  return {friend:name.value.trim(),wishes:body.value.trim()||defaults,sender:by.value.trim()}
 }
 function valid(v){
  if(units(v.friend).length>24||units(v.sender).length>24)return '名字和署名请各用 24 个字以内。'
  if(units(v.wishes).length>limit||v.wishes.split('\n').length>8)return '祝福语请使用 160 个字、8 行以内。'
  return ''
 }
 function fit(){
  if(!personal)return
  const top=$('to'),text=$('message'),a=top.textContent,b=text.textContent
  top.textContent=runs[0].full;text.textContent=runs[1].full
  const vertical=innerWidth<=innerHeight
  const available=vertical?innerHeight*.245-Math.max(44,innerHeight*.07):innerHeight*.33
  const base=vertical?Math.min(21,innerWidth*.0289):Math.min(innerWidth*.0137,innerHeight*.02436)
  letter.style.minHeight=''
  // Only measure when the message, font or viewport changes.
  let size=Math.max(11,base)
  for(let i=0;i<18;i++){
   letter.style.fontSize=size+'px'
   if(letter.offsetHeight<=available&&letter.scrollWidth<=letter.clientWidth+1)break
   size*=.92
  }
  letter.style.minHeight=letter.offsetHeight+'px'
  top.textContent=a;text.textContent=b
 }
 function run(id,full,start,speed,duration){
  const pieces=units(full)
  let end=0
  return {id,full,start,speed:Math.max(speed,pieces.length/duration),count:-1,
   ends:[0,...pieces.map(piece=>end+=piece.length)]}
 }
 function apply(v){
  personal=!!(v.friend||v.sender||v.wishes!==defaults)
  const recipient=v.friend?'TO: '+v.friend:C.to
  const text=v.wishes+(v.sender?'\n—— '+v.sender:'')
  runs=[run('to',recipient,cues.name,12,.7),run('message',text,cues.message,20.1,cues.read-cues.message)]
  letter.classList.toggle('personal',personal)
  letter.style.fontSize=letter.style.minHeight=''
  fit()
 }
 function write(t){
  for(let i=0;i<runs.length;i++){
   const r=runs[i],count=Math.min(r.ends.length-1,Math.floor(Math.max(0,t-r.start)*r.speed))
   if(r.count!==count){
    setCopy(r.id,r.full.slice(0,r.ends[count]))
    r.count=count
   }
  }
 }
 function reset(){
  name.value=by.value='';body.value=defaults
  changed();apply(values());write(time)
 }
 function changed(){
  revision++
  $('result').hidden=true;address.value=''
  $('count').textContent=units(body.value).length+' / '+limit
  notice(valid(values()))
 }
 function payload(v){
  const p=new URLSearchParams({gift:'1'})
  if(v.friend)p.set('name',v.friend)
  if(v.wishes!==defaults)p.set('wish',v.wishes)
  if(v.sender)p.set('from',v.sender)
  return p.toString()
 }
 function action(fn){
  return ()=>{
   const v=values(),problem=valid(v)
   if(problem){notice(problem);return}
   fn(v)
  }
 }
 function exportCard(v){
  // Only the untouched stage and bundled scripts are copied. No runtime DOM or form state.
  const wrapper=document.createElement('body')
  wrapper.dataset.card=payload(v)
  // Keep the charset declaration within the first 1024 bytes even for long messages.
  const parts=['<!doctype html><html lang="zh-CN">',document.head.outerHTML,
   wrapper.outerHTML.slice(0,-'</body>'.length),$('stage').outerHTML]
  for(const script of document.querySelectorAll('script[data-noel]'))parts.push(script.outerHTML)
  parts.push('</body></html>')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(parts,{type:'text/html;charset=utf-8'}))
  link.download='Christmas.html'
  dialog.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  notice('已请求下载 Christmas.html，保存后可直接发送文件。')
 }
 if(receiver){
  const read=(key,max)=>params.get(key)?.slice(0,max).trim()||''
  const oneLine=key=>read(key,300).replace(/[\r\n]+/g,' ')
  const v={friend:oneLine('name'),wishes:read('wish',2048).replace(/\r\n?/g,'\n')||defaults,sender:oneLine('from')}
  apply(valid(v)?{wishes:defaults}:v)
  entry.remove()
 }else{
  entry.hidden=false
  reset()
  $('hint').textContent='链接包含祝福原文，拿到链接的人均可查看。'
  entry.onclick=()=>{suspend();dialog.showModal();dialog.scrollTop=0}
  function close(){dialog.close();resume()}
  dialog.oncancel=e=>{e.preventDefault();close()}
  $('dismiss').onclick=close
  dialog.onclick=e=>{
   if(e.target!==dialog)return
   const r=dialog.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
  for(const field of [name,body,by])field.oninput=changed
  $('resetGift').onclick=()=>{reset();notice('已恢复原版祝福。')}
  $('preview').onclick=action(v=>{
   apply(v)
   replay(previewStart)
   close()
  })
  $('generate').onclick=action(async v=>{
   const token=++revision
   $('result').hidden=true
   address.value=''
   if(!published){
    // Check only the public page. Never send a name or message to the server.
    notice('正在检查正式页面…')
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),8000)
    try{
     const response=await fetch(base.href,{method:'HEAD',cache:'no-store',credentials:'omit',signal:controller.signal})
     if(!response.ok)throw new Error('unavailable')
    }catch{
     if(token===revision)notice('暂时无法访问正式页面，请稍后重试或导出独立 HTML。')
     return
    }finally{clearTimeout(timeout)}
   }
   if(token!==revision)return
   const url=new URL(base.href)
   url.hash=payload(v)
   address.value=url.href;$('result').hidden=false
   notice('专属链接已生成。')
   $('notice').scrollIntoView({block:'nearest'})
  })
  $('copyLink').onclick=async()=>{
   const url=address.value
   try{
    await navigator.clipboard.writeText(url)
    notice('已复制专属链接。')
   }catch{
    address.focus();address.select();address.setSelectionRange(0,url.length)
    let ok=false
    try{ok=document.execCommand('copy')}catch{}
    notice(ok?'已复制链接。':'已选中链接，请长按或按 Ctrl/Cmd + C 复制。')
   }
  }
  $('download').onclick=action(exportCard)
 }
 window.addEventListener('resize',fit)
 document.fonts.ready.then(fit)
 return {write}
})()
