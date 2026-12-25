const menu=document.querySelector('#menu'),nav=document.querySelector('nav');
function toggleMenu(show){nav.classList.toggle('open',show);menu.setAttribute('aria-expanded',show)}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
nav.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
if(document.body.classList.contains('home')){
 const links=nav.querySelectorAll('a');
 function update(){const y=window.scrollY+innerHeight*.35;
 const n=y>=document.getElementById('approach').offsetTop?2:y>=document.getElementById('studio').offsetTop?1:0;
 links.forEach((link,i)=>link.classList.toggle('active',n===i))}
 addEventListener('scroll',update,{passive:true});update();
}
try{if(sessionStorage.pigIntro||location.hash)document.getElementById('pre').hidden=true;sessionStorage.pigIntro='1'}catch{}

