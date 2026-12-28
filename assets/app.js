/* SakoriKhabar portal engine: cards, deadline badges, filters, modal,
   saved jobs, dark mode, closing-soon bell, load more, related jobs. */
(function(){
'use strict';
var posts=window.SAKORI_POSTS||[];
function lang(){return (window.SAKORI_LANG&&window.SAKORI_LANG())||'as';}
function en(){return lang()==='en';}
function T(as,enT){return en()?enT:as;}
function prefix(){var p=location.pathname;
  if(p.indexOf('/authors/')>-1)return '../../';
  if(/\/(categories|guides|templates|jobs|schemes)\//.test(p))return '../';
  return '';}
function esc(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function pick(p,f){return en()?(p[f+'En']||p[f]):p[f];}

/* ---------- dates / deadline ---------- */
var MONTHS={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function parseLast(p){
  if(!p||!p.lastDate)return null;
  var m=String(p.lastDate).match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
  if(!m)return null;
  var mo=MONTHS[m[2].toLowerCase()]; if(mo===undefined)return null;
  return new Date(+m[3],mo,+m[1],23,59,59);
}
function daysLeft(p,now){
  var d=parseLast(p); if(!d)return null;
  now=now||new Date();
  var a=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var b=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  return Math.round((b-a)/86400000);
}
function isOpen(p,now){var d=daysLeft(p,now);return d!==null&&d>=0;}
function deadline(p,now){
  var d=daysLeft(p,now); if(d===null)return null;
  if(d<0)return{cls:'closed',label:T('আবেদন বন্ধ','Applications closed')};
  if(d===0)return{cls:'urgent',label:T('আজিয়েই শেষ দিন!','Closes today!')};
  if(d===1)return{cls:'urgent',label:T('কাইলৈ শেষ','Closes tomorrow')};
  if(d<=7)return{cls:'soon',label:T(d+' দিনত শেষ','Closes in '+d+' days')};
  return{cls:'open',label:T(d+' দিন বাকী',d+' days left')};
}

/* ---------- saved jobs ---------- */
var SAVE_KEY='sakori-saved';
function savedIds(){try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'[]');}catch(e){return[];}}
function isSaved(id){return savedIds().indexOf(id)>-1;}
function toggleSave(id){
  var ids=savedIds(),i=ids.indexOf(id);
  if(i>-1)ids.splice(i,1);else ids.push(id);
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(ids));}catch(e){}
  return ids;
}
function refreshSavedUI(){
  var n=savedIds().length;
  document.querySelectorAll('.saved-count').forEach(function(el){
    el.textContent=n; el.hidden=n===0;});
  document.querySelectorAll('[data-save]').forEach(function(b){
    var on=isSaved(b.getAttribute('data-save'));
    b.classList.toggle('saved',on);
    b.setAttribute('aria-pressed',on);
    var lbl=b.querySelector('.save-label');
    if(lbl)lbl.textContent=on?T('সংৰক্ষিত','Saved'):T('সংৰক্ষণ কৰক','Save');
    b.setAttribute('aria-label',(on?T('সংৰক্ষিতৰ পৰা আঁতৰাওক','Remove from saved')
      :T('চাকৰি সংৰক্ষণ কৰক','Save this job')));
  });
}

/* ---------- cards ---------- */
function card(p){
  var pre=prefix(),dl=deadline(p),on=isSaved(p.id);
  var badge=dl?'<span class="deadline-badge '+dl.cls+'">'+esc(dl.label)+'</span>':'';
  return '<article class="card job-card">'
    +'<div class="card-media"><img class="card-img" src="'+pre+esc(p.image)+'" alt="'
    +esc(pick(p,'tag'))+' — SakoriKhabar" width="1200" height="630" loading="lazy"></div>'
    +'<div class="chip-row"><span class="tag">'+esc(pick(p,'tag'))+'</span>'
    +'<span class="tag loc">📍 '+esc(pick(p,'location'))+'</span>'+badge
    +'<button type="button" class="save-btn'+(on?' saved':'')+'" data-save="'+esc(p.id)
    +'" aria-pressed="'+on+'" aria-label="'+esc(T('চাকৰি সংৰক্ষণ কৰক','Save this job'))
    +'"><span aria-hidden="true">🔖</span><span class="save-label">'
    +esc(on?T('সংৰক্ষিত','Saved'):T('সংৰক্ষণ কৰক','Save'))+'</span></button></div>'
    +'<h3><a href="'+pre+esc(p.url)+'">'+esc(pick(p,'title'))+'</a></h3>'
    +'<p class="excerpt">'+esc(pick(p,'summary'))+'</p>'
    +'<dl class="job-meta"><div><dt>'+T('পদ / ধৰণ','Posts / Type')+'</dt><dd>'+esc(pick(p,'vacancies'))
    +'</dd></div><div><dt>'+T('শেষ তাৰিখ','Last Date')+'</dt><dd>'+esc(pick(p,'lastDate'))+'</dd></div></dl>'
    +'<p class="card-foot"><a class="details-link" href="'+pre+esc(p.url)+'">'
    +T('সম্পূৰ্ণ তথ্য চাওক','View full details')+' →</a>'
    +'<span class="meta">Verified by Vicky</span></p></article>';
}
function emptyMsg(){return '<div class="note">'+T(
  'এই filter ত এতিয়া কোনো পোষ্ট নাই। আন filter চেষ্টা কৰক।',
  'No posts match this filter yet. Try another filter.')+'</div>';}

/* ---------- filtering ---------- */
var state={chip:'all',district:'',qual:'',category:'',q:'',shown:6};
function openPosts(){return posts.filter(function(p){return isOpen(p);});}
function applyFilters(list){
  var now=new Date();
  return list.filter(function(p){
    if(state.chip==='hot'&&!(p.trending&&isOpen(p,now)))return false;
    if(state.chip==='expiring'&&!isOpen(p,now))return false;
    if(state.chip==='job'&&p.type!=='job')return false;
    if(state.chip==='result'&&p.type!=='result')return false;
    if(state.chip==='admit'&&p.type!=='admit')return false;
    if(state.chip==='scheme'&&p.type!=='scheme')return false;
    if(state.chip==='scholarship'&&!(p.type==='scheme'&&/scholarship|বৃত্তি/i.test(p.title+' '+(p.tag||''))))return false;
    if(state.district&&!(p.district===state.district||p.district==='all'))return false;
    if(state.qual&&!(p.qualification===state.qual||p.qualification==='any'))return false;
    if(state.category&&p.category!==state.category)return false;
    if(state.q){var hay=(p.title+' '+(p.titleEn||'')+' '+p.summary+' '+(p.summaryEn||'')
      +' '+p.tag+' '+p.location+' '+(p.locationEn||'')).toLowerCase();
      if(hay.indexOf(state.q.toLowerCase())<0)return false;}
    return true;
  });
}
function sortList(list){
  if(state.chip==='expiring')return list.sort(function(a,b){return daysLeft(a)-daysLeft(b);});
  return list.sort(function(a,b){return String(b.date).localeCompare(String(a.date));});
}
function chipCounts(){
  var now=new Date();
  return{
    all:posts.length,
    hot:posts.filter(function(p){return p.trending&&isOpen(p,now);}).length,
    expiring:openPosts().length,
    latest:posts.length,
    job:posts.filter(function(p){return p.type==='job';}).length,
    result:posts.filter(function(p){return p.type==='result';}).length,
    admit:posts.filter(function(p){return p.type==='admit';}).length,
    scheme:posts.filter(function(p){return p.type==='scheme';}).length,
    scholarship:posts.filter(function(p){return p.type==='scheme'&&/scholarship|বৃত্তি/i.test(p.title+' '+(p.tag||''));}).length
  };
}

/* ---------- render targets ---------- */
var homeGrid=null,homeMore=null;
function renderHome(){
  if(!homeGrid)return;
  var list=sortList(applyFilters(posts.slice()));
  var page=list.slice(0,state.shown);
  homeGrid.innerHTML=page.length?page.map(card).join(''):emptyMsg();
  if(homeMore)homeMore.hidden=list.length<=state.shown;
  var c=document.getElementById('home-count');
  if(c)c.textContent=T(list.length+' টা পোষ্ট দেখুওৱা হৈছে',list.length+' posts shown');
  refreshSavedUI();
}
function renderStatic(){
  document.querySelectorAll('[data-render]').forEach(function(el){
    var kind=el.getAttribute('data-render');
    if(kind==='jobs'||kind==='home'||kind==='saved')return;
    var list=posts.slice(),now=new Date();
    if(kind==='trending')list=list.filter(function(p){return p.trending;});
    else if(kind==='expiring')list=list.filter(function(p){return isOpen(p,now);})
      .sort(function(a,b){return daysLeft(a)-daysLeft(b);});
    else if(kind==='latest-jobs')list=list.filter(function(p){
      return p.type==='job'||p.type==='scheme'||p.type==='guide';});
    else if(kind==='news')list=list.filter(function(p){return p.type==='article';});
    else if(kind==='guides')list=list.filter(function(p){
      return p.type==='guide'||p.type==='article';});
    else if(kind==='related'){
      var cur=currentPost();
      list=list.filter(function(p){return !cur||p.id!==cur.id;})
        .sort(function(a,b){
          var sa=(cur&&a.category===cur.category?2:0)+(isOpen(a,now)?1:0);
          var sb=(cur&&b.category===cur.category?2:0)+(isOpen(b,now)?1:0);
          return sb-sa;}).slice(0,3);
    }
    el.innerHTML=list.length?list.map(card).join(''):emptyMsg();
  });
  refreshSavedUI();
}
function currentPost(){
  var path=location.pathname;
  for(var i=0;i<posts.length;i++){if(path.endsWith('/'+posts[i].url))return posts[i];}
  return null;
}

/* ---------- modal ---------- */
var DISTRICTS=[['kamrup','কামৰূপ / গুৱাহাটী','Kamrup / Guwahati'],['golaghat','গোলাঘাট','Golaghat'],
 ['kokrajhar','কোকৰাঝাৰ','Kokrajhar'],['karbi-anglong','কাৰ্বি আংলং','Karbi Anglong'],
 ['dibrugarh','ডিব্ৰুগড়','Dibrugarh'],['silchar','শিলচৰ','Silchar'],['nagaon','নগাঁও','Nagaon'],
 ['jorhat','যোৰহাট','Jorhat'],['all','সমগ্ৰ অসম','All Assam']];
var QUALS=[['10th','দশম শ্ৰেণী উত্তীৰ্ণ','10th Pass'],['12th','দ্বাদশ শ্ৰেণী উত্তীৰ্ণ','12th Pass'],
 ['graduate','স্নাতক','Graduate'],['any','যিকোনো যোগ্যতা','Any Qualification']];
var CATS=[['apsc','APSC','APSC'],['adre','ADRE','ADRE'],['police','অসম আৰক্ষী','Assam Police'],
 ['teacher','শিক্ষক','Teacher'],['health','স্বাস্থ্য','Health'],['bank-railway','বেংক আৰু ৰেলৱে','Bank & Railway'],
 ['schemes','চৰকাৰী আঁচনি','Govt Schemes'],['news','খবৰ / গাইড','News / Guides']];
/* Modal counts = live (open) posts only: guides/articles have no last
   date and expired posts are closed, so neither inflates the numbers.
   'All Assam' / 'Any qualification' count every live post and act as
   clear-filter tiles; a district/qualification count includes statewide
   ('all') / any-qualification live posts, matching the filter itself. */
function countFor(kind,val){
  return posts.filter(function(p){
    if(!isOpen(p))return false;
    if(kind==='district')return val==='all'||p.district===val||p.district==='all';
    if(kind==='qual')return val==='any'||p.qualification===val||p.qualification==='any';
    return p.category===val;
  }).length;
}
function openModal(kind){
  closeModal();
  var data=kind==='district'?DISTRICTS:kind==='qual'?QUALS:CATS;
  var title=kind==='district'?T('জিলা বাছনি কৰক','Choose a district')
    :kind==='qual'?T('যোগ্যতা বাছনি কৰক','Choose qualification')
    :T('বিভাগ বাছনি কৰক','Choose a category');
  var tiles=data.map(function(d){
    var n=countFor(kind,d[0]);
    var v=(kind==='district'&&d[0]==='all')||(kind==='qual'&&d[0]==='any')?'':d[0];
    return '<button type="button" class="modal-tile" data-modal-kind="'+kind+'" data-modal-val="'
      +esc(v)+'"><span>'+esc(T(d[1],d[2]))+'</span><b>'+n+' '+T('live পোষ্ট','live posts')+'</b></button>';
  }).join('');
  var wrap=document.createElement('div');
  wrap.className='modal-backdrop';wrap.id='sakori-modal';
  wrap.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'
    +'<div class="modal-head"><h2>'+esc(title)+'</h2>'
    +'<button type="button" class="modal-close" aria-label="'+esc(T('বন্ধ কৰক','Close'))+'">✕</button></div>'
    +'<input type="search" class="modal-search" placeholder="'+esc(T('বিচাৰক…','Search…'))
    +'" aria-label="'+esc(T('বিচাৰক','Search'))+'">'
    +'<p class="modal-note">'+esc(T('সংখ্যাবোৰ কেৱল live (খোলা) পোষ্টৰ; গাইড গণনা কৰা নহয়।',
      'Counts show live (open) posts only; guides are not counted.'))+'</p>'
    +'<div class="modal-grid">'+tiles+'</div>'
    +'<button type="button" class="modal-clear" data-modal-kind="'+kind+'" data-modal-val="">'
    +esc(T('সকলো দেখুৱাওক (filter আঁতৰাওক)','Show all (clear filter)'))+'</button></div>';
  document.body.appendChild(wrap);
  document.body.classList.add('modal-open');
  var search=wrap.querySelector('.modal-search');
  search.addEventListener('input',function(){
    var s=search.value.toLowerCase();
    wrap.querySelectorAll('.modal-tile').forEach(function(t){
      t.hidden=t.textContent.toLowerCase().indexOf(s)<0;});
  });
  wrap.addEventListener('click',function(e){
    if(e.target===wrap||e.target.closest('.modal-close')){closeModal();return;}
    var b=e.target.closest('[data-modal-val]');if(!b)return;
    var k=b.getAttribute('data-modal-kind'),v=b.getAttribute('data-modal-val');
    state[k]=v;state.shown=6;var sel=document.getElementById(k==='district'?'f-dist':k==='qual'?'f-qual':'f-cat');if(sel){var has=[].some.call(sel.options,function(o){return o.value===v;});sel.value=has?v:'';}closeModal();syncFilterUI();renderHome();renderJobs();
    var g=homeGrid||document.getElementById('job-results');
    if(g)g.scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.addEventListener('keydown',escClose);
  search.focus();
}
function escClose(e){if(e.key==='Escape')closeModal();}
function closeModal(){
  var m=document.getElementById('sakori-modal');
  if(m)m.remove();
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown',escClose);
}
function syncFilterUI(){
  document.querySelectorAll('[data-chip]').forEach(function(b){
    var on=b.getAttribute('data-chip')===state.chip;
    b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
  var labels={district:T('সকলো জিলা','All districts'),qual:T('যিকোনো যোগ্যতা','Any qualification'),
    category:T('অধিক বিভাগ','More categories')};
  var sets={district:DISTRICTS,qual:QUALS,category:CATS};
  ['district','qual','category'].forEach(function(k){
    document.querySelectorAll('[data-modal-open="'+k+'"]').forEach(function(b){
      var v=state[k],lbl=labels[k];
      if(v){var f=sets[k].filter(function(d){return d[0]===v;})[0];
        if(f)lbl=T(f[1],f[2]);}
      var s=b.querySelector('.pill-label');if(s)s.textContent=lbl;
      b.classList.toggle('active',!!v);
    });
  });
  var counts=chipCounts();
  document.querySelectorAll('[data-chip-count]').forEach(function(el){
    var k=el.getAttribute('data-chip-count');
    if(counts[k]!==undefined)el.textContent=counts[k];});
}

/* ---------- jobs page ---------- */
var jobsShown=9,runJobs=null;
function renderJobs(){if(runJobs)runJobs();}
function initJobs(){
  var q=document.getElementById('job-search');if(!q)return;
  var cat=document.getElementById('f-cat'),qual=document.getElementById('f-qual'),
      dist=document.getElementById('f-dist'),type=document.getElementById('f-type'),
      sort=document.getElementById('f-sort'),box=document.getElementById('job-results'),
      count=document.getElementById('job-count'),empty=document.getElementById('job-empty'),
      more=document.getElementById('jobs-more');
  var params=new URLSearchParams(location.search);
  if(params.get('q'))q.value=params.get('q');
  if(params.get('cat')&&cat)cat.value=params.get('cat');
  if(params.get('qual')&&qual)qual.value=params.get('qual');
  if(params.get('dist')&&dist)dist.value=params.get('dist');
  if(params.get('type')&&type)type.value=params.get('type');
  if(params.get('filter'))state.chip=params.get('filter');
  runJobs=function(){
    state.q=q.value.trim();state.category=cat?cat.value:'';
    state.qual=qual?qual.value:'';state.district=dist?dist.value:'';
    var list=applyFilters(posts.slice());
    if(type&&type.value)list=list.filter(function(p){return p.type===type.value;});
    if(sort&&sort.value==='title')list.sort(function(a,b){
      return pick(a,'title').localeCompare(pick(b,'title'));});
    else if(sort&&sort.value==='closing')list.sort(function(a,b){
      var da=daysLeft(a),db=daysLeft(b);
      return (da===null?9999:da)-(db===null?9999:db);});
    else sortList(list);
    var page=list.slice(0,jobsShown);
    box.innerHTML=page.map(card).join('');
    if(count)count.textContent=T(list.length+' টা পোষ্ট / গাইড দেখুওৱা হৈছে',
      list.length+' posts / guides shown');
    if(empty)empty.style.display=list.length?'none':'block';
    if(more)more.hidden=list.length<=jobsShown;
    syncFilterUI();refreshSavedUI();
  };
  [q,cat,qual,dist,type,sort].forEach(function(el){
    if(el){el.addEventListener('input',function(){jobsShown=9;runJobs();});
           el.addEventListener('change',function(){jobsShown=9;runJobs();});}});
  if(more)more.addEventListener('click',function(){jobsShown+=9;runJobs();});
  runJobs();
}

/* ---------- saved page ---------- */
function renderSaved(){
  var box=document.querySelector('[data-render="saved"]');if(!box)return;
  var ids=savedIds();
  var list=posts.filter(function(p){return ids.indexOf(p.id)>-1;});
  box.innerHTML=list.length?list.map(card).join('')
    :'<div class="note">'+T('এতিয়ালৈকে একো সংৰক্ষণ কৰা নাই। যিকোনো চাকৰি card ত 🔖 Save টিপক।',
      'Nothing saved yet. Tap 🔖 Save on any job card.')+'</div>';
  refreshSavedUI();
}

/* ---------- hero date (Assamese weekday + Bhaskarabda year) ---------- */
function heroDate(){
  var el=document.getElementById('hero-date');if(!el)return;
  var now=new Date();
  var daysAs=['দেওবাৰ','সোমবাৰ','মঙ্গলবাৰ','বুধবাৰ','বৃহস্পতিবাৰ','শুক্ৰবাৰ','শনিবাৰ'];
  var daysEn=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  /* Bhaskarabda year begins mid-April (Bohag Bihu, ~14/15 Apr):
     year = Gregorian - 593 after that, - 594 before. */
  var afterNewYear=(now.getMonth()>3)||(now.getMonth()===3&&now.getDate()>=15);
  var bhaskarabda=now.getFullYear()-(afterNewYear?593:594);
  var dateStr=now.getDate()+' '+months[now.getMonth()]+' '+now.getFullYear();
  el.textContent=en()
    ? daysEn[now.getDay()]+', '+dateStr+' • '+bhaskarabda+' Bhaskarabda'
    : daysAs[now.getDay()]+', '+dateStr+' • '+bhaskarabda+' ভাস্কৰাব্দ';
}

/* ---------- bell: closing soon dropdown ---------- */
function initBell(){
  document.querySelectorAll('.bell-btn').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var old=document.getElementById('bell-panel');
      if(old){old.remove();btn.setAttribute('aria-expanded','false');return;}
      var now=new Date();
      var list=posts.filter(function(p){var d=daysLeft(p,now);return d!==null&&d>=0&&d<=7;})
        .sort(function(a,b){return daysLeft(a)-daysLeft(b);});
      var panel=document.createElement('div');
      panel.id='bell-panel';panel.className='bell-panel';panel.setAttribute('role','menu');
      panel.innerHTML='<h2>'+esc(T('⏳ শীঘ্ৰে শেষ হ’ব','⏳ Closing soon'))+'</h2>'
        +(list.length?list.map(function(p){var dl=deadline(p);
            return '<a class="bell-item" href="'+prefix()+esc(p.url)+'"><span>'
              +esc(pick(p,'title'))+'</span><b class="'+dl.cls+'">'+esc(dl.label)+'</b></a>';}).join('')
          :'<p>'+esc(T('অহা ৭ দিনত কোনো শেষ তাৰিখ নাই।','No deadlines in the next 7 days.'))+'</p>');
      btn.parentNode.appendChild(panel);
      btn.setAttribute('aria-expanded','true');
    });
  });
  document.addEventListener('click',function(e){
    var panel=document.getElementById('bell-panel');
    if(panel&&!e.target.closest('#bell-panel'))panel.remove();
  });
  var n=posts.filter(function(p){var d=daysLeft(p);return d!==null&&d>=0&&d<=7;}).length;
  document.querySelectorAll('.bell-count').forEach(function(el){
    el.textContent=n;el.hidden=n===0;});
}

/* ---------- dark mode ---------- */
function initTheme(){
  document.querySelectorAll('.theme-btn').forEach(function(btn){
    function paint(){
      var dark=document.documentElement.getAttribute('data-theme')==='dark';
      btn.textContent=dark?'☀️':'🌙';
      btn.setAttribute('aria-label',dark?T('Light mode','Light mode'):T('Dark mode','Dark mode'));
      btn.setAttribute('aria-pressed',dark);
    }
    btn.addEventListener('click',function(){
      var dark=document.documentElement.getAttribute('data-theme')==='dark';
      if(dark)document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme','dark');
      try{localStorage.setItem('sakori-theme',dark?'light':'dark');}catch(e){}
      paint();
    });
    paint();
  });
}

/* ---------- job post page extras ---------- */
function initPostPage(){
  var p=currentPost();if(!p)return;
  var article=document.querySelector('.article');if(!article)return;
  var dl=deadline(p);
  if(dl&&!article.querySelector('.post-deadline')){
    var b=document.createElement('p');
    b.className='post-deadline '+dl.cls;
    b.innerHTML='⏳ <strong>'+esc(dl.label)+'</strong> • '
      +esc(T('শেষ তাৰিখ','Last date'))+': '+esc(pick(p,'lastDate'));
    var img=article.querySelector('img.card-img');
    if(img&&img.nextSibling)article.insertBefore(b,img.nextSibling);
    else article.insertBefore(b,article.firstChild);
  }
  if(!document.querySelector('.float-share')){
    var url=encodeURIComponent('https://sakorikhabar.in/'+p.url);
    var text=encodeURIComponent(pick(p,'title')+' — SakoriKhabar');
    var f=document.createElement('div');
    f.className='float-share';
    f.innerHTML='<a class="float-wa" target="_blank" rel="noopener" href="https://wa.me/?text='
      +text+'%0A'+url+'" aria-label="'+esc(T('WhatsApp ত share কৰক','Share on WhatsApp'))
      +'">💬 <span>'+esc(T('Share কৰক','Share'))+'</span></a>'
      +'<button type="button" class="float-save'+(isSaved(p.id)?' saved':'')
      +'" data-save="'+esc(p.id)+'" aria-pressed="'+isSaved(p.id)+'">🔖 <span class="save-label">'
      +esc(isSaved(p.id)?T('সংৰক্ষিত','Saved'):T('সংৰক্ষণ কৰক','Save'))+'</span></button>';
    document.body.appendChild(f);
  }
  if(!article.querySelector('[data-render="related"]')){
    var sec=document.createElement('section');
    sec.className='related-sec';
    sec.innerHTML='<h2>'+esc(T('সম্পৰ্কীয় চাকৰি আৰু গাইড','Related jobs and guides'))
      +'</h2><div class="grid c3" data-render="related"></div>';
    article.appendChild(sec);
  }
}

/* ---------- init ---------- */
document.addEventListener('DOMContentLoaded',function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('nav.main');
  if(btn&&nav){btn.addEventListener('click',function(){
    var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);});}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  homeGrid=document.querySelector('[data-render="home"]');
  homeMore=document.getElementById('home-more');
  if(homeMore)homeMore.addEventListener('click',function(){state.shown+=6;renderHome();});
  document.querySelectorAll('[data-chip]').forEach(function(b){
    b.addEventListener('click',function(){
      state.chip=b.getAttribute('data-chip');state.shown=6;jobsShown=9;
      syncFilterUI();renderHome();renderJobs();
    });});
  document.querySelectorAll('[data-modal-open]').forEach(function(b){
    b.addEventListener('click',function(){openModal(b.getAttribute('data-modal-open'));});});
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-save]');if(!b)return;
    toggleSave(b.getAttribute('data-save'));
    refreshSavedUI();renderSaved();
  });
  initTheme();initBell();heroDate();initPostPage();
  renderStatic();renderHome();initJobs();renderSaved();syncFilterUI();refreshSavedUI();
  document.addEventListener('sakori-lang-change',function(){
    heroDate();initTheme();
    var f=document.querySelector('.float-share');if(f)f.remove();
    var pd=document.querySelector('.post-deadline');if(pd)pd.remove();
    var rel=document.querySelector('.related-sec');if(rel)rel.remove();
    initPostPage();renderStatic();renderHome();renderJobs();renderSaved();
    syncFilterUI();refreshSavedUI();
  });
});

/* exposed for tests */
window.SAKORI_TEST={parseLast:parseLast,daysLeft:daysLeft,deadline:deadline,
  applyFilters:applyFilters,state:state,chipCounts:chipCounts,countFor:countFor,card:card};
})();
