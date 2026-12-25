'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const menu=$('#menu'),nav=$('nav'),gallery=$('#gallery'),notice=$('#notice'),strip=$('.strip'),photos=all('.strip img');
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#mascot').innerHTML=`<svg viewBox="0 0 280 224" width="254" height="203" style="fill:none;stroke:none;width:min(254px,100%);height:auto" role="img" aria-label="Змейка крутит брелок с пятачком">
<style>.wob{animation:wob 2s ease-in-out infinite;transform-origin:140px 168px}.charm{animation:swirl 1.65s linear infinite;transform-origin:140px 65px}.blink{animation:blink 4s infinite;transform-origin:140px 107px}@keyframes swirl{to{transform:rotate(360deg)}}@keyframes wob{50%{transform:rotate(5deg)}}@keyframes blink{0%,91%,95%,100%{transform:scaleY(1)}93%{transform:scaleY(.07)}}@media(prefers-reduced-motion:reduce){.wob,.charm,.blink{animation:none}}</style>
<ellipse cx="139" cy="197" rx="91" ry="12" fill="#060911"/>
<path d="M225 152Q249 191 179 186Q82 168 84 163Q125 145 185 162Q234 203 89 185Q52 176 50 151" stroke="#38bc93" stroke-width="24" stroke-linecap="round"/>
<g class="wob"><path d="M91 177Q188 202 142 122" stroke="#70e6b2" stroke-width="36" stroke-linecap="round"/><path d="M138 137Q167 193 111 183" stroke="#ffe8aa" stroke-width="13"/>
<path d="M140 130v14l-7 6m7-6 7 6" stroke="#ff444c" stroke-width="4"/>
<path d="M91 103Q91 76 117 79Q139 84 160 79Q190 73 190 104C190 148 91 148 91 103" fill="#70e6b2"/>
<g class="blink" fill="#101321"><ellipse cx="113" cy="105" rx="8" ry="11"/><ellipse cx="166" cy="105" rx="8" ry="11"/><circle fill="white" cx="115" cy="101" r="3"/><circle fill="white" cx="168" cy="101" r="3"/></g>
<path d="M126 123q14 6 28 0" stroke="#102638" stroke-width="3"/><path d="M49 66Q137 30 232 69Q152 96 49 66Z" stroke="#ffffff40" stroke-width="2" stroke-dasharray="7 7"/>
<g class="charm"><path d="M140 65h40" stroke="#ffcc58" stroke-width="3" stroke-dasharray="4 3"/><circle cx="185" cy="65" r="7" stroke="#ffe591" stroke-width="4"/><ellipse fill="#ff494f" cx="194" cy="65" rx="11" ry="14"/><path d="M192 60h4m-4 10h4" stroke="#531320" stroke-width="4"/></g></g></svg>`;
function toggleMenu(show){nav.classList.toggle('open',show);menu.setAttribute('aria-expanded',show)}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
nav.onclick=()=>toggleMenu(false);
function problem(title,detail,action){
 gallery.close();$('#msg').textContent=title;$('#reason').textContent=detail;
 $('#retry').textContent='Повторить';$('#retry').onclick=()=>{notice.close();action()};notice.showModal();
}
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()}
});
let current=0;
function view(i){
 current=(i+photos.length)%photos.length;const pic=photos[current],full=$('#full');
 full.onerror=()=>problem('Кадр не загрузился','Проверь подключение и попробуй ещё раз.',()=>view(current));
 full.src=pic.src;full.alt=pic.alt;$('#caption').textContent=pic.alt;
 if(!gallery.open)gallery.showModal();
}
photos.forEach((pic,i)=>pic.parentElement.onclick=()=>view(i));
all('[data-view]').forEach(b=>b.onclick=()=>view(current+Number(b.dataset.view)));
all('[data-step]').forEach(b=>b.onclick=()=>{
 const dx=photos[1].parentElement.offsetLeft-photos[0].parentElement.offsetLeft;
 const limit=strip.scrollWidth-strip.clientWidth,dir=Number(b.dataset.step);
 strip.scrollTo({left:dir>0&&strip.scrollLeft>=limit-2?0:dir<0&&strip.scrollLeft<2?limit:strip.scrollLeft+dir*dx,behavior:motion?'smooth':'instant'})
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false);if(gallery.open&&['ArrowLeft','ArrowRight'].includes(e.key))view(current+(e.key==='ArrowRight'?1:-1))});
let touch=0;gallery.ontouchstart=e=>touch=e.touches[0].clientX;gallery.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>60)view(current-Math.sign(dx))};
let timer;
function toast(text){let n=$('#toast');n.textContent=text;n.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>n.classList.remove('show'),4400)}
const archive='RoomRacer-Windows-x64.zip';
// For a custom domain, set this to "owner/repository".
const repository='';
const owner=location.hostname.replace(/\.github\.io$/,'');
const repo=repository||(location.hostname.endsWith('.github.io')?owner+'/'+(location.pathname.split('/').filter(Boolean).length>1?location.pathname.split('/')[1]:location.hostname):'');
async function download(){
 const buttons=all('.get');buttons.forEach(b=>b.disabled=true);
 const c=new AbortController(),timeout=setTimeout(()=>c.abort(),10000);
 try{
  if(!navigator.onLine&&repo)throw Error('offline');
  let url='./'+archive;
  if(repo){
   const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{signal:c.signal});
   if(response.status===403||response.status===429){problem('GitHub временно ограничил запросы','Можно скачать архив напрямую со страницы релиза.',()=>location.assign('https://github.com/'+repo+'/releases/latest/download/'+archive));$('#retry').textContent='Скачать напрямую';return}
   else{
    if(!response.ok)throw Error(response.status===404?'pending':'network');
    const file=(await response.json()).assets.find(f=>f.name===archive&&f.state==='uploaded');
    if(!file)throw Error('pending');url=file.browser_download_url;
    $('#size').textContent=(file.size/1048576).toFixed(0)+' МБ';
   }
  }else if(location.protocol!=='file:'){
   const response=await fetch(url,{method:'HEAD',signal:c.signal});
   if(!response.ok||response.headers.get('content-type')?.includes('text/html'))throw Error('pending')
  }
  const link=document.createElement('a');link.href=url;link.download=archive;document.body.append(link);link.click();link.remove();
  toast('Распакуй архив и запусти RoomRacer.exe');
 }catch(e){problem(e.message==='pending'?'Релиз ещё не опубликован':'Не удалось скачать игру',e.message==='pending'?'Архив с игрой пока недоступен. Загляни позже.':'Проверь подключение к интернету и попробуй снова.',download)}
 finally{clearTimeout(timeout);buttons.forEach(b=>b.disabled=false)}
}
all('.get').forEach(b=>b.onclick=download);
window.addEventListener('offline',()=>problem('Связь потеряна','Подключись к интернету и обнови страницу.',()=>location.reload()));


