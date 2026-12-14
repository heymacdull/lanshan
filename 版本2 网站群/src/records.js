// VSB renders ordinary HTML. Read both the sample and the component output
// here. Never evaluate CMS text as script or use a site-specific asset root.
const $ = selector=>document.querySelector(selector);
const $$ = selector=>Array.from(document.querySelectorAll(selector));
const encode = value=>String(value??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
function field(node,selector){
  return node.querySelector(selector)?.textContent.trim()||'';
}
function tags(node){
  return field(node,'.ls-tech').split(/\s+\/\s+|[，,、|]/).map(t=>t.trim()).filter(Boolean);
}
function readUrl(node,attr){
  const value=node?.getAttribute(attr)?.trim();
  if(!value || value==='#')return '';
  try{
    const resolved=new URL(value,document.baseURI);
    if(['https:','http:'].includes(resolved.protocol) ||
      (location.protocol==='file:' && resolved.protocol==='file:'))return resolved.href;
  }catch{}
  return '';
}
const teamLookup=new Map(teams.flatMap(d=>d.subteams.length?d.subteams:[d]).map(t=>[t.id,t]));
for(const item of $$('#ls-teams .ls-team')){
  const group=teamLookup.get(item.dataset.key);
  if(!group)continue;
  group.name=field(item,'h3')||group.name;
  group.about=field(item,'p');
  const tech=tags(item);
  if(tech.length)group.tech=tech;
}
for(const b of $$('.department')){
  const group=teamLookup.get(b.dataset.file);
  if(group)b.querySelector('strong').textContent=group.name;
}
const projects=$$('#ls-projects .ls-project').map((item,i)=>{
  const id=item.dataset.key?.trim()||'item-'+i;
  const status=item.dataset.state==='done'?'done':'live';
  return {
    id, status, name:field(item,'h3'), summary:field(item,'.ls-summary'),
    statusLabel:field(item,'.ls-label')||(status==='done'?'已完成':'进行中'),
    year:field(item,'.ls-year'), owner:field(item,'.ls-owner'), tech:tags(item),
    img:readUrl(item.querySelector('img'),'src'), href:readUrl(item.querySelector('h3 a'),'href'),
    description:field(item,'.ls-desc')||field(item,'.ls-summary'),
    caseStudy:{background:field(item,'.ls-issue'),solution:field(item,'.ls-solution')}
  };
}).filter(p=>p.name);
const graduates=$$('#ls-graduates .ls-graduate').map(item=>{
  const team=item.dataset.team?.trim()||field(item,'.ls-team');
  return {team,name:field(item,'.ls-name'),city:field(item,'.ls-city').replace(/市$/,''),
    company:field(item,'.ls-dest'),role:field(item,'.ls-role'),
    year:field(item,'.ls-year').replace(/年$/,'')};
}).filter(p=>p.name && p.team && p.city && p.company && /^\d{4}$/.test(p.year));
const sampleRoster=Boolean($('#ls-graduates .ls-samples, #ls-graduates [data-demo="1"]'));
const rosterNote=$('#ls-alumni-note');
if(rosterNote)rosterNote.textContent=sampleRoster?'演示名单中的姓名、组别和任职关系均为虚构，不代表蓝山工作室的真实就业情况。':'';
const signup=$('#ls-join');
if(!signup.querySelector('h3'))signup.textContent='招新信息将在这里公布。';
if(!$('#ls-about').textContent.trim())$('#ls-about').textContent='工作室介绍即将更新。';
