import db from './data.js?v=21';
import {CATEGORIES, PLATFORMS, esc} from './card.mjs?v=27';
const $ = id => document.getElementById(id);
const catalog = new Map(db.alternatives.map(a=>[a.id,a]));
const paid = new Map(db.apps.map(a=>[a.id,a.name]));
const key='appsolutely_free_stack_v1';
const kits=[
  ['FL Studio','gridline,lmms,synkopa'],
  ['Digital art','gimp,krita,inkscape'],
  ['Video editing','shotcut,kdenlive,blender'],
  ['CAD','freecad,openscad,librecad'],
  ['Office','libreoffice,onlyoffice']
];
const platforms = a => (a.platforms||[]).map(id=>PLATFORMS.find(p=>p.id===id)?.label||id).join(' · ');
const fields=[
 ['What it does',a=>a.summary],
 ['Platforms',platforms],
 ['Cost',a=>a.cost_label],
 ['Open source',a=>a.is_open_source?'Yes':'No'],
 ['License',a=>a.license],
 ['Strengths',a=>a.pros?.join(' · ')],
 ['Trade-offs',a=>a.cons?.join(' · ')],
 ['Switching effort',a=>a.switching_difficulty],
 ['Replaces',a=>a.replaces?.map(id=>paid.get(id)||id).join(', ')],
 ['Important limits',a=>a.warnings?.map(w=>w.text||w).join(' · ')],
 ['Last verified',a=>a.last_verified]
];
function saved(){
  try {
    const ids=JSON.parse(localStorage.getItem(key));
    return new Set(Array.isArray(ids)?ids:[]);
  } catch {return new Set();}
}
let ids=[],limit=9;
const msg=text=>$('notice').textContent=text;
function load(){
  const hash=location.hash.slice(1,500);
  ids=[...new Set(hash.split(',').filter(id=>catalog.has(id)))].slice(0,3);
  $('saved').checked=hash==='saved';
  msg(hash && !ids.length && hash!=='saved'?'No matching apps in that link. Choose a new comparison.':'');
  render();
}
function change(next,announcement){
  ids=next;
  history.replaceState(null,'',location.pathname+(ids.length?'#'+ids.join(','):''));
  msg(announcement);
  render();
}
function matrix(){
  const apps=ids.map(id=>catalog.get(id));
  const pinned=saved();
  $('builder').style.setProperty('--n',Math.max(1,ids.length));
  $('count').textContent='Your picks ('+ids.length+'/3)';
  $('clear').disabled=!ids.length;
  $('share').disabled=$('diff').disabled=ids.length<2;
  $('picks').innerHTML=apps.map(a=>`<article>
    <h3>${esc(a.name)}</h3><a href="${esc(a.website)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(a.name)}">Project ↗</a>
    <div><button data-remove="${esc(a.id)}" aria-label="Remove ${esc(a.name)}">Remove</button>
    <button data-pin="${esc(a.id)}" aria-label="Save ${esc(a.name)} to My Stack" aria-pressed="${pinned.has(a.id)}">${pinned.has(a.id)?'Saved ✓':'Save'}</button></div></article>`).join('');
  $('matrix').innerHTML=apps.length<2?'<p>'+(apps.length?'Add another app below to compare.':'Choose a starter set above or search below.')+'</p>':
    `<div class="line heads" aria-hidden="true">${apps.map(a=>`<strong>${esc(a.name)}</strong>`).join('')}</div>`+fields.map(([label,get])=>{
      if(!apps.some(get))return '';
      const values=apps.map(a=>get(a)||'Not listed');
      if($('diff').checked && new Set(values).size===1)return '';
      return `<section><h3>${label}</h3><div class="line">${values.map((v,i)=>`<p><b>${esc(apps[i].name)} · </b>${esc(v)}</p>`).join('')}</div></section>`;
    }).join('');
}
const clean=s=>String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,'');
function results(){
  const pinned=saved(), term=clean($('term').value),cat=$('category').value,platform=$('platform').value;
  const picked=ids.map(id=>catalog.get(id));
  const score=a=> (term && clean(a.name)===term?100:0) +
    (picked.some(b=>a.replaces?.some(id=>b.replaces?.includes(id)))?10:0)+
    (picked.some(b=>a.category===b.category)?2:0);
  const list=db.alternatives.filter(a=>!ids.includes(a.id)&&
    (!cat||a.category===cat||a.categories?.includes(cat))&&(!platform||a.platforms?.includes(platform))&&
    (!$('saved').checked||pinned.has(a.id))&&(!$('source').checked||a.is_open_source)&&
    (!term||[a.name,a.id,a.summary,a.license,...(a.replaces||[]).map(id=>paid.get(id)||id)].some(v=>clean(v).includes(term)))
  ).sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));
  $('matches').textContent=ids.length===3?'Three selected. Remove one to add a different app.':
    !list.length?($('saved').checked?'No other saved apps match. Uncheck My Stack to browse all apps.':'No matches. Try fewer filters.'):
    list.length+' available'+(ids.length?' · Alternatives to the same apps appear first.':'');
  $('options').innerHTML=ids.length===3?'':list.slice(0,limit).map(a=>`<article><h3>${esc(a.name)}</h3>
    <small>${esc(platforms(a))}</small><p>${esc(a.summary)}</p>
    <button data-add="${esc(a.id)}">Add ${esc(a.name)}</button></article>`).join('');
  $('more').hidden=ids.length===3||list.length<=limit;
}
function render(){matrix();results();}
function focusPicks(){
  $('count').tabIndex=-1;
  $('count').focus({preventScroll:true});
  $('builder').scrollIntoView();
}
for(const [name,values] of [['category',CATEGORIES],['platform',PLATFORMS]]){
  for(const v of values)$(name).add(new Option(v.label,v.id));
}
$('kits').innerHTML=kits.map(([name,group])=>`<button data-kit="${group}">${name}</button>`).join('');
function reset(){
  $('term').value=$('category').value=$('platform').value='';
  $('saved').checked=$('source').checked=false;
  limit=9;
}
$('filters').oninput=()=>{limit=9;results()};
$('reset').onclick=()=>{reset();results();$('term').focus()};
$('more').onclick=()=>{
  const first=limit;
  limit+=9;results();
  $('options').querySelectorAll('button')[first]?.focus();
};
$('diff').onchange=matrix;
$('clear').onclick=()=>{reset();change([],'Comparison cleared.');$('term').focus()};
$('share').onclick=async()=>{
  const url=location.origin+location.pathname+'#'+ids.join(',');
  try {await navigator.clipboard.writeText(url);msg('Link copied. It contains only the selected app IDs.');}
  catch {prompt('Copy your comparison link',url);}
};
$('content').addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const {kit,add,remove,pin}=btn.dataset;
  if(kit){
    reset();change(kit.split(',').filter(id=>catalog.has(id)),'Starter set loaded.');focusPicks();
  } else if(add&&catalog.has(add)&&!ids.includes(add)&&ids.length<3){
    $('term').value='';limit=9;
    change([...ids,add],catalog.get(add).name+' added.');focusPicks();
  } else if(remove){
    change(ids.filter(id=>id!==remove),'App removed.');$('term').focus();
  } else if(pin){
    const pinned=saved();
    if(pinned.has(pin))pinned.delete(pin);else pinned.add(pin);
    try {localStorage.setItem(key,JSON.stringify([...pinned]));}
    catch {msg('Storage unavailable. Copy a comparison link to keep these picks.');return;}
    btn.setAttribute('aria-pressed',String(pinned.has(pin)));
    btn.textContent=pinned.has(pin)?'Saved ✓':'Save';
    msg(pinned.has(pin)?'Saved to My Stack.':'Removed from My Stack.');
    results();
  }
});
window.addEventListener('hashchange',load);
window.addEventListener('pageshow',e=>{if(e.persisted) render()});
window.addEventListener('storage',e=>{if(e.key===key||!e.key)render()});
load();

// Reveal the sticky labels only once the original names leave the viewport.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    $('matrix').classList.toggle('pastNames',entry.boundingClientRect.bottom<110);
  },{rootMargin:'-108px 0px 0px 0px'}).observe($('picks'));
}
