import db from './data.js?v=21';
import { CATEGORIES, PLATFORMS, esc } from './card.mjs';
const [query,category,platform,reset] = document.querySelector('.controls').children;
const names = Object.fromEntries(db.apps.map(a=>[a.id,[a.name,...(a.aliases||[])].join(' ')]));
const projects = db.alternatives.filter(a=>a.is_open_source);
for(const [select,list] of [[category,CATEGORIES],[platform,PLATFORMS]]) {
  for(const {id,label} of list) select.add(new Option(label,id));
}
const clean = s=>s.toLowerCase().replace(/[\s_-]+/g,'');
function render(){
  const matches = projects.filter(a=>
    (!category.value || a.category===category.value || a.categories?.includes(category.value)) &&
    (!platform.value || a.platforms?.includes(platform.value)) &&
    clean([a.name,a.summary,a.license,...(a.replaces||[]).map(id=>names[id])].join('|')).includes(clean(query.value))
  );
  document.querySelector('output').textContent = matches.length ? matches.length+' of '+projects.length+' projects' : 'No matches. Reset the filters or try another name.';
  document.querySelector('.cards').innerHTML = matches.map(a=>`
    <article><small>${esc(a.license || 'Open source')}</small>
    <h2>${esc(a.name)}</h2>
    <p>${esc(a.summary)}</p>
    ${a.replaces?.includes('fl-studio') && a.cons?.length ? '<div class="note">'+esc(a.cons[0])+'</div>':''}
    <p>${esc((a.platforms||[]).map(id=>PLATFORMS.find(p=>p.id===id)?.label||id).join(' · '))}</p>
    <div class="links"><a href="${esc(a.website)}">${a.repo?.url===a.website?'Source':'Project'} ↗</a>
    ${a.repo?.url && a.repo.url!==a.website?'<a href="'+esc(a.repo.url)+'">Source ↗</a>':''}
    <a href="/compare.html#${encodeURIComponent(a.id)}">Compare</a>
    <a href="/?q=${encodeURIComponent(a.name)}">Details</a></div></article>`).join('');
}
query.oninput = category.onchange = platform.onchange = render;
reset.onclick=()=>{query.value=category.value=platform.value='';render();query.focus()};
render();
