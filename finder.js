// Shared, local search. Callers supply only the fields their view can show.
(() => {
  'use strict';
  function normalize(value) {
    return String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'')
      .toLowerCase().replace(/[’'‘]/g,'').replace(/&/g,' and ').replace(/[-–—_/·,.:()]+/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  function matches(query,...fields) {
    if(!String(query ?? '').trim())return true;
    const terms=normalize(query);
    const values=fields.flat();
    const raw=values.join(' ');
    if(!terms)return raw.toLowerCase().includes(String(query).toLowerCase().trim());
    const line=normalize(raw);
    return terms.split(' ').every(term=>line.includes(term)||
      (term.length>=4&&values.some(piece=>normalize(piece).replace(/ /g,'').includes(term))));
  }
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon='<svg class="bon-lens" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.4" cy="10.4" r="7.2"/><path d="m16 16 5 5"/></svg>';
  function field(id,label,placeholder=''){
    const key=escape(id), title=escape(label);
    return '<div class="bon-find"><label for="'+key+'">'+title+'</label>'+
      '<div class="bon-searchbox">'+icon+'<input type="search" id="'+key+
      '" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="'+escape(placeholder||' ')+
      '" aria-describedby="'+key+'-status"><button type="button" class="bon-clear" aria-label="Clear '+title.toLowerCase()+
      '" title="Clear search"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
      '<span id="'+key+'-status" class="bon-tally" role="status" aria-atomic="true"></span></div>';
  }
  function clear(input){
    input.value='';
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus({preventScroll:true});
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('.bon-clear');
    if(button)clear(button.parentElement.querySelector('input'));
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.isComposing||!event.target.matches('.bon-searchbox input')||!event.target.value)return;
    event.preventDefault();
    event.stopPropagation();
    clear(event.target);
  },true);
  window.BonSearch=Object.freeze({normalize,matches,field,icon,escape,clear});
})();

// This directory includes static public pages, examples and questions only.
// Practice identities, draft notices and private data never enter this index.
document.addEventListener('DOMContentLoaded',()=>{
  'use strict';
  const {field,matches,icon,escape,normalize}=window.BonSearch;
  const directory=[
    ['','Home','Explore the project, meet Bones and Ivy and share feedback.','Bon Ivy SafeNetwork website help story film'],
    ['community-board/','Community Board','Find a shop, a flyer or a poster’s pseudonym.','local events music theater garden clubs sale neighbors boards notices listings Santa Fe cafe posters'],
    ['my-private-vault/','My Private Vault','Find belongings and choose what to share.','inventory property rooms keep private insurance rent lend trade sell items'],
    ['estate-sales/','Estate Sales','Start a family inventory and plan a sale.','organize property auction clean up family keepsakes'],
    ['event-planning/','Event Planning','Count guests and find people to help.','rsvps fair festival attendance events chairs volunteers'],
    ['exchange/','The Exchange','Arrange a drop-off or a pickup at a neighborhood shop.','meeting place handoff goods safety'],
    ['trust/','Trust & Privacy','Learn about identity, posting and second chances.','security reputation aliases appeals midnight suspension pseudonyms'],
    ['about/','About Bon Ivy','Meet the founders, see the globe and read common questions.','code contact project faq home village'],
    ['demos/midnight/','Practice posting a flyer','Try the Midnight Lab as a visitor, a poster or a board host.','board shop alias pseudonym notices circles trust host moderator posting'],
    ['demos/midnight/#credentials','Practice credentials','Open Lab controls to find a neighbor and their postings.','midnight people identity names most posts alias pseudonym credentials search'],
    ['demos/village/','Neighbor notes','Browse café boards, items and requests for help.','neighborhood notebook chats buy trade listings community bulletin board shop postings'],
    ['my-private-vault/#sample','My belongings','Search the sample rooms or add a lamp to the private vault.','practice inventory garage sell lend photos'],
    ['demos/estate/','Practice an estate sale','Sort a room and search the family or sale list.','living room kitchen bedroom items inventory pricing csv'],
    ['demos/commitments/','Count RSVPs','Try the guest list, check-in and commitment receipts.','attendance neighbors forecast guests winter village festival practice fair event planning reliability'],
    ['demos/festival/','Find volunteers','Search neighbors, skills and replies in the festival demo.','event planning fair invitations helpers chat replies'],
    ['demos/exchange/','Practice a pickup','Try a handoff at the counter and estimate shop costs.','exchange practice fees calculator checklist drop-off return']
  ];
  const questions=[["about/#answer-1", "Can I use Bon Ivy today?", "About Bon Ivy · Question", "You can try the fictional village right now. The phone app is in private testing. Examples on this site run separately and reset when reloaded. You cannot buy, sell, book a place, or contact a real person here."], ["about/#answer-2", "Would I have to meet a stranger?", "About Bon Ivy · Question", "You decide whether to meet. A staffed shop could offer separate drop-off and pickup times. Try the Exchange to see the idea."], ["about/#answer-3", "Do I need an ID, an AI assistant, or a wallet?", "About Bon Ivy · Question", "No. Our aim is to keep the personal vault open to everyone. We’re exploring identity checks for public posts. In the practice village suggestions follow simple rules and you choose what to do."], ["about/#answer-4", "Where would my photos go?", "About Bon Ivy · Question", "We want originals to stay on your device. Before sharing, you would review a copy and remove location details or anything private in the background. The web exercise uses sample pictures."], ["about/#answer-5", "Can I change the look?", "About Bon Ivy · Question", "Use the Aa button to switch between text and illustrations on the main pages. Your browser remembers the choice here until you switch back or clear site data. The interactive exercises have their own layouts. Saving several looks and choosing optional personal help are ideas for later."], ["about/#answer-6", "What happens if I lose my phone?", "About Bon Ivy · Question", "A list kept on one phone can disappear with it. We’re working toward backups you control, with a way to restore your list on another device."], ["about/#code", "How can I help with the code?", "About Bon Ivy · Question", "Our goal is free software that communities can adapt. The phone app is still private. You can explore the public website code now."], ["estate-sales/#answer-1", "What if two people want the same chair?", "Estate Sales · Question", "The plan is to have the sale team check one record for the chair. A confirmed hold sets it aside. Online buying pauses when the doors open. A helper checks the tag and permission before letting it go."], ["estate-sales/#answer-2", "What happens to the leftovers?", "Estate Sales · Question", "Ivy checks what is still there. She gives the lamp two hours at a lower price and sends the cabinet to a consignment shop. The family could also take things home or donate them. Each choice needs their approval."], ["estate-sales/#answer-3", "Can I try just one item?", "Estate Sales · Question", "Yes. Visit My Private Vault and try Rose’s lamp. You can make an offer without planning an estate sale."], ["event-planning/#answer-1", "Where does 160 come from?", "Event Planning · Question", "The example uses made-up past attendance, some Maybe replies, and a few walk-ins. It also compares a simple fixed estimate of 157. These are ways to practice planning. They have not been tested on a real crowd."], ["event-planning/#answer-2", "Can I try the door without a second phone?", "Event Planning · Question", "Yes. In Organizer, open the doors, show the QR code and check in a neighbor. Choose the simulated scan. A visit and a volunteer shift each get their own record."], ["event-planning/#answer-3", "What does Observer mean?", "Event Planning · Question", "Observer lets you see every fictional role so you can test the rules. It is a practice view. A real organizer should never be able to browse everyone’s personal history."], ["my-private-vault/#answer-1", "Could I use it just for my own records?", "My Private Vault · Question", "That’s the plan. Keep photos and notes by room for your family or for an insurance inventory. Keeping your list should never require an ID, a wallet, or an AI assistant. This browser example is temporary, so use sample items only."], ["my-private-vault/#answer-2", "What if I change my mind?", "My Private Vault · Question", "You choose the offer and who sees it. In the demo, you can change your terms, withdraw an offer, or cancel a practice agreement before pickup. A copy already shared with someone can’t be pulled out of their hands."], ["my-private-vault/#answer-3", "What about a house full of things?", "My Private Vault · Question", "Try the Estate Sales exercise to make a family list and a shorter sale list. Practice sessions stay separate. Your lamp won’t appear in the house automatically."], ["trust/#answer-1", "Where would Midnight fit?", "Trust & Privacy · Question", "We’re exploring Midnight for community posting and proof of past participation. Imagine showing a host that you helped before without revealing every event you attended. The board simulates these checks. It has no live identity service, blockchain, or wallet."], ["trust/#answer-2", "Could I start fresh?", "Trust & Privacy · Question", "We want a person to be able to leave a community, clear their own device, and choose what to bring back. We’re still working out how to end access to saved copies. People may keep receipts they already received."], ["trust/#answer-3", "Can someone see my private list?", "Trust & Privacy · Question", "The design keeps a personal inventory separate. A public listing would start with a copy you check and approve. The website uses sample items and has no access to the phone app."]];
  const boardIndex=[["community-board/#shop-pinon", "Piñon Cup Café", "Shop board", "shops cafe boards"], ["community-board/#shop-bluebird", "Bluebird Café", "Shop board", "shops cafe boards"], ["community-board/#shop-juniper", "Juniper Bookshop", "Shop board", "bookshop shop board"], ["community-board/#person-book", "Juniper Readers", "Public profile · 4 posts", "postings neighbor people We open the reading room after hours for local writers and artists."], ["community-board/#person-rosa", "Rosa Vega", "Public profile · 4 posts", "postings neighbor people I play guitar and help put on shows with pay-what-you-can seats."], ["community-board/#person-clay", "Sol Ortega", "Public profile · 4 posts", "postings neighbor people I teach small classes for first-time makers. Clay and yarn are my favorites."], ["community-board/#person-sparrow", "Sparrow", "Pseudonym · 4 posts", "postings neighbor people I make props and paint scenery. I use this name on the boards I choose."], ["community-board/#person-fern", "Fern", "Pseudonym · 3 posts", "postings neighbor people I collect seeds and trade garden tips. I post under a nickname."], ["community-board/#person-luz", "Luz García", "Public profile · 3 posts", "postings neighbor people I host walks and sketch outings for people who like to take their time."], ["community-board/#flyer-0", "Moonrise Concert", "Live music · Rosa Vega", "flyer Piñon Cup patio Free Bring a sweater. Rosa and the trio will play desert songs under the string lights. The last song is a singalong."], ["community-board/#flyer-1", "The Runaway Rooster", "A play · Sparrow", "flyer Little Adobe Theatre $6 A one-act comedy about a town that oversleeps when its rooster joins the circus. Stay after the show to meet the cast."], ["community-board/#flyer-2", "Clay Class", "Workshop · Sol Ortega", "flyer Canal Street Studio $12 Pinch a little bowl out of red clay. We supply the clay, tools, and aprons. Beginners welcome."], ["community-board/#flyer-3", "The Great Tomato Swap", "Garden gathering · Unsigned", "flyer Village garden Free Bring a plant, a packet of seeds, or just a good tomato story. Take something home for your windowsill."], ["community-board/#flyer-4", "Jazz at Dusk", "Live music · Rosa Vega", "flyer Bluebird Café $5 A trumpet, a piano, and a pair of brushes. Pull up a chair for an hour of old favorites and new tunes."], ["community-board/#flyer-5", "Poetry After Hours", "Reading · Juniper Readers", "flyer Juniper reading room Free The lights stay on after closing. Bring a poem of your own or come to listen. Each reader has three minutes."], ["community-board/#flyer-6", "Lantern Walk", "Community walk · Luz García", "flyer Courtyard fountain Free Follow the paper lanterns around the plaza at an easy pace. We’ll take the level path back for warm cider."], ["community-board/#flyer-7", "Learn to Weave", "Workshop · Sol Ortega", "flyer Studio courtyard $4 Try a small loom and weave a bookmark. All the yarn is here, including a tangle the cat helped with."], ["community-board/#flyer-8", "Garden Club", "Meetup · Fern", "flyer Bluebird side room Free Bring your gardening questions. We’ll trade tips for growing herbs in a sunny window."], ["community-board/#flyer-9", "The Fox & the Fiddle", "Puppet show · Sparrow", "flyer Juniper Bookshop $3 Can a fox learn one tune before the moon comes up? A family puppet show with a live fiddle and a very patient owl."], ["community-board/#flyer-10", "Estate Sale", "Sale · Unsigned", "flyer North Hall Free entry Browse vintage wooden chairs, lamps, and kitchenware until noon. The cat in the poster stays with the family."], ["community-board/#flyer-11", "Sunday Sketch Club", "Art class · Luz García", "flyer Plaza steps Free Sketch an adobe doorway with us. Bring a pencil if you have one. We have spare paper and a few folding stools."], ["community-board/#flyer-12", "Porch songs at six", "Acoustic set · Rosa Vega", "flyer Piñon Cup patio Free Stop for three short sets of folk guitar. Bring a song request and a folding chair."], ["community-board/#flyer-13", "Bookbinding", "Beginner class · Juniper Readers", "flyer Studio courtyard $5 Learn a simple stitch. Leave with a pocket notebook you’ve made by hand. All materials included."], ["community-board/#flyer-14", "Mend a jacket", "Sewing circle · Sol Ortega", "flyer Library craft room Free Bring a favorite jacket and a patch. We have thread and a sewing machine to share."], ["community-board/#flyer-15", "Seed exchange", "Garden gathering · Fern", "flyer Garden shed Free Pick up seeds for a small garden. Please label any extra seeds you bring to share."], ["community-board/#flyer-16", "Old camera for sale", "For sale · Unsigned", "flyer Bluebird swap table $25 A well-loved film camera with a leather case. Try it out at the café’s Saturday swap table."], ["community-board/#flyer-17", "Paper flowers", "Workshop · Sparrow", "flyer Juniper reading room Free Learn to fold a paper marigold. Make one for the theater set and keep one for yourself."], ["community-board/#flyer-18", "Story hour", "Reading · Juniper Readers", "flyer Juniper Bookshop Free A story about an adventurous mouse and a chat about favorite books. Families welcome."]];
  const siteRoot=new URL('.',document.querySelector('script[src*="finder.js"]').src);
  const $=id=>document.getElementById(id);
  const mast=document.querySelector('.mast .options');
  const demo=document.querySelector('.site-return>div');
  function resetStatus(id,total,singular,plural){
    $(id+'-status').textContent=total?total+' '+(total===1?singular:plural):'No matches. Try fewer words or clear the search.';
  }
  // The home directory and each set of questions can be narrowed in place.
  const explore=document.querySelector('#explore .directory');
  if(explore){
    explore.insertAdjacentHTML('beforebegin',field('browse-pages','Search pages and demos','Try “estate sale” or “RSVP”'));
    const routes=[...explore.querySelectorAll('article'),document.querySelector('.aboutline')].map(element=>{
      const path=element.querySelector('a').getAttribute('href');
      const records=directory.filter(row=>row[0]===path||[...element.querySelectorAll('a')].some(a=>a.getAttribute('href')===row[0])||
         (path==='trust/'&&row[0].startsWith('demos/midnight/')));
      return [element,element.textContent,...records.flat()];
    });
    $('browse-pages').oninput=({target})=>{
      const q=target.value.trim();
      let n=0;
      for(const [el,...words] of routes){
        el.hidden=!matches(q,...words);
        if(!el.hidden)n++;
      }
      explore.classList.toggle('narrowed',!!q);
      if(q)resetStatus('browse-pages',n,'page','pages');
      else $('browse-pages-status').textContent='';
    };
  }
  const faq=document.querySelector('main .questions');
  if(faq){
    const rows=[...faq.querySelectorAll('details')];
    faq.querySelector('h2').insertAdjacentHTML('afterend',field('question-search','Search these questions','Search questions and answers'));
    $('question-search').oninput=({target})=>{
      const q=target.value.trim();
      for(const row of rows)row.hidden=!matches(q,row.textContent);
      if(q)resetStatus('question-search',rows.filter(row=>!row.hidden).length,'question','questions');
      else $('question-search-status').textContent='';
    };
    const revealQuestion=()=>{
      const target=$(location.hash.slice(1));
      if(!rows.includes(target))return;
      if(target.hidden)BonSearch.clear($('question-search'));
      target.open=true;
      target.scrollIntoView({block:'center'});
    };
    revealQuestion();
    window.addEventListener('hashchange',revealQuestion);
  }
  if(!mast&&!demo)return;
  const launch=document.createElement('button');
  launch.type='button';
  launch.className='bon-nav-search'+(mast?' tiny':'');
  launch.title='Search SafeNetwork';
  launch.setAttribute('aria-label','Search SafeNetwork');
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML=icon+'<span>Search</span>';
  if(mast)mast.prepend(launch);
  else demo.querySelector('.all-pages').after(launch);
  let modal;
  function showDirectory(){
    if(!modal){
      modal=document.createElement('dialog');
      modal.className='bon-directory';
      modal.setAttribute('aria-label','Search SafeNetwork');
      modal.innerHTML='<div class="bon-dir-head"><strong>Search SafeNetwork</strong>'+
        '<button type="button" class="bon-dismiss" aria-label="Close search"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
        field('site-finder','Search pages, demos and the Community Board','Try “Lab controls”, “music” or a shop')+
        '<div id="bon-hits"></div>';
      document.body.append(modal);
      const input=$('site-finder'),hits=$('bon-hits');
      const link=([path,title,desc])=>'<a href="'+escape(new URL(path,siteRoot).href)+'"><b>'+escape(title)+'</b><span>'+escape(desc)+'</span></a>';
      function render(){
        const q=input.value.trim();
        const blocks=[
          ['Pages',directory.slice(0,8)],['Practice demos',directory.slice(8)]
        ];
        if(q)blocks.push(['Shops, people and flyers',boardIndex],['Questions',questions]);
        let total=0;
        hits.innerHTML=blocks.map(([label,items])=>{
          const results=items.filter(([,title,description,terms])=>matches(q,title,description,terms));
          if(!results.length)return '';
          total+=results.length;
          return '<section><h3>'+label+'</h3>'+results.map(link).join('')+'</section>';
        }).join('');
        if(q)resetStatus('site-finder',total,'result','results');
        else $('site-finder-status').textContent='';
        hits.scrollTop=0;
      }
      input.addEventListener('input',render);
      modal.querySelector('.bon-dismiss').onclick=()=>modal.close();
      modal.addEventListener('close',()=>{input.value='';hits.replaceChildren()});
      modal.addEventListener('click',event=>{
        const a=event.target.closest('a');
        if(event.target===modal){
          const b=modal.getBoundingClientRect();
          if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close();
        }
        if(a){
          modal.close();
          if(a.pathname===location.pathname && a.hash && a.hash===location.hash){
            event.preventDefault();
            window.dispatchEvent(new Event('hashchange'));
          }
        }
      });
      input.onkeydown=event=>{
        if(event.key==='Enter'&&!event.isComposing&&input.value.trim()&&hits.querySelectorAll('a').length===1)
          hits.querySelector('a').click();
      };
      modal.addEventListener('bon-open',render);
    }
    modal.dispatchEvent(new Event('bon-open'));
    modal.showModal();
    $('site-finder').focus();
  }
  launch.onclick=showDirectory;
});
