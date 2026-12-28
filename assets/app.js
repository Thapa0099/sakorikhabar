
document.addEventListener('DOMContentLoaded',function(){
 var btn=document.querySelector('.menu-btn'),nav=document.querySelector('nav.main');
 if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);});}
 var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
 var posts=window.SAKORI_POSTS||[];
 function prefix(){var p=location.pathname;return (p.indexOf('/categories/')>-1||p.indexOf('/guides/')>-1||p.indexOf('/templates/')>-1)?'../':(p.indexOf('/authors/')>-1?'../../':'');}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function card(p){var pre=prefix();return '<article class="card'+(p.type==='example'?' sample':'')+'"><img class="card-img" src="'+pre+esc(p.image)+'" alt="'+esc(p.tag)+' — SakoriKhabar" width="1200" height="630" loading="lazy"><span class="tag'+(p.type==='example'?' red':'')+'">'+esc(p.tag)+'</span><h3><a href="'+pre+esc(p.url)+'">'+esc(p.title)+'</a></h3><p>'+esc(p.summary)+'</p><dl class="job-meta"><div><dt>স্থান</dt><dd>'+esc(p.location)+'</dd></div><div><dt>পদ / ধৰণ</dt><dd>'+esc(p.vacancies)+'</dd></div><div><dt>শেষ তাৰিখ</dt><dd>'+esc(p.lastDate)+'</dd></div></dl><p class="meta">Verified by Vicky • '+esc(p.date)+'</p></article>';}
 document.querySelectorAll('[data-render]').forEach(function(el){
   var kind=el.getAttribute('data-render'),list=posts.slice();
   if(kind==='trending')list=list.filter(function(p){return p.trending;});
   else if(kind==='latest-jobs')list=list.filter(function(p){return p.type==='guide'||p.type==='example';});
   else if(kind==='news')list=list.filter(function(p){return p.type==='article';});
   else if(kind==='guides')list=list.filter(function(p){return p.type==='guide'||p.type==='article';});
   else if(kind==='jobs')list=list;
   if(list.length)el.innerHTML=list.map(card).join('');
 });
 var q=document.getElementById('job-search');
 if(q){
  var cat=document.getElementById('f-cat'),qual=document.getElementById('f-qual'),dist=document.getElementById('f-dist'),type=document.getElementById('f-type'),sort=document.getElementById('f-sort');
  var box=document.getElementById('job-results'),count=document.getElementById('job-count'),empty=document.getElementById('job-empty');
  function run(){
   var s=q.value.toLowerCase().trim();
   var list=posts.filter(function(p){
     var hay=(p.title+' '+p.summary+' '+p.tag+' '+p.location).toLowerCase();
     return (!s||hay.indexOf(s)>-1)&&(!cat.value||p.category===cat.value)&&(!qual.value||p.qualification===qual.value||p.qualification==='any')&&(!dist.value||p.district===dist.value||p.district==='all')&&(!type.value||p.type===type.value);
   });
   if(sort&&sort.value==='title')list.sort(function(a,b){return a.title.localeCompare(b.title);});
   else list.sort(function(a,b){return String(b.date).localeCompare(String(a.date));});
   box.innerHTML=list.map(card).join('');
   if(count)count.textContent=list.length+' টা পোষ্ট / গাইড দেখুওৱা হৈছে';
   if(empty)empty.style.display=list.length?'none':'block';
  }
  [q,cat,qual,dist,type,sort].forEach(function(el){if(el){el.addEventListener('input',run);el.addEventListener('change',run);}});run();
 }
});
