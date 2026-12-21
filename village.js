(() => {
  'use strict';
  const root = document.documentElement;
  const $ = sel => document.querySelector(sel);
  const all = sel => document.querySelectorAll(sel);
  const menu = $('.menu'), links = $('#links');
  function toggle(on) {
    menu.setAttribute('aria-expanded', String(on));
    links.classList.toggle('open',on);
  }
  menu.onclick = () => toggle(!links.classList.contains('open'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && links.classList.contains('open')) {toggle(false);menu.focus()}});
  document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&!links.contains(e.target))toggle(false)});
  const small = matchMedia('(max-width:1090px)');
  function arrange(){toggle(false);if(small.matches)menu.after(links);else $('.options').before(links)}
  arrange(); small.addEventListener('change',arrange);
  const view=$('#view');
  function setView(plain){
    root.classList.toggle('plain',plain);
    view.querySelector('span').textContent = plain?'Show art':'Text only';
    view.title = plain?'Show illustrations':'Read text only';
  }
  setView(root.classList.contains('plain'));
  view.onclick=()=>{
    const plain=!root.classList.contains('plain');
    setView(plain);
    try{if(plain)localStorage.setItem('sn-reading','plain');else localStorage.removeItem('sn-reading')}catch{}
  };
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function setMotion(still){
    root.classList.toggle('still',still);
    root.classList.toggle('user-motion',!still);
    if($('.motion'))$('.motion').textContent=still?'Turn globe rotation on':'Pause globe rotation';
  }
  setMotion(reduced.matches);
  if($('.motion'))$('.motion').onclick=()=>setMotion(!root.classList.contains('still'));
  reduced.addEventListener('change',e=>setMotion(e.matches));
  const music=$('.audio'),song=$('#song');
  song.volume=.18;
  function songState(label,icon){
    music.querySelector('span').textContent=label;music.title=label;
    music.querySelector('use').setAttribute('href','#'+icon);
  }
  const playSong=()=>song.play().catch(()=>songState('Retry music','music'));
  song.onplay=()=>songState('Pause music','pause');
  song.onpause=()=>songState('Play music','music');
  music.onclick=()=>song.paused?playSong():song.pause();
  all('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  });
  all('[data-dialog]').forEach(b=>b.onclick=()=>$('#'+b.dataset.dialog).showModal());
  const movie=$('#movie');
  let player, resume=false;
  all('[data-film]').forEach(button=>button.onclick=()=>{
    resume=!song.paused;song.pause();
    player=$('#'+button.dataset.film);
    all('video').forEach(v=>v.hidden=v!==player);
    const times=player.dataset.times.split(',').map(Number);
    movie.classList.toggle('portrait',player.id==='rose');
    $('#movie-title').textContent=player.getAttribute('aria-label');
    $('#direct').href=player.getAttribute('src');
    function index(){return times.reduce((n,t,i)=>player.currentTime+.01>=t?i:n,0)}
    function status(){
      $('#previous').disabled=index()===0;
      $('#next').textContent=index()===times.length-1?'Replay':'Next';
      $('#scene').textContent=(index()+1)+' / '+times.length;
    }
    player.ontimeupdate=player.onseeking=status;
    $('#previous').onclick=()=>{player.currentTime=times[Math.max(0,index()-1)]+.31};
    $('#next').onclick=()=>{
      const i=index()+1;
      if(i===times.length){player.currentTime=0;player.play().catch(()=>{})}
      else player.currentTime=times[i]+.31;
    };
    if(player.ended)player.currentTime=0;
    status();movie.showModal();root.classList.add('watching');
    player.play().catch(()=>{});
  });
  if(movie)movie.onclose=()=>{player.pause();root.classList.remove('watching');if(resume&&!document.hidden)playSong()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){song.pause();player?.pause()}});
  const target=$('#sample');
  if(target){
    $('#try').onclick=e=>{
      e.preventDefault();
      location.hash='sample';
      target.dispatchEvent(new CustomEvent('bonivi-start',{detail:'camera'}));
    };
    target.addEventListener('bonivi-feedback',()=>$('#feedback').showModal());
  }
  const oldLinks={vault:'my-private-vault/',sample:'my-private-vault/#sample',founders:'about/#founders',network:'about/#network',questions:'about/#questions',code:'about/#code'};
  function goOld(){const id=location.hash.slice(1);if(document.body.classList.contains('home')&&Object.hasOwn(oldLinks,id))location.replace(oldLinks[id])}
  goOld();window.addEventListener('hashchange',goOld);
  const feedback=$('#feedback'),note=$('#note'),result=$('#result');
  const read=()=>{const text=note.value.trim();if(!text){note.setCustomValidity('Please write a short note.');note.reportValidity();return ''}return 'SafeNetwork · Bon Ivy practice\n'+text};
  note.oninput=()=>{note.setCustomValidity('');result.textContent='Nothing is sent automatically.'};
  feedback.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const text=read();if(!text)return;
    try{await navigator.clipboard.writeText(text);result.textContent='Copied. Paste it into a message to the person who invited you.'}
    catch{note.focus();note.select();result.textContent='Choose Copy on your device to copy the selected note.'}
  };
  if(navigator.share){
    $('#share').hidden=false;
    $('#share').onclick=async()=>{const text=read();if(!text)return;
      try{await navigator.share({title:'SafeNetwork feedback',text});result.textContent='Check the app you chose to confirm.'}
      catch{result.textContent='Nothing sent from this page. You can still copy the note.'}
    };
  }
  $('#save').onclick=()=>{const text=read();if(!text)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='SafeNetwork-feedback.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);result.textContent='Look for SafeNetwork-feedback.txt in your downloads.'};
})();
