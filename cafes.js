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
  // Train a small multinomial Naive Bayes classifier locally. Equal priors
  // keep the size of the example sets from favoring one type of notice.
  const classifyEvent = (() => {
    const samples = [
      ['Music','Entertainment', ['live music concert band', 'jazz piano trio trumpet blues', 'acoustic set folk songs guitar', 'symphony orchestra recital violin', 'live music choir singalong song rock bluegrass mariachi']],
      ['Theater','Entertainment', ['theater play comedy cast', 'puppet show puppets stage', 'theatre drama actors play', 'dance performance ballet musical', 'improv comedy show opera']],
      ['Readings','Entertainment', ['poetry reading poet poem', 'story hour storytelling books', 'author reading novel fiction writer', 'spoken word poems stories']],
      ['Clubs','Clubs', ['weekly chess club meetup', 'sewing circle members knitting', 'book club monthly discussion group', 'club meeting guild society', 'hobby meetup group meetups']],
      ['Gardening','Community', ['garden gathering herbs tomato', 'gardeners plant swap vegetables', 'garden exchange seeds seedlings', 'gardening plants seed swap compost']],
      ['Outings','Community', ['community walk parade', 'guided walking tour', 'trail hike hiking outing', 'outdoor picnic bike ride stroll']],
      ['Classes','Classes', ['beginner class learn painting', 'workshop weaving loom lessons', 'craft workshop beginners pottery clay', 'class training course instruction', 'learn practical cooking workshop']],
      ['Sales','Sales', ['estate sale furniture', 'yard sale vintage clothing', 'garage sale used tools', 'flea market auction bargains', 'items sale fundraiser bazaar']]
    ];
    const words = text => text.toLowerCase().match(/[a-z]+/g) || [];
    const vocab = new Set();
    const weights = [4,3,1];
    const model = samples.map(([topic,group,examples]) => {
      const counts = new Map();
      const tokens = examples.flatMap(words);
      for(const w of tokens){
        vocab.add(w);
        counts.set(w,(counts.get(w)||0)+1);
      }
      return {topic,group,counts,total:tokens.length};
    });
    return ({title='',kind='',info=''}) => {
      // A named club can also advertise a class or an activity.
      if(/\b(club|circle|guild|society)( meeting)?[.!?]*$/i.test(title.trim()))
        return {topic:'Clubs',group:'Clubs'};
      const features = [kind, title, info].map(text =>
        [...new Set(words(text))].filter(w => vocab.has(w)));
      // A flyer’s heading carries more weight than incidental details.
      let best = -Infinity, result = {topic:'Community',group:'Community'};
      if(!features.some(list => list.length)) return result;
      for(const {topic,group,counts,total} of model){
        let score = 0;
        features.forEach((list,i) => {
          for(const w of list) score += weights[i] *
            Math.log(((counts.get(w)||0)+1)/(total+vocab.size));
        });
        if(score > best){best=score;result={topic,group}}
      }
      return result;
    };
  })();

  function categoriesFor(flyer){
    const primary=classifyEvent(flyer);
    if(primary.topic==='Clubs'){
      const subject=classifyEvent({
        title:flyer.title.replace(/\b(club|circle|guild|society|meeting)\b/gi,''),
        kind:flyer.kind.replace(/\b(meetup|circle|meeting)\b/gi,''),
        info:flyer.info
      }).topic;
      if(!['Community','Clubs'].includes(subject))primary.subject=subject;
    }
    return primary;
  }

  const day = new Date();
  const today = new Date(day.getFullYear(),day.getMonth(),day.getDate(),12);
  const schedule = events.map(([title,kind,weekday,time,where,price,who,info],id)=>{
    const date=new Date(today);
    date.setDate(today.getDate()+((weekday-today.getDay()+7)%7||7));
    const stamp=date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    const parts=time.match(/^(\d+) (am|pm)$/);
    date.setHours(parts?Number(parts[1])%12+(parts[2]==='pm'?12:0):12);
    return {id,title,kind,stamp,time,where,price,who,info,when:+date,...categoriesFor({title,kind,info})};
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
    const find=expanded?'<button type="button" class="find-author" data-profile="'+x.who+'">Search all posts by '+p[0]+'</button>':'';
    return title+'<p>'+p[1]+'</p><h3>Other posts they’ve shared</h3><ul class="their-posts">'+rows+prior+'</ul>'+find;
  }
  // A flyer shared by several venues has a single schedule entry. Match that
  // entry, not each posting, and keep the writer's identity out of the search.
  const labels = {
    Music:'music events', Theater:'shows', Readings:'readings', Clubs:'clubs',
    Gardening:'garden events', Outings:'outings', Classes:'classes',
    Sales:'sales', Community:'community events'
  };
  function related(x){
    const sections=new Map();
    const others=schedule.filter(y=>y.id!==x.id && y.when>Date.now()).sort((a,b)=>a.when-b.when);
    const sameTopic=others.filter(y=>y.topic===x.topic);
    if(sameTopic.length)sections.set(labels[x.topic],sameTopic);
    // A club may have a second topic, such as gardening or an art class.
    const linked=others.filter(y=>y.topic!==x.topic &&
      (x.subject===y.topic || y.subject===x.topic));
    if(linked.length)sections.set(x.subject?labels[x.subject]:'related clubs',linked);
    const wider=others.filter(y=>y.group===x.group && y.topic!==x.topic && !linked.includes(y));
    if(wider.length)sections.set(x.group==='Entertainment'?'entertainment':'community events',wider);
    return [...sections].filter(([,rows])=>rows.length);
  }
  function relatedLabel(x){
    const first=related(x)[0];
    return first?'See other '+first[0]:'See similar events';
  }
  const bookIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>';
  const boardIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  function similarButton(x){
    return '<button type="button" data-mode="similar" data-read="'+x.id+'">'+boardIcon+relatedLabel(x)+'</button>';
  }
  function actions(x){
    return '<div class="flyer-actions"><button type="button" data-mode="detail" data-read="'+x.id+'">'+bookIcon+'Learn more</button>'+similarButton(x)+'</div>';
  }
  function summary(x,inside=false){
    return '<div class="note-type">'+x.kind+(inside?' · Fictional event':online(x.id)?' · Digital only':'')+'</div>'+
      '<h2'+(inside?' id="event-name" tabindex="-1"':'')+'>'+x.title+'</h2>'+
      '<p class="date-where"><strong>'+legend(x)+'</strong> · '+x.price+'<br>'+x.where+'</p>';
  }
  function preview(id){
    if(selected===id)return;
    selected=id;
    const x=schedule[id];
    $('current-note').innerHTML=summary(x)+byline(x)+'<button class="pLink" aria-haspopup="dialog" data-read="'+id+'">Open flyer '+arrow+'</button>';
  }
  const dialog=$('open-flyer');
  const content=$('flyer-content');
  const back=$('back-note');
  const trail=[];
  function matchRow(y){
    const preview=art(y.id)||'<span class="small-ticket" aria-hidden="true">'+y.stamp.split(',')[0]+'</span>';
    return '<li><button type="button" class="match-row" data-mode="detail" data-read="'+y.id+'">'+
      '<span class="match-art art">'+preview+'</span><span class="match-text"><strong>'+y.title+'</strong>'+
      '<span>'+legend(y)+' · '+y.price+'</span><small>'+y.where+'</small></span><span class="match-kind">'+y.kind+'</span></button></li>';
  }
  function similarView(x){
    const sections=related(x);
    const lists=sections.map(([label,rows],i)=>{
      const title=label[0].toUpperCase()+label.slice(1);
      return '<section><h3>'+(i&&label!=='related clubs'?'Other '+label:title)+'</h3><ul>'+rows.map(matchRow).join('')+'</ul></section>';
    }).join('');
    return '<div class="matches"><div class="note-type">Santa Fe · All three boards</div>'+
      '<h2 id="event-name" tabindex="-1">More like <em>'+x.title+'</em></h2>'+
      (sections.reduce((n,[,rows])=>n+rows.length,0)>=4?BonSearch.field('related-query','Search these results','Name, topic or place'):'')+
      (lists||'<p>There are no other upcoming events like this one yet.</p>')+
      '<p class="match-note">Bon Ivy groups these sample flyers by their words. It works on this device and uses no personal history.</p></div>';
  }
  function filterRelated(){
    const input=$('related-query');
    if(!input)return;
    let total=0;
    for(const section of content.querySelectorAll('.matches section')){
      let n=0;
      for(const row of section.querySelectorAll('li')){
        const x=schedule[Number(row.querySelector('button').dataset.read)];
        row.hidden=!matchFlyer(input.value,x);
        if(!row.hidden)n++;
      }
      total+=n;section.hidden=!n;
    }
    $('related-query-status').textContent=!input.value.trim()?'':total?tally(total,'result'):'No matches. Try another word.';
  }
  function render(){
    const {id,mode,scroll,focus}=trail.at(-1);
    const x=schedule[id];
    const pic=art(id)?'<div class="big-print art">'+art(id)+'</div>':'';
    const previous=trail.at(-2);
    back.hidden=!previous;
    back.textContent=previous?.mode==='similar'?'Back to results':previous?.mode==='detail'?'Previous flyer':'Back to choices';
    dialog.dataset.mode=mode;
    if(mode==='similar'){
      content.innerHTML=similarView(x);
      if($('related-query')){
        $('related-query').oninput=filterRelated;
        $('related-query').value=trail.at(-1).query||'';
        filterRelated();
      }
    }else if(mode==='choice'){
      content.innerHTML=pic+'<div class="choice-info">'+summary(x,true)+'<p class="from">Posted by <strong>'+name(x)+'</strong></p></div>'+actions(x);
    }else{
      const linked=places.filter(c=>c.wall.includes(id)||c.web.includes(id)).map(c=>c.name+(c.web.includes(id)?' (digital only)':'')).join(' · ');
      content.innerHTML=pic+'<div class="full-desc">'+summary(x,true)+'<p>'+x.info+'</p>'+
        '<div class="flyer-actions">'+similarButton(x)+'</div><p class="where-posted">Posted at '+linked+'</p>'+byline(x,true)+'</div>';
    }
    if(!dialog.open)dialog.showModal();
    document.documentElement.classList.add('watching');
    dialog.scrollTop=scroll;
    const target=focus?content.querySelector(focus):null;
    (target || $('event-name')).focus({preventScroll:true});
  }
  function open(id,mode,button){
    if(!dialog.open){
      trail.length=0;
      // A hover menu disappears when the dialog opens. Return to its poster.
      if(quick.contains(button))anchor?.focus({preventScroll:true});
      hideQuick();
      clearLens();
    }else{
      const previous=trail.at(-1);
      previous.scroll=dialog.scrollTop;
      previous.query=$('related-query')?.value;
      previous.focus='[data-read="'+id+'"]'+(button.dataset.mode?'[data-mode="'+mode+'"]':':not([data-mode])');
    }
    trail.push({id,mode,scroll:0,focus:null});
    render();
  }
  back.onclick=()=>{if(trail.length>1){trail.pop();render()}};
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('watching');
    trail.length=0;
  });

  // Wait briefly before showing quick actions so a pass across the wall
  // doesn't cover the art. A click or a tap always works immediately.
  const quick=$('quick-actions');
  let anchor=null,showTimer,hideTimer;
  function hideQuick(){
    clearTimeout(showTimer);clearTimeout(hideTimer);
    quick.hidden=true;anchor=null;
  }
  function showQuick(button){
    hideQuick();
    anchor=button;
    showTimer=setTimeout(()=>{
      if(dialog.open||zoom||!button.isConnected||!button.matches(':hover'))return;
      const x=schedule[Number(button.dataset.read)];
      quick.innerHTML=actions(x);
      quick.setAttribute('aria-label',x.title);
      quick.hidden=false;
      const r=button.getBoundingClientRect(),w=quick.offsetWidth,h=quick.offsetHeight;
      const cx=(r.left+r.right)/2;
      const left=Math.max(8,Math.min(document.documentElement.clientWidth-w-8,cx-w/2));
      const firstRow=button.closest('.pinned')&&!button.classList.contains('ticket');
      const above=r.top>h+12 && (firstRow||r.bottom+h+12>window.innerHeight);
      quick.classList.toggle('above',above);
      quick.style.setProperty('--pointer',(cx-left)+'px');
      quick.style.left=left+'px';
      quick.style.top=(above?r.top-h-2:r.bottom+2)+'px';
    },300);
  }
  function leaveQuick(){
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    hideTimer=setTimeout(hideQuick,210);
  }
  quick.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
  quick.addEventListener('pointerleave',leaveQuick);
  quick.addEventListener('focusin',()=>clearTimeout(hideTimer));
  quick.addEventListener('focusout',e=>{if(!quick.contains(e.relatedTarget))hideQuick()});
  window.addEventListener('scroll',hideQuick,{passive:true});
  function poster(id,index){
    const x=schedule[id];
    return '<button type="button" class="poster f'+index+(id>=12?' ticket':'')+'" aria-haspopup="dialog" data-read="'+id+'" aria-label="'+x.title+', '+legend(x)+'">'+(art(id)||'<span class="mini-title">'+x.title+'</span>')+'<span class="poster-date">'+legend(x)+'</span></button>';
  }
  function row(id){
    const x=schedule[id];
    return '<button type="button" class="gig" data-read="'+id+'" aria-haspopup="dialog"><span>'+legend(x)+'</span><strong>'+x.title+'</strong><small>'+x.where+' · '+x.price+'</small>'+(online(id)?'<em>Digital only</em>':'')+arrow+'</button>';
  }
  // Search all public boards, not just the notices on the wall in view.
  const {matches,field}=window.BonSearch;
  const byDate=(a,b)=>a.when-b.when;
  const postedAt=id=>places.filter(p=>p.wall.includes(id)||p.web.includes(id)).map(p=>p.name);
  const publicPeople=Object.entries(profiles).map(([key,[label,bio,alias]])=>{
    const posts=schedule.filter(x=>x.who===key).sort(byDate);
    const count=posts.length+(archive[key]?1:0);
    return {key,label,bio,alias,posts,count};
  }).filter(p=>p.count).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label));
  const matchFlyer=(q,x)=>matches(q,x.title,x.kind,x.where,x.stamp,x.time,x.price,
    x.topic,x.group,x.info,x.who?profiles[x.who][0]:'Unknown unsigned',...postedAt(x.id));
  const finder=$('board-finder'), hits=$('board-hits');
  finder.innerHTML=field('board-query','Search all boards','Shop, flyer or pseudonym')+
    '<div class="board-scopes" role="group" aria-label="Browse all boards">'+
    ['Shops','People','Flyers'].map(t=>'<button type="button" data-scope="'+t+'" aria-pressed="false">'+t+'</button>').join('')+'</div>';
  const query=$('board-query'), status=$('board-query-status');
  const tally=(n,thing)=>n+' '+thing+(n===1?'':'s');
  let scope='',author=null,saved=null;
  function resetSearch(){
    scope='';query.value='';author=null;saved=null;showResults();
  }
  function shopResult(shop){
    return '<button class="shop-hit" type="button" data-shop="'+places.indexOf(shop)+'">'+placeIcon+
      '<strong>'+shop.name+'</strong><span>'+tally(shop.wall.length+shop.web.length,'flyer')+'</span></button>';
  }
  function personResult(p){
    return '<button class="person-hit" type="button" data-author="'+p.key+'"><span><strong>'+p.label+
      '</strong><small>'+(p.alias?'Pseudonym':'Public profile')+'</small></span><b>'+tally(p.count,'post')+
      '</b><span class="read-posts">View posts</span></button>';
  }
  function noticeResult(x){
    return '<button class="notice-hit" type="button" data-read="'+x.id+'" aria-haspopup="dialog">'+
      '<span class="thumb art">'+(art(x.id)||'<span class="small-ticket">'+x.stamp.split(',')[0]+'</span>')+
      '</span><span class="hit-text"><strong>'+x.title+'</strong><small>'+legend(x)+' · '+x.where+' · '+x.price+
      '</small><small>Posted by '+name(x)+'</small></span><span class="on-boards">'+postedAt(x.id).join(' · ')+'</span></button>';
  }
  function pastPost(p,q){
    if(!archive[p.key])return '';
    const [title,venue,days]=archive[p.key], at=places[venue].name;
    const when=new Date(today);when.setDate(today.getDate()-days);
    const date=when.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    if(!matches(q,title,at,p.label,date,'past event'))return '';
    return '<div class="past-hit"><strong>'+title+'</strong><small>Past event · '+date+' · '+at+'</small></div>';
  }
  function showResults(){
    const q=query.value.trim();
    const enabled=Boolean(q||scope||author);
    const title=author?'Posts by '+author.label:scope||'Search results';
    const back=author&&saved?'Back to results':'Back to board';
    hideQuick();
    if(enabled&&zoom)setZoom(false);
    $('board-home').hidden=enabled;
    hits.hidden=!enabled;
    hits.replaceChildren();
    status.textContent='';
    for(const btn of finder.querySelectorAll('[data-scope]'))btn.setAttribute('aria-pressed',String(!author&&scope===btn.dataset.scope));
    query.placeholder=author?'Search these posts':({Shops:'Shop or board name',People:'Name or pseudonym',Flyers:'Title, topic, place or person'})[scope]||'Shop, flyer or pseudonym';
    finder.querySelector('label').textContent=author?'Search posts by '+author.label:'Search all boards';
    if(!enabled)return;
    let total=0,html='';
    const include=(label,count,list,intro='')=>{
      if(!count)return;
      total+=count;
      html+='<div class="board-group">'+(!author&&!scope?'<h3>'+label+'</h3>':'')+
        (intro?'<p>'+intro+'</p>':'')+list+'</div>';
    };
    if(author){
      const found=author.posts.filter(x=>matchFlyer(q,x)),earlier=pastPost(author,q);
      include('Posts',found.length+Boolean(earlier),found.map(noticeResult).join('')+earlier,author.bio);
    }else{
      if(!scope||scope==='Shops'){
        const shops=places.filter(p=>matches(q,p.name)).sort((a,b)=>a.name.localeCompare(b.name));
        include('Shops',shops.length,shops.map(shopResult).join(''));
      }
      if(!scope||scope==='People'){
        const people=publicPeople.filter(p=>matches(q,p.label));
        include('People',people.length,people.map(personResult).join(''),
          'Most posts first. Each shared flyer counts once, including past posts.');
      }
      if(!scope||scope==='Flyers'){
        const flyers=schedule.filter(x=>matchFlyer(q,x)).sort(byDate);
        include('Flyers',flyers.length,flyers.map(noticeResult).join(''));
      }
    }
    hits.innerHTML='<div class="hit-heading"><h2>'+title+'</h2><button type="button" data-return>'+back+'</button></div>'+html;
    status.textContent=total?tally(total,'result'):'No matches. Try fewer words or clear the search.';
  }
  function chooseAuthor(key,remember=true){
    const person=publicPeople.find(p=>p.key===key);
    if(!person)return;
    saved=remember?{value:query.value,scope,key,scroll:window.scrollY}:null;
    author=person;scope='';query.value='';showResults();
    query.focus({preventScroll:true});
    finder.scrollIntoView({block:'nearest'});
  }
  function selectShop(i){
    resetSearch();
    site=i;build();
    $('places').querySelector('[data-site="'+site+'"]').focus({preventScroll:true});
    $('town').scrollIntoView({block:'start'});
  }
  function returnToList(){
    if(!saved){
      resetSearch();
      query.focus({preventScroll:true});
      return;
    }
    const previous=saved;
    author=null;saved=null;scope=previous.scope;query.value=previous.value;showResults();
    hits.querySelector('[data-author="'+previous.key+'"]')?.focus({preventScroll:true});
    window.scrollTo({top:previous.scroll,behavior:'instant'});
  }
  query.addEventListener('input',showResults);
  query.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!query.value&&!hits.hidden){e.preventDefault();returnToList()}
    if(e.key==='Enter'&&!e.isComposing){
      const choices=hits.querySelectorAll('.board-group button');
      if(choices.length===1)choices[0].click();
    }
  });
  finder.addEventListener('click',e=>{
    const b=e.target.closest('[data-scope]');
    if(!b)return;
    if(author)query.value='';
    author=null;saved=null;
    scope=scope===b.dataset.scope?'':b.dataset.scope;
    showResults();
  });
  hits.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-return'))returnToList();
    if(b.dataset.shop!==undefined)selectShop(Number(b.dataset.shop));
    if(b.dataset.author)chooseAuthor(b.dataset.author);
  });
  // Only catalog IDs, never search text or private identifiers, enter a link.
  function catalogLink(){
    const target=location.hash.slice(1);
    if(!/^(shop|person|flyer)-/.test(target))return;
    const [type,key]=target.split('-');
    if(dialog.open)dialog.close();
    if(type==='shop'){
      const i=places.findIndex(p=>p.key===key);
      if(i!==-1)selectShop(i);
    }else if(type==='person'){
      chooseAuthor(key,false);
    }else if(type==='flyer'&&/^\d+$/.test(key)&&schedule[Number(key)]){
      resetSearch();
      open(Number(key),'choice',query);
    }
  }
  window.addEventListener('hashchange',catalogLink);

  function build(){
    hideQuick();
    const v=place();
    selected=-1;
    $('places').innerHTML=places.map((c,i)=>'<button type="button" aria-pressed="'+(i===site)+'" data-site="'+i+'">'+placeIcon+c.name+'</button>').join('');
    if(places.length>3){
      const visible=new Set([site,0,1]);
      if(visible.size<3)visible.add(2);
      [...$('places').children].forEach((button,i)=>button.hidden=!visible.has(i));
    }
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
    const leading=place().name+' · '+(digital?view().length+' notices, including '+place().web.length+' digital extras.':place().wall.length+' paper notices.');
    if(document.documentElement.classList.contains('plain')){
      $('board-status').textContent=leading+' Choose a notice to learn more or find similar events.';return;
    }
    $('board-status').textContent=leading+' '+(zoom?'Move or drag the lens. Select a flyer for options.':matchMedia('(hover:hover) and (min-width:961px)').matches?'Hover or click a flyer to learn more or find similar events.':'Tap a flyer to learn more or find similar events.');
  }
  $('places').onclick=e=>{
    const b=e.target.closest('[data-site]');
    if(!b)return;
    resetSearch();site=Number(b.dataset.site);build();
    $('places').children[site].focus({preventScroll:true});
  };
  $('onwall').onclick=()=>{digital=false;build()};
  $('digital').onclick=()=>{digital=true;build()};
  const town=$('town');
  town.addEventListener('click',e=>{
    const profile=e.target.closest('[data-profile]');
    if(profile){
      dialog.close();chooseAuthor(profile.dataset.profile,!hits.hidden&&!author);return;
    }
    const b=e.target.closest('[data-read]');
    if(!b||b.closest('.glass'))return;
    if(dragged && e.detail>0 && b.closest('.pin-zone')){dragged=false;return}
    open(Number(b.dataset.read),b.dataset.mode||(dialog.contains(b)?'detail':'choice'),b);
  });
  for(const type of ['pointerover','focusin']){
    town.addEventListener(type,e=>{
      const b=e.target.closest('.poster');
      if(!b||b.closest('.glass')||dialog.open)return;
      preview(Number(b.dataset.read));
      if(type==='pointerover'&&e.pointerType==='mouse'&&!zoom&&!b.contains(e.relatedTarget))showQuick(b);
    });
  }
  town.addEventListener('pointerout',e=>{
    const b=e.target.closest('.poster');
    if(b&&b===anchor&&!b.contains(e.relatedTarget))leaveQuick();
  });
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
    hideQuick();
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
  window.addEventListener('resize',()=>{hideQuick();clearLens();hint()});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||dialog.open)return;
    if(quick.contains(document.activeElement))anchor?.focus({preventScroll:true});
    hideQuick();
    if(zoom)setZoom(false);
  });
  $('view').addEventListener('click',()=>requestAnimationFrame(()=>setZoom(false)));
  build();
  catalogLink();
})();
