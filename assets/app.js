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
function qualLabel(q){
  var m={'10th':T('দশম শ্ৰেণী উত্তীৰ্ণ','10th Pass'),'12th':T('দ্বাদশ শ্ৰেণী উত্তীৰ্ণ','12th Pass'),
    'graduate':T('স্নাতক','Graduate'),'any':T('যিকোনো যোগ্যতা','Any Qualification')};
  return m[q]||q||'—';
}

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
  var regionTag=p.region==='all-india'
    ?'<span class="tag region-india">🇮🇳 '+T('সমগ্ৰ ভাৰত','All India')+'</span>'
    :'<span class="tag region-assam">🦏 '+T('অসম','Assam')+'</span>';
  return '<article class="card job-card">'
    +'<div class="card-media"><img class="card-img" src="'+pre+esc(p.image)+'" alt="'
    +esc(pick(p,'tag'))+' — SakoriKhabar" width="1200" height="630" loading="lazy"></div>'
     +'<div class="chip-row">'+regionTag+'<span class="tag">'+esc(pick(p,'tag'))+'</span>'
    +'<span class="tag loc">📍 '+esc(pick(p,'location'))+'</span>'+badge
    +'<button type="button" class="save-btn'+(on?' saved':'')+'" data-save="'+esc(p.id)
    +'" aria-pressed="'+on+'" aria-label="'+esc(T('চাকৰি সংৰক্ষণ কৰক','Save this job'))
    +'"><span aria-hidden="true">🔖</span><span class="save-label">'
    +esc(on?T('সংৰক্ষিত','Saved'):T('সংৰক্ষণ কৰক','Save'))+'</span></button></div>'
    +'<h3><a href="'+pre+esc(p.url)+'">'+esc(pick(p,'title'))+'</a></h3>'
    +(p.org?'<p class="card-org">🏢 '+esc(pick(p,'org'))+'</p>':'')
    +'<p class="excerpt">'+esc(pick(p,'summary'))+'</p>'
    +'<dl class="job-meta"><div><dt>📍 '+T('স্থান','Location')+'</dt><dd>'+esc(pick(p,'location'))
    +'</dd></div><div><dt>🎓 '+T('যোগ্যতা','Qualification')+'</dt><dd>'+esc(qualLabel(p.qualification))
    +'</dd></div><div><dt>💼 '+T('পদ / ধৰণ','Posts / Type')+'</dt><dd>'+esc(pick(p,'vacancies'))
    +'</dd></div><div class="meta-last"><dt>⏰ '+T('শেষ তাৰিখ','Last Date')+'</dt><dd>'+esc(pick(p,'lastDate'))+'</dd></div></dl>'
    +((p.type==='guide'||p.type==='article')
      ?'<a class="card-cta guide-cta" href="'+pre+esc(p.url)+'">'+T('গাইড পঢ়ক','Read Guide')+' →</a></article>'
      :'<a class="card-cta" href="'+pre+esc(p.url)+'">'+T('বিৱৰণ আৰু আবেদন','Details & Apply')+' →</a></article>');
}
function emptyMsg(){return '<div class="note">'+T(
  'এই filter ত এতিয়া কোনো পোষ্ট নাই। আন filter চেষ্টা কৰক।',
  'No posts match this filter yet. Try another filter.')+'</div>';}

/* ---------- filtering ---------- */
var state={chip:'all',district:'',qual:'',category:'',region:'',q:'',shown:6};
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
    if(state.region&&(p.region||'assam')!==state.region)return false;
    if(state.q){var hay=(p.title+' '+(p.titleEn||'')+' '+p.summary+' '+(p.summaryEn||'')
      +' '+p.tag+' '+(p.tagEn||'')+' '+p.location+' '+(p.locationEn||'')
      +' '+(p.org||'')+' '+(p.orgEn||'')+' '+p.category+' '+(p.region||'')).toLowerCase();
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
    scholarship:posts.filter(function(p){return p.type==='scheme'&&/scholarship|বৃত্তি/i.test(p.title+' '+(p.tag||''));}).length,
    assam:openPosts().filter(function(p){return (p.region||'assam')==='assam';}).length,
    'all-india':openPosts().filter(function(p){return p.region==='all-india';}).length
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
    else if(kind==='assam-jobs'||kind==='all-india-jobs'){
      var region=kind==='assam-jobs'?'assam':'all-india';
      list=list.filter(function(p){return (p.region||'assam')===region
        &&(p.type==='job'||p.type==='scheme')&&isOpen(p,now);})
        .sort(function(a,b){return daysLeft(a)-daysLeft(b);}).slice(0,6);
      if(!list.length){el.innerHTML='<div class="note region-soon">'
        +(region==='all-india'
          ?T('🇮🇳 All India চাকৰি জলদি আহি আছে — SSC, Railway, Bank, Defence, UPSC ৰ যাচাই কৰা পোষ্ট প্ৰতিদিনে যোগ হ’ব।',
              '🇮🇳 All India jobs coming soon — verified SSC, Railway, Bank, Defence and UPSC posts will be added daily.')
          :T('এতিয়া কোনো live অসম চাকৰি নাই।','No live Assam jobs right now.'))
        +'</div>';refreshSavedUI();return;}
    }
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
 ['schemes','চৰকাৰী আঁচনি','Govt Schemes'],['news','খবৰ / গাইড','News / Guides'],
 ['ssc','SSC (All India)','SSC (All India)'],['railway','Railway (All India)','Railway (All India)'],
 ['bank','Bank (All India)','Bank (All India)'],['defence','Defence (All India)','Defence (All India)'],
 ['upsc','UPSC (All India)','UPSC (All India)']];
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
function livePosts(n){return n+' '+T(n===1?'টা live পোষ্ট':'live পোষ্ট',n===1?'live post':'live posts');}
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
      +esc(v)+'"><span>'+esc(T(d[1],d[2]))+'</span><b>'+livePosts(n)+'</b></button>';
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
  document.querySelectorAll('[data-region-chip]').forEach(function(b){
    var on=b.getAttribute('data-region-chip')===state.region;
    b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
  document.querySelectorAll('[data-region-count]').forEach(function(el){
    var k=el.getAttribute('data-region-count');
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
  if(params.get('region'))state.region=params.get('region');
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
    if(count)count.textContent=T(list.length+' টা চাকৰি পোৱা গ’ল',
      list.length+' jobs found');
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
      var prefs=alertPrefs();
      var list=posts.filter(function(p){var d=daysLeft(p,now);return d!==null&&d>=0&&d<=7;})
        .sort(function(a,b){var ma=matchesPrefs(a,prefs)?0:1,mb=matchesPrefs(b,prefs)?0:1;
          return ma-mb||daysLeft(a)-daysLeft(b);});
      var panel=document.createElement('div');
      panel.id='bell-panel';panel.className='bell-panel';panel.setAttribute('role','menu');
      panel.innerHTML='<h2>'+esc(T('⏳ শীঘ্ৰে শেষ হ’ব','⏳ Closing soon'))+'</h2>'
        +(list.length?list.map(function(p){var dl=deadline(p);
            return '<a class="bell-item" href="'+prefix()+esc(p.url)+'"><span>'
              +(matchesPrefs(p,prefs)?'⭐ ':'')+esc(pick(p,'title'))+'</span><b class="'+dl.cls+'">'+esc(dl.label)+'</b></a>';}).join('')
          :'<p>'+esc(T('অহা ৭ দিনত কোনো শেষ তাৰিখ নাই।','No deadlines in the next 7 days.'))+'</p>');
      if(window.innerWidth<820){
        /* Append to body so the fixed panel escapes the sticky header's
           stacking context and its z-index truly sits above everything. */
        document.body.appendChild(panel);
        panel.style.top=(btn.getBoundingClientRect().bottom+8)+'px';
      }else{
        btn.parentNode.appendChild(panel);
      }
      btn.setAttribute('aria-expanded','true');
    });
  });
  document.addEventListener('click',function(e){
    var panel=document.getElementById('bell-panel');
    if(panel&&!e.target.closest('#bell-panel')){
      panel.remove();
      document.querySelectorAll('.bell-btn').forEach(function(b){
        b.setAttribute('aria-expanded','false');});
    }
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var panel=document.getElementById('bell-panel');
    if(panel){panel.remove();
      document.querySelectorAll('.bell-btn').forEach(function(b){
        b.setAttribute('aria-expanded','false');});}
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
      var meta=document.querySelector('meta[name="theme-color"]');
      if(meta)meta.setAttribute('content',dark?'#02081a':'#ffffff');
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


/* ---------- search-first (Naukri-style structure, original) ---------- */
var RECENT_KEY='sakori-recent-searches',ALERT_KEY='sakori-alert-prefs';
function recentSearches(){try{return JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');}catch(e){return[];}}
function saveRecent(q){
  q=String(q||'').trim();if(!q)return recentSearches();
  var list=recentSearches().filter(function(x){return x.toLowerCase()!==q.toLowerCase();});
  list.unshift(q);list=list.slice(0,6);
  try{localStorage.setItem(RECENT_KEY,JSON.stringify(list));}catch(e){}
  return list;
}
function alertPrefs(){try{return JSON.parse(localStorage.getItem(ALERT_KEY)||'{}');}catch(e){return{};}}
function saveAlertPrefs(prefs){
  try{localStorage.setItem(ALERT_KEY,JSON.stringify(prefs));}catch(e){}
  return prefs;
}
function matchesPrefs(p,prefs){
  if(!prefs||(!prefs.qual&&!prefs.district))return false;
  if(prefs.qual&&!(p.qualification===prefs.qual||p.qualification==='any'))return false;
  if(prefs.district&&!(p.district===prefs.district||p.district==='all'))return false;
  return true;
}
function suggestions(q){
  q=String(q||'').trim().toLowerCase();if(q.length<2)return[];
  var seen={},out=[];
  function add(label,sub,query){
    var k=label.toLowerCase();if(seen[k]||out.length>=8)return;seen[k]=1;
    out.push({label:label,sub:sub,q:query});
  }
  posts.forEach(function(p){
    var fields=[pick(p,'title'),p.titleEn||'',pick(p,'org'),p.orgEn||'',pick(p,'tag'),p.tagEn||'',
      pick(p,'location'),p.locationEn||'',p.category];
    var hit=fields.some(function(f){return f&&f.toLowerCase().indexOf(q)>-1;});
    if(!hit)return;
    if(p.org&&(p.org.toLowerCase().indexOf(q)>-1||(p.orgEn||'').toLowerCase().indexOf(q)>-1))
      add(pick(p,'org'),T('সংস্থা','Organisation'),p.orgEn||p.org);
    add(pick(p,'title'),pick(p,'location')+' • '+pick(p,'lastDate'),pick(p,'title'));
    if(p.tag&&(p.tag.toLowerCase().indexOf(q)>-1||(p.tagEn||'').toLowerCase().indexOf(q)>-1))
      add(pick(p,'tag'),T('বিভাগ','Category'),p.tagEn||p.tag);
  });
  return out;
}
var POPULAR=[['🦏 Assam Jobs','jobs.html?region=assam'],['🇮🇳 All India Jobs','jobs.html?region=all-india'],
 ['APSC','jobs.html?q=APSC'],['Assam Police','jobs.html?q=Assam+Police'],
 ['SSC','jobs.html?cat=ssc'],['Railway','jobs.html?cat=railway'],
 ['Bank','jobs.html?cat=bank'],['UPSC','jobs.html?cat=upsc'],['Defence','jobs.html?cat=defence'],
 ['Teacher','jobs.html?cat=teacher'],['ADRE','jobs.html?q=ADRE'],
 ['Scholarship','jobs.html?filter=scholarship'],['10th Pass','jobs.html?qual=10th'],
 ['Graduate','jobs.html?qual=graduate'],['Guwahati','jobs.html?dist=kamrup']];
var CAT_TILES=[['👩‍🏫','teacher','শিক্ষক চাকৰি','Teacher Jobs','jobs.html?cat=teacher'],
 ['👮','police','অসম আৰক্ষী','Assam Police','jobs.html?cat=police'],
 ['🏥','health','স্বাস্থ্য বিভাগ','Health Jobs','jobs.html?cat=health'],
 ['🏦','bank-railway','বেংক আৰু ৰেলৱে','Bank & Railway','jobs.html?cat=bank-railway'],
 ['🏛️','apsc','APSC','APSC','jobs.html?cat=apsc'],
 ['📝','adre','ADRE','ADRE','jobs.html?cat=adre'],
 ['📋','ssc','SSC (All India)','SSC (All India)','jobs.html?cat=ssc'],
 ['🚆','railway','Railway (All India)','Railway (All India)','jobs.html?cat=railway'],
 ['🏦','bank','Bank (All India)','Bank (All India)','jobs.html?cat=bank'],
 ['🪖','defence','Defence (All India)','Defence (All India)','jobs.html?cat=defence'],
 ['🏛️','upsc','UPSC (All India)','UPSC (All India)','jobs.html?cat=upsc'],
 ['🎓','scholarship','বৃত্তি','Scholarship','jobs.html?filter=scholarship'],
 ['📊','result','ফলাফল','Results','results.html'],
 ['🪪','admit','প্ৰৱেশ পত্ৰ','Admit Card','admit-card.html']];
function tileCount(key){
  if(key==='scholarship')return chipCounts().scholarship;
  if(key==='result')return chipCounts().result;
  if(key==='admit')return chipCounts().admit;
  return countFor('category',key);
}
function orgList(){
  var map={},order=[];
  openPosts().forEach(function(p){
    if(!p.org)return;var k=p.orgEn||p.org;
    if(!map[k]){map[k]={org:p.org,orgEn:p.orgEn||p.org,n:0};order.push(map[k]);}
    map[k].n++;
  });
  return order.sort(function(a,b){return b.n-a.n;});
}
function statsData(){
  var districts={};openPosts().forEach(function(p){if(p.district&&p.district!=='all')districts[p.district]=1;});
  var cats={};posts.forEach(function(p){cats[p.category]=1;});
  return{live:openPosts().length,
    assam:openPosts().filter(function(p){return (p.region||'assam')==='assam';}).length,
    allIndia:openPosts().filter(function(p){return p.region==='all-india';}).length,
    categories:Object.keys(cats).length,
    districts:Object.keys(districts).length,total:posts.length};
}
function recommended(limit){
  limit=limit||6;
  var prefs=alertPrefs(),saved=savedIds(),recent=recentSearches();
  var savedCats={};posts.forEach(function(p){if(saved.indexOf(p.id)>-1)savedCats[p.category]=1;});
  var personalised=!!(prefs.qual||prefs.district||saved.length||recent.length);
  var scored=posts.filter(function(p){return isOpen(p)||p.trending;}).map(function(p){
    var score=0;
    if(matchesPrefs(p,prefs))score+=5;
    if(savedCats[p.category])score+=3;
    recent.forEach(function(r){
      var hay=(p.title+' '+(p.titleEn||'')+' '+(p.orgEn||'')+' '+p.category).toLowerCase();
      if(hay.indexOf(r.toLowerCase())>-1)score+=2;});
    if(p.trending)score+=1;
    var d=daysLeft(p);if(d!==null&&d>=0&&d<=7)score+=2;
    return{p:p,score:score};
  }).sort(function(a,b){return b.score-a.score
    ||((daysLeft(a.p)===null?9999:daysLeft(a.p))-(daysLeft(b.p)===null?9999:daysLeft(b.p)));});
  return{list:scored.slice(0,limit).map(function(x){return x.p;}),personalised:personalised};
}
function renderSearchFirst(){
  var pre=prefix();
  document.querySelectorAll('[data-sf="popular"]').forEach(function(el){
    el.innerHTML='<span class="popular-label">'+esc(T('জনপ্ৰিয় সন্ধান:','Popular searches:'))+'</span>'
      +POPULAR.map(function(x){return '<a class="pop-chip" href="'+pre+x[1]+'">'+esc(x[0])+'</a>';}).join('');
  });
  document.querySelectorAll('[data-sf="stats"]').forEach(function(el){
    var st=statsData();
    el.innerHTML='<div class="stat"><b>'+st.live+'</b><span>'+esc(T(st.live===1?'টা live পোষ্ট':'live পোষ্ট',st.live===1?'Live post':'Live posts'))+'</span></div>'
      +'<div class="stat"><b>'+st.assam+'</b><span>'+esc(T('🦏 অসম live পোষ্ট','🦏 Assam live posts'))+'</span></div>'
      +'<div class="stat"><b>'+st.allIndia+'</b><span>'+esc(T('🇮🇳 All India live পোষ্ট','🇮🇳 All India live posts'))+'</span></div>'
      +'<div class="stat"><b>✓</b><span>'+esc(T('চৰকাৰী অধিসূচনাৰ পৰা যাচাই কৰা','Verified from official notification'))+'</span></div>';
  });
  document.querySelectorAll('[data-sf="cat-tiles"]').forEach(function(el){
    el.innerHTML=CAT_TILES.map(function(t){
      var n=tileCount(t[1]);
      return '<a class="cat-tile" href="'+pre+t[4]+'"><span class="cat-icon" aria-hidden="true">'+t[0]
        +'</span><b>'+esc(T(t[2],t[3]))+'</b><small>'
        +(n>0?livePosts(n):esc(T('জলদি আহি আছে','Coming soon')))+'</small></a>';}).join('');
  });
  document.querySelectorAll('[data-sf="qual-tiles"]').forEach(function(el){
    el.innerHTML=QUALS.filter(function(d){return d[0]!=='any';}).map(function(d){
      return '<a class="cat-tile small" href="'+pre+'jobs.html?qual='+d[0]+'"><b>'+esc(T(d[1],d[2]))
        +'</b><small>'+livePosts(countFor('qual',d[0]))+'</small></a>';}).join('');
  });
  document.querySelectorAll('[data-sf="district-tiles"]').forEach(function(el){
    el.innerHTML=DISTRICTS.filter(function(d){return d[0]!=='all';}).map(function(d){
      return '<a class="cat-tile small" href="'+pre+'jobs.html?dist='+d[0]+'"><b>📍 '+esc(T(d[1],d[2]))
        +'</b><small>'+livePosts(countFor('district',d[0]))+'</small></a>';}).join('');
  });
  document.querySelectorAll('[data-sf="org-strip"]').forEach(function(el){
    var orgs=orgList();
    el.innerHTML=orgs.length?orgs.map(function(o){
      return '<a class="org-chip" href="'+pre+'jobs.html?q='+encodeURIComponent(o.orgEn)+'">🏢 <b>'
        +esc(en()?o.orgEn:o.org)+'</b><small>'+livePosts(o.n)+'</small></a>';}).join('')
      :emptyMsg();
  });
  document.querySelectorAll('[data-sf="recommended"]').forEach(function(el){
    var r=recommended(6);
    el.innerHTML=r.list.length?r.list.map(card).join(''):emptyMsg();
    var note=document.getElementById('rec-note');
    if(note)note.textContent=r.personalised
      ?T('আপোনাৰ সংৰক্ষিত চাকৰি, শেহতীয়া সন্ধান আৰু alert পছন্দ অনুসৰি।',
         'Based on your saved jobs, recent searches and alert preferences.')
      :T('শীঘ্ৰে শেষ হ’বলগীয়া আৰু জনপ্ৰিয় চাকৰি প্ৰথমে।',
         'Expiring soon and popular jobs first.');
  });
  var prefs=alertPrefs();
  var aq=document.getElementById('alert-qual'),ad=document.getElementById('alert-dist');
  if(aq&&prefs.qual)aq.value=prefs.qual;
  if(ad&&prefs.district)ad.value=prefs.district;
  var msg=document.getElementById('alert-msg');
  if(msg&&(prefs.qual||prefs.district))msg.textContent=T(
    '✓ আপোনাৰ পছন্দ সংৰক্ষিত আছে। মিল থকা পোষ্ট 🔔 আৰু “আপোনাৰ বাবে”ত প্ৰথমে দেখিব।',
    '✓ Your preference is saved. Matching posts appear first in 🔔 and “For you”.');
  refreshSavedUI();
}
function attachSuggest(input,onPick){
  if(!input||input.__sfSuggest)return;input.__sfSuggest=true;
  var box=document.createElement('div');
  box.className='suggest-box';box.hidden=true;box.setAttribute('role','listbox');
  input.parentNode.classList.add('suggest-wrap');
  input.parentNode.appendChild(box);
  function hide(){box.hidden=true;}
  function show(){
    var q=input.value.trim(),items=[];
    if(q.length<2){
      var rec=recentSearches();
      if(!rec.length){hide();return;}
      box.innerHTML='<p class="suggest-head">'+esc(T('শেহতীয়া সন্ধান','Recent searches'))+'</p>'
        +rec.map(function(r){return '<button type="button" class="suggest-item" data-q="'+esc(r)
          +'">🕘 <span>'+esc(r)+'</span></button>';}).join('');
    }else{
      items=suggestions(q);
      if(!items.length){hide();return;}
      box.innerHTML=items.map(function(it){
        return '<button type="button" class="suggest-item" data-q="'+esc(it.q)+'">🔍 <span>'
          +esc(it.label)+'</span><small>'+esc(it.sub)+'</small></button>';}).join('');
    }
    box.hidden=false;
    box.querySelectorAll('.suggest-item').forEach(function(b){
      b.addEventListener('mousedown',function(e){
        e.preventDefault();hide();onPick(b.getAttribute('data-q'));});
    });
  }
  input.addEventListener('input',show);
  input.addEventListener('focus',show);
  input.addEventListener('blur',function(){setTimeout(hide,150);});
  input.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});
}
function initSearchFirst(){
  var form=document.getElementById('hero-search-form');
  if(form){
    var q=document.getElementById('home-q');
    attachSuggest(q,function(v){q.value=v;form.requestSubmit?form.requestSubmit():form.submit();});
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var dist=document.getElementById('home-dist'),qual=document.getElementById('home-qual');
      var params=new URLSearchParams();
      if(q.value.trim()){params.set('q',q.value.trim());saveRecent(q.value);}
      if(dist&&dist.value)params.set('dist',dist.value);
      if(qual&&qual.value)params.set('qual',qual.value);
      location.href=prefix()+'jobs.html'+(params.toString()?'?'+params.toString():'');
    });
  }
  var jq=document.getElementById('job-search');
  if(jq){
    attachSuggest(jq,function(v){
      jq.value=v;saveRecent(v);jobsShown=9;renderJobs();renderSearchFirst();});
    jq.addEventListener('change',function(){if(jq.value.trim())saveRecent(jq.value);});
  }
  var alertForm=document.getElementById('alert-form');
  if(alertForm)alertForm.addEventListener('submit',function(e){
    e.preventDefault();
    var prefs={qual:document.getElementById('alert-qual').value,
      district:document.getElementById('alert-dist').value};
    saveAlertPrefs(prefs);
    renderSearchFirst();
    var msg=document.getElementById('alert-msg');
    if(msg)msg.textContent=T('✓ সংৰক্ষিত হ’ল! মিল থকা নতুন পোষ্ট এই device তে 🔔 আৰু “আপোনাৰ বাবে”ত প্ৰথমে দেখিব।',
      '✓ Saved! Matching new posts will appear first on this device in 🔔 and “For you”.');
  });
  var clear=document.getElementById('clear-filters');
  if(clear)clear.addEventListener('click',function(){
    state.chip='all';state.district='';state.qual='';state.category='';state.region='';state.q='';jobsShown=9;
    ['job-search','f-cat','f-qual','f-dist','f-type'].forEach(function(id){
      var el=document.getElementById(id);if(el)el.value='';});
    syncFilterUI();renderJobs();
  });
  renderSearchFirst();
}

/* ---------- init ---------- */
document.addEventListener('DOMContentLoaded',function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('nav.main');
  if(btn&&nav){
    var backdrop=document.createElement('div');
    backdrop.className='nav-backdrop';backdrop.setAttribute('aria-hidden','true');
    /* Backdrop goes on body, not inside the sticky header, so it covers
       the whole viewport (incl. bottom nav) and taps outside the drawer
       reliably reach it. Drawer stays above it via body.nav-open header
       z-index in style.css. */
    document.body.appendChild(backdrop);
    var closeBtn=document.createElement('button');
    closeBtn.type='button';closeBtn.className='nav-close';closeBtn.textContent='✕';
    closeBtn.setAttribute('aria-label',T('মেনু বন্ধ কৰক','Close menu'));
    nav.insertBefore(closeBtn,nav.firstChild);
    function setNav(open){
      nav.classList.toggle('open',open);
      backdrop.classList.toggle('show',open);
      document.body.classList.toggle('nav-open',open);
      btn.setAttribute('aria-expanded',open);
      closeBtn.setAttribute('aria-label',T('মেনু বন্ধ কৰক','Close menu'));
    }
    btn.addEventListener('click',function(){
      setNav(!nav.classList.contains('open'));});
    backdrop.addEventListener('click',function(){setNav(false);});
    backdrop.addEventListener('touchstart',function(){setNav(false);},{passive:true});
    closeBtn.addEventListener('click',function(){setNav(false);});
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){setNav(false);});});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&nav.classList.contains('open'))setNav(false);});
    window.addEventListener('resize',function(){
      if(window.innerWidth>=820&&nav.classList.contains('open'))setNav(false);});
  }
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  homeGrid=document.querySelector('[data-render="home"]');
  homeMore=document.getElementById('home-more');
  if(homeMore)homeMore.addEventListener('click',function(){state.shown+=6;renderHome();});
  document.querySelectorAll('[data-chip]').forEach(function(b){
    b.addEventListener('click',function(){
      state.chip=b.getAttribute('data-chip');state.shown=6;jobsShown=9;
      syncFilterUI();renderHome();renderJobs();
    });});
  document.querySelectorAll('[data-region-chip]').forEach(function(b){
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-region-chip');
      state.region=(state.region===v)?'':v;state.shown=6;jobsShown=9;
      syncFilterUI();renderHome();renderJobs();
      var g=homeGrid||document.getElementById('job-results');
      if(g)g.scrollIntoView({behavior:'smooth',block:'start'});
    });});
  document.querySelectorAll('[data-modal-open]').forEach(function(b){
    b.addEventListener('click',function(){openModal(b.getAttribute('data-modal-open'));});});
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-save]');if(!b)return;
    toggleSave(b.getAttribute('data-save'));
    refreshSavedUI();renderSaved();renderSearchFirst();
  });
  initTheme();initBell();heroDate();initPostPage();initSearchFirst();
  renderStatic();renderHome();initJobs();renderSaved();syncFilterUI();refreshSavedUI();
  document.addEventListener('sakori-lang-change',function(){
    heroDate();initTheme();
    var f=document.querySelector('.float-share');if(f)f.remove();
    var pd=document.querySelector('.post-deadline');if(pd)pd.remove();
    var rel=document.querySelector('.related-sec');if(rel)rel.remove();
    initPostPage();renderStatic();renderHome();renderJobs();renderSaved();renderSearchFirst();
    syncFilterUI();refreshSavedUI();
  });
});

/* exposed for tests */
window.SAKORI_TEST={parseLast:parseLast,daysLeft:daysLeft,deadline:deadline,
  applyFilters:applyFilters,state:state,chipCounts:chipCounts,countFor:countFor,card:card,
  suggestions:suggestions,recommended:recommended,orgList:orgList,statsData:statsData,
  matchesPrefs:matchesPrefs,saveRecent:saveRecent,recentSearches:recentSearches,
  saveAlertPrefs:saveAlertPrefs,alertPrefs:alertPrefs,tileCount:tileCount,qualLabel:qualLabel};
})();
