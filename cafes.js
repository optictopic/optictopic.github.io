(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const places = [
    {name:'Piñon Cup Café',key:'pinon',wall:[0,1,2,3,12,13,14],web:[4,7,9,6]},
    {name:'Bluebird Café',key:'bluebird',wall:[4,8,7,6,15,12,16],web:[0,2,10,11]},
    {name:'Juniper Bookshop',key:'juniper',wall:[5,9,11,10,13,17,18],web:[1,6,7,8]}
  ];
  // Each profile is a fictional public identity. Only links the writer chose to
  // show are listed here. Unsigned flyers never share a profile.
  const profiles = {
    rosa:['Rosa Vega','I play guitar and help put on shows with pay-what-you-can seats.'],
    sparrow:['Sparrow','I make props and paint scenery. I use this name on the boards I choose.',true],
    clay:['Sol Ortega','I teach small classes for first-time makers. Clay and yarn are my favorites.'],
    fern:['Fern','I collect seeds and trade garden tips. I post under a nickname.',true],
    book:['Juniper Readers','We open the reading room after hours for local writers and artists.'],
    luz:['Luz García','I host walks and sketch outings for people who like to take their time.']
  };
  const archive = {
    rosa:['Guitars in the courtyard',1,13],
    sparrow:['Shadow puppets at sunset',0,21],
    clay:['Glazing a small bowl',0,14],
    fern:['Herbs in a coffee tin',1,19],
    book:['Meet a local poet',2,18],
    luz:['Sketching the old plaza',1,12]
  };
  const events = [
    ['Moonrise Concert','Live music',5,'7 pm','Piñon Cup patio','Free','rosa','Bring a sweater. Rosa and the trio will play desert songs under the string lights. The last song is a singalong.'],
    ['The Runaway Rooster','A play',6,'2 pm','Little Adobe Theatre','$6','sparrow','A one-act comedy about a town that oversleeps when its rooster joins the circus. Stay after the show to meet the cast.'],
    ['Clay Class','Workshop',7,'10 am','Canal Street Studio','$12','clay','Pinch a little bowl out of red clay. We supply the clay, tools, and aprons. Beginners welcome.'],
    ['The Great Tomato Swap','Garden gathering',6,'11 am','Village garden','Free',null,'Bring a plant, a packet of seeds, or just a good tomato story. Take something home for your windowsill.'],
    ['Jazz at Dusk','Live music',6,'6 pm','Bluebird Café','$5','rosa','A trumpet, a piano, and a pair of brushes. Pull up a chair for an hour of old favorites and new tunes.'],
    ['Poetry After Hours','Reading',5,'8 pm','Juniper reading room','Free','book','The lights stay on after closing. Bring a poem of your own or come to listen. Each reader has three minutes.'],
    ['Lantern Walk','Community walk',6,'5 pm','Courtyard fountain','Free','luz','Follow the paper lanterns around the plaza at an easy pace. We’ll take the level path back for warm cider.'],
    ['Learn to Weave','Workshop',3,'4 pm','Studio courtyard','$4','clay','Try a small loom and weave a bookmark. All the yarn is here, including a tangle the cat helped with.'],
    ['Garden Club','Meetup',2,'11 am','Bluebird side room','Free','fern','Bring your gardening questions. We’ll trade tips for growing herbs in a sunny window.'],
    ['The Fox & the Fiddle','Puppet show',7,'3 pm','Juniper Bookshop','$3','sparrow','Can a fox learn one tune before the moon comes up? A family puppet show with a live fiddle and a very patient owl.'],
    ['Estate Sale','Sale',6,'9 am','North Hall','Free entry',null,'Browse vintage wooden chairs, lamps, and kitchenware until noon. The cat in the poster stays with the family.'],
    ['Sunday Sketch Club','Art class',7,'9 am','Plaza steps','Free','luz','Sketch an adobe doorway with us. Bring a pencil if you have one. We have spare paper and a few folding stools.'],
    ['Porch songs at six','Acoustic set',4,'6 pm','Piñon Cup patio','Free','rosa','Stop for three short sets of folk guitar. Bring a song request and a folding chair.'],
    ['Bookbinding','Beginner class',2,'2 pm','Studio courtyard','$5','book','Learn a simple stitch. Leave with a pocket notebook you’ve made by hand. All materials included.'],
    ['Mend a jacket','Sewing circle',3,'5 pm','Library craft room','Free','clay','Bring a favorite jacket and a patch. We have thread and a sewing machine to share.'],
    ['Seed exchange','Garden gathering',7,'1 pm','Garden shed','Free','fern','Pick up seeds for a small garden. Please label any extra seeds you bring to share.'],
    ['Old camera for sale','For sale',6,'Noon','Bluebird swap table','$25',null,'A well-loved film camera with a leather case. Try it out at the café’s Saturday swap table.'],
    ['Paper flowers','Workshop',4,'3 pm','Juniper reading room','Free','sparrow','Learn to fold a paper marigold. Make one for the theater set and keep one for yourself.'],
    ['Story hour','Reading',6,'10 am','Juniper Bookshop','Free','book','A story about an adventurous mouse and a chat about favorite books. Families welcome.']
  ];
  const day = new Date();
  const today = new Date(day.getFullYear(),day.getMonth(),day.getDate(),12);
  const schedule = events.map(([title,kind,weekday,time,where,price,who,info],id)=>{
    const date=new Date(today);
    date.setDate(today.getDate()+((weekday-today.getDay()+7)%7||7));
    const stamp=date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    const parts=time.match(/^(\d+) (am|pm)$/);
    date.setHours(parts?Number(parts[1])%12+(parts[2]==='pm'?12:0):12);
    return {id,title,kind,stamp,time,where,price,who,info,when:+date};
  });
  const placeIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>';
  const arrow='<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
  let site=0, digital=false, zoom=false, selected=-1;
  const place=()=>places[site];
  const online=id=>digital && place().web.includes(id);
  const view=()=>digital?[...place().web,...place().wall]:place().wall;
  const art=id=>id<12?'<span class="print-art p'+id+'" aria-hidden="true"></span>':'';
  const legend = x=>x.stamp+' · '+x.time;
  function name(x){
    if(!x.who)return 'Unknown';
    const p=profiles[x.who];
    return p[0]+(p[2]?' <span class="alias">Pseudonym</span>':'');
  }
  function byline(x,expanded=false){
    const title='<div class="signed"><small>Posted by</small> <strong>'+name(x)+'</strong></div>';
    if(!x.who)return title+'<p>This flyer is unsigned. There’s no posting history to show.</p>';
    const p=profiles[x.who];
    const history=schedule.filter(v=>v.who===x.who&&v.id!==x.id);
    const rows=history.map(v=>{
      const locations=places.filter(c=>c.wall.includes(v.id)||c.web.includes(v.id)).sort((a,b)=>Number(b===place())-Number(a===place()));
      const locationsText=locations.map(c=>c.name+(c.web.includes(v.id)?' (digital)':'')).join(' · ');
      let content='<b>'+v.title+'</b><small>'+locationsText+'</small>';
      return '<li>'+(expanded?'<button type="button" data-read="'+v.id+'">'+content+'</button>':content)+'</li>';
    }).join('');
    const [prev,venue,days]=archive[x.who];
    const past=new Date(today);past.setDate(today.getDate()-days);
    const prior='<li><b>'+prev+'</b><small>'+places[venue].name+' · Past event · '+past.toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</small></li>';
    return title+'<p>'+p[1]+'</p><h3>Other posts they’ve shared</h3><ul class="their-posts">'+rows+prior+'</ul>';
  }
  function preview(id){
    if(selected===id)return;
    selected=id;
    const x=schedule[id];
    $('current-note').innerHTML='<div class="note-type">'+x.kind+(online(id)?' · Digital only':'')+'</div><h2>'+x.title+'</h2><p class="date-where"><strong>'+legend(x)+'</strong> · '+x.price+'<br>'+x.where+'</p>'+byline(x)+'<button class="pLink" data-read="'+id+'">Open flyer '+arrow+'</button>';

  }
  const dialog=$('open-flyer');
  const trail=[];
  function open(id,more=false,back=false){
    if(!more)trail.length=0;
    if(!back)trail.push(id);
    const x=schedule[id];
    const linked=places.filter(c=>c.wall.includes(id)||c.web.includes(id)).map(c=>c.name+(c.web.includes(id)?' (digital only)':'')).join(' · ');
    const pic=id<12?'<div class="big-print art">'+art(id)+'</div>':'';
    $('flyer-content').innerHTML=pic+'<div class="full-desc">'+(trail.length>1?'<button id="back-note">← Previous flyer</button>':'')+'<div class="note-type">'+x.kind+' · Fictional event</div><h2 id="event-name">'+x.title+'</h2><p class="date-where"><strong>'+legend(x)+'</strong> · '+x.price+'<br>'+x.where+'</p><p>'+x.info+'</p><p class="where-posted">Posted at '+linked+'</p>'+byline(x,true)+'</div>';
    if(!dialog.open)dialog.showModal();
    document.documentElement.classList.add('watching');
    dialog.scrollTop=0;
    dialog.querySelector('.close').focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>document.documentElement.classList.remove('watching'));
  function poster(id,index){
    const x=schedule[id];
    return '<button type="button" class="poster f'+index+(id>=12?' ticket':'')+'" aria-haspopup="dialog" data-read="'+id+'" aria-label="'+x.title+', '+legend(x)+'">'+(art(id)||'<span class="mini-title">'+x.title+'</span>')+'<span class="poster-date">'+legend(x)+'</span></button>';
  }
  function row(id){
    const x=schedule[id];
    return '<button type="button" class="gig" data-read="'+id+'" aria-haspopup="dialog"><span>'+legend(x)+'</span><strong>'+x.title+'</strong><small>'+x.where+' · '+x.price+'</small>'+(online(id)?'<em>Digital only</em>':'')+arrow+'</button>';
  }
  function build(){
    const v=place();
    selected=-1;
    $('places').innerHTML=places.map((c,i)=>'<button type="button" aria-pressed="'+(i===site)+'" data-site="'+i+'">'+placeIcon+c.name+'</button>').join('');
    $('onwall').setAttribute('aria-pressed',String(!digital));
    $('digital').setAttribute('aria-pressed',String(digital));
    $('scene-wrap').innerHTML='<div class="picture-board '+v.key+'"><div class="pinned">'+v.wall.map(poster).join('')+'</div></div>';
    $('online').hidden=!digital;
    $('web-posters').innerHTML=digital?'<div class="online-art">'+v.web.map(poster).join('')+'</div>':'';
    $('wall-heading').textContent='Also on the wall at '+v.name;
    $('calendar').innerHTML=[...view()].sort((a,b)=>schedule[a].when-schedule[b].when).map(row).join('');
    preview(view()[0]);
    setZoom(false);
  }
  function hint(){
    const leading=place().name+' · '+(digital?'11 notices, including 4 digital extras.':'7 paper notices.');
    if(document.documentElement.classList.contains('plain')){
      $('board-status').textContent=leading+' Choose an event to read the notice and see who posted it.';return;
    }
    $('board-status').textContent=leading+' '+(zoom?'Move or drag the lens. Tap a flyer for the full notice.':matchMedia('(hover:hover) and (min-width:961px)').matches?'Hover to see who posted. Click a flyer to read it.':'Tap a flyer to see the event and who posted it.');
  }
  $('places').onclick=e=>{
    const b=e.target.closest('[data-site]');
    if(!b)return;
    site=Number(b.dataset.site);build();
    $('places').children[site].focus({preventScroll:true});
  };
  $('onwall').onclick=()=>{digital=false;build()};
  $('digital').onclick=()=>{digital=true;build()};
  const town=$('town');
  town.addEventListener('click',e=>{
    if(e.target.closest('#back-note')){trail.pop();open(trail[trail.length-1],true,true);return}
    const b=e.target.closest('[data-read]');
    if(!b||b.closest('.glass'))return;
    if(dragged && e.detail>0 && b.closest('.pin-zone')){dragged=false;return}
    open(Number(b.dataset.read),dialog.contains(b));
  });
  for(const type of ['pointerover','focusin']){
    town.addEventListener(type,e=>{
      const b=e.target.closest('.poster');
      if(b&&!b.closest('.glass'))preview(Number(b.dataset.read));
    });
  }
  // The lens duplicates only artwork. The original flyer buttons handle input.
  let active=null,glass=null,copy=null,dragged=false,origin=null;
  function clearLens(){glass?.remove();glass=copy=active=null}
  function lens(zone,x,y,touch=false){
    if(!zoom)return;
    if(zone!==active){
      clearLens();
      active=zone;
      glass=document.createElement('div');
      glass.className='glass';
      glass.setAttribute('aria-hidden','true');
      glass.inert=true;
      copy=zone.firstElementChild.cloneNode(true);
      copy.querySelectorAll('button').forEach(b=>{b.tabIndex=-1;b.removeAttribute('data-read');b.classList.remove('inspected')});
      glass.append(copy);zone.append(glass);
    }
    const rect=zone.getBoundingClientRect(), w=rect.width, h=rect.height;
    const radius=glass.offsetWidth/2, r=glass.clientWidth/2;
    const scale=w<520?3:2.1;
    const left=Math.max(radius,Math.min(w-radius,x));
    const top=touch?Math.max(-12,y-radius-22):Math.min(h-14,Math.max(14,y));
    glass.style.left=left+'px';glass.style.top=top+'px';
    copy.style.width=w+'px';copy.style.height=h+'px';
    copy.style.transform='translate('+(r-x*scale)+'px,'+(r-y*scale)+'px) scale('+scale+')';
  }
  function setZoom(on){
    clearLens();
    zoom=on;origin=null;dragged=false;
    $('zoom-tool').setAttribute('aria-pressed',String(on));
    $('zoom-tool').querySelector('span').textContent=on?'Turn off':'Magnify';
    town.classList.toggle('magnifying',on);
    hint();
    if(on){
      const z=$(digital?'web-posters':'scene-wrap');
      lens(z,z.clientWidth*.28,z.clientHeight*.37);
    }
  }
  $('zoom-tool').onclick=()=>setZoom(!zoom);
  for(const z of document.querySelectorAll('.pin-zone')){
    function move(e){
      if(!zoom)return;
      const r=z.getBoundingClientRect();
      if(origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>6)dragged=true;
      const x=Math.max(0,Math.min(r.width,e.clientX-r.left)),y=Math.max(0,Math.min(r.height,e.clientY-r.top));
      lens(z,x,y,e.pointerType!=='mouse');
    }
    z.addEventListener('pointerdown',e=>{origin={x:e.clientX,y:e.clientY};dragged=false;move(e)});
    z.addEventListener('pointermove',move);
    z.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active===z)clearLens()});
    z.addEventListener('pointerup',()=>{origin=null});
    z.addEventListener('pointercancel',()=>{origin=null;dragged=false});
  }
  window.addEventListener('resize',()=>{clearLens();hint()});
  document.addEventListener('keydown',e=>{if(zoom&&e.key==='Escape'&&!dialog.open)setZoom(false)});
  $('view').addEventListener('click',()=>requestAnimationFrame(()=>setZoom(false)));
  build();
})();
