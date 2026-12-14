(function(){
'use strict';
const page=document.querySelector('body.ls-home');
if(!page || page.hasAttribute('data-ls-active'))return;
if(!window.IntersectionObserver || !window.ResizeObserver || !window.HTMLDialogElement)return;
page.setAttribute('data-ls-active','');
page.classList.remove('ls-static');
let mountDemo,showTeam,focusTeam,followGraduate,lanshanSoundLevel;
/* teams.js */
// Fixed IDs couple the eight source examples to the ring; editorial text comes from #ls-teams.
const teams = [
  {
    "id": "product",
    "name": "产品策划部",
    "code": "PRODUCT STRATEGY",
    "tech": [
      "用户研究",
      "产品策划",
      "内容运营",
      "数据分析"
    ],
    "subteams": []
  },
  {
    "id": "ui",
    "name": "UI 设计部",
    "code": "UI DESIGN",
    "tech": [
      "Figma",
      "交互设计",
      "设计系统",
      "视觉动效"
    ],
    "subteams": []
  },
  {
    "id": "research",
    "name": "研发部",
    "code": "ENGINEERING",
    "tech": [
      "前端工程",
      "Java",
      "Golang",
      "Python"
    ],
    "subteams": [
      {
        "id": "frontend",
        "name": "前端组",
        "code": "FRONTEND",
        "tech": [
          "HTML/CSS",
          "JavaScript",
          "Vue",
          "工程化"
        ]
      },
      {
        "id": "backend-java",
        "name": "后端 Java 组",
        "code": "BACKEND / JAVA",
        "tech": [
          "Java",
          "Spring",
          "MySQL",
          "服务设计"
        ]
      },
      {
        "id": "backend-golang",
        "name": "后端 Go 组",
        "code": "BACKEND / GOLANG",
        "tech": [
          "Golang",
          "Gin",
          "Docker",
          "云原生"
        ]
      },
      {
        "id": "backend-python",
        "name": "后端 Python 组",
        "code": "BACKEND / PYTHON",
        "tech": [
          "Python",
          "FastAPI",
          "AI",
          "数据处理"
        ]
      }
    ]
  },
  {
    "id": "ops-security",
    "name": "运维及安全部",
    "code": "OPS & SECURITY",
    "tech": [
      "Linux",
      "Docker",
      "Nginx",
      "安全审计"
    ],
    "subteams": [
      {
        "id": "operations",
        "name": "运维组",
        "code": "OPERATIONS",
        "tech": [
          "Linux",
          "Docker",
          "Nginx",
          "监控告警"
        ]
      },
      {
        "id": "security",
        "name": "安全组",
        "code": "SECURITY",
        "tech": [
          "安全审计",
          "渗透测试",
          "漏洞分析",
          "应急响应"
        ]
      }
    ]
  }
];


/* records.js */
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


/* demos.js */
/* Small, local product examples for the illustrated monitor. All data is illustrative. */
(() => {
  'use strict';
  const names = {
    wecqupt:'We 重邮','ai-review':'AI 智审','empty-room':'空教室地图',
    'open-data':'校园开放数据实验','newcomer-kit':'新生工具箱','lab-monitor':'服务监测面板'
  };
  const timetable = [
    [['08:00','数据结构','二教 203'],['10:05','计算机网络','三教 405'],['14:00','大学英语','二教 302']],
    [['08:00','高等数学','四教 201'],['14:00','数字电路','三教 308'],['16:05','体育','运动场']],
    [['10:05','离散数学','二教 309'],['14:00','通信原理','二教 404'],['19:00','程序设计实验','实验楼 202']],
    [['08:00','大学物理','三教 401'],['10:05','线性代数','四教 203'],['16:05','软件工程','三教 204']],
    [['08:00','操作系统','四教 302'],['10:05','概率论','二教 305'],['14:00','计算机组成原理','三教 201']]
  ];
  const weekdays = ['周一','周二','周三','周四','周五'];
  const rooms = [[28,0,36,0,8,15],[0,28,0,16,0,22],[8,12,4,18,15,0]];
  const metrics = [[36,28,42,30,34,10,8],[84,75,51,68,87,125,128],[24,18,38,29,42,52,35]];
  const services = [
    [36,38,34,25,34,27,29,48,39,42,36,45,42],
    [77,113,101,68,76,79,84,60,65,50,60,67,58],
    [62,72,90,101,84,95,98,146,120,115,128,160,132]
  ];
  const checks = ['准备报到材料','办理校园卡','领取宿舍钥匙','查询第一周课表'];
  function checklist(frame, note, body) {
    const progress = frame.querySelector('.ld-nav');
    progress.className='ld-progress';
    progress.innerHTML='<b>入学清单</b><span><i></i></span>';
    body.classList.add('ld-todos');
    body.innerHTML=checks.map((text,i)=>`<button type="button" aria-pressed="${i===0}">${text}</button>`).join('');
    const update=()=>{
      const count=body.querySelectorAll('[aria-pressed="true"]').length;
      note.textContent=count===checks.length?'全部完成':`已完成 ${count} / ${checks.length}`;
      progress.querySelector('i').style.width=(count/checks.length*100)+'%';
    };
    body.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
      update();
    });
    update();
  }
  const previews = {
    wecqupt: {
      tabs:weekdays,
      label:'选择上课日',
      draw:i=>['本周课表',timetable[i].map(([time,name,room],n)=>
        `<div class="ld-class" style="--mark:var(--${['cyan','mint','gold'][n]})"><time>${time}</time><b>${name}</b><span>${room}</span></div>`
      ).join('')]
    },
    'ai-review': {
      tabs:['原文校对','修改预览'],
      label:'查看原文或校对结果',
      layout:'ld-copy',
      draw:i=>{
        const mark=(a,b)=>`<mark class="${i?'ld-corrected':''}">${i?b:a}</mark>`;
        return [i?'已修正 2 处':'发现 2 处笔误',`<div>新生分享会将于周五${mark('举形','举行')}。</div><div>请携带校园卡，${mark('提钱','提前')}十分钟入场。</div>`];
      }
    },
    'empty-room': {
      tabs:['二教','三教','四教'],
      label:'切换教学楼',
      layout:'ld-floor',
      draw:i=>[`二层 · ${rooms[i].filter(Boolean).length} 间可用`,rooms[i].map((n,j)=>
        `<div class="ld-room${n?'':' ld-busy'}"><b>${201+j}</b><span>${n?n+' 空座':'上课中'}</span></div>`
      ).join('')]
    },
    'open-data': {
      tabs:['课程数','自习空座','借阅量'],
      label:'切换数据集',
      draw:i=>{
        const values=metrics[i],peak=Math.max(...values);
        return ['本周 · '+['门','个','册'][i],`<div class="ld-bars">${values.map((n,k)=>
          `<div><b>${n}</b><i class="${n===peak?'ld-peak':''}" style="--height:${n/peak*62}%"></i><span>周${'一二三四五六日'[k]}</span></div>`
        ).join('')}</div>`];
      }
    },
    'lab-monitor': {
      tabs:['课表查询','空教室','成绩查询'],
      label:'切换监测服务',
      layout:'ld-health',
      draw:i=>{
        const samples=services[i],last=samples[samples.length-1],peak=Math.max(...samples);
        const points=samples.map((n,k)=>[k*24,98-n/peak*82]);
        const plot=points.map(pair=>pair.join(',')).join(' ');
        const tone=last>100?'gold':'mint';
        return ['近 1 小时',`<div style="--plot:var(--${tone})"><span>响应时间</span><b>${last}<small> ms</small></b><span>峰值 ${peak} ms</span></div>
          <svg role="img" aria-label="响应时间趋势，单位毫秒，${samples.join('，')}" viewBox="0 0 288 100" preserveAspectRatio="none" style="color:var(--${tone})">
            <polygon points="0,100 ${plot} 288,100" fill="currentColor" opacity=".13"/>
            <polyline points="${plot}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <rect x="284" y="${points[points.length-1][1]-4}" width="8" height="8" fill="currentColor"/>
          </svg>`];
      }
    }
  };

  mountDemo = (el,id)=>{
    if(!Object.prototype.hasOwnProperty.call(names,id))return;
    el.innerHTML=`<div class="ls-demo"><div class="ld-frame" role="group" aria-label="${names[id]}交互演示">
        <div class="ld-head"><strong>${names[id]}</strong><span class="ld-note" aria-live="polite"></span><span class="ld-badge">演示</span></div>
        <div class="ld-nav"></div><div class="ld-body"></div>
      </div></div>`;
    const frame=el.querySelector('.ld-frame'),note=frame.querySelector('.ld-note'),body=frame.querySelector('.ld-body');
    if(id==='newcomer-kit'){checklist(frame,note,body);return}
    const spec=previews[id],nav=frame.querySelector('.ld-nav');
    nav.setAttribute('role','group');
    nav.setAttribute('aria-label',spec.label);
    body.setAttribute('aria-live','polite');
    if(spec.layout)body.classList.add(spec.layout);
    nav.innerHTML=spec.tabs.map(text=>`<button type="button">${text}</button>`).join('');
    const controls=Array.from(nav.children);
    function show(i){
      controls.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      const [label,markup]=spec.draw(i);
      note.textContent=label;
      body.innerHTML=markup;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        body.animate([{opacity:.65,transform:'translateY(2px)'},{opacity:1,transform:'none'}],{duration:150,easing:'ease-out'});
      }
    }
    controls.forEach((b,i)=>b.onclick=()=>show(i));
    show(0);
  };
})();


/* main.js */
'use strict';
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const mast=$('#masthead');
const menu=$('.menu');
const modal=$('#detail'), content=$('#content');
const pressed=(element,on)=>element.setAttribute('aria-pressed',String(on));
const setButtonName=(button,label)=>{
  button.setAttribute('aria-label',label);
  button.title=label;
};
const skills=items=>`<div class="skills">${items.map(x=>`<span>${encode(x)}</span>`).join('')}</div>`;
const paths={
  upRight:'M5 19 19 5M5.8 5H19v13.2',
  forward:'M2.8 12h18m-7.2-7.2L21 12l-7.4 7.2',
  back:'M21 12H3m7.2-7.2L3 12l7.4 7.2',
  up:'M12 22V2m-8 8 8-8 8 8',down:'M5 5l7 7 7-7M5 12l7 7 7-7',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  pin:'M20 9.8C20 15.3 12 22 12 22S4 15.4 4 9.8a8 8 0 1 1 16 0zm-5.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  close:'M5 5l14 14M5 19 19 5',
  branch:'M6 8v8m0 0A3 3 0 1 0 6 22a3 3 0 1 0 0-6ZM6 8A3 3 0 1 0 6 2 3 3 0 1 0 6 8ZM18 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6Zm0 0c0 9-9 2-10 8',
  play:'M6 3 21 12 6 21z',
  book:'M2 4q5-1 10 2 5-3 10-2v15q-5-1-10 2-5-3-10-2zM12 6v15',
  compass:'M22.2 12A10.2 10.2 0 1 1 1.8 12a10.2 10.2 0 1 1 20.4 0ZM17 7l-3 7-7 3 3-7z',
  star:'M12 1Q11 11 1 12q10 1 11 11 1-10 11-11Q13 11 12 1Z',
  rotate:'M4 9q8-6 16 0 5 4-2 7t-14-1m4-1-5 .5 2 5M12 2v20'
};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function expandMenu(on){
  mast.classList.toggle('expanded',on);
  menu.setAttribute('aria-expanded',String(on));
  setButtonName(menu,on?'关闭导航':'打开导航');
}
menu.onclick=()=>expandMenu(!mast.classList.contains('expanded'));
document.addEventListener('click',e=>{
  if(!mast.contains(e.target)||e.target.closest('a'))expandMenu(false);
});
mast.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!mast.contains(event.relatedTarget))expandMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(mast.classList.contains('expanded')){expandMenu(false);menu.focus()}
  }
});
const sections=$$('main>section');
const links=$$('#navigation a, .join-btn');
// Wait for the live project demo, team files and flight roster to set their heights.
const destination=sections.find(section=>location.hash==='#'+section.id);
if(destination){
  addEventListener('load',()=>requestAnimationFrame(()=>{
    if(location.hash==='#'+destination.id)destination.scrollIntoView({behavior:'instant',block:'start'});
  }),{once:true});
}
function updateNav(){
  mast.classList.toggle('solid',scrollY>30);
  const section=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.34).pop()||sections[0];
  links.forEach(a=>{
    if(a.hash==='#'+section.id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
let pending=false;
function queueNav(){
  if(!pending){pending=true;requestAnimationFrame(()=>{updateNav();pending=false})}
}
addEventListener('scroll',queueNav,{passive:true});
addEventListener('resize',()=>{queueNav();if(innerWidth>900)expandMenu(false)});
updateNav();

// Keep native scrolling for links, keys, touch panning and long chapters.
// Only animate the step between adjacent chapters.
(() => {
  function external(target){
    if(!(target instanceof Element)||target===document.body||target===root)return false;
    return target.isContentEditable || !!target.closest('input,textarea,select,[role="textbox"]') ||
      !target.closest('#masthead, main, #ls-footer, body.ls-home > dialog');
  }
  const blocked=()=>mast.classList.contains('expanded') || $('dialog[open],#home.viewing') ||
    window.visualViewport?.scale>1.01;
  const header=()=>parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
  function scrollsInside(target,direction){
    const box=target.closest?.('.source');
    if(!box)return false;
    return direction>0 ? box.scrollHeight-box.clientHeight-box.scrollTop>1 : box.scrollTop>1;
  }
  function current(){
    const middle=(header()+innerHeight)/2;
    return sections.findIndex(s=>s.getBoundingClientRect().bottom>middle);
  }
  function bounds(index){
    const rect=sections[index].getBoundingClientRect();
    const top=index ? scrollY+rect.top-header() : 0;
    return {top,bottom:Math.max(top,scrollY+rect.bottom-innerHeight)};
  }
  function canLeave(index,dir,y=scrollY){
    const {top,bottom}=bounds(index);
    return dir>0 ? y>=bottom-4 : y<=top+4;
  }

  // During a chapter step only this animation writes scrollTop. Always finish
  // on an exact offset, even when the browser throttles animation frames.
  let motion=null;
  function stop(){
    if(!motion)return;
    cancelAnimationFrame(motion.frame);
    clearTimeout(motion.timer);
    motion=null;
    root.classList.remove('wheel-step');
  }
  function move(index,dir){
    const {top,bottom}=bounds(index);
    const from=scrollY, to=dir>0?top:bottom;
    stop();
    root.classList.add('wheel-step');
    const start=performance.now(), duration=360;
    const run={index,to};
    motion=run;
    function finish(){
      if(motion!==run)return;
      window.scrollTo(0,to);
      stop();
    }
    function tick(now){
      if(motion!==run)return;
      const t=Math.max(0,(now-start)/duration);
      if(t>=1)return finish();
      window.scrollTo(0,from+(to-from)*(1-Math.pow(1-t,3)));
      run.frame=requestAnimationFrame(tick);
    }
    if(reduce.matches || Math.abs(from-to)<1)return finish();
    run.timer=setTimeout(finish,duration+120);
    run.frame=requestAnimationFrame(tick);
  }

  // A trackpad produces a stream of small deltas. A pause always ends the
  // gesture. With no pause, detect another push by its rise after deceleration.
  let gesture=null;
  function wheelStep(dy,time){
    const amount=Math.abs(dy), dir=Math.sign(dy);
    const g=gesture;
    const gap=g ? time-g.last : Infinity;
    // Ignore delays from a heavy frame in the middle of a flick. Distinct
    // wheel notches and the start of a slow second swipe can be much closer.
    const fresh=!g || gap>=230 || (gap>=115 && (amount===g.previous || (g.low!==null && amount>=g.previous)));
    // A light second swipe may never exceed 3–4 px per event. Count the
    // increase over the tail only while it holds or grows. A lone bump or
    // alternating 1/2 px momentum therefore cannot start another step.
    if(g?.sent && g.low!==null){
      const rising=dir===g.dir && amount>g.low && amount>=g.previous;
      g.rise=rising ? g.rise+amount-g.low : 0;
    }
    const gentle=g?.rise>=6 && g.low<=3;
    const newPush=g?.sent && g.low!==null && amount>=g.low+Math.max(4,g.low*.6);
    // Do not require a click or a complete stop for sustained two-finger input.
    const sustained=g?.sent && time-g.start>600 && g.low===null && amount>=8 && amount===g.previous;
    if(fresh || dir!==g.dir || newPush || gentle || sustained){
      const distance=gentle && !fresh ? Math.max(0,g.rise-amount) : 0;
      gesture={dir,start:time,last:time,previous:0,distance,sent:false,low:null,rise:0};
    }
    const s=gesture;
    s.last=time;
    if(s.sent && amount<s.previous)s.low=Math.min(s.low??Infinity,amount);
    s.previous=amount;
    if(s.sent)return false;
    s.distance+=amount;
    if(s.distance<5)return false;
    s.sent=true;
    return true;
  }

  function interrupt(){stop();gesture=null}
  // Touch starts use the last destination before interrupting the animation.
  addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')interrupt()},{passive:true});
  for(const type of ['keydown','resize','hashchange','blur','focus','pageshow']){
    addEventListener(type,interrupt,{passive:true});
  }
  addEventListener('wheel',e=>{
    if(external(e.target) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
       Math.abs(e.deltaY)<=Math.abs(e.deltaX) || blocked())return;
    const dir=Math.sign(e.deltaY);
    // If a gesture arrives during the animation use the intended destination.
    // A reversal can go back immediately, without waiting for a 'scrollend'.
    const index=motion?.index??current();
    if(index<0)return;
    if(!motion && (scrollsInside(e.target,dir) || !canLeave(index,dir)))return;
    if(!sections[index+dir]){
      if(motion && e.cancelable)e.preventDefault();
      return;
    }
    // On some trackpads only the first, very small packet is cancelable.
    // Later packets must still count toward deciding the direction.
    if(e.cancelable)e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if(wheelStep(dy,e.timeStamp))move(index+dir,dir);
  },{capture:true,passive:false});

  // Touch panning is native. Resolve short swipes on release without stealing
  // horizontal drags from the carousel, halo or flight progress bar.
  let swipe=null;
  addEventListener('touchstart',e=>{
    swipe=null;
    const target=motion;
    interrupt();
    if(external(e.target) || e.touches.length!==1 || blocked())return;
    const i=target?.index??current();
    if(i<0)return;
    const {clientX:x,clientY:y}=e.touches[0];
    const next=dir=>!scrollsInside(e.target,dir)&&canLeave(i,dir,target?.to)&&sections[i+dir];
    swipe={x,y,i,up:next(-1),down:next(1)};
  },{passive:true});
  addEventListener('touchcancel',()=>{swipe=null},{passive:true});
  addEventListener('touchend',e=>{
    const start=swipe;
    swipe=null;
    if(!start || e.touches.length || e.defaultPrevented || blocked())return;
    const p=e.changedTouches[0], dy=start.y-p.clientY;
    if(Math.abs(dy)<Math.max(34,Math.abs(start.x-p.clientX)*1.3))return;
    const dir=Math.sign(dy);
    if(dir>0?start.down:start.up)move(start.i+dir,dir);
  },{passive:true});
})();
if(!reduce.matches && window.IntersectionObserver){
  const reveal=new IntersectionObserver((entries,observer)=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('ready');observer.unobserve(e.target)}
  }),{rootMargin:'100px 0px'});
  $$('.reveal').forEach(el=>{el.classList.add('ready');reveal.observe(el)});
}
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Shanghai'});
function showTime(){
  const time=clock.format(new Date());
  $('#cqtime').setAttribute('datetime',time);
  $('#cqtime').setAttribute('aria-label','重庆时间 '+time);
  $('#cqtime').textContent=time;
}
showTime();setInterval(()=>{if(!document.hidden)showTime()},1000);
let toastTimer;
function notify(text){
  const toast=$('#toast');
  toast.textContent=text;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2400);
}
// Project collection
let visibleProjects=projects;
const hints={
  wecqupt:'在屏幕上切换日期，翻翻这一周的课表。',
  'ai-review':'试试校对一段通知，看看修改前后的区别。',
  'empty-room':'切换教学楼，看看哪里还有空座。',
  'open-data':'切换数据集，比较图表里的变化。',
  'newcomer-kit':'勾选办好的事项，看看报到进度。',
  'lab-monitor':'选择不同服务，查看响应时间的变化。'
};
function pickProject(i){
  const p=visibleProjects[i];
  const canDemo=Object.prototype.hasOwnProperty.call(hints,p.id);
  $$('.project-list button').forEach((button,n)=>pressed(button,n===i));
  $('.project-story').innerHTML=`
    <div class="edition"><span>${encode(p.statusLabel)}</span> ${encode(p.year)}</div>
    <h3>${encode(p.name)}</h3>
    <p>${encode(p.summary)}</p>
    <div class="project-tech">${skills(p.tech)}</div>
    <div class="project-actions"><button class="btn primary small-btn" id="try-demo" aria-haspopup="dialog">${icon('play')} 体验功能</button>
      <button class="case-link" aria-haspopup="dialog" id="read-case">项目档案 ${icon("upRight")}</button></div>`;
  $('#read-case').onclick=()=>showProject(i);
  const demo=$('.app-view img');
  const available=!!p.img;
  const noImage=()=>{
    $('.app-view').hidden=true;
    $('#full-demo').hidden=true;
    $('.ls-no-image').hidden=false;
  };
  demo.onerror=noImage;
  $('.app-view').hidden=$('#full-demo').hidden=!available;
  $('.ls-no-image').hidden=available;
  $('.ls-no-image').textContent=p.name+' · 暂无界面截图';
  if(available)demo.src=p.img;
  demo.alt=p.name+' · 应用界面';
  $('#try-demo').hidden=!canDemo;
  $('.app-view').setAttribute('aria-label','放大'+p.name+'的应用截图');
  $('.frame-index').textContent='LS / '+String(projects.indexOf(p)+1).padStart(2,'0');
  $('#full-demo').onclick=$('.app-view').onclick=()=>showStill(demo.src,demo.alt);
  $('#try-demo').onclick=()=>{
    modal.classList.add('wide');
    sheet(`<div class="demo-sheet">
      <h3 id="modal-title">${encode(p.name)} · 互动演示</h3><div class="screen" role="group" aria-label="${encode(p.name)}互动演示"></div>
      <p>${hints[p.id]}</p></div>`);
    mountDemo($('.screen'),p.id);
  };
  if(!reduce.matches){
    demo.animate([{opacity:.35},{opacity:1}],{duration:260});
    $('.monitor').animate([{transform:'perspective(1300px) rotateY(5deg) translateX(12px)',opacity:.6},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});
    $('.project-story').animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
}
function filterProjects(filter,requested){
  if(!projects.length){
    $('.showcase').hidden=$('.filters').hidden=true;
    if($('#ls-project-note'))$('#ls-project-note').textContent='项目资料暂未发布。';
    return;
  }
  $$('[data-filter]').forEach(el=>pressed(el,el.dataset.filter===filter));
  visibleProjects=projects.filter(p=>filter==='all'||p.status===filter);
  $('.project-list').innerHTML=visibleProjects.map((p,i)=>`<button data-project="${i}"><span>${String(projects.indexOf(p)+1).padStart(2,'0')}</span>${encode(p.name)}</button>`).join('');
  $$('.project-list button').forEach((el,i)=>el.onclick=()=>pickProject(i));
  pickProject(Math.max(0,visibleProjects.findIndex(p=>p.id===requested)));
}
$$('[data-filter]').forEach(el=>{
  const key=el.dataset.filter;
  el.hidden=key!=='all'&&!projects.some(p=>p.status===key);
  el.onclick=()=>filterProjects(key);
});
filterProjects('all',new URLSearchParams(location.search).get('project'));
function sheet(markup){
  content.innerHTML=markup;
  modal.classList.toggle("questions",!!content.querySelector(".quiz-option"));
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  if(!reduce.matches){
    const frames=modal.classList.contains('questions')?[{opacity:.35},{opacity:1}]:
      [{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}];
    content.animate(frames,{duration:240,easing:'ease-out'});
  }
  const title=$('#modal-title');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
}
function showProject(i){
  const p=visibleProjects[i];
  sheet(`<div class="case-tab">PROJECTS<span>项目档案</span></div>
    <div class="sheet">
      <h3 id="modal-title">${encode(p.name)}</h3>
      <p class="byline">${encode([p.year,p.owner].filter(Boolean).join(' · '))}</p>
      <p>${encode(p.description)}</p>
      ${p.caseStudy.background?'<h4>遇到的问题</h4><p>'+encode(p.caseStudy.background)+'</p>':''}
      ${p.caseStudy.solution?'<h4>我们的做法</h4><p>'+encode(p.caseStudy.solution)+'</p>':''}
      ${skills(p.tech)}
      ${p.href?'<p><a class="ls-details" href="'+encode(p.href)+'">阅读项目全文 ↗</a></p>':''}
      <div class="sheet-bottom"><button id="back-to-list">返回图鉴</button>
      <button id="next-project" class="btn small-btn primary">下一个项目</button></div>
    </div>`);
  $('#next-project').hidden=visibleProjects.length<2;
  $('#next-project').onclick=()=>{
    const n=(i+1)%visibleProjects.length;
    pickProject(n);showProject(n);
  };
  $('#back-to-list').onclick=()=>modal.close();
}
$('#detail>.close').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
};
// Interest quiz. Answers live only until the dialogue closes.
const quiz=[
  ['你最想先做哪件事？','问问大家最想解决什么问题','画出第一版页面','写一段能运行的代码','看一看系统是否稳定'],
  ['同学说课表不好用，你会怎么做？','找几个人聊聊具体场景','试着换一种课表排版','写一个快速筛选课程的功能','检查是不是访问太慢了'],
  ['上线那天，什么最让你开心？','一个提议真的帮到了同学','大家不用看说明就会操作','前后端终于一起跑通了','选课高峰平稳度过了']
];
const reasons=[
  '你愿意从同学的真实经历里寻找问题。可以从一次访谈开始，和团队一起决定下一版产品要解决什么。',
  '你对信息怎么呈现很敏感。可以从一张课表开始，试试如何让复杂的校园信息一眼就看懂。',
  '你想把想法变成可以使用的功能。可以试试做一个课表页面，或者写一个查询空教室的接口。',
  '你在意产品在关键时刻能不能靠得住。可以先从记录一次服务的运行状态开始，了解监控与维护。'
];
let answers=[];
modal.addEventListener('close',()=>{if(!modal.open){answers=[];content.replaceChildren()}});
function ask(n){
  sheet(`<div class="sheet">
    <div class="quiz-top">${icon('star')}方向小测 · ${n+1} / ${quiz.length}</div>
    <h3 id="modal-title">${quiz[n][0]}</h3>
    ${[0,1,2,3].map(i=>(i+3*n)%4).map(i=>`<button class="quiz-option" data-value="${i}">${quiz[n][i+1]}</button>`).join('')}
    ${n?'<div class="sheet-bottom"><button id="prev">上一题</button></div>':''}
  </div>`);
  if(n)$('#prev').onclick=()=>{answers.pop();ask(n-1)};
  $$('.quiz-option').forEach(b=>b.onclick=()=>{
    answers.push(Number(b.dataset.value));
    if(n+1<quiz.length)ask(n+1);
    else result();
  });
}
function result(){
  const selection=answers.find(x=>answers.filter(j=>x===j).length>1)??answers[2];
  const t=teams[selection];
  sheet(`<div class="sheet quiz-result">
    <div class="assignment"><div>蓝山任务卡 &nbsp; / &nbsp; LS–0${selection+1}</div><b id="card-name">探索者</b>
    <h3 id="modal-title">${encode(t.name)}</h3></div>
    <label class="call-sign">我的代号 <input id="call-sign" maxlength="12" autocomplete="off" placeholder="选填昵称，仅在本机生成"></label>
    <p>${reasons[selection]}</p>${skills(t.tech)}
    <div class="sheet-bottom"><button id="again">重新测试</button><button id="keep-card">保存任务卡</button><button class="btn small-btn primary" id="visit-team">查看部门</button></div>
  </div>`);
  document.querySelector(".assignment").style.setProperty("--card-art","url("+JSON.stringify(($('.scene')||$('#studio-photo img')).src)+")");
  $('#call-sign').oninput=e=>$('#card-name').textContent=e.target.value.trim()||'探索者';
  $('#again').onclick=startQuiz;
  $('#keep-card').onclick=async event=>{
    const b=event.currentTarget;
    b.disabled=true;
    try{await souvenir(selection);b.textContent='再次保存'}
    catch(e){b.textContent='重试保存';notify('暂时无法导出任务卡，请确认插画和标志已在本站加载。')}
    finally{b.disabled=false}
  };
  $('#visit-team').onclick=()=>{
    modal.close();showTeam(selection);
    location.hash='departments';
    $('#departments').scrollIntoView({block:'start'});
    focusTeam();
  };
}
function startQuiz(){answers=[];ask(0)}
$$('[data-quiz]').forEach(b=>b.onclick=startQuiz);
// Export without a server, using a locally decoded copy of the landscape.
async function souvenir(i){
 const t=teams[i],land=$('.scene')||$('#studio-photo img'),alias=$('#card-name').textContent;
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1440;
 const g=canvas.getContext('2d');
 g.fillStyle='#050d19';g.fillRect(0,0,1080,1440);
 // Locally opened templates and remote asset hosts may disallow canvas export.
 // Test each image on a separate pixel before drawing to the download canvas.
 async function exportable(image){
   try{
     await image.decode();
     const sample=document.createElement('canvas');sample.width=sample.height=1;
     const ctx=sample.getContext('2d');
     ctx.drawImage(image,0,0,1,1);ctx.getImageData(0,0,1,1);
     return true;
   }catch{return false}
 }
 if(await exportable(land))g.drawImage(land,-542,0,1690,950);
 else{
   const light=g.createRadialGradient(590,500,35,590,500,650);
   light.addColorStop(0,'#226dc2');light.addColorStop(.52,'#0c3060');light.addColorStop(1,'#030c1c');
   g.fillStyle=light;g.fillRect(0,0,1080,950);
   for(let n=1;n<610;n++){
     g.fillStyle=n%3?'#7dc0f477':'#e3f6ff';
     g.fillRect((n*191+n*n*17)%1080,n*157%950,n%3+1,n%3+1);
   }
   g.save();g.translate(568,482);g.rotate(-.35);
   for(let k=0;k<3;k++){
     g.beginPath();g.ellipse(0,0,500+80*k,165+52*k,0,0,Math.PI*2);
     g.strokeStyle=['#daffff','#88caff88','#7bd5ff66'][k];g.lineWidth=k?2:4;g.stroke();
   }
   g.restore();
   for(let j=0;j<62;j++){
     g.beginPath();
     for(let x=0;x<=1080;x+=3){
       const y=290+.76*Math.abs(x-595)+j*6+36*Math.sin(x/65+.03*j)+14*Math.sin(x/22+.024*j);
       if(x)g.lineTo(x,y);else g.moveTo(x,y);
     }
     g.lineTo(1100,917);g.lineTo(-20,917);g.closePath();
     g.fillStyle='#081b3e';g.fill();g.strokeStyle=j?'#4e9fed99':'#c1f4ff';g.lineWidth=j?1.5:4;g.stroke();
   }
 }
 const shade=g.createLinearGradient(0,0,0,955);
 shade.addColorStop(0,'#020815ba');shade.addColorStop(.32,'#020b1800');
 shade.addColorStop(.72,'#050d1933');shade.addColorStop(1,'#050d19');
 g.fillStyle=shade;g.fillRect(0,0,1080,955);
 function label(txt,y,size,w=500,color='#f4faff',x=68){
   g.font=w+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';g.fillStyle=color;g.fillText(txt,x,y);
 }
 const logo=$('.brand img');
 if(await exportable(logo))g.drawImage(logo,62,61,410,71);
 else{label('蓝山工作室',112,46,680);label('LANSHAN  STUDIO',150,21,560,'#96cbff')}
 label('蓝山任务卡     /     '+t.code,930,30,600,'#80ccff');
 label(t.name,1053,88,780);
 g.font='600 34px "PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='right';g.fillStyle='#c2eaff';
 g.fillText(alias,1010,928,346);g.textAlign='left';
 label(['听见需求，找到值得解决的问题','用色彩和交互，让复杂变简单','把一个好点子写成可以运行的代码','让每一次访问都更安心'][i],1138,39);
 g.font='500 29px "PingFang SC","Microsoft YaHei",sans-serif';g.fillStyle='#bbd3f1';
 g.fillText(t.tech.join('   /   '),68,1210,944);
 g.fillStyle='#446184';g.fillRect(68,1300,944,1);
 label($('#home h1').getAttribute('aria-label'),1378,33,660);label('CQUPT     ×     LANSHAN',1378,25,450,'#9bc4fb',707);
 const a=document.createElement('a');a.download='蓝山任务卡-'+t.name+'.png';a.href=canvas.toDataURL('image/png');
 document.body.append(a);a.click();a.remove();
}
// Copying also works from a local file where Clipboard API access can be restricted.
async function copyText(text,button,done){
  const label=button.textContent;
  if(button.dataset.busy)return;
  button.dataset.busy='yes';
  try{
    await navigator.clipboard.writeText(text);
  }catch(e){
    const temp=document.createElement('textarea');
    temp.readOnly=true;
    temp.value=text;
    temp.style.cssText='position:fixed;top:0;left:-9999px';
    (button.closest('dialog[open]')||document.body).append(temp);
    temp.select();
    const copied=document.execCommand('copy');
    temp.remove();
    button.focus({preventScroll:true});
    if(!copied)done='请手动复制';
  }
  button.textContent=done;
  setTimeout(()=>{button.textContent=label;delete button.dataset.busy},1800);
}
const qqNumber=field(signup,'#qq-number');
const groupTitle=field(signup,'h3');
if($('#copy-qq'))$('#copy-qq').onclick=e=>copyText(qqNumber,e.currentTarget,'已复制');
if($('#zoom-qr'))$('#zoom-qr').onclick=()=>{
  sheet(`<div class="large-qr">
    <h3 id="modal-title">${encode(groupTitle)}</h3>
    <p>用 QQ 扫一扫，或长按保存图片后识别</p>
    <div class="qr-frame"><span class="qr-window"><img alt="招新群二维码"></span></div>
    <div class="group-number" ${qqNumber?'':'hidden'}><span>QQ群号 <b>${encode(qqNumber)}</b></span><button>复制群号</button></div>
  </div>`);
  $('.large-qr img').src=$('#zoom-qr img').src;
  $('.large-qr button').onclick=e=>copyText(qqNumber,e.currentTarget,'已复制');
};

modal.addEventListener('close',()=>modal.classList.remove('wide'));

function showStill(path,title){
 modal.classList.add('still');
 sheet('<h3 class="sr-only" id="modal-title"></h3><img>');
 $('#modal-title').textContent=title;
 const img=$('#content img');img.alt=title;img.src=path;
}
$('#studio-photo').onclick=()=>showStill($('#studio-photo img').src,'工作室协作场景插画');
modal.addEventListener('close',()=>modal.classList.remove('still'));


/* scenes.js */
// Three panoramas share a coordinate space for the photographed landmarks and sky.
(() => {
 let jump=0;
 const home=$('#home'), land=$('#landscape'), markerBox=$('#markers'), strip=$('.switcher');
 const images=$$('#ls-scenes img').slice(0,3), selectors=$$('.switcher [data-index]'), story=$('#dialogue'), scenic=$('#scenic');
 if(!images.length){strip.hidden=true;return}
 images.forEach(img=>img.classList.add('scene'));
 const items=[
   {title:'蓝山之巅',points:[
    [71.5,26,'蓝山之巅','想知道每天查课表用的 We 重邮是怎么做出来的？去项目图鉴翻翻看吧。','看看项目','projects'],
    [75.5,67,'蓝山向导','山脚下就是我们的工作室。有人画界面，有人写代码，还有人守着服务平稳运行。','认识团队','departments']
   ]},
   {title:'山城夜航',points:[
    [71.4,34,'重庆来福士','从南山望去，最容易认出的就是这座把几栋楼连在一起的空中连廊。','关于蓝山','about'],
    [69.6,59,'朝天门码头','长江和嘉陵江在这里相遇。和我们一起，从山城出发。','毕业去向','alumni'],
    [51.5,53,'东水门大桥','从南岸望向渝中半岛，灯光沿着桥面一直铺到对岸。','探索项目','projects'],
    [74,75,'白猫','喵！白猫记住你了。','加入我们','join'],
    [77,66,'蓝山向导','看见旁边的白猫了吗？摸摸它，说不定它会跟你打招呼。','认识蓝山','about']
   ]},
   {title:'地球轨道',points:[
    [61,40,'轨道日出','从重庆到北京、上海、杭州、深圳，看看蓝山同学的下一站。','毕业去向','alumni'],
    [71,53,'蓝山向导','不知道自己喜欢哪个方向？用三道小问题，找一个适合自己的起点。','寻找方向','join']
   ]}
 ];
 items.length=images.length;
 selectors.forEach((b,i)=>{b.hidden=i>=images.length});
 selectors.length=images.length;
 $('.steps small').textContent=String(images.length).padStart(2,'0');
 if(images.length<2)$$('.switcher .round,.steps').forEach(b=>b.hidden=true);
 let index=0,viewing=false,active=-1,start=null,blockedUntil=0;
 const num=i=>String(i+1).padStart(2,'0');
 function closeStory(focus=false){
   story.hidden=true;
   if(active>=0){
     const btn=markerBox.children[active];btn?.setAttribute('aria-expanded','false');
     if(focus)btn?.focus({preventScroll:true});
   }
   active=-1;
 }
 function speak(n){
   closeStory();active=n;
   const [,,title,line,label,section]=items[index].points[n];
   story.querySelector('strong').textContent=title;
   story.querySelector('p').textContent=line;
   const go=story.querySelector('a');go.href='#'+section;go.textContent=label;
   go.onclick=()=>{if(viewing)explore(false);closeStory()};
   markerBox.children[n].setAttribute('aria-expanded','true');
   story.hidden=false;
   if(title==='白猫')notify('喵！白猫记住你了');
   $('#nextLine').focus({preventScroll:true});
 }
 $('#nextLine').onclick=()=>speak((active+1)%items[index].points.length);
 $('#dialogue .close').onclick=()=>closeStory(true);
 function render(next){
   closeStory();
   if(next!==index)jump=performance.now();
   index=(next+items.length)%items.length;
   home.dataset.scene=index;
   const item=items[index];
   images.forEach((img,i)=>{
     img.classList.toggle('in',i===index);img.setAttribute('aria-hidden',String(index!==i));
     pressed(selectors[i],index===i);
   });
   $('.steps b').textContent=num(index);
   scenic.querySelector('h2').textContent=item.title;
   scenic.querySelector('span').textContent=num(index)+' / '+num(images.length-1);
   $('#scene-status').textContent=item.title;
   markerBox.innerHTML=item.points.map(([x,y,title])=>`<button class="point" aria-expanded="false" aria-label="${title}" aria-controls="dialogue" style="left:${x}%;top:${y}%"><i class="mark"></i><span>${title}</span></button>`).join('');
   $$('.point').forEach((b,i)=>b.onclick=()=>{if(performance.now()>blockedUntil)speak(i)});
   updateMarkers();
 }
 function updateMarkers(){
   const {left,width}=markerBox.getBoundingClientRect(),w=home.clientWidth;
   $$('.point').forEach((b,i)=>{
     const x=left+items[index].points[i][0]*width/100;
     b.hidden=x<10||x>w-10;
     const span=b.querySelector('span');
     const margin=span.offsetWidth/2+12;
     span.style.translate=(Math.max(margin,Math.min(w-margin,x))-x)+'px';
   });
 }
 new ResizeObserver(updateMarkers).observe(markerBox);
 function explore(flag){
   closeStory();viewing=flag;pressed($('#view'),flag);
   home.classList.toggle('viewing',flag);
   if(flag)window.scrollTo({top:0,behavior:'instant'});
   for(const el of [mast,$('.intro'),$('.scroll'),...$$('main>section:not(#home)'),$('footer')])el.inert=flag;
   scenic.hidden=$('#close-view').hidden=!flag;
   $('#view').innerHTML=icon(flag?'close':'expand');
   setButtonName($('#view'),flag?'退出全景探索':'全景探索');
   (flag?$('#close-view'):$('#view')).focus({preventScroll:true});
   updateMarkers();
 }
 $('#view').onclick=()=>explore(!viewing);
 $('#close-view').onclick=()=>explore(false);
 $('.next').onclick=()=>render(index+1);
 $('.prev').onclick=()=>render(index-1);
 selectors.forEach((b,i)=>{b.title=items[i].title;b.onclick=()=>render(i)});
 document.addEventListener('click',e=>{if(!e.target.closest('#dialogue,.point'))closeStory()});
 document.addEventListener('keydown',e=>{
    if(modal.open||scrollY>home.offsetHeight*.4||mast.classList.contains('expanded'))return;
    if(e.key==='Escape'){if(!story.hidden)closeStory(true);else if(viewing)explore(false)}
    if(!e.altKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.closest('select,input,textarea')){
      e.preventDefault();render(index+(e.key==='ArrowRight'?1:-1));
    }
 });
 home.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.target.closest('a,.switcher,#dialogue,#close-view'))return;
   start=[e.clientX,e.clientY];if(!e.target.closest('button'))home.setPointerCapture(e.pointerId);
 });
 home.addEventListener('pointerup',e=>{
   if(!start)return;
   const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
   if(Math.abs(dx)>54&&Math.abs(dy)<Math.abs(dx)*.65){render(index+(dx>0?-1:1));blockedUntil=performance.now()+270}
 });
 home.addEventListener('pointercancel',()=>start=null);
 render(0);

 // Independent starlight, orbit tracers, and pointer-responsive ice crystals.
 const dust=$('#dust'),ctx=dust.getContext('2d'),orb=$('#orb'),ring=orb.getContext('2d');
 orb.width=1672;orb.height=941;
 const stars=Array.from({length:155},()=>({x:Math.random(),y:Math.random(),d:Math.random(),p:Math.random()*6.283}));
 let w=0,h=0,mx=0,my=0,x=0,y=0,tick=0,playing=true,stamp=0;
 function size(){
   const dpr=Math.min(devicePixelRatio,1.65); w=home.clientWidth;h=home.clientHeight;
   dust.width=w*dpr;dust.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function light(c,x,y,r,brightness){
   const grd=c.createRadialGradient(x,y,0,x,y,r);
   grd.addColorStop(0,'#f3fcff');grd.addColorStop(.12,'#80e0ffcd');
   grd.addColorStop(.4,'#238bff42');grd.addColorStop(1,'#1f8aff00');
   c.globalAlpha=brightness;c.fillStyle=grd;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function orbit(t){
   ring.clearRect(0,0,1672,941);
   ring.globalCompositeOperation='lighter';
   ring.globalAlpha=.32;
   ring.beginPath();ring.arc(1186,418,365,Math.PI,6.27);
   ring.setLineDash([1,10]);ring.lineWidth=4;ring.strokeStyle='#81ddff';ring.stroke();
   ring.setLineDash([]);
   for(let i=0;i<4;i++){
      const a=(t*(i%2?.036:.05)+i*.263)%1,r=[316,360,378,333][i];
      const u=(1+a)*Math.PI,b=Math.min(1,a*15,(1-a)*15);
      const ox=1186+Math.cos(u)*r,oy=418+Math.sin(u)*r;
      light(ring,ox,oy,i===0?46:17,b*.85);
      ring.globalAlpha=.88*b;ring.fillStyle='white';ring.beginPath();ring.arc(ox,oy,2.35,0,6.29);ring.fill();
      for(let j=0;j<16;j++){
        ring.globalAlpha=(1-j/16)*b*.7;
        ring.beginPath();ring.lineWidth=i===0?2.2:1.15;ring.strokeStyle='#72dcff';ring.arc(1186,418,r,u-(j+1)*.018,u-j*.018);ring.stroke();
      }
   }
   light(ring,1196,239,45,.37+.25*Math.sin(t*1.9));
 }
 function frame(ms){
   tick=0;
   if(!playing||document.hidden||reduce.matches)return;
   tick=requestAnimationFrame(frame);
   if(ms-stamp<1000/36)return;
   stamp=ms;
   const t=ms*.001;
   x+=(mx-x)*.055;y+=(my-y)*.055;
   land.style.transform=`translate3d(${x*-7}px,${y*-4+Math.max(0,scrollY)*.14}px,0)`;
   ctx.clearRect(0,0,w,h);
   if(!index)orbit(t);
   ctx.globalCompositeOperation='lighter';
   for(const s of stars){
      const front=s.d>.75, f=front?1:.18;
      let px=(s.x*w+f*t*(s.d*8+8)+x*30*s.d)%w;
      let py=(s.y*h+2*h+Math.sin(t+s.p)*4+y*24*s.d-f*t*(s.d*6+2)%h)%h;
      const dx=px-(mx+.5)*w,dy=py-(my+.5)*h;
      const pull=Math.max(0,1-Math.hypot(dx,dy)/133);
      px+=dx*pull;py+=dy*pull;
      const b=(.25+.25*Math.sin(s.p+t*(.5+s.d*1.6)))+(front?.17:0)+.3*pull;
      if(w<700&&py<h*.45&&s.d<.65)continue;
      if(front)light(ctx,px,py,s.d*6,b*(w<700?.3:.48));
      ctx.fillStyle='#c6eaff';ctx.globalAlpha=b;
      ctx.beginPath();ctx.arc(px,py,.38+s.d*.82,0,6.29);ctx.fill();
   }
   if(jump&&ms-jump<900){
     const k=(ms-jump)/900;ctx.strokeStyle='#a4dbff';ctx.lineWidth=1;
     for(const s of stars){
       const vx=w*(s.x-.68),vy=h*(s.y-.45),part=(k+.25)*s.d;
       ctx.globalAlpha=Math.sin(k*Math.PI)*s.d*.55;
       ctx.beginPath();ctx.moveTo(.68*w+vx*part,.45*h+vy*part);
       ctx.lineTo(.68*w+vx*part*(1+.24*k),.45*h+vy*part*(1+.24*k));ctx.stroke();
     }
   }
   const step=Math.floor(t/5),k=t%5;
   if(k<1.7){
     const tx=w*(.22+Math.abs(Math.sin(step+1))*.71)-k*220,ty=h*.03+k*112;
     const line=ctx.createLinearGradient(tx,ty,tx+147,ty-75);line.addColorStop(0,'#ebfcff');line.addColorStop(.3,'#4eaaff80');line.addColorStop(1,'#448aff00');
     ctx.globalAlpha=Math.sin(k/1.7*Math.PI)*.8;ctx.strokeStyle=line;
     ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+147,ty-75);ctx.stroke();
   }
 }
 function run(){
    if(tick)cancelAnimationFrame(tick);
    if(reduce.matches){land.style.transform='';ctx.clearRect(0,0,w,h);ring.clearRect(0,0,1672,941);return}
    tick=requestAnimationFrame(frame);
 }
 home.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/w-.5;my=e.clientY/h-.5}});
 home.addEventListener('pointerleave',()=>mx=my=0);
 new ResizeObserver(size).observe(home);
 new IntersectionObserver(([entry])=>{playing=entry.intersectionRatio>=.16;run()},{threshold:.16}).observe(home);
 reduce.addEventListener('change',run);
 document.addEventListener('visibilitychange',run);
 size();run();
})();


/* audio.js */
// 冰川回声 · an original 12-phrase soundscape. The audio clock stops between visits.
(() => {
  'use strict';

  // Root, four open pad voices, then sparse glints as [beat, MIDI note] pairs.
  const score = [
    [38, 50, 57, 64, 66, [[0, 74], [1.5, 81], [2, 78], [5, 76]]],
    [35, 50, 54, 57, 64, [[1, 71], [3.5, 78], [4, 76]]],
    [31, 50, 57, 59, 66, [[.5, 74], [3, 69], [6, 81]]],
    [33, 52, 57, 62, 71, [[2, 76], [2.75, 74]]],
    [30, 49, 57, 62, 64, [[0, 69], [2, 76], [3.5, 78], [6.5, 81]]],
    [31, 50, 54, 59, 69, [[1, 83], [2.5, 81], [4, 78]]],
    [40, 52, 55, 62, 66, [[1, 71], [2, 74], [4.5, 78], [5, 76]]],
    [33, 52, 57, 62, 71, [[1.5, 74], [5.5, 69]]],
    [35, 54, 57, 62, 69, [[.25, 78], [1, 81], [3, 86], [5, 83]]],
    [31, 50, 57, 59, 66, [[0, 81], [1.5, 78], [2.5, 74], [6, 71]]],
    [40, 52, 55, 62, 71, [[1.5, 69], [2, 71], [4.5, 76]]],
    [33, 52, 57, 61, 64, [[1, 76], [3.5, 73], [6, 69]]]
  ];

  function build(ctx) {
    const beat = 60 / 66;
    const bar = beat * 8;
    const meter=ctx.createAnalyser();
    meter.fftSize=256;
    const bins=new Uint8Array(meter.frequencyBinCount);
    lanshanSoundLevel=()=>{
      if(ctx.state!=='running')return null;
      meter.getByteFrequencyData(bins);
      return [ctx.currentTime / beat,Math.min(1,(bins[0]+bins[1]+bins[2])/480)];
    };
    const gain = (level, destination) => {
      const node = ctx.createGain();
      node.gain.value = level;
      node.connect(destination);
      return node;
    };
    const master = gain(0, ctx.destination);
    const mix = gain(1, master);
    mix.connect(meter);
    const pads = ctx.createBiquadFilter();
    pads.type = 'lowpass';
    pads.frequency.value = 720;
    pads.Q.value = -.5;
    pads.connect(mix);

    // Diffuse stereo reflections, with a quiet pre-delay and an ice-cavern tail.
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 4.5), ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const s = impulse.getChannelData(c);
      let energy = 0;
      for (let i = Math.ceil(.035 * ctx.sampleRate); i < s.length; i++) {
        const t = i / ctx.sampleRate - .035;
        s[i] = (Math.random() * 2 - 1) * Math.min(1, t * 24) * Math.exp(-1.55 * t);
        energy += s[i] * s[i];
      }
      const norm = 1 / Math.sqrt(energy);
      for (let i = 0; i < s.length; i++) s[i] *= norm;
    }
    const reverb = ctx.createConvolver();
    reverb.normalize = false;
    reverb.buffer = impulse;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 165;
    mix.connect(high).connect(reverb).connect(gain(.59, master));
    const glass = gain(1, mix);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = beat * .75;
    const reflections = ctx.createBiquadFilter();
    reflections.frequency.value = 1450;
    glass.connect(delay).connect(reflections).connect(gain(.22, mix));
    reflections.connect(gain(.29, delay));

    const spectrum = weights => ctx.createPeriodicWave(
      new Float32Array(weights.length), new Float32Array(weights)
    );
    const velvet = spectrum([0, 1, .34, .2, .09, .11, .06, .03, .01]);
    const floor = spectrum([0, 1, .56, .22, .12]);
    const chime = spectrum([0, 1, .18, .045]);
    function tone(out, wave, note, at, attack, hold, decay, peak, pan = 0, cents = 0) {
      const src = ctx.createOscillator();
      src.setPeriodicWave(wave);
      src.frequency.value = 440 * 2 ** ((note - 69) / 12);
      src.detune.value = cents;
      const spatial = ctx.createStereoPanner();
      spatial.pan.value = pan;
      spatial.connect(out);
      const env = gain(0, spatial);
      const crest = at + attack, end = crest + hold + decay;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(peak, crest);
      env.gain.linearRampToValueAtTime(peak * .77, crest + hold);
      env.gain.exponentialRampToValueAtTime(.00001, end);
      src.connect(env);
      src.start(at);
      src.stop(end + .04);
      src.onended = () => {src.disconnect(); env.disconnect(); spatial.disconnect()};
    }

    let barIndex = 0, next = ctx.currentTime + .045, timer;
    function schedule() {
      if (next > ctx.currentTime + .6) return;
      const at = Math.max(next, ctx.currentTime + .02);
      const part = score[barIndex];
      pads.frequency.setValueAtTime(720, at);
      pads.frequency.linearRampToValueAtTime(1480, at + bar * .61);
      pads.frequency.linearRampToValueAtTime(720, at + bar);
      tone(pads, floor, part[0], at, 1.6, bar - 1.86, 4.5, .095);
      part.slice(1, 5).forEach((note, i) => {
        for (const side of [-1, 1]) {
          tone(pads, velvet, note, at + i * .105, 1.35 + i * .32,
            5.65 - i * .32, 5, .029, side * (.31 + .13 * i), side * (2 + i * .79));
        }
      });
      part[5].forEach(([offset, note], i) => {
        const t = at + beat * offset, pos = .5 * Math.sin(barIndex * 3 + i * 2);
        const level = (i === 0 ? .064 : .043) * (note > 80 ? .6 : 1);
        tone(glass, chime, note, t, .075, .12, 5.7, level, pos);
        tone(glass, chime, note + 12, t + .013, .17, .1, 2.6, level * .13, -pos, 6);
      });
      barIndex = (barIndex + 1) % score.length;
      next = at + bar;
    }
    return playing => {
      clearInterval(timer);
      master.gain.setTargetAtTime(playing ? .78 : 0, ctx.currentTime, playing ? .25 : .038);
      if (playing) {
        schedule();
        timer = setInterval(schedule, 250);
      }
    };
  }

  function init() {
    const button = document.querySelector('button#sound');
    if (!button) return;
    let ctx, play, stopTimer, generation = 0, enabled = false, away = false;
    function display() {
      button.setAttribute('aria-pressed', String(enabled));
      button.title = enabled ? '关闭背景音乐' : '播放背景音乐';
      button.setAttribute('aria-label', button.title);
    }
    function sync() {
      const current = ++generation;
      clearTimeout(stopTimer);
      display();
      if (!enabled || away || document.hidden) {
        if (!ctx) return;
        play(false);
        stopTimer = setTimeout(() => ctx.suspend().catch(() => {}), 230);
        return;
      }
      function failed() {
        if (current !== generation) return;
        play?.(false);
        ctx?.close().catch(() => {});
        ctx = play = null;
        enabled = false;
        display();
        notify?.('当前浏览器无法播放背景音乐');
      }
      try {
        if (!ctx || ctx.state === 'closed') {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          play = build(ctx);
        }
        ctx.resume().catch(failed);
        play(true);
      } catch { failed() }
    }
    button.addEventListener('click', () => {
      away = false;
      enabled = !enabled;
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    for (const type of ['focus', 'blur', 'pagehide', 'pageshow']) {
      window.addEventListener(type, () => {
        away = type === 'blur' || type === 'pagehide';
        sync();
      });
    }
    display();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();


/* editor.js */
'use strict';
// The browser previews these fixed teaching examples using equivalent local data.
// No student code, interpreter or external API is needed.
(()=>{
  // The two presets and every editable value share one bounded schema.
  const number=(label,unit,min,max,first,second)=>({label,unit,min,max,presets:[first,second]});
  const pick=(label,choices)=>({label,choices,presets:choices.slice(0,2)});
  const palettes={
    '晴空':{fg:'#144bc0',bg:'#d9ebff'},
    '深海':{fg:'#a6ddff',bg:'#102c54'},
    '极光':{fg:'#48ffcb',bg:'#123a40'},
    '暮色':{fg:'#f4c6ff',bg:'#442254'}
  };
  const examples={
    product:{
      file:'research.yaml',lang:'YAML',tone:'#ff96bd',action:'换一组反馈',
      about:'和同学聊天，把模糊的抱怨变成明确的需求，决定哪件事值得先做。',
      fields:{rooms:number('空教室地图','票',0,100,24,9),alarm:number('课前提醒','票',0,100,16,27)},
      sample({rooms,alarm}){
        return [`# 产品策划部 · 需求排序
project: We 重邮
survey:
  question: "下次更新最想要什么？"
  options:
    - name: "空教室地图"
      votes: {{rooms}}
    - name: "课前提醒"
      votes: {{alarm}}

priority: "票数最高优先"`,rooms===alarm?'两项并列 · 各 '+rooms+' 票':
          `优先调研「${rooms>alarm?'空教室地图':'课前提醒'}」 · ${Math.max(rooms,alarm)} 票`];
      }
    },
    ui:{
      file:'theme.css',lang:'CSS',tone:'#c18aff',action:'切换主题',
      about:'从课表的配色到按钮按下的反馈，设计每一个能让人看懂、用得顺手的细节。',
      fields:{theme:pick('课表配色',Object.keys(palettes)),radius:number('圆角','px',0,20,4,12)},
      sample({theme,radius}){
        const {bg,fg}=palettes[theme];
        return [`/* UI 设计部 · 课表主题 */
.course {
  color: {{theme.fg}};
  background: {{theme.bg}};
  padding: 6px 12px;
  border-radius: {{radius}}px;
  font-weight: 600;
}

.course:hover {
  text-decoration: underline;
}`,'08:00  ·  数据结构',{color:fg,background:bg,borderRadius:radius+'px'}];
      }
    },
    frontend:{
      file:'schedule.ts',lang:'TypeScript',tone:'#69bcff',action:'切换上课时间',
      about:'把设计稿变成网页和小程序。课表怎么切换、页面加载有多快，都和前端有关。',
      fields:{hour:number('当前时间','点',0,23,8,11)},
      sample({hour}){
        return [`// 前端组 · 下一节课
const schedule = [
  { hour: 9, name: "数据结构" },
  { hour: 14, name: "计算机网络" }
];

function nextClass(now: number) {
  return schedule.find(c => c.hour >= now);
}

const lesson = nextClass({{hour}});
console.log(lesson?.name ?? "今天没课了");`,hour<=9?'数据结构':hour<=14?'计算机网络':'今天没课了'];
      }
    },
    'backend-java':{
      file:'Room.java',lang:'Java',tone:'#ffa36e',action:'换一间教室',
      about:'把选课、查课表、找教室这些校园业务写成可靠的接口，让不同设备能查到一致的结果。',
      fields:{seats:number('空余座位','个',0,120,36,0)},
      sample({seats}){
        return [`// 后端 Java 组 · 空教室查询
class Room {
  static String check(int seats) {
    return seats > 0
      ? "空余座位 " + seats
      : "暂时满座";
  }

  public static void main(String[] args) {
    System.out.println(check({{seats}}));
  }
}`,seats>0?'空余座位 '+seats:'暂时满座'];
      }
    },
    'backend-golang':{
      file:'service.go',lang:'Go',tone:'#54d4ea',action:'切换站点',
      about:'用 Go 构建轻量的服务，让很多同学同时查课表、看校园信息时，应用依然流畅。',
      fields:{stop:pick('校车站点',['图书馆','北门','二教','体育馆'])},
      sample({stop}){
        const times={'图书馆':3,'北门':7,'二教':5,'体育馆':10};
        return [`// 后端 Go 组 · 校车到站
package main

import "fmt"

func main() {
  stops := map[string]int{
    "图书馆": 3,
    "北门": 7,
    "二教": 5, "体育馆": 10,
  }
  fmt.Printf("%d 分钟后到站", stops["{{stop}}"])
}`,times[stop]+' 分钟后到站'];
      }
    },
    'backend-python':{
      file:'courses.py',lang:'Python',tone:'#ffda6e',action:'换一天',
      about:'用 Python 整理数据、开发接口，也把文本分析和人工智能用到校园服务里。',
      fields:{day:pick('上课日期',['周三','周五','周一','周二','周四'])},
      sample({day}){
        const totals={'周一':6,'周二':2,'周三':5,'周四':3,'周五':4};
        return [`# 后端 Python 组 · 课时统计
courses = {
    "周一": [2, 2, 2], "周二": [2],
    "周三": [2, 2, 1], "周四": [2, 1],
    "周五": [2, 2]
}

def total(day):
    return sum(courses[day])

day = "{{day}}"
print(f"{day} 共 {total(day)} 节课")`,day+' 共 '+totals[day]+' 节课'];
      }
    },
    operations:{
      file:'status.sh',lang:'Shell',tone:'#64d3af',action:'模拟访问高峰',
      about:'让新版本顺利上线，观察响应时间和错误日志，及时发现影响同学使用的问题。',
      fields:{ms:number('响应时间','ms',0,2000,78,480),limit:number('提醒阈值','ms',1,2000,200,200)},
      sample({ms,limit}){
        return [`#!/bin/sh
# 运维组 · 响应时间
latency={{ms}}
limit={{limit}}

if [ "$latency" -gt "$limit" ]; then
  echo "响应较慢 · $latency ms"
else
  echo "运行正常 · $latency ms"
fi`,(ms>limit?'响应较慢':'运行正常')+' · '+ms+' ms'];
      }
    },
    security:{
      file:'privacy.js',lang:'JavaScript',tone:'#fbe083',action:'更换示例数据',
      about:'检查产品里的数据使用和权限设置，帮助团队保护每位同学的隐私。',
      fields:{id:pick('示例学号',['20260017','20251123','20240836','20231288'])},
      sample({id}){
        return [`// 安全组 · 学号脱敏
function mask(id) {
  const year = id.slice(0, 4);
  const tail = id.slice(-2);
  return year + "**" + tail;
}

const student = "{{id}}";
console.log(mask(student));`,id.slice(0,4)+'**'+id.slice(-2)];
      }
    }
  };
  const panel=$('#team-panel'),buttons=$$('.department');
  const desktop=matchMedia('(min-width:980px)');
  const dock=$('#code-dock'),summary=$('.team-summary'),bar=$('.editor-bar'),workspace=$('.team-workspace');
  const gallery=$('#halo-view');
  let returnTo;
  function mountCard(inPanel){
    const side=desktop.matches&&!inPanel;
    if(side){
      $('#group-text').append(summary);
      dock.append(bar,workspace);
    }else{
      panel.append(bar,workspace);
      workspace.prepend(summary);
    }
    const inline=side&&!gallery.open;
    for(const button of buttons){
      button.setAttribute('aria-controls',inline?'code-dock':'team-panel');
      if(inline)button.removeAttribute('aria-haspopup');
      else button.setAttribute('aria-haspopup','dialog');
    }
  }
  function enlarge(){
    if(panel.open)return;
    returnTo=document.activeElement;
    mountCard(true);
    panel.showModal();
    panel.scrollTop=0;
  }
  $('#enlarge-code').onclick=enlarge;
  desktop.addEventListener('change',()=>{if(!panel.open)mountCard(false)});
  new MutationObserver(()=>{if(!panel.open)mountCard(false)}).observe(gallery,{attributes:true,attributeFilter:['open']});
  const files=new Map();
  let active,source='',alternate=false,values={};
  const changes=document.createElement('div');
  changes.className='parameter-tips';
  $('.terminal').append(changes);
  const popup=document.createElement('dialog');
  popup.id='param-editor';
  popup.setAttribute('aria-labelledby','param-title');
  document.body.append(popup);
  function unpin(){
    popup.classList.remove('pinned');
    popup.removeAttribute('style');
  }
  window.addEventListener('resize',unpin);
  popup.addEventListener('click',event=>{
    const r=popup.getBoundingClientRect();
    if(event.target===popup&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))popup.close();
  });
  const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const tokens=/(\/\/.*|\/\*.*?\*\/|#(?![\da-fA-F]{6}\b).*)|("(?:\\.|[^"\\])*")|(\b(?:const|let|function|return|int|string|class|static|public|void|if|else|fi|then|package|import|func|map|def|number|String|echo)\b)|(\b\d+\b|#[\da-fA-F]{6}\b)|([a-zA-Z_$][\w$]*(?=\s*\())|([\w-]+(?=:))/g;
  function highlight(line){
    let result='',end=0;
    for(const m of line.matchAll(tokens)){
      const kind=['comment','string','keyword','num','fn','prop'][m.slice(1).findIndex(x=>x!==undefined)];
      result+=esc(line.slice(end,m.index))+'<span class="tok-'+kind+'">'+esc(m[0])+'</span>';
      end=m.index+m[0].length;
    }
    return result+esc(line.slice(end));
  }
  teams.forEach(d=>{
    for(const t of d.subteams.length?d.subteams:[d]){
      const i=buttons.findIndex(button=>button.dataset.file===t.id);
      const spec=examples[t.id];
      files.set(t.id,{t,d,i,spec});
      buttons[i].onclick=()=>open(t.id);
      buttons[i].title='查看'+t.name+'代码';
    }
  });
  function change(id){
    active=files.get(id);
    buttons.forEach((b,j)=>pressed(b,j===active.i));
    document.querySelector('.light-field').dispatchEvent(new CustomEvent('department',{detail:active.i}));
  }
  function preset(){
    values=Object.fromEntries(Object.entries(active.spec.fields).map(([key,f])=>[key,f.presets[+alternate]]));
  }
  function outputTo(element,result,style){
    element.textContent=result;
    element.className=style?'course':'';
    element.removeAttribute('style');
    if(style)Object.assign(element.style,style);
  }

  // Changes are staged in a local form. Only integers in range or one of the
  // listed options can reach the plain-text source and its matching preview.
  function edit(trigger){
    const key=trigger.dataset.param;
    const {spec}=active;
    const {label,choices,min,max,unit}=spec.fields[key];
    const selected=values[key];
    const isMenu=!!choices;
    const inputs=isMenu?
      `<div class="parameter-options">${choices.map(value=>
        `<label><input type="radio" name="value" value="${value}" ${value===selected?'checked':''}>
          <span>${key==='theme'?'<i style="background:'+palettes[value].bg+';color:'+palettes[value].fg+'">Aa</i>':''}${value}</span></label>`
      ).join('')}</div>`:
      `<div class="parameter-number">
        <input type="range" min="${min}" max="${max}" value="${selected}" aria-label="拖动设置${label}">
        <input type="number" inputmode="numeric" min="${min}" max="${max}" name="value" value="${selected}" aria-label="${label}" required>
        <span>${unit}</span>
      </div>`;
    popup.innerHTML=`<form>
      <header><strong id="param-title">${label}</strong><button type="button" aria-label="取消修改">${icon('close')}</button></header>
      ${inputs}
      <div class="parameter-tail"><div aria-live="polite"><samp></samp></div><button type="submit">应用</button></div>
    </form>`;
    const form=popup.querySelector('form');
    const apply=form.querySelector('[type=submit]');
    const range=form.querySelector('[type=range]');
    const input=form.elements.namedItem('value');
    function preview(){
      const next=isMenu?input.value:input.valueAsNumber;
      const valid=isMenu?choices.includes(next):Number.isInteger(next)&&next>=min&&next<=max;
      apply.disabled=!valid;
      const text=form.querySelector('samp');
      if(!valid){
        outputTo(text,`请输入 ${min} 到 ${max} 的整数`);
        return;
      }
      if(range)range.value=next;
      const [,result,style]=spec.sample({...values,[key]:next});
      outputTo(text,result,style);
      return next;
    }
    form.oninput=event=>{
      if(event.target===range)input.value=range.value;
      preview();
    };
    form.querySelector('button').onclick=()=>popup.close();
    const triggers=$$('.source-area [data-param]');
    form.onsubmit=event=>{
      event.preventDefault();
      const next=preview();
      if(next===undefined)return;
      popup.close();
      values[key]=next;
      renderCode(true);
      $$('.source-area [data-param]')[triggers.indexOf(trigger)]?.focus({preventScroll:true});
    };
    preview();
    unpin();
    popup.showModal();
    // Anchor the inspector near its token when there is room. Phones retain
    // the native centered dialog to leave room for their on-screen keyboard.
    if(innerWidth>=720&&innerHeight>540){
      const box=trigger.getBoundingClientRect();
      const left=box.left+box.width/2-popup.offsetWidth/2;
      const top=box.bottom+10+popup.offsetHeight<innerHeight-12?box.bottom+10:box.top-popup.offsetHeight-10;
      popup.classList.add('pinned');
      popup.style.left=Math.max(12,Math.min(innerWidth-popup.offsetWidth-12,left))+'px';
      popup.style.top=Math.max(12,top)+'px';
    }
    (form.querySelector(':checked')||range).focus({preventScroll:true});
  }
  $('.source-area').addEventListener('click',event=>{
    const trigger=event.target.closest('[data-param]');
    if(trigger)edit(trigger);
  });
  const slots=/\{\{(\w+)(?:\.(\w+))?\}\}/g;
  function valueOfSlot(match,key,shade){
    return String(shade?palettes[values[key]][shade]:values[key]);
  }
  function renderCode(changed=false){
    const {spec}=active;
    const [snippet,output,style]=spec.sample(values);
    const previous=source.split('\n');
    source=snippet.replace(slots,valueOfSlot);
    const rows=source.split('\n');
    const token=(match,key,shade)=>{
      const text=valueOfSlot(match,key,shade);
      const label='修改'+spec.fields[key].label;
      return `<button type="button" class="code-input" data-param="${key}" aria-haspopup="dialog" aria-label="${label}，当前值 ${text}" title="${label}">${esc(text)}</button>`;
    };
    $('.source code').innerHTML=snippet.split('\n').map((line,i)=>
      `<span class="line${changed&&previous[i]!==rows[i]?' line-changed':''}">${highlight(line).replace(slots,token)||' '}</span>`
    ).join('');
    changes.innerHTML='<span>点击高亮值修改</span>'+Object.entries(spec.fields).map(([key,f])=>
      `<button type="button" data-param="${key}" aria-haspopup="dialog">${f.label} <b>${values[key]}${f.unit||''}</b></button>`
    ).join('');
    const log=$('#log');
    outputTo(log,output,style);
    $('#run-demo').innerHTML=icon('play')+(alternate?'还原示例':spec.action);
    if(!reduce.matches){
      log.animate([{opacity:.1,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],260);
      const result=$('.result-line');
      result.classList.remove('code-scanning');
      void result.offsetWidth;
      result.classList.add('code-scanning');
    }
  }
  function open(id,init=false){
    change(id);alternate=false;
    const {t,d,spec,i}=active;
    $('#team-counter').textContent=String(i+1).padStart(2,'0');
    panel.style.setProperty('--tone',spec.tone);
    summary.style.setProperty('--tone',spec.tone);
    dock.style.setProperty('--tone',spec.tone);
    $('.workspace-name').textContent='lanshan-studio / '+d.name;
    $('.workbench').style.setProperty('--tone',spec.tone);
    $('#filename').textContent=spec.file;
    $('#language').textContent=spec.lang;
    $('#code-path').textContent=d.name+' / '+spec.file;
    $('.team-readme').innerHTML=`<small>${encode(t.code)}</small><h3 id="team-title">${encode(t.name)}</h3>
      <p>${encode(t.about||spec.about)}</p>
      
      <div class="stack">${t.tech.map(x=>`<span>${encode(x)}</span>`).join('')}</div>
      ${graduates.some(p=>p.team===id)?'<button class="alumni-shortcut">查看本组毕业去向</button>':''}`;
    if($('.alumni-shortcut'))$('.alumni-shortcut').onclick=()=>{
      panel.close();
      if($('#halo-view').open)$('#close-halo').click();
      followGraduate(id);
    };
    if(!init&&(!desktop.matches||gallery.open))enlarge();
    panel.scrollTop=0;
    $('.source').scrollTop=$('.source').scrollLeft=0;
    preset();renderCode();
    if(!reduce.matches){
      $('.team-readme').animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],280);
      if(!init&&desktop.matches&&!panel.open){
        dock.animate([{opacity:.58,transform:'translateX(17px)'},{opacity:1,transform:'translateX(0)'}],{duration:320,easing:'cubic-bezier(.18,.72,.3,1)'});
      }
      $('.source code').animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],350);
    }
  }

  $('#copy-code').onclick=e=>copyText(source,e.currentTarget,'已复制');
  $('#run-demo').onclick=()=>{alternate=!alternate;preset();renderCode(true)};
  const step=dir=>open(buttons[(active.i+dir+buttons.length)%buttons.length].dataset.file);
  $('#prev-team').onclick=()=>step(-1);
  $('#next-team').onclick=()=>step(1);
  $('#close-team').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const b=panel.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
  });
  panel.addEventListener('close',()=>{
    if(panel.open)return;
    mountCard(false);
    if(location.hash!=='#alumni'){
      const back=returnTo===$('#enlarge-code')&&desktop.matches?returnTo:buttons[active.i];
      back.focus({preventScroll:true});
    }
  });
  showTeam=i=>open(teams[i].subteams[0]?.id||teams[i].id,true);
  focusTeam=()=>buttons[active.i].focus({preventScroll:true});
  mountCard(false);
  open('frontend',true);
})();


/* telemetry.js */
// A rotating instrument belt. The casing is painted once. Only the two live
// displays inside each visible bay are repainted as the simulation advances.
function createHaloBelt(dim) {
  'use strict';
  const {PI,sin,cos,floor,abs,max,min}=Math;
  const full=2*PI, pitch=full/40;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=dim;
  const g=canvas.getContext('2d');
  const font='ui-monospace, Menlo, Consolas, monospace';
  const colors=['#9ad9ff','#ffadc9','#93edce','#c6baff','#ffc79a','#abdbf3','#93e5ff','#f2b5e6'];
  const names=['WEB','JAVA','GO','PYTHON','PRODUCT','UI','OPS','SECURITY'];
  const sectors=Array.from({length:40},(_,i)=>({
    angle:i*pitch,
    ink:colors[(i*5+floor(i/8))%8],
    background:i%2?'#060b13':'#040711'
  }));
  g.translate(dim/2,dim/2);g.scale(dim/2080,dim/2080);
  g.fillStyle='#02040b';g.beginPath();g.arc(0,0,1000,0,full);g.arc(0,0,739,0,full,true);g.fill();
  for(const [r,width,color] of [[741,2,'#e6faff'],[756,2,'#92b5d3'],[763,2,'#8aa3c1'],[968,1,'#bbd5f6'],[980,1,'#e5f5ff'],[1001,2,'#ffffff'],[1024,1,'#7dd1ff']]){
    g.beginPath();g.arc(0,0,r,0,full);g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  for(let j=0;j<800;j++){
    g.save();g.rotate(full*j/800);
    g.fillStyle=j%5?'#7894ae':'#fff';
    g.fillRect(-1,-1000,1.9,j%5?10:21);
    g.fillRect(-.8,-758,1.6,j%8?8:17);
    if(!(j%2)){g.fillStyle='#c9e4fa9c';g.fillRect(-1,-1025,2,15+6*sin(j*87.2))}
    if(j%20===10){g.fillStyle='#819bb99a';g.fillRect(-.7,-970,1.4,202)}
    g.restore();
  }
  sectors.forEach(({angle,ink,background},i)=>{
    g.save();g.rotate(angle);
    const end=-PI*.5+pitch*.481,start=-PI*.5-pitch*.481;
    g.beginPath();g.arc(0,0,966,start,end);g.arc(0,0,765,end,start,true);
    g.fillStyle=background;g.fill();
    g.fillStyle=ink;g.fillRect(-65,-957,16,4);
    g.font='bold 9px '+font;g.fillStyle='#ddedff';
    g.fillText(names[i%8]+' / '+String(i+1).padStart(2,'0'),-43,-952,69);
    g.fillStyle='#a7d1f272';g.fillRect(-68,-944,136,1);g.fillRect(-62,-860,124,1);
    g.restore();
  });

  // Scroll a pre-rendered strip instead of rasterizing hundreds of glyphs on every tick.
  const strip=document.createElement('canvas');
  strip.width=256;strip.height=16*64;
  const pen=strip.getContext('2d');
  const samples=['await fetch(api)','const app = Vue','<div id="root">','for i in range(n)','npm run build','return model(x)','git switch main','import { ref }','cache.get(key)','res.status(200)','useState(true)','go func() {}','if err != nil {','  return err','}','let view = {}'];
  pen.font='13px '+font;
  for(let n=0;n<64;n++){
    const k=n%32,y=n*16+13;
    pen.fillStyle='#7791a9';pen.fillText(String(10+k),3,y);
    pen.fillStyle=k%3?'#ccd8ef':colors[k%8];
    pen.fillText(samples[k%16],32+(k%3)*7,y);
    pen.fillStyle='#607793';pen.fillRect(193,y-5,9+(k*37)%48,3);
  }
  function code(q,ink){
    g.drawImage(strip,0,2*((q*29)%256),256,128,-64,0,128,64);
    g.fillStyle=ink+'32';g.fillRect(-64,48,128,8);
    g.fillStyle=ink;g.fillRect(-64,48,2,8);
    if(q%1<.64)g.fillRect(23,49,4,6);
  }
  function scope(q,ink,gain){
    g.fillStyle='#91c4ea2d';
    for(let j=0;j<7;j++){
      g.fillRect(-64,j*10+2,128,1);g.fillRect(j*20-60,2,1,60);
    }
    const cursor=(q*46)%128-64;
    for(let pass=0;pass<2;pass++){
      g.beginPath();g.strokeStyle=pass?ink:'#b9c9e2';g.lineWidth=pass?1.9:1;
      for(let k=0;k<=64;k++){
        const u=.15*k+q*3.55+pass*3.14;
        const v=32+(sin(u)*12+cos(u*2.64)*5+sin(.73*k+q*5.2)*4)*gain;
        g.lineTo(k*2-64,v);
      }
      g.stroke();
    }
    g.fillStyle='#f8fcffba';g.fillRect(cursor,1,1,62);
    g.fillStyle='#fff';g.fillRect(cursor-2,0,4,4);
  }
  function matrix(q,ink){
    // Intersecting wavefronts leave a moving diagonal of illuminated cells.
    for(let j=0;j<16;j++)for(let k=0;k<9;k++){
      const level=.5+.28*sin(.84*j-.53*k+q*4)+.22*cos(.37*j+1.61*k-q*2);
      g.fillStyle=level>.91?'#ffffff':level>.55?ink:'#8eabc6';
      g.globalAlpha=.1+.9*level;
      g.fillRect(j*8-63,k*7.15,6,5.6);
    }
    g.globalAlpha=1;
  }
  function spectrum(q,ink,gain){
    for(let k=0;k<32;k++){
      const v=5+gain*(22+12*sin(k*.32+q*4.2)+7*cos(k*.87-q*3.5)+4*sin(1.76*k+7*q));
      g.fillStyle=k%4?ink:'#e7f5ff';g.fillRect(k*4-63,64-v,2.35,v);
      g.fillStyle='#ffffffac';g.fillRect(k*4-63,59-v,2.35,1.7);
    }
  }
  function gauges(q,ink){
    for(let n=0;n<7;n++){
      const size=64+31*sin(q*2.7+n*9.3)+23*cos(1.36*n-q*4);
      const y=n*9.6+1;
      g.fillStyle='#324456';g.fillRect(-63,y,125,2);
      g.fillStyle=n%2?ink:'#dceafd';g.fillRect(-63,y,size,2.8);
      g.fillRect(size-63,y-1.3,2,5.4);
    }
  }
  function registers(q,ink){
    g.font='7.4px '+font;
    const row=floor(q*6)%7;
    g.fillStyle=ink+'38';g.fillRect(-63,row*9,126,9);
    for(let n=0;n<7;n++){
      const value=(Math.imul(floor((q*6-n)/7)+991,n*976917+46251337)>>>0);
      g.fillStyle=n===row?'#fff':n%2?ink:'#afc7e3';
      g.fillText(value.toString(16).toUpperCase().padStart(8,'0')+'  '+value.toString(2).slice(-12),-61,n*9+7);
      g.fillRect(50,n*9+4,3+value%11,1.8);
    }
  }
  function flow(q,ink){
    g.beginPath();
    for(let i=0;i<96;i++){
      const x=114*((q*.26+i*.618)%1)-57,y=25*sin(i*7.596+q*1.6);
      const a=sin(y*.13+q)*1.7+cos(x*.06-q);
      g.moveTo(x,y+32);g.lineTo(x+6*cos(a),y+32+6*sin(a));
    }
    g.strokeStyle=ink;g.lineWidth=1.35;g.stroke();
  }
  const views=[code,scope,matrix,spectrum,gauges,registers,flow];
  let previous=-Infinity,lastTeam=-1,lastFocus=false,lastTurn=0;
  function update(t,energy,active,turn,zoom){
    const focused=zoom>.98;
    if(t>=previous&&t-previous<.06&&active===lastTeam&&focused===lastFocus&&abs(turn-lastTurn)<.08)return;
    previous=t;lastTeam=active;lastFocus=focused;lastTurn=turn;
    const gain=.81+min(1,max(0,energy))*.35;
    sectors.forEach(({angle,ink,background},i)=>{
      // In the close-up only the right arc can enter the camera.
      if(focused&&sin(angle+turn)<.39)return;
      const q=t*(.92+.031*(i%8))+i*5.17;
      const tint=i%8===active?'#9ffbff':ink;
      g.save();g.rotate(angle);
      g.fillStyle=background;g.fillRect(26,-962,42,13);
      g.fillStyle=tint;g.font='8px '+font;
      g.fillText((100*gain+18*sin(q*4)).toFixed(2),30,-952);
      for(let layer=0;layer<2;layer++){
        g.save();g.translate(0,layer?-851:-936);g.scale(layer?.87:.99,1);
        g.fillStyle=background;g.fillRect(-66,-2,132,70);
        views[(i+3*layer)%views.length](q+layer*1.73,tint,gain);
        g.restore();
      }
      g.fillStyle='#263e58';g.fillRect(-56,-776,112,2);
      g.fillStyle=tint;g.fillRect(-56,-776,112*((q*.47)%1),2);
      g.restore();
    });
  }
  return {canvas,update};
}


/* halo.js */
// LanShan department light field. An independent Canvas instrument for the studio.
(() => {
 'use strict';
 const canvas=document.getElementById('team-halo'),field=canvas.parentNode,rig=field.parentNode,dock=rig.parentNode;
 const ctx=canvas.getContext('2d',{alpha:true}),modal=document.getElementById('halo-view');
 const slot=modal.querySelector('.halo-slot'),info=modal.querySelector('.halo-info');
 const tabs=Array.from(field.querySelectorAll('.department'));
 const zoomButton=document.getElementById('halo-zoom'),pauseButton=document.getElementById('halo-pause'),expand=document.getElementById('halo-expand');
 const {sin,cos,PI,abs,min,max,sqrt,atan2}=Math,TAU=PI*2;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const panel=document.getElementById('team-panel');
 const groups=tabs.map(el=>teams.flatMap(d=>d.subteams.length?d.subteams:[d]).find(t=>t.id===el.dataset.file));
 const accents=['#8bdcff','#95bcff','#80f3ff','#b2bbff','#80ffe0','#d8baff','#ffb486','#ffca8c'];
 const wideAngles=[-131,-163,163,131,-49,-17,17,49].map(a=>a*PI/180);
 const tallAngles=[-105,-75,-146,-34,146,34,105,75].map(a=>a*PI/180);
 let compact=false,angles=wideAngles,ranges=[],side=false,beamAngle=0;
 const desktop=matchMedia('(min-width:980px)');
 tabs.forEach((tab,i)=>tab.style.setProperty('--accent',accents[i]));
 const clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,k)=>a+(b-a)*k;

 let seed=15927;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let active=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true'),hover=-1;
 let paused=motion.matches,expanded=false,visible=false,focus=false,zoom=0,t=1.54;
 let turn=0,drag=null,raf=0,last=0,burst=0,ct=0,force=true,stepSpeed=0;
 let w=0,h=0,x=0,y=0,scale=1,r=140,layout=[],tiltX=0,tiltY=0,tx=0,ty=0;
 let rotor;
 function circle(g,r,color,weight,start=0,end=TAU){
   g.beginPath();g.arc(0,0,r,start,end);g.strokeStyle=color;g.lineWidth=weight;g.stroke();
 }
 const sparks=Array.from({length:1130},(_,i)=>[rand()*TAU,rand(),rand(),rand(),i%5]);
 const nodes=Array.from({length:130},()=>[TAU*rand(),TAU*rand(),.14+rand()*.55,rand()]);
 const line=(g,x1,y1,x2,y2)=>{g.moveTo(x1,y1);g.lineTo(x2,y2)};
 function haloSpot(x,y,r,color,intensity){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(.32,color+'66');g.addColorStop(1,color+'00');
   ctx.fillStyle=g;ctx.globalAlpha=intensity;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 // Composite independent, counter-rotating chord layers. This avoids rasterizing
 // hundreds of thousands of intersections per frame on software renderers.
 let filaments;
 function fiberLayer(pass){
   const layer=document.createElement('canvas'),size=1280;
   layer.width=layer.height=size;
   const g=layer.getContext('2d'),m=size*.499,N=456;
   g.translate(size*.5,size*.5);
   g.lineWidth=1;g.strokeStyle=['#accfff','#a4b4d8','#8cc9ee'][pass];
   for(let n=0;n<N;n++){
     if(n%24===0)g.beginPath();
     const a=n*TAU/N,b=a+2.51+1.64*sin(n*.078+pass*2.14)+.14*cos(n+pass);
     line(g,cos(a)*m,sin(a)*m,cos(b)*m,sin(b)*m);
     if(n%24===23)g.stroke();
   }
   return layer;
 }
 // Chords between counter-rotating variable-frequency loops
 // form the lattice, while a twisted torus of long filaments floats above it.
 function weave(R,color,energy){
   const g=ctx;
   g.save();
   g.globalCompositeOperation='lighter';
   haloSpot(0,0,R*.84,color,.112+energy*.07);
   g.rotate(t*.078+turn*.25);
   if(!filaments)filaments=[0,1,2].map(fiberLayer);
   const m=R*.744;
   for(let pass=0;pass<3;pass++){
     g.save();
     g.rotate([-.17,.052,-.012][pass]*t+pass*.083*sin(t*.61+pass));
     g.globalAlpha=[.118,.078,.076][pass];
     g.drawImage(filaments[pass],-m,-m,m*2,m*2);
     g.restore();
   }
   const count=side?32:expanded?43:26;
   for(let j=0;j<count;j++){
     const p=j/count*TAU;g.beginPath();
     const K=expanded?124:96;
     for(let i=0;i<=K;i++){
       const a=TAU*i/K;
       const d=R*(.375+.17*sin((3+active%2)*a+t*.34+p)+.088*cos(a*2-t*.42)+.04*energy);
       const dr=p*.072+.25*sin(a*3+p+t*.28);
       g.lineTo(d*cos(a+dr),d*sin(a+dr)*.87+R*.104*sin(2*a-t*.46+p));
     }
     g.strokeStyle=j%4?color:'#fff';g.globalAlpha=.172+.094*sin(p*2+t*.53);
     g.lineWidth=max(.4,R*.0013);g.stroke();
   }
   for(const [a,b,d,f] of nodes){
     const angle=a+t*.12*cos(b)+turn*.5,dist=R*d*(1+.056*cos(t+b));
     const px=dist*cos(angle),py=dist*sin(angle);
     g.globalAlpha=.5+.42*cos(b+t*.77);g.fillStyle=f>.8?color:'#fff';
     const radius=max(.68,R*.0027)*(f+.83);g.fillRect(px,py,radius,radius);
     if(f>.91)circleAround(px,py,max(1.3,R*.006),color);
   }
   // Short tracers travel along the live network inside the band.
   for(let b=0;b<4;b++){
     g.beginPath();
     for(let i=b;i<150;i+=4){
       const [a,q,f,s]=sparks[i];
       const a2=a+2.23+.66*sin(i+t*.43);
       const u=(t*(.079+f*.18)+q)%1,v=min(1,u+.007+.038*s*s);
       const p=cos(a),k=sin(a),dp=cos(a2)-p,dk=sin(a2)-k;
       const m=.73*R;
       line(g,(p+dp*u)*m,(k+dk*u)*m,(p+dp*v)*m,(k+dk*v)*m);
     }
     g.lineWidth=max(.52,R*.0013);
     g.strokeStyle=b===2?'#fff':color;g.globalAlpha=.15+.124*b;g.stroke();
   }
   haloSpot(0,0,R*.245,color,.15+.23*energy);
   g.restore();
 }
 function circleAround(x,y,r,color){
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.stroke();
 }
 // Each burst has one soft envelope and many bright, short-lived radial streaks.
 function stream(R,angle,length,width,color,opacity,phase,sharp){
   const g=ctx;
   g.save();g.rotate(angle);
   const start=R*1.004,end=R*(1.03+length),half=R*width;
   const grad=g.createLinearGradient(start,0,end,0);
   grad.addColorStop(0,'#f4faff');grad.addColorStop(.18,color);grad.addColorStop(1,color+'00');
   g.globalAlpha=opacity*.4;g.fillStyle=grad;
   g.beginPath();g.moveTo(start,-half*.8);g.lineTo(end,-half*1.24);g.lineTo(end,half*1.24);g.lineTo(start,half*.8);g.closePath();g.fill();
   g.strokeStyle=grad;g.lineWidth=max(.4,R*.0025);g.globalAlpha=opacity*.88;
   g.beginPath();
   const amount=sharp?78:24;
   for(let i=0;i<amount;i++){
     const q=sin(i*37.583)*.75+cos(i*7.04)*.25,k=(.5+.5*sin(i*12.99+phase))*.65+.35;
     const u=mix(start,end,k);line(g,start,q*half,u,q*half*u/start);
   }
   g.stroke();
   if(sharp){
     g.lineWidth=max(.72,R*.0032);g.strokeStyle='#f6faff';g.globalAlpha=opacity*.87;g.beginPath();
     for(let i=0;i<61;i++){
       const p=(phase*.35+i*.64343)%1;
       const dx=(.04+.93*p)*length*R+start;
       const d=sin(i*17.52)*half*dx/start*(.25+.76*sin(i*1.58));
       const tail=R*(.006+.14*(1-p)*(.47+.46*cos(i*5.61)));
       line(g,dx,d,dx+tail,d*(1+tail/dx));
     }
     g.stroke();
   }
   g.restore();
 }
 function beams(R,color,energy){
   const g=ctx;
   g.save();g.globalCompositeOperation='lighter';
   const spin=t*.043+turn*.42;
   g.rotate(spin);
   const cells=expanded||w>900?1130:748;
   for(let b=0;b<5;b++){
      g.beginPath();
      for(let j=b;j<cells;j+=5){
        const [a,f,v,s]=sparks[j],k=(ct*(.2+.27*s)+v)%1;
        const xx=cos(a),yy=sin(a);
        const m=.07+.19*(1+sin(a*7-.63*t)+.54*cos(a*17+t));
        const d=R*(1.01+k*k*(.2+v*.61)*(.56+energy)+.05*f),l=R*(.006+f*f*m*.38)*(1-k*.62);
        line(g,xx*d,yy*d,xx*(d+l),yy*(d+l));
      }
      g.strokeStyle=b===3?color:'#afcbef';
      g.lineWidth=max(.4,R*.0023);
      g.globalAlpha=.082+.046*b;g.stroke();
   }
   for(let j=0;j<26;j++){
      const a=TAU*j/26+.05*sin(j*91.7);
      const k=abs(sin(.61*t+1.7*j+1.2*sin(j*12.77)));
      stream(R,a,.05+k*k*(.19+energy*.19),.023+.024*k,'#a5c5ff',.05+.22*k,ct+j,false);
   }
   for(let n=0;n<8;n++){
     const a=.79*n+.134*cos(n*14.56)+.075*sin(n+t*.39);
     const k=max(0,sin(ct*1.32+n*5.73))**2;
     const direction=.68+.35*cos(a*2);
     const l=direction*(.26+.62*k+.35*energy);
     const shade=n%3===1?color:'#e2eeff';
     stream(R,a,l,.044+.043*k,shade,.44+.53*k,ct+n,true);
     stream(R,a-.115,l*.7,.018,shade,.32+.42*k,ct+n*.62,true);
     haloSpot(cos(a)*R,sin(a)*R,R*.165,shade,.164+.31*k);
   }
   g.restore();
 }


 // The detail view reveals the individual particles along the active beam.
 const grains=Array.from({length:1480},()=>[rand(),rand(),rand(),rand()]);
 function jet(R,color,energy,z){
   const g=ctx;
   const length=w*.51*(.94+.13*energy);
   const width=min(w*.21,h*(side?.10:.195));
   g.save();g.globalCompositeOperation='lighter';
   g.rotate((side?.012:.044)*sin(.69*t));
   const a=length/R;
   stream(R,0,a*.84,width/R*.42,'#d9ebff',.35*z,ct,true);
   stream(R,.012,a*.67,width/R*.27,color,.49*z,ct,true);
   stream(R,-width/R*.87,a*.71,width/R*.083,'#fff6ff',.83*z,ct,true);
   stream(R,width/R*.67,a*.68,width/R*.139,'#bed1ff',.44*z,ct,true);
   haloSpot(R,0,width*.95,color,.45*z);
   for(let b=0;b<6;b++){
     g.beginPath();
     for(let i=b;i<grains.length;i+=6){
       const [phase,offset,speed,m]=grains[i],track=(phase+ct*(.287+.36*speed))%1;
       const progress=track*track;
       const spread=(offset-.5)*width*(1.32+progress*.64);
       const extent=length*(.46+speed*.52);
       const reach=progress*extent;
       const d=R+reach;
       const y=spread+reach*(offset-.5)*.12;
       const x=sqrt(d*d-y*y);
       const tail=extent*(.006+m*m*.072)*(1.1-progress*.47);
       line(g,x,y,x+tail,y+tail*(offset-.5)*.17);
     }
     g.lineWidth=max(.55,min(1.64,w*.00091))*(.45+b*.139);
     g.strokeStyle=b===2?color:'#f0f5ff';
     g.globalAlpha=z*(.33+.1*b);g.stroke();
   }
   g.restore();
 }
 function measure(){
   w=field.clientWidth;h=field.clientHeight;
   if(!w||!h)return;
   scale=min(clamp(devicePixelRatio,1.25,1.95),sqrt(2600000/(w*h)));
   const width=Math.round(w*scale),height=Math.round(h*scale);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   side=desktop.matches&&!expanded;
   compact=!side&&w<=760;
   angles=compact?tallAngles:wideAngles;
   if(side){angles=tabs.map((el,i)=>(i-3.5)*.1);beamAngle=angles[active]||0}
   ranges=side?tabs.map((_,i)=>i):angles.map((a,i)=>i).sort((a,b)=>angles[a]-angles[b]);
   layout=tabs.map(el=>[el.offsetLeft+el.offsetWidth*.5,el.offsetTop,el.offsetWidth*.5,el.offsetHeight*.5]);
   redraw();
 }
 function routes(){
   const g=ctx;
   if(zoom>.99)return;
   g.save();
   for(let i=0;i<tabs.length;i++){
     const a=angles[i],chosen=active===i,hot=chosen||hover===i;
     const [cx,cy,hw,hh]=layout[i],col=hot?accents[i]:'#87adcf';
     const px=x+cos(a)*r*1.041,py=y+sin(a)*r*1.041;
     const inner=compact&&(i<2||i>=6);
     const ax=side?cx-hw:inner?cx+(i%2?-hw:hw):compact?cx:cx+(i<4?hw:-hw);
     const ay=compact&&!inner?cy+(i<4?hh:-hh):cy;
     const bend=min(abs(px-ax),abs(py-ay),r*.23);
     const bx=px-Math.sign(px-ax)*bend,by=py-Math.sign(py-ay)*bend;
     g.globalAlpha=(1-zoom)*(hot?.94:.65);
     g.lineWidth=hot?1.6:1.12;g.strokeStyle=col;
     g.beginPath();g.moveTo(ax,ay);
     if(side){
       g.lineTo(px+min(abs(ay-py),abs(ax-px)*.64),ay);
     }else if(inner){
       const lane=w*.5+(i%2?3:-3);
       g.lineTo(lane,ay);g.lineTo(lane,py-Math.sign(py-ay)*min(abs(py-ay)*.48,abs(px-lane)));
     }else if(compact){
       g.lineTo(ax,py-Math.sign(py-ay)*min(abs(py-ay)*.55,abs(px-ax)));
     }else{
       g.lineTo(bx,ay);if(by!==ay)g.lineTo(bx,by);
     }
     g.lineTo(px,py);g.stroke();
     if(chosen){
       g.setLineDash([3,12]);g.lineDashOffset=-t*20;g.strokeStyle='#fff';g.stroke();g.setLineDash([]);
     }
     g.fillStyle=col;g.fillRect(ax-1.8,ay-1.8,3.6,3.6);
     g.fillStyle='#021021';g.beginPath();g.arc(px,py,hot?5:3.6,0,TAU);g.fill();
     g.strokeStyle=col;g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(px,py,hot?2.5:1.7,0,TAU);g.fill();
     if(chosen){
       g.globalAlpha=(1-zoom)*(.4+.35*sin(t*3));circleAround(px,py,8+2*sin(t*3),col);
     }
   }
   g.restore();
 }
 function paint(){
   if(!w||!h||!layout.length)return;
   const space=w*.5-layout[1][0]-layout[1][2]-max(w*.037,22);
   const normal=compact?min(w*.419,h*.5-(expanded?190:(h<689&&w<455?186:211))):min(w*.307,h*(expanded?.388:.377),space);
   const z=zoom*zoom*(3-2*zoom),detail=max(w*.605,h*.94);
   r=mix(normal,detail,z);
   x=mix(w*.5,w*.543-detail,z)+tiltX*r*.028;
   y=mix(h*.507+(compact&&!expanded?8:0),h*.485,z)+tiltY*r*.027;
   if(side){
     r=clamp(h*.98,w*.79,w*.87);
     x=w*.609-r+tiltX*r*.009;
     y=h*.5+tiltY*r*.016;
     angles=layout.map(([,cy])=>Math.asin(clamp((cy-y)*.897/r,-.89,.89)));
   }
   const g=ctx,color=accents[active];
   const audio=paused?null:lanshanSoundLevel?.();
   const kick=audio?Math.exp(-(audio[0]%1)*6)*.46+audio[1]*.48:.22+.14*sin(2.1*t)+.16*cos(t*.38);
   const energy=clamp(.21+kick+burst*.67,.17,1.28);
   g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);g.save();
   g.translate(x,y);
   haloSpot(0,0,r*1.66,'#1554a8',.33);
   haloSpot(0,0,r*1.23,color,.085);
   g.globalAlpha=1;
   g.save();
   g.globalCompositeOperation='lighter';
   for(let i=0;i<499;i++){
     const [a,f,v,s]=sparks[i];
     g.fillStyle=i%6?'#8dbef5':'#fff';g.globalAlpha=.08+s*.42*(.7+.3*sin(a+t));
     const m=.53+s*s*1.35;
     g.fillRect((f-.5)*w,(v-.5)*h,m,m);
   }
   g.globalAlpha=.19;
   circle(g,r*1.16,'#94c3ff',.7);
   circle(g,r*1.27,'#607aa6',.6);
   g.rotate(-turn*.19);g.beginPath();
   for(let i=0;i<240;i++){
     const a=i*TAU/240;
     const radius=(i%10?1.178:1.198)*r;
     line(g,cos(a)*r*1.163,sin(a)*r*1.163,cos(a)*radius,sin(a)*radius);
   }
   g.strokeStyle='#98bceb';g.globalAlpha=.34;g.lineWidth=.9;g.stroke();g.restore();
   weave(r,color,energy);
   beams(r,color,energy);
   if(side){
     g.save();
     g.rotate(beamAngle);
     jet(r,color,energy,.8);g.restore();
   }else if(z>.01)jet(r,color,energy,z);
   if(!rotor)rotor=createHaloBelt(2048);
   rotor.update(t,energy,active,turn,side?1:z);
   g.save();g.rotate(turn);g.imageSmoothingQuality=side||z>.5?'low':'medium';
   g.drawImage(rotor.canvas,-1.04*r,-1.04*r,2.08*r,2.08*r);
   g.restore();
   const selected=angles[active];
   g.globalCompositeOperation='lighter';
   circle(g,r*.74,'#d6f1ffe0',max(.67,r*.0017));
   circle(g,r*1.002,'#ffffffde',max(.84,r*.0018));
   for(let i=0;i<tabs.length;i++){
     const a=angles[i],hot=active===i||hover===i;
     const arc=side?min(.05,h*.036/r):.223;
     g.globalAlpha=hot?.94:.26;
     circle(g,r*1.04,hot?accents[i]:'#d1e6ff',hot?max(1.6,r*.004):.85,a-arc,a+arc);
     if(hot){
       g.globalAlpha=.25+.23*energy;
       circle(g,r*.718,accents[i],max(1.3,r*.006),a-arc*.94,a+arc*.94);
     }
   }
   haloSpot(r*cos(selected),r*sin(selected),r*(.33+.16*burst),color,.35+.22*energy);
   if(burst>.01){
     for(let n=-2;n<=2;n++){
       stream(r,selected+.128*n,.58+.4*(1-burst),.06,color,burst*.83,ct+n*.2,true);
     }
     g.globalAlpha=burst*.52;
     circle(g,r*(1.035+.45*(1-burst)),color,max(.5,burst*1.5),selected-.73,selected+.73);
   }
   g.restore();routes();
 }
 function animate(now){
   raf=0;
   if(document.hidden||!(visible||expanded))return;
   // During a chapter transition keep the current ring frame, leaving time
   // for high-resolution scroll input. The first frame still paints on entry.
   if(force || (!root.classList.contains('wheel-step') && now-last>=30)){
     const dt=last?clamp((now-last)/1000,0,.09):0;
     last=now;force=false;
     if(!paused&&!drag){
       turn+=dt*((side?.048:.092)+stepSpeed);
       stepSpeed*=Math.exp(-dt*4);
       t+=dt;ct+=dt*1.34;
       burst*=Math.exp(-dt*3.12);
     }
     const alpha=paused?1:1-Math.exp(-dt*8);
     if(side)beamAngle=mix(beamAngle,angles[active]||0,alpha);
     zoom=mix(zoom,+focus,alpha);
     if(abs(zoom-(+focus))<.003)zoom=+focus;
     tiltX=mix(tiltX,tx,alpha);tiltY=mix(tiltY,ty,alpha);
     paint();
   }
   if(!paused&&!panel.open)raf=requestAnimationFrame(animate);
 }
 function redraw(){
   force=true;
   if(!raf&&(visible||expanded)&&!document.hidden)raf=requestAnimationFrame(animate);
 }
 function updateInfo(){
   const label=document.createElement('span');label.textContent=groups[active].code;
   info.replaceChildren(label,groups[active].name);
   rig.style.setProperty('--pulse',accents[active]);
 }
 field.addEventListener('department',e=>{
   active=e.detail;burst=paused?0:1;if(paused)beamAngle=angles[active];updateInfo();redraw();
 });
 panel.addEventListener('close',()=>{last=0;highlight(-1);redraw()});
 function highlight(i){
   if(hover===i)return;
   hover=i;tabs.forEach((el,j)=>el.classList.toggle('hover',j===i));redraw();
 }
 tabs.forEach((el,j)=>{
   el.addEventListener('pointerenter',()=>highlight(j));
   el.addEventListener('pointerleave',()=>highlight(-1));
 });
 function position(e){
   const box=canvas.getBoundingClientRect();
   const a=e.clientX-box.left-x,b=e.clientY-box.top-y;
   const angle=atan2(b,a);
   const nearest=ranges.reduce((best,i)=>cos(angles[i]-angle)>cos(angles[best]-angle)?i:best,0);
   const distance=Math.hypot(a,b)/r;
   return {angle,zone:distance<.14||distance>1.31?-1:nearest,dx:a/r,dy:b/r};
 }
 function cycle(dir){
   active=ranges[(ranges.indexOf(active)+dir+tabs.length)%tabs.length];
   if(side){tabs[active].click();return}
   tabs.forEach((tab,i)=>pressed(tab,i===active));burst=paused?0:1;
   updateInfo();redraw();
 }
 canvas.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();tabs[active].click()}
 });
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   const p=position(e);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,angle:p.angle,flat:p.zone===-1||focus,moved:false};
   stepSpeed=0;canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');
 });
 canvas.addEventListener('pointermove',e=>{
   const p=position(e);
   if(!drag){
     if(e.pointerType==='mouse'){
       if(!paused){tx=clamp(p.dx,-1,1);ty=clamp(p.dy,-1,1)}
       highlight(focus?-1:p.zone);
     }
     return;
   }
   if(e.pointerId!==drag.id)return;
   if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5)return;
   highlight(-1);drag.moved=true;
   const da=p.angle-drag.angle;
   const delta=drag.flat?(e.clientX-drag.lastX)/min(w*.32,r):atan2(sin(da),cos(da));
   turn+=delta;stepSpeed=paused?0:clamp(delta*14,-1.3,1.3);
   drag.angle=p.angle;drag.lastX=e.clientX;redraw();
 });
 function release(e){
   if(!drag||drag.id!==e.pointerId)return;
   const clicked=!drag.moved&&e.type==='pointerup';drag=null;
   canvas.classList.remove('dragging');
   if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
   if(clicked){
     const i=position(e).zone;
     if(!side||i!==-1)tabs[i===-1||focus?active:i].click();
   }
   redraw();
 }
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,release));
 canvas.addEventListener('pointerleave',()=>{tx=ty=0;highlight(-1)});
 function pause(value){
   paused=value;stepSpeed=burst=0;tx=ty=0;
   pauseButton.setAttribute('aria-pressed',String(value));
   pauseButton.title=value?'继续旋转':'暂停光环';pauseButton.setAttribute('aria-label',pauseButton.title);
   pauseButton.querySelector('path').setAttribute('d',value?'M6 4L19 12L6 20Z':'M8 5v14m8-14v14');
   redraw();
 }
 function detailView(value){
   focus=value;
   modal.classList.toggle('focused',value);
   zoomButton.setAttribute('aria-pressed',String(value));
   zoomButton.textContent=value?'查看全环':'聚焦细节';redraw();
 }
 function full(value){
   if(value===expanded)return;
   expanded=value;zoom=0;detailView(false);
   expand.setAttribute('aria-pressed',String(value));
   expand.title=value?'收起光环':'放大光环';expand.setAttribute('aria-label',expand.title);
   if(value){
     dock.style.height=rig.offsetHeight+'px';
     slot.append(rig);modal.showModal();
   }else{
     if(modal.open)modal.close();
     dock.append(rig);dock.style.height='';expand.focus({preventScroll:true});
   }
   measure();
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();full(false)});
 modal.addEventListener('close',()=>{if(!modal.open)full(false)});
 document.getElementById('close-halo').onclick=()=>full(false);
 expand.onclick=()=>full(!expanded);
 pauseButton.onclick=()=>pause(!paused);
 zoomButton.onclick=()=>detailView(!focus);
 motion.addEventListener('change',e=>pause(e.matches));
 new ResizeObserver(measure).observe(field);
 // Once the ring slides behind the fixed header, stop redrawing it.
 new IntersectionObserver(([entry])=>{
   visible=entry.intersectionRatio>=.16;
   if(visible){last=0;redraw()}
 },{threshold:.16}).observe(field);
 document.addEventListener('visibilitychange',()=>{last=0;redraw()});
 if(active===-1)active=0;
 updateInfo();pause(paused);measure();
})();


/* china-map.js */
// DataV.GeoAtlas, nationwide outlines and provincial boundaries. See README for sources.
// Albers equal-area, 25° / 47° N, 105° E. South China Sea inset at a separate scale.
const chinaMap = {"border":"M503.9 162.4 504.6 161.4 505.3 160.9 505.4 160.3 506 159.6 506.6 158.8 506.9 159 507.2 158.7 507.7 158.7 507.6 158.5 507.3 158.5 507.3 158 507.7 157.6 508 157.4 508.5 156.9 509.1 156.6 509.2 156.2 509.4 156.1 509.6 156.2 510 156 510.4 156.2 510.3 155.8 510.6 155.7 510.5 155.3 510.8 155 511.2 154.9 511.2 154.6 511.4 154.2 511.7 154.4 512.2 154.2 512.1 154 511.8 154 511.8 153.7 512.2 153.1 512.7 152.6 513.1 152.9 513.4 152.6 513.5 152.3 513.9 152.6 514.2 152.5 514.5 151.8 514.8 151.8 514.8 151.4 515 151.2 514.8 151 515.1 150.8 515 150.5 515.2 150.2 515.1 149.9 515.4 149.8 515.5 149.5 516.3 148.7 516.4 147.9 516.6 147.8 516.6 147.2 517 146.4 517.4 146 517.7 146.3 517.8 146.1 517.3 145.7 517.5 144 517.6 143.8 517.4 143.3 517.6 143.1 517.6 142.6 517.9 142.6 518.2 142.4 518.4 141.9 518.1 141.8 518.1 141.5 518.3 141.4 519 141.8 519 141.3 519.4 141.4 519.4 141.1 519.5 140.7 519.8 140.4 520 140.4 520 140.8 520.3 140.7 520.6 141 521 140.9 521.1 141.4 521 141.7 521.6 141.9 521.6 142.1 521.9 142.1 522 142.4 522.4 142.3 522 142.8 522 143.1 522.4 143 522.6 143.1 523.1 143.1 523.5 143.2 523.2 143.4 523.6 143.4 524.2 143.5 524.1 143.3 524.5 143.2 524.7 143.4 525 143.3 525 143.1 525.5 143.1 525.7 143 525.9 143.4 526.3 143.3 526.5 143.5 526.9 143.3 527.7 143.1 528.3 143 528.4 143.2 528.4 142.7 528.7 142.8 528.8 142.6 529.2 142.6 529.4 142.8 529.4 142.5 529.9 143 530.4 142.9 530.3 143.1 530.5 143.2 530.9 142.6 531.1 142.5 531.3 141.7 531.2 141.4 531.6 140.9 531.6 140.4 531.3 139.9 530.8 139.4 530.4 139.4 530 139.1 529.7 138.5 529.4 138.4 529.2 137.9 529.1 137.3 528.9 136.7 528.2 136.3 528.6 135.9 530.2 135.5 531.1 135.3 531.6 135.2 531.9 135.4 532.7 135.1 532.7 134.8 533 134.7 533.2 134.9 533.5 134.8 533.7 134.4 534.1 134.5 534.2 134.3 535.1 134.4 535.5 134.2 535.4 133.6 535.5 133.4 535.8 133.4 536 133.1 536 132.8 536.5 132.6 536.8 132 537.1 131.7 537 131.4 536.7 131.4 536.7 131.1 536.9 131 537 130.8 536.8 130.7 537.1 130.2 536.8 130 536.8 129.8 537.5 129.4 537.3 129.3 537.4 129 537.6 129 537.5 128.7 537.7 128.7 537.7 128.9 537.9 128.9 537.9 128.6 538.3 128.6 538.8 128.8 539.3 129.3 539.5 129 539.4 128.8 539.6 128.6 539.6 128.5 539.4 128.3 539.7 128.1 540 128.4 540.4 128.3 540.6 127.7 540.4 127.4 540.4 126.9 540.3 126.4 540.5 126 540.2 125.8 540.4 125.3 540.1 125 540.1 124.4 540.2 124 540.1 123.4 540.2 123.2 540.1 122.6 540.3 122.4 540.1 122.2 540.1 121.9 540.4 121.9 540.3 121.5 540.7 121.3 540.9 121.7 541.2 121.6 541.4 121.7 541.8 121.5 542 121.2 542.3 121.3 542.2 121.6 542.3 121.8 542.1 122 542.4 122.1 542.7 122 543 122 543.4 121.9 543.6 122 543.5 122.4 543.6 123.1 543.8 123.7 544 124 544.2 124 544.7 124.5 545.1 124.7 545.3 124.9 545.5 124.7 545.7 124.8 545.7 125.2 545.8 125.4 546.1 125.1 545.9 124.9 546 124.5 546.3 124.4 546.4 124.8 547 125.8 547.2 125.8 547.3 126.4 547.8 126.3 547.4 126.2 547.3 125.8 547 125.6 546.9 125.1 547.2 124.8 547.2 124.4 546.7 123.8 546.1 123.6 545.7 123.8 545.3 123.7 545.1 123.5 545.4 122.9 545.9 122.6 546.1 122.2 546.4 122.1 546.8 121.7 547.1 121.6 547.2 121.7 547.5 121.5 547.7 121.5 547.8 121 548.1 120.9 548.5 121.1 548.7 120.9 548.9 120.7 549.2 120.9 549.7 120.7 549.3 120.2 549.4 120 550.1 120 550.3 119.7 550.2 119.3 549.9 119.3 549.9 119 549.7 118.8 549.7 118.3 550.1 118.2 550 117.7 550.2 117.4 550.1 116.7 549.9 116.6 549.9 116.2 550.2 115.8 550.2 115.4 550 114.7 550.3 114.3 550 113.8 550.1 113.6 550 113.1 549.9 113.1 549.7 113.3 549 113 548.9 112.3 548.8 112.1 548.8 111.4 548.7 111.3 548.5 110.8 548.6 110.6 548.3 110 548.2 109.6 548.3 108.9 548.2 108.3 548 108.3 548 107.4 548.1 107.3 548.2 107.2 548.3 107.1 544.8 100.3 544.6 100.3 544.5 99.9 544.3 99.8 544.2 99.6 543.8 99.6 543.7 99.3 543.4 99.4 543.3 99.1 544 98.5 544.2 98.2 544 98 544.5 97.6 544.8 97.7 544.9 97.9 545.3 97.6 545.4 97.7 545.6 97.2 545.6 97.1 545.8 96.7 546 96.8 546.2 96.7 546.7 96.8 547 96.6 546.8 96.4 547.1 96.1 547.3 95.7 547.7 95.2 548 94.5 547.9 94.3 547.6 94.3 547.6 93.6 547.9 93.3 548.2 93.4 548.5 93.4 548.3 93 548.5 92.5 548.5 92.2 548.8 91.8 549 91.7 549.3 92.3 549.7 92.3 550 92.5 551.4 92.5 553.2 92.6 556.3 92.7 557.1 92.7 557.6 93 557.9 93 558.1 92.7 558.4 92.4 558.5 91.9 558.7 91.9 558.7 91.5 558.9 91.4 558.6 90.5 558.2 90.2 558.3 90 558.1 89.8 558.2 89.2 558.1 89 558.2 88.8 558 88.1 558.2 88 558.1 87.7 558.2 87.1 558.5 86.9 559 86.3 559.1 86.3 559.4 85.9 559.6 85.8 559.4 85.5 559.8 85.2 559.6 85.1 559.9 84.9 559.8 84.5 559.4 84.5 559.4 84.2 559.6 84 559.4 83.6 559.6 83.5 559.3 83.4 559.2 83 559.3 82.9 559.2 82.6 559.3 82.4 559.6 82.2 559.9 82.4 560.1 81.9 559.9 81.5 560.4 81.4 560.3 80.9 560.5 80.1 560.5 79.8 559.9 79.3 559.9 78.9 560.3 78.7 560.5 78.4 560.5 78 560.8 78.2 561 77.8 560.8 77.6 561.1 77.5 561.1 77.2 560.9 76.9 561 76.6 560.5 76.7 560.5 76.4 560.9 76.1 560.9 75.8 560.4 75.4 560.1 75.5 560 75.3 560.1 74.6 560.1 73.8 560.6 73.1 560.5 72.3 560.4 71.8 560.5 71.5 560.2 71.2 560.2 70.8 560 70.4 560.1 69.8 559.9 69.3 560.1 69 560 68.3 560.1 67.9 560.7 67.6 560.6 67.3 560.5 66.8 560.2 66.5 559.7 66.2 559.6 65.4 559.7 65.1 560.1 64.7 560 64.5 560.2 64 560.4 63.8 561.5 63.4 561.7 63.1 562 62.9 561.9 62.4 562.2 62 562.4 61.4 562.3 60.9 562.7 59.8 562.5 59.3 561.6 59 561.4 58.5 561.4 58.3 561.2 58.1 560.8 58.2 560.6 57.8 560.2 57.5 560 57 560.4 56.1 560.4 55.2 560.2 54.3 560.8 53.7 561.3 53.1 562.2 52.4 562.7 51.8 562.6 51.4 562.3 51.2 562.2 51.5 561.9 51.6 561.3 51.6 561.1 51.9 561 52.4 560.8 52.7 560.4 52.9 559.9 52.6 559.4 52.7 559 52.9 558.4 52.9 558 53.2 557.6 53.6 556.4 54 556.1 54.5 555.9 54.7 555.5 54.7 555.3 54.9 555.1 55.3 554.7 55.4 554.3 55.8 554 55.9 553.8 56.2 553.4 56.3 553.3 57.2 553.1 57.3 552.6 57.3 552.5 57.5 552.5 58.2 551.8 58.5 551.5 58.5 550.8 58.9 550.2 58.8 549.8 58.8 549.4 58.9 548.9 59.4 548.8 59.7 548.8 60 548.7 60.3 548 60.9 547.8 61.7 547.4 61.8 547 61.6 546.8 61.7 546.6 62 546.7 62.2 547 62.5 546.9 62.9 546.7 63.3 546.6 63.7 546.8 64.3 546.5 64.6 545.9 64.7 545 64.5 544.7 64.6 544.5 64.9 544.5 65.2 544.3 65.4 543.9 65.4 543.7 65.6 543.1 65.8 542.5 65.8 542.4 66.3 541.8 66.3 541.3 66.6 540.6 66.4 540.2 66.5 540 67.1 539.6 67.2 539.4 67 539.2 66.6 539.1 66.5 538.4 66.5 537.8 66.9 537.1 67 536.8 67.1 536.5 67.6 536.1 67.8 535.4 68 535 67.9 534.9 67.7 534.6 66.6 533.8 65.7 533.6 65.6 532.7 65.2 532.3 64.9 532 64.8 531.6 64.2 531.6 64 532.1 63.1 532 62.7 532 62.4 532.2 62.2 532.4 61.8 532 61.4 531.7 61.3 531.3 60.8 531.2 60.4 531.3 60 531.2 59.7 530.8 59.7 530.4 60.2 530.2 60.1 529.9 59.2 529.8 59.1 529.2 59 529.2 58.7 529.3 58.1 529.3 57 529.6 56.1 529.5 55.8 529 56 528.7 56.3 528.2 56.3 527.9 55.9 527.5 56.1 526.6 56.7 526.3 56.8 526.1 56.6 525.2 56.1 524.7 55.9 524.3 55.5 523.7 55.5 523.5 55.3 523.6 55.1 523.3 54.8 523 54.8 522.8 54.6 522.8 54.4 522.6 54.1 522.2 54.2 521.9 54 521.8 53.5 521.5 53.2 521.2 53.1 520.6 53.5 520.3 53.4 519.9 52.4 519.6 52.1 519.1 52.1 518.7 52.3 518.6 52.5 518.8 53 518.7 53.1 518.4 53.2 517.9 52.9 517.5 52.9 517.3 53.1 517.1 53.5 516.7 53.6 516.5 53.5 515.9 52.7 515.3 52.7 514.8 52.5 514.3 52.9 514 52.8 514 52.5 514.2 51.9 514.1 51.7 513.6 51.7 513.5 52 513 52 512.7 51.9 512.1 51.9 511.9 52.1 511.1 52.3 510.9 52.9 510.4 52.8 510.1 52.9 509.7 53.2 509.3 53.2 508.9 53.2 508.3 53 507.9 53 507.6 53.3 506.9 53.3 506.6 52.9 506 52.7 505.7 52.4 505.5 51.6 505.3 51.5 504.8 51.6 504.3 51.2 504.2 50.8 504.2 50.1 504.1 49.9 503.7 49.5 503.5 48.8 503.9 47.8 504 47.3 503.8 46.6 502.6 46.6 502 46.4 501.6 46 501.7 45.2 501.6 44.9 501.2 44.8 501 44.7 501.1 44 501.3 43.7 501.3 43.3 500.6 42.6 500.4 42.2 500.5 41.8 500.3 41.6 499.9 41.4 498.9 40.2 498.6 39.9 498.1 39.7 497.5 39.1 497 38.9 496.8 38.1 496.5 37.4 496.6 36.9 496.8 36.3 496.8 36 496.7 35.9 496.1 36.1 496.1 36.4 496.3 36.5 496.5 36.8 496.4 36.9 496.1 37 495.7 36.7 495.6 36.4 495.7 36 496.2 35.9 496.3 35.7 496 35.2 495.5 35.2 495.2 35.1 495.1 34.9 495.2 34.4 495.3 34.1 495.2 33.9 494.1 33.7 494 33.5 494.3 32.9 494.1 32.6 494.1 32.2 494 32.1 493.6 32.1 493.4 31.8 493.2 31.7 492.8 31.2 492.5 30.7 492 30.3 491.6 30.1 491.6 29.7 491.4 29.5 491.4 29.3 491.6 29 491.8 29.1 491.9 28.1 491.9 27.9 491.4 27.8 491.1 27.8 490.7 27.6 490.3 27.7 490 27.6 489.9 27.2 490.2 26.9 490.4 26.6 490.7 26.6 490.6 26.4 489.9 26.4 489.7 26.1 489.9 25.9 489.9 25.5 489.6 25.2 489.1 24.8 488.7 24.9 488.5 24.7 488.6 24.3 488 23.9 487.4 23.7 487.4 23.9 487.2 24 486.9 23.8 486.6 23.5 486.6 23.3 486.7 23 487.2 22.9 487.2 22.7 486.9 22.3 487.3 22 487.3 21.9 486.8 21.6 486.6 21.7 486.5 22.2 486.3 22.2 486.1 21.9 485.9 21.6 485.3 21.2 485.3 20.9 485.1 20.9 484.7 21 484.6 21.2 484.4 21.2 484.1 21.5 484 21.4 483.9 21 484.3 20.5 484.3 20 483.8 19.9 483.5 19.7 483.4 19.4 483.2 19.2 483 19.3 482.7 19.7 482.5 19.6 482.4 19.3 482 19.2 481.2 19 481 19 480.5 18.7 480.1 18.6 479.7 18.6 479 18.8 478.5 19 478 19.4 478.3 19.9 478.1 20.1 477.7 19.7 477.4 19.8 477 19.8 476.8 19.7 476.8 19.3 476.5 19.2 475.9 19.3 475.7 19.5 475.3 19.5 475.2 19.4 474.8 19.4 474.6 19.2 474.3 19.1 473.9 18.4 473.2 18 472.9 18.1 472.4 18.5 471.9 18 471.6 18 471.3 17.8 470.4 17.3 469.9 17.4 469.5 17.4 469.2 17.4 468.9 17.1 468.6 17 468.4 17.1 468.3 17.5 468.1 17.6 468.2 17.3 468.1 17.1 467.9 17 467.7 17.2 467.9 17.6 467.9 17.7 467.7 17.6 467.5 17.4 467.1 17.4 466.4 17.3 466.2 17.3 465.9 17.5 465.7 18 465.4 18.2 465.1 18.1 464.8 18.2 464.1 18.6 463.8 18.9 463.3 19 462.9 19 462.3 19.2 461.8 19.2 461.4 19.4 461.1 19.4 460.7 19.6 460.2 19.4 460 19.1 459.5 19.5 459.2 19.7 458.8 19.7 458.5 20.2 458.3 20.3 457.9 20.3 456.9 20.5 456.5 20.7 456.1 21 455.7 21 455.1 21.6 454.5 21.9 453.9 22.1 453.4 22.2 453.2 22.5 452.7 22.8 452.2 22.8 452 22.9 451.8 22.6 451.5 22.9 450.8 22.9 450.7 23 450.3 23 450.2 23.2 449.9 23.4 450.1 23.7 450 23.7 449.5 24.1 449.2 24.5 449.2 24.9 449 25 449 25.3 448.5 25.6 448.3 26.1 447.8 26.5 447.6 27.1 447.3 27.4 447.3 27.8 446.9 28 447 28.2 446.5 28.6 446.3 29 446 29 445.8 29.3 445.3 29.5 445.7 30.2 445.5 30.9 445.7 31.4 445.9 31.5 446.3 31.4 446.8 31.5 447.3 30.9 448.1 30.8 448.5 30.5 448.7 30.6 449.3 30.9 449.6 30.9 449.8 31.1 450 31.1 450.3 31.3 450.6 31.3 450.3 31.6 450.5 31.8 450.4 32.2 450.5 32.5 450.3 33 450.3 33.2 450.1 33.3 450.2 33.7 450.4 33.9 450.7 34 450.9 34.3 451.2 34.3 451.2 34.9 451.6 35.3 451.5 35.6 451.6 35.9 451.5 36.2 451.3 36.3 451.1 36.7 451.2 36.9 451.4 37 451.3 37.3 451.1 37.6 451.1 38 450.4 38.3 450.4 38.6 449.9 38.6 450 39 449.5 39.3 449.5 39.5 449.3 39.8 448.9 39.9 448.8 40.3 448.4 40.7 448.1 41.2 447.5 41.3 447.6 41.6 447.4 41.8 447.3 42.4 447.5 42.6 447.3 43.1 447.1 43.3 447.1 43.6 447.3 43.8 447.2 44 447.1 44.5 446.7 44.6 446.8 44.8 447 44.9 446.6 45.2 446.7 45.6 446.2 45.9 446.4 46.1 446.2 46.3 446.4 46.6 446.1 46.6 446 46.7 446.2 47.1 446.2 47.7 446.1 47.8 446.2 48 445.9 48.3 446 48.5 445.7 48.9 445.4 49.1 445.2 49.4 445 50 444.6 50.6 444.7 51.2 444.9 51.3 444.8 51.8 444.9 51.9 444.6 52.7 444.4 52.8 444.1 52.9 444.2 53.1 444 53.5 443.6 53.7 443.5 53.9 443.7 54.2 443.5 54.6 443.5 55.1 443.5 55.6 443.3 55.7 443.3 56 443 56 442.7 56.4 443.1 56.4 443 56.6 443.2 56.8 443.5 56.5 443.8 56.7 443.9 56.5 444.2 56.6 444.5 56.5 444.7 56.8 444.5 57.1 444.5 57.7 444.4 58 444.7 58.2 444.6 58.3 444.7 58.6 444.4 58.7 444.3 59.1 444 59.7 443.7 59.6 443.7 59.8 443.6 60.3 443.3 60.4 443.1 60.8 442.3 61 442.2 60.9 441 61.5 440.8 61.5 440.6 61.6 440.1 61.6 439.7 62 439.4 62 439.2 62.5 438.9 62.8 438.9 63.2 438.6 63.1 438.2 63.3 438.4 63.6 438.3 63.8 437.8 64 437.6 64.3 437.2 64.5 437.2 65 436.8 65.4 436.6 65.3 436.3 65.9 435.8 66 435.7 65.9 435.4 66.3 434.8 66.4 434.7 66.8 434.5 67.2 433.1 66.8 431.9 66.3 430.4 66.4 428.8 66 426.2 64.6 426 64.6 424.4 69.5 422.3 75.9 422.6 76.5 422.6 76.6 421.1 79.6 420.9 80.1 421.4 82.9 421.3 83 419.3 84.3 419.5 84.6 419.5 84.9 420 86.9 423 89.3 423.2 89.2 424.1 87.7 424.3 87.5 425.2 86.8 426.7 87.1 428.2 86.3 429.1 86.1 429.8 86.1 431.5 86.7 434 88.4 434.6 87 434.8 87 434.8 86.7 436.6 83.9 437.2 83.7 437.8 83.8 438.4 83.7 438.8 83.4 438.9 83.2 439.1 83.3 439.8 83.2 439.8 83.3 440.2 83.5 440.7 83.4 440.8 83.3 441.2 83.3 441.4 83.5 442.3 83.4 444.2 85.6 447.1 86.4 447.4 87.8 447.9 87.9 449.1 88.2 448.9 88.8 449.2 88.8 449.4 89.1 449.8 89.3 450 89.5 450.9 90 451 90.6 451.5 90.5 452.2 91 452.7 91.7 453.2 92.4 453.1 92.6 453.1 92.9 453.6 93.4 453.8 93.9 454.3 94 454.4 94.6 454.6 95.2 454.5 95.6 454.7 96.1 454.6 96.6 454.2 96.7 453.8 96.6 453.9 96.7 453.7 97.2 453.4 97.4 453 97.8 453 97.6 452.7 97.4 452.3 97.5 452 97.4 451.5 97.5 451 97.5 450.6 98 450.5 97.8 450.2 98 449.7 97.6 449.2 97.7 448.8 97.6 448.6 97.8 448.2 97.5 447.6 96.8 447.2 97.1 446.9 97 446.8 96.5 446.3 96.7 446 97.3 446 97.7 445.1 97.7 444.8 97.4 444.5 97.8 443.4 97.8 443.1 97.6 442.3 97.6 442 97.9 441.8 98 441.5 98.3 441 98.5 440.4 99.1 440 99.1 440 99.3 439.5 99.4 439.1 99.9 439.2 100.1 438.8 100.4 438.5 100.4 438.3 100.6 438 100.7 437.4 100.3 437.2 99.9 437 99.8 436.3 99.9 435.7 100.2 436 100.8 435.7 101.6 435.6 102.1 435.7 102.4 435.7 102.7 434.7 102.8 433.5 103 431.8 103 431.5 103 431.4 103.3 430.9 103.7 430.3 103.8 429.7 104.2 429.6 104.6 429.4 105 428.8 106.1 428.6 106.2 427.7 108.2 427.6 109.2 428 109.6 427.9 109.7 428.1 110.3 427.9 110.3 427.6 110.7 427.6 111 427.3 111.4 426.9 111.5 426.2 111.5 426.2 111.8 425.5 112.2 425 112.9 423.9 114.4 423 114.7 421.4 115.4 419.9 115.5 418.4 115.8 417.9 115.8 416.5 115.4 415.4 115.9 415 116.1 415 116.8 414.9 117.3 414.5 118.1 414.1 118.5 413.7 119.3 413.4 119.4 412.6 120.3 412.3 120.8 412.1 121.3 411.7 121.6 410.4 121.9 410.1 122.5 409.7 122.7 409 123.4 408.4 124 407.7 123.9 407.4 123.7 404.3 123.7 403.7 123.5 402.9 123.4 402.2 123.4 401.1 123.1 400.1 122.6 399.6 121.8 398.7 121.1 398.4 121.2 396.2 121.2 395.8 121 395.3 121.1 394.6 121.6 393.5 122.6 393 123.9 392.6 124.8 392.3 125.7 392.2 126.4 392.3 127.2 392 127.5 391.9 128 391.6 128.2 391.3 129.3 391.2 129.7 391.3 130.1 392 130.4 392.2 130.7 392.3 131.3 392.5 131.7 393.4 132.9 393.7 133.2 394.3 133.4 395.2 134.2 396 135.5 396.1 136.3 396 136.9 395.5 137.2 394.8 137.3 393.4 139.2 393.1 139.5 392.2 139.5 391.7 139.7 391.4 140.2 390.1 140.7 389.8 140.9 389.2 141.2 388.8 141.6 387.3 143.7 386.9 144.3 386.6 144.4 386.3 145 386.3 145.2 385.9 146.2 384.6 147.4 384.4 148.1 383.7 148.5 382.1 149.4 381.8 149.8 380.2 149.9 378.8 150.7 378.4 150.9 377.3 151.9 376.8 152.1 375.3 152.4 373.1 152.3 372.7 152.4 371.6 153.1 371.2 152.8 370.5 152.9 369 152.6 367.1 152.7 366.6 152.5 365.4 152.8 364.9 152.9 364.6 153.1 364.2 153.2 362.5 153.1 361.2 153.2 360.6 152.7 360.3 152.7 359 153.3 358.7 153.8 357 154.4 354.8 154.7 353.4 155.3 351.4 156.3 351.2 156.4 348.5 157.8 346.2 158.7 345 159.4 343.3 160.5 342.5 161 342 161 340.2 162.9 339.5 162.1 338.5 162.1 337.6 162.2 336.2 162 336.2 159.6 335.3 159.8 334.4 160 332.5 160.4 330.8 160.4 327.4 159.5 327.1 159.4 325.3 158.5 323.8 157.7 321.3 156.2 320.6 156.2 319.9 156.1 319.2 156.3 316.3 155.3 316.1 155.2 314.6 152.8 314 152 313.7 151.9 312 151.6 309.8 150.9 306.4 149.8 306.1 149.8 302 149.4 301.5 150 299.4 149.8 299.1 149.8 295.3 150.5 290.8 149.8 287.5 149.2 284.6 148.8 281.7 148 277.3 146.8 276.4 146.6 274.7 146.9 272.9 146.8 270 146.8 269.9 144.9 266.7 140.8 266.4 140.2 266.4 138.6 265.6 136.5 265.4 135.7 265.1 134.3 265 133.5 264.4 131.7 263.6 131.6 263.2 131.4 262.8 131.3 263.1 130.6 263.2 129.8 263.4 129.1 263.7 128.9 263.9 128.5 263.8 128.3 262.4 128.4 261.5 128.4 260.4 128.5 260.1 128 259.1 127.6 258.7 127.4 258.3 127.3 258 126.6 257.6 126 257.2 125.8 256.6 125.2 255.9 125 255.7 125 255.5 124.3 255.2 124 254.8 123.5 254.7 123.2 254.3 123 253.6 122.3 251.1 120.5 251.1 120.2 250.3 119.8 249.6 119.2 249 119.3 248.5 118.9 248.1 118.7 248 118.9 247.6 118.7 247 118.3 246.4 118.4 246.1 118.2 245.6 118.2 245.1 118.1 245.1 117.9 244.8 117.7 244.5 117.8 243.9 117.6 243.2 117.8 242.1 117.7 241.7 117.9 241 117.6 240.5 117.6 240.3 117.4 239.7 117.4 238.7 116.6 238.3 116.4 237 116.4 236.4 116.2 235.5 116.3 234.5 116.1 234 115.7 233.7 115 233.5 115 233.1 115.5 232.8 115.2 232.1 115 232 114.8 231.7 114.7 231.6 114.2 231.3 114 230.7 114 230.4 113.9 230 114 229.3 114 229.2 113.8 229.5 113.4 229.4 113 229.1 112.7 228.9 112.8 229 112.4 228.8 111.5 228.9 111.2 228.5 110.8 228.2 110.5 228.4 109.4 228.9 107.8 229.7 106.7 230.6 105.9 231.8 104.9 231.8 104.4 231.9 103.8 231.7 103.3 231.5 102.6 231.6 102.4 231.3 101.5 232 100.9 232.2 100.4 232.4 100.2 232.6 99.6 232.8 99.4 233 98.9 233 98.7 232.6 98.6 232.9 97.7 233.1 97.2 232.9 96.6 232.7 96.5 232.7 96.3 232.4 95.8 232.6 95.2 232.4 95.1 232.4 94.5 232.3 94.3 231.8 93.8 231.3 93.8 230.9 92.7 230.7 92.3 230.3 91.3 230.1 91.2 230 90.3 229.8 89.9 230.1 89.2 230 89 229.7 88.9 229.7 88.5 229.9 88.2 229.9 87.8 229.5 87.2 229.4 86.6 229.2 86.2 229.5 86.1 229.2 85.6 228.3 85.2 228.1 85 227.8 85 227.4 84.3 227.4 83.8 227.6 83.3 227.5 83.1 227.3 83.2 226.7 83 226.6 83.4 226 83.4 225.2 83.3 225.1 82.6 224.5 82.3 224.5 81.9 224.2 81.6 224.3 81.1 224.1 80.8 223.5 80.8 222.7 80.5 222.5 80.7 222.1 80.7 221.9 81 221.4 81.1 220.9 80.8 220.3 80.8 220.1 80.5 220.1 80 219.6 79.5 219.5 79.2 218.6 79.2 218.5 78.8 218 78.5 217.9 78.2 217.6 78.3 217.4 78.1 217.2 77.6 217.2 77.2 217.1 77 217.4 76.4 217.2 76.2 217.3 76 217 75.9 216.9 75.5 216.8 75.4 216.5 75.6 216.3 75.5 215.8 75 215.9 74.7 215.6 74.4 215 74.1 214.7 74.1 214.4 73.7 214.3 73.7 214.1 73.4 213.7 73.3 213.2 72.9 213.2 72.7 213.6 72.5 213.7 72.2 214.3 71.8 214.3 71.5 214.1 71.5 213.9 71.1 213.5 70.7 213.3 70.9 212.9 70.3 212.6 70.3 212.4 70 212.6 70 212.4 69.7 212.4 69.4 212.1 69.3 212.3 68.8 212.6 68.8 212.7 68.7 213.2 68.7 213.2 68.5 213.5 68.4 213.3 68.2 213.4 67.9 213.1 67.5 213.3 67.3 213.2 67.1 213.4 66.9 213.4 66.5 213.2 66.5 213.2 66.2 213 66 212.8 66.1 212.4 66 212.1 66.2 211.6 66.1 211.3 66.2 211 66.1 210.8 66.2 210.8 66.6 210.2 66.8 209.9 66.4 209.3 66.2 208.9 66.1 208.7 65.7 208 65.5 207.8 65.7 207.2 65.4 206.8 65.5 206.3 65.4 206 65.6 205.9 66.1 205.8 66.2 205.3 66.4 204.9 66.7 204.8 67.1 204.9 67.8 205.1 67.9 205.3 68.4 205.2 68.6 204.8 68.8 204.6 69 204.7 69.7 204.6 69.8 204 70.3 203.9 70.5 203.5 70.6 203.4 70.8 203 71.1 202.9 71.5 201.5 71.9 201.3 71.7 200.7 71.6 200.4 72 200 72.2 198.8 71.8 197.8 71.7 196.8 71.7 196.5 71.8 195.9 72.5 195.8 72.8 195.6 73.2 195.2 73.5 195.1 73.8 194.8 73.9 194.6 74.2 194.4 74.5 194.3 75 194.1 75.4 194.1 75.8 193.6 81 193.5 81.6 193.9 82.4 193.9 82.9 193.6 83.6 193.7 84 193.5 84.4 193.4 84.7 193 85.1 192.5 85.4 192.1 85.9 192 86.3 191.2 86.1 190.6 86.1 190.3 86.1 190 85.8 189.5 86 189.1 86.4 188.5 86.6 188.3 86.9 187.5 87 187.4 87.4 187.1 87.6 187 87.5 186.6 86.7 186.6 86.4 186.1 86 185.9 85.6 185.5 85.6 185.3 85.7 184.5 85.5 184 85.6 183.5 85.1 183 85.2 182.8 85 182.4 85.1 181.8 84.8 181.4 85 180.8 85.1 180.5 84.9 180.3 84.6 179.9 84.6 179.7 84.8 179.4 84.6 178.6 83.9 178.1 83.9 178.1 83.7 177.2 83.2 177.2 82.9 177 82.9 176.6 82.2 176.2 82.3 176 81.6 175.6 81.6 175.5 81.4 175.1 81.4 174.9 81.2 174.9 80.9 174.6 80.8 174.5 80.6 174.1 80.6 173.5 80.6 173.4 81.1 172.9 82.2 172.4 82.6 172.1 83.5 171.4 84.6 171.4 84.9 170.9 85.1 170.4 86.1 170.1 86.9 169.5 88 168.1 90 167.1 91.4 166.2 93.2 165.7 93.2 165.2 93.5 165 94 164.9 94.7 164.7 95.2 164.2 95.8 164 96.4 163.8 96.8 163.7 97.7 164.8 98.9 165.4 99.4 165.6 100.4 165.2 101.7 165 101.9 164.3 102 163.3 101.3 163 100.9 162.3 100.9 161.5 101 161.4 100.9 161.5 100.6 161.2 100.4 160.7 100.5 160.1 100.4 160 99.8 159.7 99.3 159.5 98.5 158.6 98.6 158.4 98.5 157.8 98.7 157.7 99 157.4 98.9 157.3 99.1 156.7 99.2 156.6 99 156.3 99 156.1 99.2 155.7 99 155.3 99.2 154.9 99 154.4 99.1 154.3 99.3 153.9 99.1 153.6 99.4 153.1 99.5 152.7 99.4 152.4 99.4 152 99.7 151.8 99.6 151.5 99.3 150.8 99.1 150.4 99.3 149.7 99.4 149.1 99.2 148.9 98.9 148.5 99.2 148.4 99.4 148 99.6 147.7 99.6 147.5 99.2 147.2 99.2 146.8 99.5 146.4 99.4 146.1 99 146 99.2 145.8 99 145.3 99.2 145.3 99.3 144.6 99.7 144.3 99.7 144.2 99.9 143.7 100.1 144.2 100.6 144 100.9 144.3 101.2 144.2 101.6 145 101.5 145.2 101.6 145.7 101.4 145.8 101.6 145.6 101.9 145.7 102.4 145.9 102.9 146.4 103.2 146.8 104.2 146.9 104.5 146.1 105.7 146.1 106.7 145.9 107.8 145.9 108.2 145.6 108.9 145.6 109.5 145.4 109.7 145.7 110.4 145.7 110.7 145.5 111.5 145.6 111.8 145.5 112 145.7 112.4 145.5 113.4 146.5 117.4 146.4 117.9 146.2 118 146 118.5 145.5 119 145.5 119.2 146.1 119.5 145.9 120 146 120.2 145.9 120.7 146 121 145.8 121.4 145.5 121.2 145.3 121.4 145.1 121.2 144.7 121 144.2 121.1 143.8 121.3 143.1 121.6 142.6 121.6 142.2 121.8 142.3 122.2 142.8 122.9 143.6 123.4 143.6 123.7 142.8 123.7 142.3 123.8 141.9 124 141.3 123.9 140.9 123.7 140.7 123.8 140.6 124.2 140.1 125 140.1 125.2 139.6 125.3 139.4 125.8 139.4 126.2 139.6 126.9 139.8 127.4 139.5 127.5 139.2 128 139.3 128.6 139.1 128.9 139.5 129.4 139.3 129.8 139.4 130.1 139.3 130.4 138.8 130.5 138.2 130.5 138 131 137.9 131 137.9 131.7 138.1 131.9 137.5 132.3 137.2 132 135.8 131.8 135.2 131.9 135.1 132.3 134.8 132.4 134.2 133.1 133.8 133 133.1 132.9 132.8 133.2 132.2 133.3 131.9 133.2 131.5 132.9 131.2 133 130.6 133.3 130.4 133.1 129.9 133.3 129.8 133.4 129.3 133.8 128.6 133.6 128.3 133.9 127.7 133.9 127.5 134.1 127.3 134 127 134 126.3 134.5 126.1 134.5 125.6 134.8 124.9 134.6 124.6 134.7 124.6 134.9 124.3 135.1 124 135.4 123.5 135.1 122.9 135.4 122.2 135.6 121.7 135.5 121.6 135.6 121.3 135.5 121.1 135.6 120.4 135.2 119.8 135.3 119.7 135.4 119.7 135.7 119.3 136.3 119.1 136.9 118.8 136.9 117.6 137.1 117.1 136.9 116.5 137.1 116.3 137.2 116.1 137.7 116.1 138.1 115.8 138.1 115.6 138.4 115.3 138.2 114.8 138.3 114.6 138.2 114.1 138.1 114 138.3 113.7 138 113.1 137.9 113.2 137.7 112.7 137.4 112.3 137.2 111.7 137.5 111.3 137.1 110.7 137.1 110.3 136.7 110.2 136.4 109.7 136.2 109.5 136 108.9 136.4 108.5 136.3 108 136.7 107.8 136.7 107.2 136.8 106.9 137.2 106.6 138.2 106.1 138.5 105.7 138.6 105.6 138.9 105.7 139.4 105.4 139.8 105.3 140.2 104.9 140.3 104.7 140.5 104.3 140.8 104.1 141.1 103.9 141.6 103.5 141.9 103.2 141.9 102.8 142.2 102.4 142.2 102.4 142 101.8 142.5 101.9 141.9 101.6 141.5 101.7 141.3 101.1 141.6 100.7 141.7 100.4 141.4 99.9 141.3 99.7 141.3 99.6 141.6 99.4 141.6 99.1 141.2 98.6 141.5 98.3 142 98.1 141.8 97.7 141.6 97.7 141.4 97.2 141.6 96.9 141.5 96.6 141.6 96.6 140.9 96.5 140.6 96.8 140.1 97.2 139.9 97.4 139.6 96.8 138.9 96.8 138.5 97 137.9 97.1 137.7 96.9 137.2 96.5 137.2 95.7 137.5 95.3 137.9 94.6 137.9 93.9 138.4 93.7 138.3 93.4 138.6 93.1 138.6 92.6 138.2 92.2 138.4 91.8 138.2 91.7 137.9 91.4 138 91.2 137.8 90.7 137.1 90.4 136.9 90.2 137 90 137.4 89.8 137.6 90.3 139 89.9 139 89.7 138.7 88.7 138.4 88.5 138.8 88.2 139.1 87.8 138.9 87.4 139 86.8 139.5 86.4 139.6 85.8 140.1 85 140.3 84.7 140 84.4 140 84.4 139.7 83.2 139.6 83 139.7 82.3 139.5 82.1 139.8 81.4 140 81.7 140.3 80.9 140.9 80.6 141.5 80 141.8 79.7 142.6 80.1 142.9 80.2 143.2 80 144.6 79.7 144.6 79.6 144.9 79.3 145.1 79.3 145.2 78.9 145.7 78.6 145.7 77.9 145.6 77.1 145.2 76.8 145.2 76.4 145.7 75.6 145.8 75.9 146.3 75.7 146.9 75.5 147.1 75.7 147.2 75.7 147.6 76.1 147.7 76.1 147.9 76.1 148.5 76.3 148.7 76.4 149.3 76.3 149.7 76.3 150.3 76.6 150.4 77 150.3 77 150.7 76.9 151.3 76.6 151.7 76.2 151.3 76 151.3 75.6 151.6 75.3 152 75.5 152.3 75.6 153.1 75.3 153.7 75.5 154.7 75.3 155 75.6 155.4 76 155.6 76.1 156.1 76.7 156.5 77 156.3 77.4 156.5 77.4 156 77.7 155.7 77.9 155.8 78.4 155.2 79 155.6 80 155.9 80.5 156.2 80.8 156.5 81.2 156.5 81.4 157 81.9 157.3 82.2 157.3 82.6 158.1 83.1 158.3 83.3 159 83.6 159.1 83.4 160 82.9 160.4 82.4 160.7 82.5 161.2 82.3 161.3 82.3 162 82 162.5 82 163.2 82.2 164.2 82.5 164.4 82.2 164.9 82.1 165.6 82.1 166 81.9 166.3 82.3 167 82.4 167.3 81.7 167.7 81.5 167.7 81.3 168 81 168.1 81.1 169.5 81.5 169.9 81.4 170.1 81.7 170.3 82.1 170.3 82.1 170.6 82.3 171 82.4 171.6 82 171.8 82.1 172.2 81.8 172.5 81.4 172.4 80.8 172.6 80 172.5 79.7 172.9 78.9 172.9 78.8 172.5 78.6 172 78.4 171.9 77.7 172.3 77.6 171.9 77.2 171.8 76.9 172.1 76.7 171.8 76.4 171.8 76 172.2 75.9 172.6 75.7 172.7 75.8 173.1 75.7 173.6 76 173.6 76.2 174.2 76.6 174.2 76.8 174 77.5 174 77.6 174.7 78 174.9 78.2 174.6 78.6 174.7 78.4 175.2 78.5 175.5 78.6 176.1 79 176.2 79 175.8 79.7 175.8 80 175.6 80.2 175.8 81.2 176 81.1 176.2 81.6 176.8 82 176.7 82.5 177.1 83 177.3 82.7 177.8 82.9 178.2 82.8 178.7 82.5 179.2 82.6 180 83.1 179.8 83.3 180.1 83.4 179.6 83.8 179.8 84.3 179.9 84.9 180.3 85.5 181 85.9 181.6 86.3 182.7 86 182.9 86.4 183.7 86.5 184.9 85.9 185.4 85.8 185.8 86.1 186.6 86.1 187 85.7 186.8 85.5 187.5 85.1 187.4 84.7 187.6 84.6 188.4 84.8 188.9 85.1 189.2 85.3 189.1 85.7 189.3 85.7 189.8 85.9 190.7 85.5 191.4 85.6 191.6 86.1 191.8 86.2 191.6 86.8 191.8 87.4 192.1 87.5 191.7 88 192 88.5 191.7 88.8 191.9 89.3 191.5 89.6 191.9 89.3 192.2 89.3 192.5 89.1 192.7 89.1 193.3 89.9 193.8 90.3 195 91 195.1 91.3 195.8 91.8 196.2 92.1 196.1 92.7 196.5 92.8 196.8 93.5 197.6 94.6 197.6 94.7 197.8 94.8 198.2 95.1 198.6 95.6 198.9 96.2 198.8 96.7 199 96.8 199.2 97.2 199.4 97.4 199.2 97.6 199.6 98 199.5 98.3 199.2 98.6 199.4 98.9 199.1 99.1 199.5 99.3 199.5 99.6 199.9 99.7 199.7 99.9 199.9 100.5 199.9 100.6 200.2 100.8 200 101.6 200.2 101.3 200.4 101.2 200.7 100.5 201.1 100.1 201.3 100 201.8 99.7 202.8 100 203.4 99.8 204.2 99.9 204.4 100.3 204.4 100.4 204.9 100.1 205.2 100.3 205.8 100.6 206 100.3 206.4 100.4 207 100.6 207.1 100.2 208.3 100 208.4 99.9 208.9 100.3 209.2 100.1 209.8 100.2 210.1 100.7 210.5 101.2 210.6 101.4 210.8 101.3 211.4 101.9 211.1 102.3 211.3 102.4 211.5 102.3 212 102.5 212.1 103 211.9 103.6 212.2 103.6 212.5 104 212.8 103.7 213.1 104.3 213.5 104.7 214.1 104.8 214.6 105.4 214.3 105.5 214.6 106 215.1 105.8 215.3 105.4 215.1 105 216.1 104.8 216.2 104.5 216.8 104.3 216.9 104.1 216.6 103.5 216.9 103.3 216.7 102.6 217.1 101.9 216.9 101.7 217.6 102.3 218.1 102.3 218.3 102.1 219 102.3 219.1 102.1 219.5 102 220.1 101.9 220.4 101.9 221.1 101 221.6 100.8 221.8 101 222.2 101.4 222.3 101 223 101.5 224 101.6 224.8 102 225 102.4 225.5 102.4 226 102.8 226.2 102.9 226.9 103.2 227.2 103 227.4 103.3 227.8 103.6 228.1 103.6 228.3 103.3 228.8 103.2 230 103.4 230.6 103.8 231 103.4 231.5 103.4 232 103.1 232.7 103.5 232.9 103.6 233.5 103.2 234 103.3 234.5 103.3 234.9 102.8 235.3 102.5 235.7 102 235.6 101.8 235.8 101.3 235.9 101.1 236.5 100.8 237 100.5 236.8 99.9 236.7 99.4 237.1 99 236.4 98.8 236 98.3 235.5 98.2 235 98.2 234 98.6 233.6 98.3 232.9 98.5 232.4 97.9 232.5 97.8 232.7 97.2 232.9 96.9 232.8 96.7 233 96.2 232.9 95.9 233.2 95.2 233.1 94.9 233.5 95 233.8 95.3 234.7 95 235.3 95.1 235.6 95 235.9 95.2 236.3 94.7 236.9 94.2 237.1 94.1 237.2 94.3 238.1 94.7 238 94.8 238.4 95.3 239.3 95.2 239.6 96 240.2 96.4 240.8 96.4 241 96 241.4 95.2 241.6 95.1 241.9 95.4 242.5 95.6 243.9 95.9 243.9 95.9 244.3 96.2 244.7 96 245 95.4 245.3 95 245.3 94.7 245.9 95 245.9 95.2 246.5 94.7 246.9 94.6 247.3 94.8 248 95.3 248.3 95.5 248 95.5 248.5 95.8 248.9 95.8 249.2 96.2 250.1 95.9 250.5 96 251.4 96.4 251.6 96.6 252.1 97.5 252.1 97.7 252.3 97.7 252.9 98.7 253 98.7 252.4 99.2 252.3 99.7 252 99.9 252.2 99.8 252.7 100.5 252.7 100.7 253.6 101.1 254.1 101.7 253.9 101.9 253.7 102.3 254.2 102.6 254.4 103 255.5 103.6 255.6 103.7 255.9 103.5 256.2 104 256.7 103.8 257 103.8 257.6 104.1 258 104.2 258.7 105 259.4 105.8 259.3 106.2 259.6 106.7 259.8 106.9 260.4 107.6 260.6 107.7 260.9 108.2 261.1 108.5 261.6 108.9 261.5 109.3 261.7 109.7 262.3 110 262.4 110.6 263.6 111.5 264.1 111.6 264.5 112.2 264.6 112.5 265 112.4 265.4 112.6 266.1 112.5 266.7 112.7 266.9 112.5 267.2 112.7 267.7 113.6 268.1 113.9 268.1 113.9 267.8 114.3 267.6 114.5 267.2 114.4 266.5 115 266.7 115.7 266.3 115.8 265.9 116.1 265.6 116 265.3 116.3 265.2 116.1 265 116.2 264.4 116.5 264.4 116.3 264.1 116.5 263.9 116.8 264.1 117.1 264.5 117.6 264.8 117.9 264.2 118.3 264.4 118.5 264.1 119.3 264.7 119.6 265.1 120.6 265.5 121.2 265.9 121.3 265.8 121.6 266.3 121.9 266.2 122.2 266.3 122.7 266.3 122.9 266.8 122.7 267 122.5 267.6 122.7 268 123.1 268.2 123.1 268.7 122.8 268.9 122.7 269.5 123.3 269.6 123.8 270.2 124.1 270.1 124.3 270.5 124.7 270.6 124.8 270.9 125.2 271.2 125.3 271.5 126 271.6 126.2 272.5 126.5 272.7 126.2 273.1 127 273.1 127.2 273.6 126.7 274 127.3 274.2 127.4 274.6 127.8 274.8 127.8 275.1 128.3 275.2 129 275.2 129 275.7 129.5 275.7 130 276.6 130.5 276.5 130.7 276.6 130.7 276.9 131.2 276.9 131.6 277.4 131.6 278.1 132 278.2 132.4 279.2 132.7 279.3 132.6 280 132.8 280.4 132.8 280.9 133.1 281.1 133.4 282 133.7 282.1 133.8 282.4 134.3 282.6 134.5 282.3 135.2 281.9 135.9 282 136.2 281.6 136.5 281.6 137.1 281.4 137.5 281.6 137.9 281.6 137.9 282 138.4 282 139 282.3 139 282.8 139.7 283 139.6 283.3 139.3 283.4 139.2 284.1 139.5 284.3 139.2 284.7 139.2 285.1 139.5 285.1 139.6 285.4 139.3 286.2 139.2 286.9 139.5 286.9 140 287.4 140.1 287.4 140.7 287.7 140.6 287.9 140.9 288 140.9 288.7 141.2 289.1 141.9 289.2 142.5 289.4 142.7 289.7 142.8 290.1 143.1 290.3 143 290.7 143.7 291.1 144.4 291.7 144.8 291.6 145.6 291.8 145.8 291.5 146.5 290.9 147.2 291.1 147.4 291.5 147.8 291.8 147.6 292.2 147.5 292.6 147.1 293.2 146.5 293.4 146.6 294.4 146.3 294.7 146.9 295.1 147.2 295 147.7 295.7 148.5 295.7 148.7 296 149.2 295.6 149.6 295.5 150.2 295.7 150.9 296.2 150.8 296.7 151.4 296.4 151.9 295.5 152.2 295.6 152.2 297.2 152.5 297.7 153.1 298.1 153.1 298.6 153.4 298.9 153.3 299.5 153.9 300.4 153.5 300.8 153.9 301.3 154.4 301.4 155.2 301.3 155 300.2 155.1 299.4 155.5 299.5 155.7 299.2 156.3 298.7 156.5 299.6 156.3 299.7 156.3 301 156.7 301 157 301.4 157.8 301.8 157.9 302.1 158.3 302.1 158.6 301.7 159 301.7 159.1 301.2 159.4 300.7 159.6 300.7 159.8 300.1 160.1 300.3 160.2 300.6 160.5 300.7 160.7 300.4 161.1 300.4 161.5 300.6 161.7 300.9 161.5 301.3 162.2 301.6 162.5 301.6 162.7 301.9 163.1 302.1 163.1 302.5 164 302.7 164.4 303.2 164.6 304.1 165.1 304.4 165.6 304.6 165.9 304.3 166.2 304.3 166.5 304.6 167 304.7 167.6 304.4 167.5 304.7 167.9 304.9 169.2 304.7 169.2 305.2 170 305.1 169.9 305.4 170.5 305.5 171.1 305 171.2 304.6 171.7 304.3 172.6 304.7 173.1 305.1 173.7 305 174.2 305.2 174.3 305.5 174.6 305.4 174.5 304.9 174.9 304.5 175.4 304.8 175.8 304.6 175.8 304.9 176.9 304.5 177.3 304.7 177.7 304.5 178.1 304.5 178.4 304.2 178.9 304.4 179.1 303.8 179.7 303.8 180 303.6 180.2 304.1 181 304.3 181.4 304.9 181.7 305.1 181.6 306.1 181.7 306.1 181.8 307 181.5 307.3 181.5 308.1 181.2 308.4 181.2 308.9 180.8 309.1 180.7 309.5 180.2 309.9 180.4 310.5 180.1 311 180.3 311.8 180.5 312.1 180.8 312.1 181 312.8 181.2 312.8 181 313.4 181.3 313.6 181.6 314.2 182.5 314 182.7 313.5 183.5 313.3 183.9 312.7 183.5 311.9 183.2 311.5 183.4 310.8 184 310.4 183.8 310 183.8 309.7 184.4 309.4 185.2 308.1 185.8 307.6 186.6 307.4 187.5 306.5 187.8 305.8 188.3 305.3 188.6 305.3 189.4 304.6 190.5 304.6 191.1 304.4 191.3 303.9 192 304.3 192.3 304.8 193 304.8 193.4 305.2 193.5 305.5 193.9 305.3 194.2 305.5 194.5 305 194.9 305.1 195.1 305.4 195.4 305.7 196.1 305.7 196.7 306.5 196.8 306.8 197.3 306.9 197.7 307.2 198 307 198.6 307.3 198.7 307.6 199.9 307.1 200.2 307.4 200.8 307.7 200.8 308 201.2 308.5 201.6 308.8 202.2 308.9 202.4 309.1 202.2 309.5 202.7 310 203.5 310.3 204 309.8 204 309.4 204.2 309 204.8 308.8 205.1 309.1 205.8 308.2 207.2 309 207.4 309.4 207.3 309.8 207.9 310.2 208.5 310.4 208.5 310.8 207.9 310.8 207.7 311.1 208.4 311.2 208.6 311.9 208.3 312.7 207.7 313.1 207.6 313.3 207.8 313.7 207.6 313.8 207.7 314.3 208.1 314.7 208.4 314.8 208.9 315.3 209.2 315.4 210.1 315.2 211.1 315.7 211.8 315.6 211.8 316 212.2 316.6 212.6 318 212.3 318.1 212 318.4 211.8 318.9 211.5 319.1 211.4 319.8 211.5 320.4 211.8 320.6 212.1 321.6 211.8 322.7 212.7 322.7 213.6 322.5 214.8 322.6 215.8 322.5 216.3 322.3 217.3 322.3 217.6 322.4 218.8 323.1 219.8 323.1 221.2 323.6 221.8 323.7 223 323.5 226.4 323.6 227 323.4 228.3 322.9 229 322.9 229.2 322.7 229.5 321.3 230.8 319.9 231.8 319.2 232.8 318.4 233.6 317.6 234.2 317.1 234.9 317.2 235.4 317.2 235.8 317.2 236.2 317.1 236.7 317.2 238.1 316.7 238.7 316.4 239.3 316.3 239.9 316 240.4 315.9 241 315.4 241.7 315.1 242.3 315 244.5 314.1 245 313.3 245.3 313 245.6 312.3 245.8 311.9 246.3 311.7 247.2 311.6 248.7 310.9 249.3 310.7 249.8 310.8 250.3 310.6 250.7 310.6 250.9 310.8 250.9 311.3 251.2 311.3 251.7 311.8 252.5 312 252.8 311.8 253.7 311.8 254.5 311.7 254.7 312.8 255.3 313.1 255.6 313.1 255.6 312.8 255.9 312.6 256.3 312.9 256.6 313.8 257 313.7 257.7 314.3 257.8 314.7 258.3 315.2 258.5 315.2 259.2 315.5 259.4 316 259.8 316.2 260.4 316.2 261 316.5 261.3 317.1 261.7 317.1 261.8 317.9 262.1 317.9 262.2 317.5 262.9 317.2 263.8 316.3 264.3 316.1 264.5 316.5 265.1 316.5 265 316.3 265.1 315.6 265.5 315.1 265.2 314.9 265.2 314.5 264.6 314.6 264.5 314.4 264.8 314 264.7 313.7 265 313.5 265.1 313 265.1 312.5 265.5 312.5 265.6 312.1 265.8 311.9 266.2 312.2 266.3 311.9 266.8 311.6 266.5 311.4 266.5 310.9 266.7 310.5 266.9 310.3 266.8 310.1 267 309.7 267.5 309.2 267.8 309.6 268.1 309.4 268.6 309.6 269 310.2 269 311 269.3 311.3 269.5 311.8 270 311.9 270.3 311.5 270.6 311.5 271.6 312.8 271.5 313.3 271.7 313.6 272 313.4 272.3 313.5 272.3 313.8 272.7 314.2 272.9 314.6 272.5 315.9 272.6 316.3 273 316.5 273.2 317.1 272.8 317.5 273.2 318 273.3 319.3 273.8 319.8 274 320.6 274 321.3 274.2 321.4 274.7 321.4 275.1 321.1 275.2 319.9 275.3 319.7 275.6 320.1 276.2 320.3 276.4 320 276.7 320.7 276.7 320.9 277.3 321 277.4 320.8 277.9 321.2 277.6 321.9 277.8 322.2 277.6 322.6 277.7 322.8 277.7 323.3 278 323.7 277.9 324.2 277.8 324.4 277.8 324.9 277.5 325 277.6 325.9 277.6 326.6 278.1 326.9 278 327.3 277.7 327.4 277.9 328.8 277.6 329.1 277.9 329.7 277.6 330.9 277.9 331 277.8 331.3 277.9 331.8 277.8 332.2 277.6 332.4 277.6 333.2 277.4 333.8 277.5 333.9 277.3 334.8 276.7 335.2 276.6 336 277 336.1 277.2 336.6 276.9 336.9 277 337.3 276.4 337.7 276.3 337.1 276.1 337 275.5 337.3 275.7 338 275.8 339 276 339 276.5 339.5 276.6 340.3 276.3 340.7 275.9 340.9 275.1 340.3 274.8 340.4 274.3 341.1 274.1 341.5 274 342.1 273.5 342.3 273.4 343.1 272.6 343.3 272.5 343.6 271.8 342.8 271.1 342.6 271.2 343.2 270.9 343.7 270.6 343.8 270.8 344.4 270.5 345.3 270.2 345.2 270.1 345.6 269.8 346 269.2 346.1 269.1 346.3 268.4 347 268 347 267.8 346.5 267.4 346.3 266.9 347.6 266.3 348.4 266.1 348.3 266.1 348.8 266 349.5 266 350.3 266.6 350.7 266.7 351 266.3 351.3 265.5 351.2 265.1 351.5 264.3 351.8 264 352 264.2 352.4 264.2 353.6 263.9 354.8 263.6 355.3 264.2 355.5 265 355.3 265.1 355.9 265.4 356.4 264.9 356.6 264.9 357.1 265.4 357.1 265.9 357.6 265.5 357.9 265.4 358.4 265.7 358.6 265.6 358.7 265.5 358.7 265.4 359.2 265.1 359.4 265 359.4 264.4 359.8 264.2 360.3 263.7 360.5 263.2 360.9 263.1 361.1 264 361.6 264.3 361.9 264.3 362.2 264.7 361.8 265.1 361.9 265.2 361.6 265.6 361.5 265.9 361 266.1 361.1 266.6 360.8 267 360.9 267.1 360.4 267.9 360.3 268 360.1 269.1 359.8 269.4 359.7 269.5 359.7 270.2 359.7 270.4 359.5 271.7 359.8 272 359.6 273.1 359.6 273.2 359.6 273.8 359.6 274.2 360.2 274.8 359.9 275.1 360 275.5 359.7 276.6 359.7 276.8 359.8 277.2 359.6 277.3 360.2 276.4 360.9 276 360.9 275.5 361.5 275.3 361.3 275 361.6 275.2 361.7 275 362.2 275.2 363 274.8 363.3 275.1 363.5 276 363.6 276.3 364.3 276.2 364.5 276.4 364.8 276.5 365.3 276.9 365.5 276.8 365.8 276.4 365.9 276 366.3 276.2 367.1 276.7 367 277 367.7 277.1 368.4 276.6 368.7 276.9 368.7 277.2 369 277.1 369.5 276.7 370.1 276.8 370.4 277.8 370.7 278.4 370.7 278.2 371.3 278.8 371.6 279.7 371.5 280.4 371.8 280.7 371.5 281.4 371.3 281.7 371.6 282.3 371.9 282.7 371.9 283.2 372.1 283 372.7 283.2 373.2 283.5 373.7 283.1 374 282.3 373.5 282.1 373.7 282.4 374.5 281.7 374.7 281.5 375.4 280.9 375.5 280.8 375.6 281 376 281.4 377.5 281.1 377.9 281.3 378.4 280.4 379.2 279.9 379.4 280.1 380 279.6 380.5 279.6 381 279.3 381.2 279 381.7 279.1 381.9 278.7 382 279.4 382.5 280.2 382.6 280.8 382.8 281.3 382.8 282.2 382.5 282.5 382.8 283 382.7 283.1 382.9 283.2 382.8 283.9 382.9 284.4 383.3 285 383.3 286.2 383.8 286.2 383.4 287.2 383.6 287.1 384 287.5 384.5 287.3 385.1 287 385.2 286.8 386.2 287.2 387.5 287.8 387.9 288.3 387.6 288.7 387.6 289.1 388 288.4 388.9 288.6 389.1 288.6 389.8 289 390 289.2 389.7 289.4 389.8 289.7 390.3 290.4 390.2 290.9 389.6 291.9 389.6 292.3 390.5 292.8 390.4 293.3 390.6 294.5 390 295 389.9 295.2 389.5 295.6 389.4 295.8 388.9 296.2 388.7 296.5 388.3 296.8 388.2 297.2 388.1 298 388 298.9 387.2 299.2 387.3 299.1 387.6 299.1 388.2 299.5 388.4 299.6 389.3 299.4 389.6 300 389.7 300 390.2 300.2 390.4 299.8 390.6 299.8 391.2 299.3 391.3 299.7 392.2 300.3 392.5 300.3 392.8 300 393.3 300.7 393.9 301.8 393.4 302.3 393.5 303.3 393.2 304.1 393.4 303.9 393.9 304.1 394.1 304.8 393.9 305.1 394.5 305.8 394.5 306.1 393.8 306.5 393.8 306.5 393.3 306.1 392.9 305.6 392.8 305.5 392.3 305.7 391.5 305.6 390.7 306 390.4 305.8 390.1 305.8 389.6 306.3 389.7 306.6 389.3 306.4 389 306.1 389 306 388.1 305.8 388 306.1 386.8 305.8 386.7 305.7 386.4 305.3 386.1 305.4 385.6 305 385.7 304.4 385.3 304.6 384.9 304.1 383.6 304.4 383.5 304.4 383.1 303.9 382.3 304.1 381.9 304.7 381.8 305.2 380.8 305 380.5 305.3 379.7 305.7 379.6 306.4 379.4 306.9 379.9 306.8 380.2 307.2 380.7 307.6 380.7 307.7 380.2 308.5 380.3 309.2 380 310.1 380.3 310.2 380.7 310.6 380.3 311.5 380.5 311.4 380 312.1 379 312.5 378.9 313 378.2 312.8 377.6 313.3 377.4 313.6 376.7 314.1 376.6 314.5 376.9 314.7 377.4 315.1 377.1 315.6 377.6 316 377.5 317.1 378.4 317.4 378.3 317.9 378.8 318.1 379.4 318.5 379.9 319 380 319.5 380.4 320 380.3 319.9 379.9 321.1 379.1 320.9 378.8 321.3 378.1 321.5 378.2 322.2 377.8 322.2 377.2 322.6 376.7 322.6 376.4 323.2 376.5 323.8 377 323.8 377.6 324 378.1 324.5 378.7 324.7 378.8 325.3 378 325.2 377.6 325.9 376.6 327 377.5 327 377.7 327.2 377.8 327.8 378.6 328.2 379 328.4 379.2 328.6 379.2 329.3 379.9 329.8 379.7 329.8 379.1 329.9 378.9 330.1 377.9 330.2 377.4 330.6 376.9 330.9 376.5 332 376.3 332.4 376.1 332.5 376.3 332.4 376.9 332.5 377.3 333.1 377.4 333.6 377.8 334.1 377.3 334.9 376.9 335.2 376.4 335.9 376.1 336.7 376.4 337.4 376.3 337.3 376 337.6 375.9 337.8 375.6 338.5 375.2 338.7 374.7 338.3 374 338.1 373.2 338.8 373 338.9 372.6 339.2 372.4 339.6 372.7 339.7 372.3 341.1 371.5 341.4 371.6 342 371.3 342.6 371.4 342.8 370.8 343.5 370 343.8 370.3 344 370.8 344.4 371.2 344.8 371.1 345.3 372.1 345.8 372.3 345.9 372.4 346.1 373.6 346.6 373.6 346.9 373.5 347.7 373.7 347.8 374 348.2 374.1 348.5 374.4 348.9 374.5 349.3 375.3 349.4 375.1 350.1 374.9 350.5 375 350.7 374.4 351.4 374.4 351.7 374.5 352.1 374.4 352.7 374.5 353.4 375.3 353.2 375.5 353.5 375.8 354.4 375.9 354.4 375.6 354.9 375.7 355.8 375.3 356 374.9 356.4 375.1 356.9 375.1 357.1 375.6 357.4 375.8 357.6 375.5 358 375.6 358 375.7 358.6 376.3 358.7 376.3 358.8 376.3 358.9 376.3 359 376.3 359.1 376.3 359.3 376.4 359.1 376.8 358.6 377.1 358.7 377.5 358.5 377.7 358 379 357.4 379 357 378.7 356.7 379.6 356.8 380.1 356.5 380.3 356.8 381.2 356.5 381.6 357.6 381.7 357.7 382.2 357.9 382.5 358 383.1 357.7 383.4 358.1 383.6 357.9 383.9 358.2 384.4 358.1 385.1 357.8 385.4 358 385.8 358.4 385.3 359 385.3 359.1 385.6 359.7 385.5 360.4 385.7 360.5 386.1 360.9 386.2 361.2 385.9 361.8 386.3 361.8 386.6 361.4 386.9 361.4 387.3 362.2 387.5 362.8 388 363.3 388.2 363.3 388.4 363.8 388.6 364.1 388.3 364.5 388.2 365 388.9 365.1 389.7 365.4 389.8 365.8 389.2 366.3 389 366.6 389.5 366.4 389.7 367.1 389.8 367.4 389.5 367.6 389.7 368.8 389.4 369.8 389 370.1 389.1 370.4 389 370.7 389.3 370.7 389.6 371.1 389.7 371.4 390.3 372.2 390.1 373 390.5 373.9 390.3 373.5 390 374 389.5 374.4 389.4 374.5 389.9 374.1 390.5 374.3 390.6 375.4 390.1 376.1 390.1 377.1 389.8 378.1 388.4 378.4 388.4 378.8 388.8 379 388.6 379.6 388.9 379.6 389 379.7 389.2 380.3 388.9 380.6 389.1 381.1 388.9 381.8 389.3 383.4 389.3 383.5 389.4 383.6 389.4 383.9 389.4 384 390.1 383.2 390.3 382.9 390.7 383 391.1 383.5 391.1 384 391.4 384.5 391.4 385.1 391 386.9 390.7 387.6 390.5 388.2 390.4 388.6 390.1 388.6 389.4 388.9 389.3 389.4 390 389.9 390.3 390.8 390.4 391.1 390.5 391.9 390.5 392.1 390.6 391.7 391.3 390.7 391.4 390.5 391.6 390.7 392.9 389.8 394 389.8 394.7 389.7 396.3 389.8 397 390.4 398 390.6 398.6 390.8 399.6 391.3 399.7 391.6 400.1 391.6 400.5 391.9 401 392.4 401.2 392.5 401.7 392.2 402 392.2 402.3 392.8 402.9 392.8 403.8 393 404.1 393.7 403.6 394.6 403.5 395 403.9 395.5 403.9 396.1 403.5 396.9 403.5 397.5 403.3 397.8 402.9 398.3 402.9 398.5 402.7 398.9 402 399.4 401.4 399.5 400.8 398.9 399.8 398.7 399 398.5 398.6 397.9 398.7 397.7 398.6 397.8 398.1 397.6 397.1 397.1 396.9 396.9 396.8 396.3 396.9 395.6 396.7 395.3 396.4 395.2 395.4 395.5 395.2 395.5 394.6 395.9 395 395.9 394.7 396.4 394.1 397.4 393.7 397.7 393 398 393 398.5 392.6 398.9 392.8 399.8 392.6 400.2 392.3 400.7 391.4 401.2 390.8 401.5 390.7 402.5 390.7 402.9 390.6 404 389.8 404.7 389.6 405.4 389.5 406.6 389.2 406.6 389.6 406.3 389.6 406.4 390 406.7 389.9 407.4 389.3 407.6 389 408.3 388.7 408.8 388.8 409.1 388.6 409.5 388.8 410 388.4 410.5 388.6 410.7 388.4 410.9 387.7 411.3 387.5 411.9 387.4 412.3 387.7 412.1 388 412.9 387.7 413.5 387.3 413.8 387.4 414.3 387 414 386.8 413.5 386.7 413.5 386.2 414.3 385.6 415.4 385.1 416 385.1 416 385.7 416.5 385.8 416.5 386.1 417.7 385.9 418.4 385.6 418.4 384.9 418.6 384.8 419.2 384.9 419.6 385.3 420.8 385.1 421.1 384.5 422.2 383.2 422.7 383.2 423.3 384 423.7 384 424.3 383.6 424.8 382.6 424.8 382 424.6 381.6 424.7 381.1 425.1 380.7 425.2 381.3 425.8 381.9 425.9 382.2 426.8 383.2 427.2 383.3 427.7 382.9 427.8 382.3 428.9 381.7 429 381.3 429.7 380.9 430.1 380.8 430 380.5 429.9 380.1 429.7 379.7 429.7 379.4 429.9 379.3 430.3 379.1 430.2 378.2 430.4 378.1 430.3 377.8 430.5 377.7 430.9 376.9 430.8 376.7 430.4 376.7 430.3 377.1 429.9 377.1 430.4 376.3 430.8 376.2 431 375.8 431.5 375.6 431.2 374.3 430.7 373.5 431.2 373.3 431.5 373.9 431.6 374.1 432.1 374.8 432.7 375.4 432.9 376.3 433.2 376.4 433.8 375.9 433.8 375.8 434 375.6 434.6 375.6 435.1 375.5 435.2 375.2 435.8 375.1 435.9 374.9 436.5 374.9 436.6 375 437.3 374.7 437.5 374.4 438.1 374.2 438.6 374.3 439.2 375 439.3 375.7 439.6 375.9 440 375.5 440.6 375.3 440.8 374.9 440.6 374.6 440.1 374.5 440 374.2 440.4 373.6 440.1 373.3 439.5 373.5 440 373.1 440.2 373 440.3 372.5 441.2 372.1 441.3 371.8 441.8 372 441.7 372.5 441.7 373.3 441.9 373.5 441.9 374.1 443.2 373.8 443.4 374.4 443.8 374.2 443.8 373.4 443.9 373.1 444.8 372.3 444.7 372.2 445 371.9 445.1 371.4 445.9 371.2 446.4 371.5 446.3 371 446.8 370.8 446.8 371.4 447.7 371.2 447.9 371.3 448.1 372 448.4 372.2 448.9 372.2 449.4 372 450.5 372.4 450.3 372 450.7 371.2 450 371.3 450.3 370.9 450.4 370.4 451.1 369.9 451.5 370.1 452.2 370.2 452.5 370.4 452.7 371.2 453 371.2 453.5 370.6 454 370.3 454.4 370.3 454.7 370 455.2 369.7 455.8 370 456.1 369.7 457.1 368.6 457.2 368.5 457.7 368.2 458.5 368.5 459.2 368.2 459.8 368.2 460.1 367.4 460.4 367.2 460.2 366.8 460.2 366.4 460 366.2 460.2 365.9 461.2 365.5 461.5 365 461.9 364.8 462.6 364.9 462.7 364.4 462.4 364.4 462.2 363.6 462.9 362.4 462.9 362 463.1 361.7 463 361.4 463.4 361 463.8 361.3 464.3 361.2 464.6 360.8 465 360.8 466 360.4 467 360.1 467.2 360.3 468.1 360.2 468.8 359.8 468.6 359.3 469 359.1 469 358.4 469.4 358.2 470 358.3 470.5 357.2 470.4 357 470.5 356.2 470.7 356.1 471.4 356 471.7 355.8 471.8 355.3 472.3 354.6 472.8 354.4 472.9 354.1 472.9 353.4 473.5 352.7 473.6 352.2 474.1 351.8 474.5 351.7 474.9 351.2 474.3 350.3 474 350.4 474 349.8 473.6 349.7 473.8 348.4 474.1 347.9 474.4 347.7 474.6 348 475.4 348.4 476.7 348 476.6 347.6 477.3 347 478 347 478.5 347.3 478.6 348 479.2 347.8 479.7 347 479.7 346.4 479.5 346.6 479.4 346.3 479.5 346 479.9 346.1 480.5 345.1 480.5 344.7 479.1 344.5 479 344.2 479.5 343.8 479.5 344 480 344 480.6 343.6 480.9 343.8 481.1 343.4 481.9 343.5 482.4 343.3 482.4 343.1 481.8 343.1 481.6 342.8 481.8 342.5 482.6 342.6 482.7 342.3 482.5 342.3 482.4 342.3 482.3 342.2 482.5 341.4 482.4 341.3 482 341.7 481.7 341.7 481.1 341 481.9 340.7 481.6 340.3 481.9 340.1 481.9 339.8 481.4 339.7 481.4 339.6 481.4 339.5 481 339.4 480.9 339.4 481.1 339.3 481.1 339.2 481.5 338.9 481.9 339 481.7 339.3 481.9 339.7 482.5 339.4 482.7 339.5 482.6 340 482.4 339.9 482.4 340.3 482.8 340.7 482.9 340.7 483.5 340.6 483.3 340.9 483.5 341.6 483.7 341.1 483.8 340.1 483.5 340 483.1 339.6 483.3 339.3 484 339.7 484.4 339.5 484.8 339.8 485.2 339.4 484.9 338.9 485.3 338.9 485.8 338.6 485.2 338.2 484.8 337.8 484.3 337.9 484.2 338.1 483.9 337.5 483.2 337.4 483.2 337 483.6 336.9 483.8 336.4 484.1 336.1 484.3 336.2 484.3 336.8 484.6 336.9 485.2 336.8 485 336.2 485.1 335.6 485.6 335.8 486.1 335.8 486.1 336.7 486.3 336.3 486.6 336.3 486.5 336.6 486.8 336.8 486.6 337.1 487.3 337.1 487.5 336.6 487.2 336.3 487.4 336.1 487.6 336.6 487.6 336.9 487.8 337.3 488.3 337.2 488.4 336.8 488.3 336.5 488.4 336.1 487.9 336.2 488.4 335.7 488.5 336 489.5 336.4 489.3 336 489.7 335.6 490.3 335.6 490.2 335.4 489.7 335.1 489.7 334.8 490.1 334.7 490.3 334.5 489.7 334.2 489.8 334 489.3 333.9 489.1 333.3 488.4 334 488.2 334.3 488.6 334.7 488.7 335.2 488.4 335.4 488.3 335.6 487.9 335.7 487.6 335.2 487.6 334.8 487.3 334.5 486.8 334.6 486.8 334.2 486.1 334.2 486 333.9 486.7 333.5 487.3 333.4 487.2 333.1 487.4 333 487.2 331.3 487.3 331.1 487.8 330.8 487.9 329.6 487.7 329.4 487.4 329.5 487.1 328.8 486.7 328.5 486.5 328 487 327.6 487 326.9 488 326.5 488.3 326.6 488.3 326.2 488.6 325.9 488.8 326.1 489.2 326 489.7 325.4 489.5 325.2 489.1 325.5 488.3 324.7 488.3 324.5 487.6 323.1 487.1 322.9 486.4 322.9 485.8 323.3 485.5 323 485.8 322.6 485.9 322 486.2 321.7 486.7 322.1 487.9 321.8 488.2 322 488.4 322.3 488.7 322.1 488.5 321.7 488.8 321.1 488.8 320.6 489.9 320.5 490 320.6 489.4 321.3 489.2 321.7 489.3 322 489.1 322.4 488.7 322.5 488.2 322.9 488.1 323.7 488.5 323.8 489.2 323.1 489.1 323 489.4 322.7 489.8 322.7 490.3 322.2 490.6 322.3 491 322 490.6 321.4 491.1 321.1 490.9 320.7 490.5 320.7 490.7 320.2 490.4 320.3 490.3 319.9 490 320 489.7 320 489.8 319.6 490.4 319.3 490.4 318.8 490.4 318.9 490.9 318.8 491.5 318.8 491.6 318 491.8 317.9 491.7 317.4 491.9 317.3 491.6 316.7 492.7 316.6 492.8 316.4 493.3 315.9 493.6 315.9 494.1 315.6 494.3 314.6 494 314.5 494.2 313.7 494.9 313.1 494.9 312.4 495.1 311.7 494.3 310.9 494.2 310.7 494.7 310.1 494.8 309.4 495.3 308.8 495.5 308.2 495.6 308.2 495.9 308.4 496.4 307.1 496.7 306.7 497 306.7 497.6 307.3 498 307.2 498.4 307.3 498.9 307.2 498.7 307.6 498.9 307.4 498.9 307.3 499.2 307.1 499.2 306.5 498.8 306.5 498.8 306.2 498.2 306.4 497.8 306.5 497.1 306 497.2 305.6 497.4 304.3 497.8 303.7 498 303.8 498.4 304.9 498.7 304.9 499.5 304.6 499.8 304.2 500 303.4 500.4 303.3 500.6 302.6 501 301.9 501.2 301.3 501.7 301.2 502.1 301.4 502.2 301.8 502.7 301.6 502.9 300.6 502.8 300.4 502.5 300.5 502.7 300 503 299.8 502.7 299.1 502.3 298.7 502.1 298.1 501.7 298 501.2 297.3 501.1 297.2 502 296.7 502.4 296.3 502.4 295.3 502.1 294.7 502.9 294.5 502.8 294.1 502.4 293.5 502.1 293.2 502 292.8 501.4 292.5 501.3 291.8 500.9 291.6 500.7 291.4 501.9 291.7 502.2 291.5 502.3 291.1 502.5 291.7 502.8 291.7 503.3 291.9 503.5 291.6 504.4 292.1 504.4 291.6 504.5 291.4 504.4 290.9 504 290.5 504.2 290.5 504 289.9 504.3 289.7 504.3 289.5 503.7 289.5 503.8 288.9 503.5 288.8 503.5 288.4 503.8 288.1 503.9 287.6 503.6 287.3 503.5 286.9 503.7 286.5 503.7 286.1 503.3 285.5 502.7 285.5 502.4 285.7 502 285.6 502.8 284.3 503.4 284.1 503.6 283.3 504.1 282.8 504.5 282.5 504.4 282.3 503.2 282.6 503.1 282.3 502.7 282 502.3 282.4 501.4 282.2 500.8 281.8 500.3 281.9 500 281.8 499.5 281.2 499.3 281.2 498.4 280.1 497.6 279.3 496.5 278.6 496.2 278.3 495.8 278 494.8 278.1 494.3 277.8 493.3 277.1 492.9 276.6 493.7 276 494 275.6 494.5 275.3 494.7 275 495.6 274.8 496.1 274.1 496.8 273.5 497.6 273 498.3 272.7 500.4 272.4 500.8 272.8 501.2 273.7 501.6 274 502.5 274.5 503 274.5 502.3 274 501.7 273.9 501.5 273.6 501.3 273 501.1 272.6 500.9 272.2 501.2 271.7 500.9 270.6 500.7 270 500.3 269.5 498.8 268.3 497.8 267.2 496.5 266.6 495.7 266.5 494.5 265.7 493.8 265.5 494 265 494.2 264.6 494.5 264.4 495.7 264.9 496.5 265.1 497 265.2 498.4 265.6 499.1 265.5 499.9 265 499.9 264.7 499.5 263.3 499.3 262.2 498.2 260.6 497.8 259.7 496.8 258.9 496.7 258.7 494.3 258.2 494.5 258 493.7 257.8 494 257.4 493.8 256.8 493.4 256.6 492.9 255 492.5 254.7 492.1 254.6 491.3 254.6 490.2 254.3 489.4 253.9 488.8 253.6 488.3 253.7 488.4 253.4 488.2 252.9 487.7 252.7 488 252.5 488.1 252 488 250.8 487.7 250.5 487.3 249.3 487.1 249.1 486.6 248.9 486.6 248.4 486.1 247.1 485.8 246.8 485.9 246.4 485.7 246.1 485.2 246.1 484.9 245.8 484.5 244.7 484 243.8 483.3 242.8 483.2 242.7 482.9 242.3 482.2 241.1 481.9 240.7 481.7 240.3 480.2 237.8 479.9 236.8 479.4 236 479.3 235.5 477.3 234.8 475.9 234.2 474.5 234.1 474.2 233.8 472.8 233.4 472.5 233.2 472.1 233 471.1 232.5 471.5 231.7 470.9 231.6 470.2 231.7 471.2 231.5 470.6 231.2 470.7 231.4 470.1 231.5 469.5 231.5 469.1 231.3 468.8 231.3 468.6 231 468.3 230.3 468.4 229.9 468.3 229.3 468.4 228.5 468.8 228.2 468.9 228.7 469 228.6 468.9 228.2 469 228.1 469.4 228 469.6 228 470 227.4 469.7 227.3 469.6 226.2 469.9 225.5 470.2 225.1 470.7 225.3 470.6 224.7 471 224.4 470.9 224 471.1 223.3 471.3 222.1 471.3 221.8 471.7 221.5 472 221.4 472.3 221.8 472.3 221.7 472.4 221.4 472.6 221 472.7 221.2 473.1 221.3 473.5 220.9 473.4 220.7 473.6 219.8 473.3 219.8 473.3 219.5 473.6 219.5 474.2 219.9 474.4 219.1 474.2 218.8 474.4 218.1 474.8 217.9 474.8 217.6 475.1 217.6 475.5 217 475.3 217.8 475.5 217.7 475.6 217.4 476 216.7 476.3 216.6 476.4 216.3 476.1 216.1 476.1 216.2 475.8 216.5 475.8 216.1 475.3 216.5 475.6 216.1 475.6 215.7 475.1 215.7 474.8 215.4 474.4 215.4 474.3 215.1 474.6 214.9 474.5 214.6 474.8 214.2 475.2 214.1 475.2 214.2 475.5 214.1 475.6 214.3 476 214.2 475.8 213.8 476 213.7 476.4 214 476.4 214.3 476 215.8 476.5 215.6 477.3 215.5 477.6 215.1 478.2 214.9 478.2 214.8 478.6 214.8 478.8 214.5 479 214.5 479.3 214.3 479.6 214.3 479.4 214 479.4 213.5 479.2 213.1 479.1 212.6 478.9 212.7 478.8 212.1 479.5 212 479 211.4 479.4 210.4 480 210.3 480.1 210.4 480.4 210.7 480.3 211 480.6 211.4 480.9 210.8 480.9 210.7 480.8 210.4 481 210.4 481.2 210.1 481.1 209.7 481.2 209.2 481 209 480.6 209 480.3 208.7 479.9 208.6 480.2 208.4 480.6 208.5 480.9 208.9 481.6 208.8 482 208.4 482.6 207.7 483.4 207.4 483.7 207 483.8 206.9 484.2 206.8 484.6 206.8 484.5 206.4 485 206.2 485.3 205.6 485.3 205.5 485.8 205.1 485.7 205.4 485.2 205.7 485.7 206.2 486.1 206.1 485.8 205.9 486.8 206.2 486.4 205.4 486.8 205.1 487.2 204.9 487.5 204.7 487.5 204.3 488.8 203.4 489.1 203.3 489.4 203 489.9 203.9 489.9 203.6 490.2 203.4 490.4 203.1 490.4 203 490.6 203.1 490.5 203.6 491 203.5 491.2 203.8 491.1 204.1 491.5 203.9 492 204 492.6 204 492.8 203.7 492.9 203.5 493.1 203.5 493.4 203.2 493.2 202.9 493.6 202.8 493.7 203.1 494.1 202.9 494.2 202.1 494 201.7 494.2 201.3 494.1 201.1 493.5 201.4 493.2 201.4 493.3 201.2 493.2 200.4 493.6 200 494 200 493.9 199.7 494.3 199.5 493.9 198.7 493.7 198.8 493.6 198.4 493.9 197.8 493.8 197.5 494.1 197.2 494.5 197.3 494.7 197 494.5 196.8 494.3 196.9 494 196.8 493.2 197.1 492.7 197.1 492.6 196.9 492 197.3 491.4 197.4 490.8 197.3 490.9 197.1 490.5 196.9 490 197.1 489.8 197.4 489.4 196.7 489.6 196.5 489.5 196.1 488.9 196.2 488.8 196.4 488.4 196.5 488.3 197 487.7 197.3 486.4 197.6 485.4 197.7 485.1 197.5 484.7 198 484.7 198.2 483.8 198 483.6 197.5 483 197.2 482.9 196.8 483.2 196.7 482.8 196.4 482.4 196.3 482.6 196.8 482.1 197 481.4 197.1 481 197 480.7 196.7 480.8 196.5 480.6 196.3 480.7 195.9 480.4 195.7 479.6 195.8 479.1 195.4 478.6 195.2 478.5 194.8 478 194.8 477.7 194.9 476.7 195 476.1 195.5 475.9 195.5 475.6 196 475 196.2 474.5 196.2 473.8 197 472.6 197.2 472.6 197.5 473 197.6 473.1 197.8 472.6 198.1 472.6 198.5 473 198.8 472.9 199.1 472.3 199.7 471.8 200 471.6 200.2 471.2 200.4 470.7 200.7 470.6 201.1 469.8 201.3 469.8 201.7 470.3 202 470.5 202.5 470.3 202.9 470 203.1 469.8 203.4 469.4 204.2 469 204.4 468.9 204.2 468.8 204 467.9 204.5 467.2 204.5 466.7 204.7 466.1 204.8 465.8 205 465.5 204.7 465.4 204.1 464.6 203.9 464.4 203.5 464.5 203.2 463.9 203.9 463.8 203.6 463.5 203.6 463.5 203.9 463.2 203.7 463 203.2 462.6 203.1 461.8 201.1 461.8 200.8 462 199.7 462.2 199.2 462.7 198.7 463.1 198.5 464.1 198.5 464.4 198.2 464.3 198 463.9 197.9 463.7 197.2 463.2 197.3 462.9 197.3 462.9 196.9 462.6 196.1 461.5 195.4 461.1 194.3 460.5 193.9 459.6 193.8 458.7 194 458.1 194.2 457.9 194.3 457.9 194.9 457.6 195.2 457.4 195.2 457.2 194.9 457.1 194.6 456.6 194.6 456.5 194.8 456.2 194.7 455.6 194.7 454.5 194.6 454.2 194.2 453.6 194 453 194 452.8 194.2 451.6 193.5 451.6 193.2 451.9 192.6 452 192.3 451.8 192.2 451 192.5 450.5 192.5 450 192 449.9 191.6 449.4 191.5 449.1 190.9 449.4 190.7 449 190.7 448.9 189.8 449 189.4 449.6 189.1 449.6 188.9 449.6 188.2 448.9 188.1 448.7 188 448.6 187.5 449.5 187.2 449.7 186.9 450.3 187 450.5 186.2 450.6 185.9 450.2 185.8 449.9 184.7 450.1 183.9 450.8 183.2 450.9 182.9 451.4 182.6 451.7 182.7 451.8 182.8 452.2 183 452.6 183.4 452.9 184 453.3 184.5 454.1 184.7 454.5 184.6 454.7 185.1 455.7 185.6 456.1 185.6 456.6 184.8 456.3 184.5 455.8 183.5 456.2 183.3 456.1 183 456.6 182.7 457.7 182.8 458.1 182.7 458.4 182.3 458.8 182.4 459 182.2 459.2 182 458.8 182.5 458.8 182.8 459.1 182.7 459.5 182.2 459.8 181.9 459.9 181.6 460.3 181.1 460.5 180.7 460.9 179.9 461.6 179.6 461.9 179 461.9 178.7 461.4 178 461.8 175.2 462.6 174.2 463.1 174.2 462.9 173.9 463 173.3 463.4 173 463.7 173 463.8 172.7 464.1 172.7 464.5 172.5 465 172.3 465.2 171.9 465.4 172.1 465.7 172.1 465.5 171.8 466 171.7 466.2 171.4 466.2 171.1 467.3 170.4 467.7 170.4 467.9 170.1 468.7 169.7 469.5 169 470.1 168.9 470.4 168.5 470.6 167.9 470.5 167.3 470.6 167.1 471.1 166.6 471 166.2 471.1 165.9 471 165.6 471 165.4 471.4 165.3 471.6 164.8 471.8 164.7 471.8 164.4 472.5 163.7 472.5 163.1 472.4 162.8 472.6 162.6 473.3 162.5 473.6 162.1 474 162.1 473.9 161.7 473.6 161.7 473.5 161.5 473.6 161.2 473.3 161.1 473.6 161 473.7 161.3 474.3 161 474.2 160.8 474.3 160.5 474.5 160.1 474.9 160 475.4 160.2 475.5 159.9 476.3 159.6 477.1 159.6 477.6 159.5 477.8 159.8 478.1 159.8 478.1 160.1 478.3 159.9 478.7 159.7 479.2 159.8 479.5 159.6 479.5 159.4 479.8 159.1 480.1 158.9 480.5 159.6 480.9 159.9 481.3 159.8 481.5 160.8 481.7 161.1 482.3 161.1 482.7 161.3 483.1 161.1 483.3 160.9 483.3 161.6 483.5 161.9 484.4 162.5 484.3 162.7 484.7 162.9 484.5 163.2 484.6 163.3 484.5 163.6 484.1 163.7 484.3 164.1 484 164.5 483.8 164.3 483.6 164.6 483.9 164.7 483.7 165 483.4 164.9 483.1 165 483.2 165.7 483.1 165.9 482.4 166.1 482.6 166.5 482.9 166.8 483.1 166.8 483.1 167.3 482.8 167.3 482.5 168 481.9 168.7 481.7 169 481.7 169.7 481.6 169.8 481 169.9 480.5 170.6 480.1 170.9 479.8 170.8 479.8 171.1 479.4 171.7 479.6 172.2 479.4 172.3 479.8 172.8 479.7 173.3 479.5 173.4 479.5 173.7 478.5 174.2 478.3 174.2 478 174.4 477.8 174.8 477.8 175.2 478.3 175.6 478.4 175.3 478.5 175.6 478.4 176.1 478.2 176.3 478.2 176.7 478.5 176.8 478.8 176.6 478.9 176.8 479.2 176.7 479.9 176.8 480 177.1 480.2 177.2 480.3 177.4 480.6 177.4 480.7 177.5 481 177 481.5 176.9 482.3 176.3 482.3 176.6 482.4 176.8 481.9 177 482.1 177.4 481.6 177.3 481.4 177.6 481.8 178 481.5 178 481.5 178.4 481.7 178.7 482 178.6 482.4 179.1 482.1 179.7 481.9 179.7 482.1 179.2 481.6 178.8 481.4 179.2 481.8 179.5 481.7 179.7 481.1 180.3 480.5 180.5 479.9 180.2 479.5 180.8 479.8 181.2 479.3 181.4 478.7 181.8 478.5 181.6 478 181.7 477.8 182.2 477.9 182.5 478.2 182.6 478.1 182.8 478.3 183.5 478.2 183.8 478.6 184.4 479.1 184.3 479.5 183.5 479.7 183.4 479.9 183.3 480.3 182.9 480.6 183 481.5 182.8 481.9 182 482.4 182.1 482.9 182 483.1 181.9 483.1 181.3 482.5 181.1 482.2 181.1 482.6 180.9 482.6 180.4 483.1 180.4 483.2 180.1 483.5 180 483.8 180.6 484.3 180.8 484.7 180.5 484.6 180.2 484 179.8 484.4 179.9 484.7 179.8 484.5 179.5 484.6 179.5 485 179.7 485.3 179.2 485.8 179.2 485.8 179.1 485.6 178.8 485.9 178.6 486.1 178.2 486.5 178 486.1 177.9 485.9 177.4 486.2 177.1 486.9 176.6 487 176 487.3 175.6 487.7 175.3 487.7 175.1 488 174.7 488.4 174.7 488.5 174.8 488.9 174.6 489 174.5 489.3 173.9 489.7 173.5 489.8 173.2 490.1 173.2 491 172.5 491.3 172.2 491.4 171.9 492.1 171.8 492.3 171.8 492.4 171.6 492.7 171.2 492.5 171.1 493.3 170.7 493.7 171 493.8 170.6 494.2 170.7 494.2 170.3 494.5 170.3 494.7 170.1 494.6 170 494.5 169.6 495.2 169.5 495.5 169.3 495.5 169.5 495.6 169.7 496.3 169.3 496.6 169 496.6 168.8 496.8 169.1 497 168.8 497.3 168.8 497.5 168.5 497.5 168.2 497.7 168.1 497.9 168.3 498.7 168 498.9 167.9 500.1 167.8 500.5 167.9 501.3 167.5 501.4 168 501.9 168.3 501.9 167.2 502.1 166.8 502.1 166.6 502.1 166.5 502.1 166.4 502.2 166.1 502.6 166 502.5 165.6 503 165.2 503.1 164.8 502.7 164.6 502.8 164.2 503.3 163.4 503.5 162.9 503.7 162.8 503.8 162.4ZM434.6 375.6 434.3 375.8 434.1 376.2 433.5 376.7 433.6 377.2 433.9 377.4 433.9 377.3 434.2 377.2 434.7 377.4 434 378 434.1 377.7 433.4 377.9 433.3 378.3 432.9 378.9 433 379.3 433.5 379 433.9 379 434.3 378.7 434.5 379 434.8 378.7 434.6 378.6 434.8 378.3 434.8 377.9 435.2 377.6 435.7 377.6 436 377.8 435.7 378.1 436.3 378.6 436.6 378.5 436.7 378.8 437.3 378.8 437.1 378 437.2 377.7 437.5 378 437.8 378 437.8 377.6 437.3 377.3 437.3 376.7 437.7 376.7 438.1 377.1 438.5 376.9 438.4 376.3 438.6 376.1 438.6 376 438.2 376 437.7 375.6 437.2 376.1 436.6 376.3 436.4 376.1 436.7 375.8 436.9 376.1 437.8 375.3 437.5 375.4 437.2 375.2 437 375 436.9 374.9 436.6 375.2 436.6 375 436.5 374.9 435.9 374.9 435.8 375.1 435.2 375.2 435.1 375.5ZM490.2 175.8 489.8 176 489.3 175.7 489.1 176 489.7 176.1 490.5 176 490.4 175.9 490.3 175.9ZM487.7 177.6 488 177.9 488.1 177.5 488.4 177.6 488.2 177.3 488.2 177 487.8 177.2 487.7 177.5ZM490.7 176.3 490.8 176.6 491.2 176.3 491.1 176.1 490.2 176.3 490.2 176.4ZM491.5 178.5 491.2 178.4 491.5 178.7 491.7 178.8ZM395 406 394.3 406.4 393.8 406.6 393.5 406.5 392.8 406.5 392.3 406.6 391.9 406.5 391.3 406.7 390.8 406.3 390.2 406.4 389.4 406.7 388.8 407.2 388.5 408 387.6 407.8 386.9 407.8 386.4 407.6 386 407.9 385.9 408.2 385.7 408.3 384.9 409.1 385.1 409.7 384.8 410.1 384.3 410.2 383.8 411 383.2 411.4 382.6 412.1 381.8 412.8 381.3 413 380.9 413.6 380.1 413.7 379.6 414.2 379.2 415 379.1 416.5 379.2 417.4 379.6 418 379.7 418.9 379.2 419.4 379.2 420.1 379.9 420.9 380.1 421.6 379.8 422.8 379.9 423.7 380.4 424.1 381.4 424.1 382.5 424.3 382.8 424.6 383.3 425.4 383.9 425.3 385.1 425.3 385.4 425.9 385.8 425.9 387 425.8 387.8 426.3 388.7 426.5 389 426.7 389.7 426.7 390.3 427 391.2 426.6 391.9 426.6 392.1 426.4 392.4 424.7 393.9 424.3 395 424.4 395.5 424.2 395.7 423.9 396 422.7 397 421.9 397.3 421.5 398.2 421.1 398.6 421.2 400 420.9 400 419.8 400.8 419.4 400.9 418.8 400.8 418.4 401 415.4 401.6 413.8 401.9 413.5 402.1 412.8 402.7 412.5 403.3 411.9 403.7 411.2 404 410.8 405 410.1 405.5 410 405.6 409.8 405.2 408.4 404.8 407.4 404.2 405.6 403.9 405.5 403.2 405.7 402.5 405.5 402.2 405.2 401.8 405.1 401.5 404.3 401.1 404.2 400.8 404.5 399.8 404.8 399.5 405.2 399.1 405.2 398 404.9 397.2 405 396.9 405.6 396.4 405.4 395.4 405.5ZM501.3 368.1 502.1 368.3 502.8 368.7 503.7 369.9 504 370.9 504.2 371.8 504.2 372.2 504.4 372.7 504.9 373.3 505.3 373.4 505.7 373.2 506.6 373.5 506.7 373.3 506.5 372.4 506.8 371.8 506.8 371.2 506.6 370.8 506.4 368.8 506.7 366.2 507 365.5 507 364.8 507.5 364.5 508.3 363.8 508.7 363.2 508.8 362.4 509.1 361.9 509.5 361 509.7 360.3 509.7 359.4 510.1 359.2 510.2 358.7 510 358.1 510.1 357.2 510.4 356.6 510.4 355.5 510.5 354.8 510.4 354.2 510.7 351.6 510.7 349.8 511 348.7 510.7 348.1 510.6 347.8 510.9 347.3 511 346.9 511.9 344.8 511.9 343.9 512.2 343.2 512.3 342.6 512.2 341.6 511.8 341.1 511.4 340.4 511.3 339.3 512 338 512.6 337.1 512.3 336.9 511.9 336.9 511.4 335.8 510.7 335.9 510 335.8 509.7 335.8 509.2 335.6 509.1 335.2 508.6 335.1 508.2 334.6 507.8 334.5 507.3 334.6 506.4 335.1 506.2 335.5 505.9 336.5 505.4 336.8 504.3 337.1 503.7 337.8 503.4 337.9 502.6 338.4 502.6 338.9 502.2 339.6 501.9 340.5 501.8 341.6 501.3 342.6 500.7 343 500 343.8 499.8 345.1 499.3 345.8 499 346.6 498.9 347.3 498.5 348.1 498.4 348.8 497.9 349.6 497.3 351.2 497.1 351.9 496.9 352.9 496.2 353.4 495.6 354.7 495.8 356 496.2 356.8 496.3 358.7 496.1 359.3 495.9 361.8 496 362 497.2 362.4 497.5 363.5 498.3 365.4 499.4 367 499.6 367.3ZM464.5 362 464 361.7 463.7 362 463.8 362.2 464.5 362.2 464.8 362.3 465.1 362.2 465.6 362.4 465.8 362.2 465.7 361.6 465.5 361.3 465.2 361.6 464.8 361.5 464.5 361.9ZM504.5 281.3 505.2 281.4 505.7 281.7 506.1 281.5 506.2 281.1 506.1 280.6 505.7 280.5 505.5 280.1 505.6 279.9 505.5 279.8 504.1 279.9 503.5 279.5 503.1 279.7 502.1 279.4 502 279.7 502.5 280.3 502.6 280.6 502.6 280.8 503.2 281.5 503.9 281.2 504 281.4ZM477.1 348.2 476.8 348.8 476.2 348.6 476 348.7 476.2 349.3 476 349.5 476.5 349.7 476.7 349.3 477.2 349.1 477.7 349.2 477.9 348.9 477.5 348.2ZM504.5 279 504.2 278.9 504 279 503.9 279.3 504.2 279.6ZM505.6 284.3 505.5 284.4 506.1 284.5ZM505.5 272.4 505.5 272.9 506.5 272.7 506.4 272.4 506 272.6 505.6 272.3ZM536 322.5 536.4 322.3 536.2 322ZM503.8 277.4 502.9 278 503.9 278.4 504.6 278.4 504.6 277.6 504.4 277.3 504 277.4 503.9 277.2ZM423 385.2 423.2 384.8 422.8 384.8 422.2 385.2 421.6 385.5 421.5 386 421.8 386.1 422.2 386 421.8 386.7 422.3 387.2 422.7 386.8 422.5 386.6 422.7 386.1 422.5 385.8 422.7 385.2ZM505.4 278.1 505 278.2 505.8 278.2 505.8 277.9 506.4 278 506.2 277.7 505.5 277.8ZM419.7 387.2 420 387 420.1 386.7 420.6 386.8 421.1 386.4 420.8 386.1 421 385.9 421 385.6 420.2 385.9 419.9 386.2 420.1 386.4 419.7 386.6ZM504.7 290.6 504.7 290.9 505.1 290.7 505.2 290.5 504.8 290.2ZM525.5 326.5 525.8 326.6 526.1 326.4 526.1 326.1 525.8 326 525.5 326.3ZM506.6 282 506.9 282.6 507.2 282.6 506.9 282.2 507.2 282 507.1 281.6 506.9 281.3 506.8 281.4 506.3 281.3 506.1 281.6 506.3 281.8 506.4 282 506.5 282ZM491.2 357.1 491.7 357 491.5 356.5 490.8 356.5 490.7 356.9 490.4 356.8 490.4 357.4 490.6 357.7 490.9 357.6ZM527.3 324 527.7 323.9 527.5 323.7ZM486.8 339 487.1 339.1 487.4 339.4 487.6 339.3 487.7 338.8 487.4 338.9 487 338.8 486.7 338.3 486.4 338.6 486.5 339ZM506.1 276.1 506.1 275.7 505.5 275.6 504.6 275.7 504.7 276.3 505.1 276.3 505.4 276.1ZM436 378.7 435.8 378.5 435.8 379.2 436.2 379.1 436.3 378.8ZM492.9 172.3 492.3 172.4 492.3 172.7 492.7 172.9 493 172.4ZM503.7 295.5 503.9 295.3 503.9 294.9ZM437.6 376.8 437.7 377.2 437.9 377ZM487.1 334.1 487.4 333.6 487.1 333.8ZM476.5 193.7 476.5 194 476.9 194.2 476.8 193.9ZM505.7 282.7 505.3 282.9 505.6 283.2 506.3 283.5 506.4 283.3 506.1 282.9 506.2 282.8ZM489.7 356.4 489.8 357 489.4 357.3 489.9 357.2 489.9 356.4ZM490.2 327.2 490.5 326.9 490.3 326.7 490.1 326.9ZM437.2 380.8 438 380.5 437.9 380.4 437.2 380.6ZM499.7 309.3 499.7 309.4ZM502.7 292 503.1 292.3 503.2 292 502.9 291.8ZM397.8 393.2 398.4 393.5 398.6 393.5 399 394.1 399.4 393.9 399.9 392.6 399.4 392.8 398.8 392.9 398.5 392.7 397.9 393 397.8 393.1ZM418.6 386.3 418.9 386.5 418.8 386ZM476.1 193.3 476.5 193.5 476.4 193.2ZM398.8 394.1 398.2 394.4 397.5 394 397 394.2 396.5 394.2 396.2 394.8 395.6 395.3 395.5 395.9 396.6 395.5 397 395.3 397.6 395.2 398.3 395.2 398.8 395.9 399 395.9 399 395.1 399.2 394.3ZM489.1 176.5 489.1 176.7 489.5 176.6ZM475.5 349.7 475.8 349.2 475.4 349.2ZM504.8 298.7 505 298.4 504.6 298.4ZM505.3 285 505.5 284.5 505.3 284.3 504.8 284 504.5 283.6 504.1 283.7 503.9 284.5 504.2 284.6 504.3 284.4 504.9 285ZM430 380.5 430.5 380.1 430.1 379.5 429.9 379.3 429.7 379.4 429.7 379.7 429.9 380.1ZM488.6 321.8 488.9 322 489.1 321.7ZM498.4 266.8 498.3 266.4 497.7 266 496.2 265.7 496 265.4 495.5 265.4 495.4 265.5 496.1 266 497.7 266.6 498.1 267 498.3 267ZM507.4 281.3 507.4 281.2 507.3 281.3 507.3 281.4 507.4 281.5 507.4 281.4 507.5 281.4ZM475 348.5 474.9 348.2 474.3 348 473.8 348.3 473.7 349.2 473.9 349.5 474.5 349.6 475 349ZM507 273.2 506.8 272.9 506.8 273.2ZM472.4 165.1 472.8 164.8 472.7 164.5 472.5 164.5 472.3 165ZM486.9 328.4 487.1 328.1 486.7 327.9 486.5 328.2ZM489.8 327.9 490.1 327.7 489.6 327.5ZM504.7 299.3 505 299 504.8 298.9ZM490 359.1 490 359.5 490.2 359.5ZM493.6 173.6 493.6 173.3 493.3 173.3ZM432.3 381.9 432.4 381.5 432.1 381.6ZM501.5 281.9 501.8 282 502.3 281.6 502.1 280.9 501.6 280.5 501.3 280.5 501.3 281.1 501.4 281.9ZM503.2 279.3 503 279.1 502.7 279.3 502.8 279.6ZM506.7 281.1 506.7 280.4 506.4 280.5 506.4 281ZM490.1 355.9 490.7 356.4 490.7 355.9 490.4 355.8ZM431.9 382.4 432.1 382 431.9 382ZM498.6 311.2 498.7 311.3 499.1 311.5 498.6 311.1ZM504 290.6 504.3 290.9 504.2 290.5ZM425.9 383.9 426.1 383.6 426.5 383.5 426.1 383.4 425.8 383.5ZM490.2 323.8 490.5 323.7 490.5 323.4 490.2 323.5ZM503.7 284 503.5 284.2 503.7 284.5ZM487.9 333.8 488.1 333.9 488.5 333.8 488.4 333.5ZM501.9 278.3 502.3 277.9 502.1 277.6 501.7 277.8 501.5 278.1ZM502.1 280.2 501.9 280.6 502.2 280.8 502.3 280.3ZM498.4 266.5 498.5 266.8 498.9 267.1 499.8 267.1 500.5 267 501.4 267.2 501.5 266.5 501.4 266.4 500.7 266.5 499.8 266.5 498.8 266.2 498.3 266.3ZM432.5 377 432.4 376.8 432.1 376.9ZM504.8 281.5 504.5 281.3 504.4 281.5 504.7 281.6ZM436.8 381.2 437.2 381.1 436.6 381ZM512 330.1 512.2 330.3 512.2 329.9ZM490.8 320.2 490.7 320.2 491 320.2 490.9 320.1ZM481.6 210.7 481.4 210.5 481.2 210.7ZM436.4 381.4 436.6 381.1 436.1 381.3ZM487.3 322.8 487.5 323 487.9 322.7 487.6 322.6ZM509.8 278.5 510.1 278.6 510 278.6 509.9 278.6ZM511.5 363.8 511.6 364.1 512 364.2 512 363.7ZM506.2 284 506.2 283.7 505.8 283.7 505.6 283.4 505.4 283.6 505.8 284ZM513 370.2 513 370.6 513.4 370.8 514 371 514.1 370.7 513.8 370.6 513.7 370.1ZM495.1 178 495.4 177.5 495.3 177.3 494.8 177.2 494.9 177.8ZM465.4 391.8 465.3 392 466.5 392 466.8 392.6 466.4 393.2 465.4 393.7 465.9 393.8 466.6 393.6 467 393.3 467.2 392.6 467.1 392 466.6 391.6 465.9 391.6ZM498.7 307.6 498.7 307.6ZM424.7 383.8 424.9 383.4 424.5 383.6ZM512.5 331.5 512.7 331.8 512.8 331.5ZM507.3 281.1 507.2 281.2 507.2 281.3 507.3 281.2ZM505.8 282.5 506.1 282.6 506.4 282.4 506.4 282.2 506 282.2ZM504.9 278 504.8 278.3 505.4 278.1 505.2 277.9ZM491.1 323 491.4 322.7 491.2 322.3 490.9 322.8ZM508.9 272.3 509 272 508.8 271.9 508.6 272.1ZM498.1 306 498.6 305.6 498.2 305.4 497.7 305.5 497.5 305.9ZM383.6 395.6 383.9 395.5 384.2 395.3 384.1 395 383.6 395.1 383.6 395.4ZM397.8 398.7 398.2 398.6 397.9 398.3ZM476.3 191.4 476.6 191.2 476.1 190.8ZM475.4 219.2 475.5 219.4 475.7 219.2 475.5 218.9ZM477.4 188.9 477.3 188.6 477.2 188.8ZM498.9 305.5 499.4 305.2 499 305.1 498.7 305.4ZM498.3 169 498.6 168.8 498.2 168.8ZM489.5 361.1 489.7 361.4 489.8 361.1ZM475.6 193.8 475.6 193.4 475.3 193.5ZM492.7 318.5 493 318.3 492.6 318 492.3 318.1 492.3 318.3ZM509.4 272.2 509.3 271.9 509.1 272.1ZM400.2 395.7 399.5 395.5 399.2 396 399.4 396.5 399.9 396.5 400.2 395.9ZM476.5 189.8 476.9 189.5 476.6 189.4ZM483.7 196.8 483.7 196.8ZM486.4 322.8 486.9 322.6 487.2 322.3 487.1 322.1 486.7 322.3 486.3 322.2 486.2 322.5ZM504.8 281.4 505.2 281.6 505.6 281.7 505.2 281.5ZM483.7 196.8 483.7 196.8ZM483.7 196.8 483.7 196.8ZM507.5 281.4 507.5 281.5ZM496.6 265.8 496.6 265.6 496.1 265.5ZM437.7 376.7 437.7 376.7ZM399.6 402.4 400 402.1 399.9 401.8ZM500 267.9 500.3 268.5 500.6 268.4 500.6 267.7 500 267.7ZM503.2 281.9 503.4 282.1 503.5 281.8ZM497.5 305.6 497.9 305.3 497.7 305.2ZM458.6 182.5 458.2 183 458.5 183.1ZM500.6 369.5 501 369.2 500.8 369.1ZM504.4 281.5 504.4 281.5ZM499.4 267.7 499.7 268.1 499.8 267.7ZM437.6 376.9 437.6 376.8ZM456.2 389.2 456.4 389.5 456.8 389.8 457.3 389.9 457.6 389.6 457.3 388.9 457 388.8 456.4 388.9ZM456.2 390.5 456.4 390.8 456.7 391.1 457 391 457 390.7 456.5 390.2ZM453.1 371.3 453.1 371.3ZM437.8 377.6 437.8 377.6ZM426.4 410.1 426.9 409.9 427 409.7 426.8 409.4 426.4 409.5 426.3 409.8ZM435.8 412.7 436.3 412.8 436.7 412.5 436.7 412 436.2 411.8 435.5 412.1 435.4 412.3ZM437.7 376.7 437.7 376.7ZM453.1 371.3 453.1 371.3ZM438.3 377.3 438.3 377.3ZM437.8 377.6 437.8 377.6ZM406.8 406.5 406.8 406.5ZM430.2 379.4 430.1 379.4 430.1 379.5ZM520.8 353.3 521.4 340.5 521.4 340.4 521.3 340.4 521.3 340.3 521.3 340.4 521.2 340.4 521.2 340.5 520.6 353.2 520.6 353.3 520.6 353.4 520.7 353.4 520.7 353.3ZM511.8 384.8 517.9 373.8 517.9 373.7 517.8 373.7 517.7 373.7 511.6 384.7 511.6 384.8 511.7 384.8 511.7 384.9ZM498.4 418.1 502.7 406.2 502.7 406.1 502.7 406 502.6 406 502.5 406 502.5 406.1 498.2 418 498.2 418.1 498.2 418.2 498.3 418.2Z","regions":{"110000":"M443.6 167.9 444 168.1 444.3 167.9 444.1 167.6 444.5 167 444.8 167.1 444.9 166.9 444.7 166.7 444 166.7 443.4 166.9 443.3 167.1 442.9 167.1 442.3 166.8 441.5 166.8 441.5 166.7 440.7 167 440.2 166.9 439.9 166.5 439.8 166.2 439.1 165.5 438.8 165.4 438.3 165 437.9 164.8 437.9 164.6 437.5 164.2 437.6 163.6 437.5 163.3 437.1 163.2 436.9 163.3 437 163.7 436.8 164.2 436.6 164.1 436.2 164.2 435.6 164.3 435.6 164.6 435.9 165.2 435.3 165.2 435 164.8 434.7 165 434.7 165.3 435.7 166.1 436 166.6 435.9 166.7 434.8 166.8 434.7 167 434.4 166.9 434.2 166.6 434 167.2 433.9 167.3 433.6 167.8 433.6 168.2 433.4 168.2 433.1 168.6 432.4 169.2 432.2 169.3 432.1 169 431.5 168.9 431.4 169.2 430.9 169.3 430.9 169.7 430.6 169.7 430.4 170 430.3 170.4 430.6 170.5 430.6 171 431.5 171.9 432 171.9 432.3 172.7 432.5 172.9 432 173.3 431.8 173.9 431.6 173.9 431.6 174.3 431.3 174.3 431 174.1 430.9 174.4 429.6 174.9 429.5 175.1 429 175.4 428.7 175.9 428.5 176 428.5 176.4 428.3 176.6 428.3 177 428.8 177.1 429.2 177.4 429.1 177.5 429.3 177.7 429.2 178.2 429.7 178.3 429.6 178.6 429.2 178.8 429 178.6 428.7 178.8 428.7 179.2 429.1 179.3 429.2 180.1 429.1 180.3 429.5 180.4 429.5 180.9 429.7 180.6 430.1 180.9 430.5 180.8 430.8 180.5 431.1 180.9 431.1 181 431.3 181.1 431.3 181.2 431.3 181.3 431.5 181.3 431.6 181.6 432.1 181.6 432.2 181.5 432.2 181.2 432.6 181.1 432.9 180.7 432.8 180.5 433.3 180.9 433.4 180.5 433.6 180.7 433.8 180.5 433.9 180.7 434.5 180.6 434.7 180.7 434.9 180.5 435.3 180.3 435.7 180.6 435.9 181.3 436.3 181.4 436.7 181.7 436.9 181.7 437.5 181.8 437.6 181.6 437.5 181.3 437.2 181.3 437.1 180.8 437.5 181 437.4 180.8 437.7 180.7 437.7 180.5 438 180.5 438 179.9 438.6 179.6 438.9 179.8 439.2 179.7 439.7 179.8 439.8 179.8 439.6 179.5 439.9 179.5 440.3 179.7 440.5 179.4 440.7 178.8 441.2 178.6 441.1 178.5 441 178.5 440.9 178.1 441.2 178 441 177.7 441.4 177.5 441 176.7 441 176.9 440.6 176.8 440.1 176.3 439.8 176.3 439.8 175.7 439.5 175.5 439.6 174.7 440 174.7 440 174.5 440.3 174.5 440.8 174.3 441 174.5 441.7 174.5 441.9 174.2 442.3 173.9 442.6 174 442.7 173.8 443.1 173.9 443.2 173.7 443.3 173.6 443.5 173.3 443.7 173.4 443.9 173 444.3 173 444.4 172.5 444.3 172.5 444.4 172.5 444.5 172.4 444.5 171.9 444.1 171.9 443.9 171.3 443.6 171.4 443.3 170.9 443 170.4 442.9 170.5 442.9 169.9 443.1 169.6 442.6 169 443 168.8 442.8 168.5 443 168.2Z","120000":"M448.8 180.9 449.5 180.7 449.7 180.6 449.6 180.1 449.9 179.9 449.9 179.4 449.8 179.2 450 178.7 449.4 178.5 449.1 178.7 448.5 178.6 448.5 178.9 448.4 179.2 448.2 179.5 448.1 179 447.9 178.8 447.6 179 447.4 178.7 447.6 178.3 447.6 178 447.2 177.6 446.8 177.4 446.9 177.1 446.6 177.1 446.4 176.9 446.5 176.6 446.2 175.9 445.9 175.5 445.9 175.4 446 175.4 445.9 175 446.1 174.8 446.1 174.3 446.5 174.3 446.7 174.6 447.2 174.5 447.3 174.3 447.9 174.5 448.1 174.4 448.2 174.1 448.2 174 447.9 173.8 447.7 173.9 447.7 173.6 447.9 173.4 447.7 173.2 447.4 173.2 447.1 173.2 446.9 173 446.8 172.9 446.8 172.8 446.4 172.5 446.4 172.4 446.1 172.3 446 171.8 445.8 171.7 445.4 171.8 444.9 171.6 444.6 171.6 444.5 171.9 444.5 172.4 444.4 172.5 444.3 172.5 444.4 172.5 444.3 173 443.9 173 443.7 173.4 443.5 173.3 443.3 173.6 443.2 173.7 443 173.9 443.2 174.8 442.9 175.4 443 176.1 443.6 176.3 443.8 176.2 443.9 176.5 443.4 176.6 443.1 176.8 443.1 177 443.6 177.4 443.2 177.6 443.3 177.9 443.5 178.7 443.3 179 442.9 179 442.1 178.8 441.9 179 441.7 179 441.5 178.6 441.5 178.4 441.3 178.3 441.1 178.5 441.2 178.6 440.7 178.8 440.5 179.4 440.5 179.9 440.3 180.2 440.6 180.4 440.7 180.9 440.4 181.2 440.9 181.5 441.2 181.4 441 181.7 441 182.1 440.8 182.2 441 182.6 441.3 182.3 441.5 182.5 441.4 183.1 441.6 183.8 441.4 183.9 441.6 184.6 441.9 184.6 442 185.1 441.7 185.8 441.2 185.9 441 185.9 440.7 186.1 440.8 186.5 440.6 186.8 440.5 187.3 440.7 187.7 440.7 188.2 441 188.4 440.9 189 441.1 189.3 441.5 189.4 442 189.3 442.3 190 442.9 189.8 443.7 189.7 443.9 189.8 443.9 190.3 444 190.6 444.4 190.8 444.7 190.4 445 190.4 445.2 190.1 445.6 190.4 445.5 190.8 445.7 191 446.7 190.8 447.1 190.3 447.5 190.1 448.2 190 448.9 189.8 449 189.4 449.6 189.1 449.6 188.9 449.6 188.2 448.9 188.1 448.7 188 448.6 187.5 449.5 187.2 449.7 186.9 450.3 187 450.5 186.2 450.6 185.9 450.2 185.8 449.9 184.7 450.1 183.9 450.8 183.2 450.9 182.9 451.4 182.6 451.6 182.5 451.6 182.2 451.3 182.1 451.2 181.9 450.8 181.8 450.7 181.7 450.6 181.6 450.2 181.6 450 181.5 449.7 181.6 449.6 181.2 449.3 181.4 449.2 181.1 449 181.1 448.7 181.4 448.1 181.5 448.1 181.9 447.5 181.6 447 181.8 446.8 181.6 447.2 181 447.4 180.8 447.5 181 448 180.9 448.1 181.1 448.3 180.9ZM449.2 181.1 449.6 181 449.5 180.7 448.8 180.9 449 181.1Z","130000":"M444.5 167 444.1 167.6 444.3 167.9 444 168.1 443.6 167.9 443 168.2 442.8 168.5 443 168.8 442.6 169 443.1 169.6 442.9 169.9 442.9 170.5 443 170.4 443.3 170.9 443.6 171.4 443.9 171.3 444.1 171.9 444.5 171.9 444.6 171.6 444.9 171.6 445.4 171.8 445.8 171.7 446 171.8 446.1 172.3 446.4 172.4 446.4 172.5 446.8 172.8 446.8 172.9 446.9 173 447.1 173.2 447.4 173.2 447.7 173.2 447.9 173.4 447.7 173.6 447.7 173.9 447.9 173.8 448.2 174 448.2 174.1 448.1 174.4 447.9 174.5 447.3 174.3 447.2 174.5 446.7 174.6 446.5 174.3 446.1 174.3 446.1 174.8 445.9 175 446 175.4 445.9 175.4 445.9 175.5 446.2 175.9 446.5 176.6 446.4 176.9 446.6 177.1 446.9 177.1 446.8 177.4 447.2 177.6 447.6 178 447.6 178.3 447.4 178.7 447.6 179 447.9 178.8 448.1 179 448.2 179.5 448.4 179.2 448.5 178.9 448.5 178.6 449.1 178.7 449.4 178.5 450 178.7 449.8 179.2 449.9 179.4 449.9 179.9 449.6 180.1 449.7 180.6 449.5 180.7 449.6 181 449.2 181.1 449.3 181.4 449.6 181.2 449.7 181.6 450 181.5 450.2 181.6 450.6 181.6 450.7 181.7 450.8 181.8 451.2 181.9 451.3 182.1 451.6 182.2 451.6 182.5 451.4 182.6 451.3 182.8 451.7 182.7 451.8 182.8 452.2 183 452.6 183.4 452.9 184 453.3 184.5 454.1 184.7 454.5 184.6 454.7 185.1 455.7 185.6 456.1 185.6 456.6 184.8 456.3 184.5 455.8 183.5 456.2 183.3 456.1 183 456.6 182.7 457.7 182.8 458.1 182.7 458.4 182.3 458.8 182.4 459 182.2 459.2 182 458.8 182.5 458.8 182.8 459.1 182.7 459.5 182.2 459.8 181.9 459.9 181.6 460.3 181.1 460.5 180.7 460.9 179.9 461.6 179.6 461.9 179 461.9 178.7 461.4 178 461.8 175.2 462.6 174.2 463.1 174.2 462.9 173.9 463 173.3 463.4 173 463.7 173 463.8 172.7 464.1 172.7 464.5 172.5 465 172.3 465.2 171.9 465.4 172.1 465.7 172.1 465.5 171.8 465.4 171.6 465.4 171.3 465.1 171.1 464.8 171.2 464.6 170.8 464.3 170.6 464.4 170.2 464.2 169.4 464 169.6 463.5 169.1 463.3 169.3 463.3 168.8 462.8 168.2 462.6 167.7 462.6 166.8 462.1 166.3 462.2 166.1 462.1 165.8 461.6 165.8 461.4 166.1 461 166 460 166.3 459.6 166.2 459.2 166 459.3 165.6 458.8 165.6 458.7 165.7 458.5 165.3 458.7 164.8 458.6 164.6 458.2 165 457.7 165.1 457.4 164.8 457.3 164.9 456.8 164.6 456.7 164.3 456.2 164.3 456.3 164 456 164 455.7 163.6 455.9 163.2 455.9 161.9 456.1 161.8 456.6 161.8 456.8 161.7 456.8 161.3 456.3 161.2 456.1 160.8 456.3 160.5 456.9 160.6 457.2 160.2 457.2 159.8 457.5 159.6 457.9 158.9 457.7 158.6 458 158.6 458 158.3 458.3 157.9 458.2 157.5 457.9 157.6 457.9 157.9 457.6 157.8 457 157.9 456 157.9 455.8 157.8 455.3 158.1 454.9 157.7 454.8 157.3 454.2 157.6 454.1 158 453.5 157.8 453.1 157.9 452.2 157.9 451.3 158.3 451.1 158.5 450.8 158.2 450.8 157.7 450.7 157.3 450.4 157 450 156.9 450.3 156.3 450.1 155.9 449.3 155.5 449.1 154.9 448.7 154.7 448.6 154.3 448.4 154 448.4 153.5 448.7 153.1 449.2 153.1 449.3 153.5 449.7 153.4 449.9 152.6 449.9 152.2 449.2 151.7 449.5 151.5 449.5 151 449.3 150.8 448.9 150.6 449.2 150.5 449.3 150.2 449 149.9 448.7 149.9 448.5 150 448.6 150.3 448.5 150.6 447.8 150.6 448.1 150.1 447.6 149.9 447.5 149.7 447.5 149.1 446.9 148.9 446.4 148.6 446.3 148.4 446.9 148 447 147.7 446.5 147.2 446.6 146.8 446.3 146.5 445.1 145.5 445 145.2 444.4 144.8 444.4 144.5 444.2 144.4 443.7 144.8 443.4 144.9 442.8 144.8 442.3 144.8 442.2 145 441.8 144.9 441.5 145.1 441.5 145.5 441.2 146 441.4 145.9 441.5 146.5 441.3 146.6 440.8 146.7 440.3 146.5 439.6 146.7 439.2 146.8 438.9 146.6 438.8 146.9 438.3 147 438.2 147.1 438.2 147.3 438.1 147.4 438 147.4 437.9 147.4 437.7 147.6 437.6 147.7 437.5 147.8 437.3 148.2 437.5 148.9 437.8 149.7 437.7 150.1 436.8 150.1 437.1 150.6 437.3 150.6 437.7 151.3 437.7 152.1 437.1 152.7 436.7 152.6 436.6 153 436.1 153.1 435.9 153.4 435.5 153.3 435.2 153.5 434.8 153 434.6 153 434.4 153.4 433.9 153.4 434 153 433.6 152.7 433.1 152.9 433.1 153.2 432.5 153.7 432.5 154.3 432.3 154.6 431.8 154.6 431.7 155 431.9 155.2 431.7 155.6 431.1 155.6 430.9 155.5 430.9 155.4 430.9 155.5 430.9 155.4 430.7 155.1 430.4 154.6 430 153.9 429.5 154.1 429.3 154 429.1 154.3 428.5 154.9 428.2 154.9 427.9 155.4 427.3 155.7 426.9 156.2 426.7 156.3 426.2 156.7 425.6 157 425.4 157.3 425.7 157.6 425.6 157.9 425.9 158.2 425.4 158.4 425.2 158.1 425 158.2 425 158.6 424.6 158.7 424.4 158.4 423.6 158.2 423.3 158.5 423 158.4 421.7 158.7 421.9 158.2 421.9 157.6 421.8 156.8 421.5 156.3 421.9 156.1 422.1 155.8 421.9 155.6 421.7 154.5 421.6 153.9 421.2 153.5 421.1 153 420.8 152.6 420.5 152.5 420.5 152.7 420.2 152.9 419.6 152.9 419.4 153.1 418.6 152.9 418.2 153.2 418.2 153.7 418 153.7 418 154.2 418.4 154.6 418.2 155 417.7 155.2 417.1 155.1 417.1 155.4 416.6 156.2 416 157.1 416.2 157.4 416.1 157.6 416.4 158.1 416.3 158.2 416.7 158.9 416.4 159 416.4 159.4 416.6 160.2 415.5 160 414.9 160.1 414.5 160.4 414.3 160.7 414.2 160.7 414.1 161.1 413.8 161.4 413.7 161.6 414.3 161.8 414.3 162.5 414 162.7 414.2 162.9 414.5 163 414.7 163.5 414.9 163.1 415.1 163.5 415 164 414.7 164.3 414.4 164.3 414.1 165 413.6 165.2 414 165.5 415 166.4 415.2 166.9 415.8 167 415.6 167.1 415.8 167.6 416 167.8 415.8 168.1 416.1 168.5 416.3 168.4 416.3 168.7 416.6 169.1 416.9 169.3 417.1 169.8 417.6 170.5 418 170.6 418 171.1 418.1 171.1 418.1 171.7 418 172 418.3 172.3 418.2 172.5 418.5 173.1 419.1 173.1 419.2 173.3 419.5 173 419.9 173.2 420.3 173.2 420.2 173.7 419.9 174.1 419.4 174.4 419 174.4 418.5 174.7 418.1 174.7 418 175.1 417.6 175.2 417.2 175.5 416.9 175.3 416.7 175.6 417 176.4 416.9 176.7 416.6 176.9 416.3 176.4 416 176.3 415.9 177.2 415.5 177.5 416.5 177.7 416.5 178 416.7 178.5 416.9 178.4 417.8 178.6 418.1 178.3 418.3 178.5 418.1 178.7 418.2 179 418.8 178.8 418.8 179 419.7 178.8 419.9 179.1 419.7 179.3 420 179.8 420 180 420.1 181.2 420.3 181.6 420.9 181.6 421.1 182.1 421.5 182 421.3 183 421 183.1 421 183.6 420.9 184 420.9 184.8 420.6 185.1 420.7 185.7 420.6 185.9 421.1 186.1 420.9 186.6 420.4 186.6 420.2 187.1 420.3 187.4 420.2 187.8 419.4 187.9 418.8 188.3 418.6 188.1 418.2 188.3 417.9 187.8 417.7 187.8 417.6 187.4 417.2 187.6 417.1 187.9 416.8 187.8 416.6 188.3 416.3 188.3 415.6 189.2 415.4 189.3 415.3 189.6 415.5 190.4 415.7 190.7 416.2 191 416.1 191.4 416.2 191.8 415.8 191.8 415.7 192.4 415.2 192.4 415.1 193.2 414.3 193.3 414.3 194 414 194.3 413.9 195.1 414.3 195.4 413.9 196 413.8 196.4 414.1 196.8 414.1 197.6 414.4 198 414.6 198.1 415 198 415.3 198.3 415.6 198.1 415.7 198.6 416.4 198.7 416.7 198.6 416.6 199.2 417.2 199.8 417.2 200.6 417.5 200.6 417.8 201.3 418.1 201.5 418.3 202.5 418.6 202.5 419 203 418.6 203.4 418.6 203.7 419.2 203.5 419.7 203.7 419.9 204 419.7 204.6 419.8 204.9 419.2 206.1 419 206.9 418.7 207.2 418.7 207.7 418.2 208.3 418.1 209.1 417.8 209.4 417.7 210 417.2 210.2 417.3 210.7 417.2 211.1 417.4 211.3 417.3 211.8 417.5 212.1 417.3 212.5 417.6 213.1 417.5 213.6 417.1 213.6 417.1 213.4 416.8 213.4 416.7 213.7 416.8 214.4 416.1 214.9 415.6 214.9 415.5 215.2 415.2 215.1 414.9 215.5 415.3 215.5 415.1 216.1 415.2 216.3 415.7 216.4 415.7 216.8 416 216.8 416.2 217.2 416 217.5 415.9 217.9 416.3 218.2 416.7 218.3 417 218.6 417.4 218.6 417.6 219.2 417.8 219.2 418.4 219.5 418.8 219.5 418.7 219.3 419 219.2 419.3 219.7 419.7 219.2 419.9 219.6 420.1 219.4 420.5 219.4 420.5 219.7 420.8 220 421.2 219.9 421.7 220 421.6 220.2 421.9 220.2 422 219.9 422.3 220.1 422.4 220 422.8 220.1 423.2 220 423.3 220.3 423.8 220.3 423.9 220.5 424.3 220.5 424.5 220.8 424.9 220.8 425.5 221.1 425.5 221.3 425.9 221.1 426.6 221 426.7 220.8 427.1 221.1 427.9 221 427.9 220.8 428.3 220.8 428.5 221.4 428.5 221.8 429.2 221.5 429.6 221 429.5 220.4 429.6 220.2 430 220.3 430.1 219.8 430.7 220 430.8 219.7 430.8 219.8 431.2 219.9 431.6 220.5 431.8 220.6 432 221 432.4 220.9 432.5 220.5 433.1 220.2 433.2 220 433.4 220.2 433.2 219.1 433.1 218.9 433.1 218.8 432.6 218.6 432.7 218.3 432.2 218.5 432.1 218.1 431.8 217.5 431.4 217.3 431.6 216.9 431.3 216.8 431.1 216.4 431.6 215.8 431.7 214.9 431.8 214.9 432.2 214.1 432.4 213.9 432.6 213.2 433 213.1 434.4 212.5 434.5 211.6 434.9 211.3 435.2 210.5 434.9 210.3 435.6 209.4 435.8 208.8 435.7 208.4 435.9 208.1 435.8 207.7 436.3 207.3 436.3 206.2 436.7 205.9 437.2 205.7 437.4 205.7 437.9 205.5 438.1 205.6 438.5 205.7 438.9 205.1 438.3 204.9 438.4 204.7 438.2 204.3 438.4 204.2 438.7 204.4 438.8 204.2 438.7 203.7 438.8 203.4 439.1 203.1 439.4 203.2 439.5 203.7 440.1 204.2 440.2 203.8 440.4 203.6 441.1 202.5 441.4 202.3 441.8 201.5 441.9 201 442.2 200.8 442.5 200.5 442.4 200.2 442.8 199.5 443.1 199.7 443.8 199.4 444.7 199.5 445.1 199.2 445.8 199.3 446.1 199.1 446.8 199.1 447.2 198.8 448 198.9 448.3 198.8 448.5 198.1 448.8 197.7 448.8 197.2 449 196.5 449.2 196.2 450.2 196 450.5 195.4 450.7 195.2 450.7 195 450.8 194.7 450.9 194.1 451.2 193.8 451.6 193.2 451.9 192.6 452 192.3 451.8 192.2 451 192.5 450.5 192.5 450 192 449.9 191.6 449.4 191.5 449.1 190.9 449.4 190.7 449 190.7 448.9 189.8 448.2 190 447.5 190.1 447.1 190.3 446.7 190.8 445.7 191 445.5 190.8 445.6 190.4 445.2 190.1 445 190.4 444.7 190.4 444.4 190.8 444 190.6 443.9 190.3 443.9 189.8 443.7 189.7 442.9 189.8 442.3 190 442 189.3 441.5 189.4 441.1 189.3 440.9 189 441 188.4 440.7 188.2 440.7 187.7 440.5 187.3 440.6 186.8 440.8 186.5 440.7 186.1 441 185.9 441.2 185.9 441.7 185.8 442 185.1 441.9 184.6 441.6 184.6 441.4 183.9 441.6 183.8 441.4 183.1 441.5 182.5 441.3 182.3 441 182.6 440.8 182.2 441 182.1 441 181.7 441.2 181.4 440.9 181.5 440.4 181.2 440.7 180.9 440.6 180.4 440.3 180.2 440.5 179.9 440.5 179.4 440.3 179.7 439.9 179.5 439.6 179.5 439.8 179.8 439.7 179.8 439.2 179.7 438.9 179.8 438.6 179.6 438 179.9 438 180.5 437.7 180.5 437.7 180.7 437.4 180.8 437.5 181 437.1 180.8 437.2 181.3 437.5 181.3 437.6 181.6 437.5 181.8 436.9 181.7 436.7 181.7 436.3 181.4 435.9 181.3 435.7 180.6 435.3 180.3 434.9 180.5 434.7 180.7 434.5 180.6 433.9 180.7 433.8 180.5 433.6 180.7 433.4 180.5 433.3 180.9 432.8 180.5 432.9 180.7 432.6 181.1 432.2 181.2 432.2 181.5 432.1 181.6 431.6 181.6 431.5 181.3 431.3 181.3 431.3 181.2 431.3 181.1 431.1 181 431.1 180.9 430.8 180.5 430.5 180.8 430.1 180.9 429.7 180.6 429.5 180.9 429.5 180.4 429.1 180.3 429.2 180.1 429.1 179.3 428.7 179.2 428.7 178.8 429 178.6 429.2 178.8 429.6 178.6 429.7 178.3 429.2 178.2 429.3 177.7 429.1 177.5 429.2 177.4 428.8 177.1 428.3 177 428.3 176.6 428.5 176.4 428.5 176 428.7 175.9 429 175.4 429.5 175.1 429.6 174.9 430.9 174.4 431 174.1 431.3 174.3 431.6 174.3 431.6 173.9 431.8 173.9 432 173.3 432.5 172.9 432.3 172.7 432 171.9 431.5 171.9 430.6 171 430.6 170.5 430.3 170.4 430.4 170 430.6 169.7 430.9 169.7 430.9 169.3 431.4 169.2 431.5 168.9 432.1 169 432.2 169.3 432.4 169.2 433.1 168.6 433.4 168.2 433.6 168.2 433.6 167.8 433.9 167.3 434 167.2 434.2 166.6 434.4 166.9 434.7 167 434.8 166.8 435.9 166.7 436 166.6 435.7 166.1 434.7 165.3 434.7 165 435 164.8 435.3 165.2 435.9 165.2 435.6 164.6 435.6 164.3 436.2 164.2 436.6 164.1 436.8 164.2 437 163.7 436.9 163.3 437.1 163.2 437.5 163.3 437.6 163.6 437.5 164.2 437.9 164.6 437.9 164.8 438.3 165 438.8 165.4 439.1 165.5 439.8 166.2 439.9 166.5 440.2 166.9 440.7 167 441.5 166.7 441.5 166.8 442.3 166.8 442.9 167.1 443.3 167.1 443.4 166.9 444 166.7 444.7 166.7 444.9 166.9 444.8 167.1ZM443.2 173.7 443.1 173.9 442.7 173.8 442.6 174 442.3 173.9 441.9 174.2 441.7 174.5 441 174.5 440.8 174.3 440.3 174.5 440 174.5 440 174.7 439.6 174.7 439.5 175.5 439.8 175.7 439.8 176.3 440.1 176.3 440.6 176.8 441 176.9 441 176.7 441.4 177.5 441 177.7 441.2 178 440.9 178.1 441 178.5 441.1 178.5 441.3 178.3 441.5 178.4 441.5 178.6 441.7 179 441.9 179 442.1 178.8 442.9 179 443.3 179 443.5 178.7 443.3 177.9 443.2 177.6 443.6 177.4 443.1 177 443.1 176.8 443.4 176.6 443.9 176.5 443.8 176.2 443.6 176.3 443 176.1 442.9 175.4 443.2 174.8 443 173.9ZM449 181.1 448.8 180.9 448.3 180.9 448.1 181.1 448 180.9 447.5 181 447.4 180.8 447.2 181 446.8 181.6 447 181.8 447.5 181.6 448.1 181.9 448.1 181.5 448.7 181.4ZM458.6 182.5 458.2 183 458.5 183.1Z","140000":"M389 241.5 389.4 241.6 390 241.3 390.4 241.6 391.1 241.3 392 241.3 392.3 240.7 392.7 240.7 393 241.1 393.6 240.8 393.7 240.5 393.8 239.8 394.4 240 394.9 239.6 395.6 239.3 395.8 238.7 396.6 238.9 396.8 238.6 397.1 238.7 397.6 238.4 398 238.5 398.5 238.2 399 238.3 399.4 238 399.6 238.1 399.8 237.6 400 237.5 400.3 237 400.6 236.8 400.4 236.4 401 236.1 401.6 235.8 401.6 235.4 402.7 235.1 403.1 235.3 403.5 235.2 403.7 235.5 403.9 235.4 403.8 234.9 403.9 234.2 403.6 233.8 403.9 233.5 403.7 232.8 404.4 232.9 405.1 233 405.4 233.2 405.9 233 405.8 233.3 406.5 233.3 406.7 233.1 407.8 233.2 408.9 233 408.8 232.6 409.7 233.2 410.2 233.1 410.6 232.5 411.1 232.7 411.6 232.4 411.6 232.2 412.1 232 412 231.5 412 231.2 412.7 231.3 413.2 231.5 413.4 231.2 413.5 230.5 413.7 230.5 413.7 230.1 414.2 230 414.7 230.3 414.8 229.6 415.1 229.8 415.5 229.3 415.9 229.2 416.4 228.9 416.5 228.4 416.8 227.8 416.7 227.5 417 227.7 417.4 227.7 417.4 227.2 417.1 227 417 226.5 417.1 225.8 416.9 225.6 417.5 225.3 417.3 224.9 417.4 224.2 417.3 223.5 417.5 223.6 417.6 223.1 417.3 223.1 417.5 222.8 417.4 222.1 417.2 222 417.7 221.9 417.6 221.7 417.1 221.5 417.5 221.3 417.3 221 417.6 220.4 417.5 219.9 417.7 219.7 417.6 219.2 417.4 218.6 417 218.6 416.7 218.3 416.3 218.2 415.9 217.9 416 217.5 416.2 217.2 416 216.8 415.7 216.8 415.7 216.4 415.2 216.3 415.1 216.1 415.3 215.5 414.9 215.5 415.2 215.1 415.5 215.2 415.6 214.9 416.1 214.9 416.8 214.4 416.7 213.7 416.8 213.4 417.1 213.4 417.1 213.6 417.5 213.6 417.6 213.1 417.3 212.5 417.5 212.1 417.3 211.8 417.4 211.3 417.2 211.1 417.3 210.7 417.2 210.2 417.7 210 417.8 209.4 418.1 209.1 418.2 208.3 418.7 207.7 418.7 207.2 419 206.9 419.2 206.1 419.8 204.9 419.7 204.6 419.9 204 419.7 203.7 419.2 203.5 418.6 203.7 418.6 203.4 419 203 418.6 202.5 418.3 202.5 418.1 201.5 417.8 201.3 417.5 200.6 417.2 200.6 417.2 199.8 416.6 199.2 416.7 198.6 416.4 198.7 415.7 198.6 415.6 198.1 415.3 198.3 415 198 414.6 198.1 414.4 198 414.1 197.6 414.1 196.8 413.8 196.4 413.9 196 414.3 195.4 413.9 195.1 414 194.3 414.3 194 414.3 193.3 415.1 193.2 415.2 192.4 415.7 192.4 415.8 191.8 416.2 191.8 416.1 191.4 416.2 191 415.7 190.7 415.5 190.4 415.3 189.6 415.4 189.3 415.6 189.2 416.3 188.3 416.6 188.3 416.8 187.8 417.1 187.9 417.2 187.6 417.6 187.4 417.7 187.8 417.9 187.8 418.2 188.3 418.6 188.1 418.8 188.3 419.4 187.9 420.2 187.8 420.3 187.4 420.2 187.1 420.4 186.6 420.9 186.6 421.1 186.1 420.6 185.9 420.7 185.7 420.6 185.1 420.9 184.8 420.9 184 421 183.6 421 183.1 421.3 183 421.5 182 421.1 182.1 420.9 181.6 420.3 181.6 420.1 181.2 420 180 420 179.8 419.7 179.3 419.9 179.1 419.7 178.8 418.8 179 418.8 178.8 418.2 179 418.1 178.7 418.3 178.5 418.1 178.3 417.8 178.6 416.9 178.4 416.7 178.5 416.5 178 416.5 177.7 415.5 177.5 415.9 177.2 416 176.3 416.3 176.4 416.6 176.9 416.9 176.7 417 176.4 416.7 175.6 416.9 175.3 417.2 175.5 417.6 175.2 418 175.1 418.1 174.7 418.5 174.7 419 174.4 419.4 174.4 419.9 174.1 420.2 173.7 420.3 173.2 419.9 173.2 419.5 173 419.2 173.3 419.1 173.1 418.5 173.1 418.2 172.5 418.3 172.3 418 172 418.1 171.7 418.1 171.1 418 171.1 418 170.6 417.6 170.5 417.1 169.8 416.9 169.3 416.6 169.1 416.2 169.2 416 169.5 416.1 169.8 416 170.6 416.3 171 416.4 171.3 416.2 171.5 415.8 171.7 415.3 171.7 414.8 172.3 414.5 172.4 414 171.8 413.8 172.4 413.2 172.7 412.2 173.9 411.7 174.1 410.8 174.4 410.2 174.4 409.8 173.7 409.5 173.4 408.2 174 407.7 174.1 406.6 174.6 406.3 176 405.5 176.6 405.2 176.4 404.5 175.9 403.5 175.5 403 175.2 402.6 175.3 402.1 175.8 401.8 175.8 401.7 176.3 401.2 176.9 401.2 177.3 400.8 177.9 400.8 178.1 400.5 178.5 400.5 178.8 400.1 179.8 399.8 180.2 399.6 180.9 399.3 181.3 399.3 182.5 399 182.8 399.1 183.3 398.7 183.5 398.3 183.4 397.9 183.7 397.3 183.6 396.8 183.2 396.5 183.3 395.6 183.1 395.4 183.1 394.9 183.4 395.1 183.7 394.9 183.9 394.8 184.5 394.9 184.9 394.4 185.2 394.4 185.8 394.2 185.9 392.8 186 392.5 186.2 392.4 186.7 392.7 186.7 392.7 187 392.9 186.8 392.9 187.1 393.1 187.3 393.5 187.3 393.2 187.9 393.3 188 392.9 189.1 393 189.3 392.8 189.7 392.7 190.1 392.4 190.5 391.9 190.7 391.6 190.9 391.5 191.3 391.7 191.7 391.8 192.2 391.7 192.4 391.8 192.6 391.5 193.7 391.1 194.3 391.1 194.7 390.8 195.2 391 195.7 391.2 195.7 391.1 196.4 390.8 196.6 390.9 197.2 390.6 197.4 390.2 197.3 390.1 197.4 389.9 198.3 389.5 198.4 389.1 199 388.6 199 388.4 199.1 388.4 200.1 388.1 200.1 387.9 200.4 388 201.1 387.9 201.5 388 202.4 388.2 202.7 388.2 203.1 388.8 203.4 389.7 204.9 390.2 205.1 390.3 205.5 390 205.6 389.9 205.9 390.6 206.1 390.7 206.4 390.5 206.6 390.6 207.1 390.8 207.5 390.6 207.7 390.6 208.5 390.4 208.8 389.6 209 389.5 209.7 389.6 209.8 390.1 209.9 389.9 210.3 390.1 210.6 389.8 210.7 389.7 211 389.3 211.8 388.8 212.4 388.8 212.7 388.5 213 388.2 213.5 387.8 213.7 387.9 214 387.5 213.8 387.5 214.1 387.9 214.5 387.8 215.3 387.6 215.4 388 215.7 387.9 216.1 388 216.1 387.9 216.6 388.3 217 388.2 217.6 387.9 217.5 387.9 217.8 388.2 218 388.4 218.4 388.8 218.8 388.8 219.1 388.9 219.9 388.7 220.3 388.9 220.5 388.9 221 388.7 221.7 388.8 222 388.8 222.6 388.7 222.9 388.6 223.6 388.9 224.6 389.1 225.1 389.2 225.5 389.4 225.8 389.3 226.1 389.4 226.4 389.4 226.8 389.7 226.8 389.8 227.3 390 227.7 390.1 228.8 390.4 229.6 390.3 230 390.1 230.7 389.8 231 389.4 232.2 389.2 233.2 388.6 234.1 388.6 234.5 388.5 234.7 388.6 235.4 388.2 236.9 387.7 237.6 387.5 238.4 387.7 239.4 387.7 240.2 387.6 240.5 388 241.2 388.2 241.4Z","150000":"M276.4 146.6 277.7 150.6 278.6 153.1 279.6 156.1 281 160 278.9 161.9 279 162.3 281 165.6 281.5 166.4 282.9 167.6 283.2 167.8 283.7 168.4 284.4 168.6 284.2 172.6 286.7 171.6 286.3 170.7 287.1 170.5 287.2 171.4 287.5 171.8 287.8 172.1 288.1 172.5 288.2 171.9 288.1 171.3 289.8 170.5 290.2 171.6 290.7 171.8 290.9 171.4 291.3 171 291.4 169.8 294.7 170.1 295.6 169.2 298.2 169.6 298.8 169.6 299.2 170 300.1 171.7 300.2 171.9 300.2 173 299.5 173.8 299.4 176.9 298 177.7 297.5 178.2 297.2 179.2 296.5 179.7 295.7 179.8 295.4 180.1 293.8 181 293.4 181 293.2 180.9 293 181 293.2 181.1 295 181.1 296.2 181.5 296.9 182.4 297.3 182.6 298 182.7 298.7 183.4 299.7 183.7 300.2 184.6 300.1 185 300.3 185.7 301.3 186 301.8 186.1 301.7 187 302.6 187.2 303.5 187 304.6 187.1 304.5 189.4 304.7 190.5 304.4 190.8 304.4 191.4 304.7 191.7 305 191.4 305.5 191.7 305.5 192.4 306.8 192.1 307.8 191.6 307.5 192.5 307.8 192.9 307.8 193.4 308.6 193.6 308.7 193.9 308.3 194.1 308.5 194.4 309.2 194.6 310.5 195.2 310.8 195.9 311.5 195.5 312.3 195.9 313.2 195.1 313.8 194.2 315 193.3 314.7 193.2 314 192.2 313.7 192 313 191 313.6 190.8 314.5 190.6 314.9 190.5 316.8 190 317.5 189.5 318.3 189.3 319.4 190.1 319.7 190.3 322 190.9 323 191.1 324.1 190.1 324.6 189.9 325.2 189.3 326 188.5 326.7 188.3 328.1 188 329.3 187.5 330.3 187.1 331.2 187.2 332.4 187.6 332.2 188.4 332 189 333 190.6 333.3 191.5 333.2 191.9 333.2 192.6 333 193.1 331.9 193.6 331.6 194 330.3 196.5 326.4 199.2 326.8 199.8 327.2 200.6 327.4 202 325.9 202.8 325.9 203.4 326.2 205.4 328.2 206.1 328.6 206.4 330 207.9 330.3 208.4 330.8 208.8 332.1 210 333 210.7 333.4 210.6 333.9 210.4 334.2 210.2 334.9 210 335 209.5 335.2 209.4 336.8 209.4 338.4 209.2 339 208.9 340.4 208.7 341.1 208.1 341.8 207.8 342.1 207.6 342.9 207.3 343.7 207.2 344.2 207.4 345.4 207.3 345.5 207.1 345.6 206.4 346 206.5 346.8 206.2 347.1 205.5 347.1 204.6 347.4 203.8 346.9 202.9 346.8 202.5 346.9 201.7 347.1 201.4 347.4 201.1 347.6 200.5 347.2 199.7 347.4 199.4 347.3 198.9 347.5 198.8 347.4 198.4 347.6 197.8 347.5 197.4 347.7 197.1 347.5 196.5 347.8 195.9 347.8 195.7 347.9 195.4 348 194.8 348.7 194.1 348.5 193.5 348.9 192.9 349.2 192.8 349.5 192.3 349.4 192.1 349.5 191.4 349.9 190.7 350.2 190.5 350.3 190.8 350.8 190.9 351.1 190.7 351.2 190.5 351.1 189.4 352.1 189 353.1 189.2 353.2 188.8 353.4 188.7 353.8 188.1 354.2 188.2 354.5 188.2 355.1 188 355.3 188.1 355.6 188.7 355.6 189.1 355.4 189.6 355.5 189.9 355.8 190.1 356.1 191.1 356.2 191.3 356.7 191.4 357 191.7 357 192 356.9 193 355.9 194.1 355.3 195.2 354.9 195.6 354.5 196.9 354.4 198.4 354 199.3 353 200.2 353.6 200.8 354.2 201.1 354.5 201.2 355.2 201.5 355.6 201.8 356.3 202 357 202.2 357.6 202.4 357.9 202.3 358.1 202.1 358.5 202.2 358.7 201.9 359.1 201.9 359.6 202.4 360.4 202.7 360.9 203.5 361.4 203.7 361.1 204.3 361.4 204.4 361.8 204.3 362.4 204.8 363.2 205.2 363.5 204.9 363.9 205.3 364.9 205.5 365.3 205.7 366.1 206 366.3 206.5 366.6 207 366.4 207.3 366.6 207.5 366.8 207.5 367.5 207.8 368 207.6 368.1 207.4 368.5 207.3 368.9 207.4 369 207.5 370 207.4 370.6 207.1 371 206.9 371.8 207.3 372.4 207.1 372.6 206.9 373.1 206.9 373.2 206.7 373.1 206 373.3 205.7 373.2 204.7 373.2 204 373.4 203.4 373.1 202.7 373.4 202.7 373.9 203.1 374 203.5 374.4 204.1 374.7 204 374.8 203.6 375.1 203.5 375.2 202.9 375.5 202.9 375.3 202.6 375.5 202.1 374.5 201.4 374.3 200.9 374.6 200.4 374.5 200.2 374.8 199.1 375.2 198.8 375.2 198.2 375.8 197.7 376.2 197.2 376.4 196.8 377 196 377.5 196.2 377.8 195.9 377.4 195.5 377.5 195.1 378.1 194.8 378.4 194.1 378.9 193.5 379.3 193.8 379.9 193.2 380.3 192.3 380.3 191.9 380.2 191.7 380.7 191.3 381 190.8 381.2 190.6 381.7 190 382 190.2 382.3 190.2 382 189.8 382.6 189.2 381.8 188.7 382 188.3 382.6 189 383.3 188.9 383.8 188.5 384.7 188.1 384.4 187.2 384.2 186.9 384 186.8 383.8 186.4 384.1 186.1 384.9 186.4 385 186.6 386.1 187.7 386.5 187.3 386.5 186.8 386.9 187 387.3 186.8 387.6 187.1 387.7 187.5 388 187.9 388.2 188 388.9 187.9 389.1 187.5 389.1 187.1 389.5 186.6 390.1 185.3 390.3 185.1 390.9 185 391.4 184.6 392.1 184.5 392.4 184.1 392.5 184.3 392.5 184.8 392.2 185.2 392.2 185.5 391.8 185.8 391.9 186.3 392.2 186.3 392.1 186.6 392.4 186.7 392.5 186.2 392.8 186 394.2 185.9 394.4 185.8 394.4 185.2 394.9 184.9 394.8 184.5 394.9 183.9 395.1 183.7 394.9 183.4 395.4 183.1 395.6 183.1 396.5 183.3 396.8 183.2 397.3 183.6 397.9 183.7 398.3 183.4 398.7 183.5 399.1 183.3 399 182.8 399.3 182.5 399.3 181.3 399.6 180.9 399.8 180.2 400.1 179.8 400.5 178.8 400.5 178.5 400.8 178.1 400.8 177.9 401.2 177.3 401.2 176.9 401.7 176.3 401.8 175.8 402.1 175.8 402.6 175.3 403 175.2 403.5 175.5 404.5 175.9 405.2 176.4 405.5 176.6 406.3 176 406.6 174.6 407.7 174.1 408.2 174 409.5 173.4 409.8 173.7 410.2 174.4 410.8 174.4 411.7 174.1 412.2 173.9 413.2 172.7 413.8 172.4 414 171.8 414.5 172.4 414.8 172.3 415.3 171.7 415.8 171.7 416.2 171.5 416.4 171.3 416.3 171 416 170.6 416.1 169.8 416 169.5 416.2 169.2 416.6 169.1 416.3 168.7 416.3 168.4 416.1 168.5 415.8 168.1 416 167.8 415.8 167.6 415.6 167.1 415.8 167 415.2 166.9 415 166.4 414 165.5 413.6 165.2 414.1 165 414.4 164.3 414.7 164.3 415 164 415.1 163.5 414.9 163.1 414.7 163.5 414.5 163 414.2 162.9 414 162.7 414.3 162.5 414.3 161.8 413.7 161.6 413.8 161.4 414.1 161.1 414.2 160.7 414.3 160.7 414.5 160.4 414.9 160.1 415.5 160 416.6 160.2 416.4 159.4 416.4 159 416.7 158.9 416.3 158.2 416.4 158.1 416.1 157.6 416.2 157.4 416 157.1 416.6 156.2 417.1 155.4 417.1 155.1 417.7 155.2 418.2 155 418.4 154.6 418 154.2 418 153.7 418.2 153.7 418.2 153.2 418.6 152.9 419.4 153.1 419.6 152.9 420.2 152.9 420.5 152.7 420.5 152.5 420.8 152.6 421.1 153 421.2 153.5 421.6 153.9 421.7 154.5 421.9 155.6 422.1 155.8 421.9 156.1 421.5 156.3 421.8 156.8 421.9 157.6 421.9 158.2 421.7 158.7 423 158.4 423.3 158.5 423.6 158.2 424.4 158.4 424.6 158.7 425 158.6 425 158.2 425.2 158.1 425.4 158.4 425.9 158.2 425.6 157.9 425.7 157.6 425.4 157.3 425.6 157 426.2 156.7 426.7 156.3 426.9 156.2 427.3 155.7 427.9 155.4 428.2 154.9 428.5 154.9 429.1 154.3 429.3 154 429.5 154.1 430 153.9 430.4 154.6 430.7 155.1 430.9 155.4 430.9 155.5 431.1 155.6 431.7 155.6 431.9 155.2 431.7 155 431.8 154.6 432.3 154.6 432.5 154.3 432.5 153.7 433.1 153.2 433.1 152.9 433.6 152.7 434 153 433.9 153.4 434.4 153.4 434.6 153 434.8 153 435.2 153.5 435.5 153.3 435.9 153.4 436.1 153.1 436.6 153 436.7 152.6 437.1 152.7 437.7 152.1 437.7 151.3 437.3 150.6 437.1 150.6 436.8 150.1 437.7 150.1 437.8 149.7 437.5 148.9 437.3 148.2 437.5 147.8 437.6 147.7 437.7 147.6 437.9 147.4 438 147.4 438.1 147.4 438.2 147.3 438.2 147.1 438.3 147 438.8 146.9 438.9 146.6 439.2 146.8 439.6 146.7 440.3 146.5 440.8 146.7 441.3 146.6 441.5 146.5 441.4 145.9 441.2 146 441.5 145.5 441.5 145.1 441.8 144.9 442.2 145 442.3 144.8 442.8 144.8 443.4 144.9 443.7 144.8 444.2 144.4 444.4 144.5 444.4 144.8 445 145.2 445.1 145.5 446.3 146.5 446.6 146.8 446.5 147.2 447 147.7 446.9 148 446.3 148.4 446.4 148.6 446.9 148.9 447.5 149.1 447.5 149.7 447.6 149.9 448.1 150.1 447.8 150.6 448.5 150.6 448.6 150.3 448.5 150 448.7 149.9 449 149.9 449.3 150.2 449.2 150.5 448.9 150.6 449.3 150.8 449.5 151 449.5 151.5 449.2 151.7 449.9 152.2 449.9 152.6 449.7 153.4 449.3 153.5 449.2 153.1 448.7 153.1 448.4 153.5 448.4 154 448.6 154.3 448.7 154.7 449.1 154.9 449.3 155.5 450.1 155.9 450.3 156.3 450 156.9 450.4 157 450.7 157.3 450.8 157.7 450.8 158.2 451.1 158.5 451.3 158.3 452.2 157.9 453.1 157.9 453.5 157.8 454.1 158 454.2 157.6 454.8 157.3 454.9 157.7 455.3 158.1 455.8 157.8 456 157.9 457 157.9 457.6 157.8 457.9 157.9 457.9 157.6 458.2 157.5 458.6 157.3 458.8 156.6 458.6 156.4 459.1 156.1 459.1 155.7 459.2 155.5 459.2 155.2 458.8 154.8 458.8 154.5 459.2 154.4 459.2 154.2 458.5 154 458.2 153.6 458 153 458.1 152.8 458.1 152.4 457.8 152.1 458 151.9 458 151.1 457.9 150.9 458 150.5 457.8 150.4 457.8 150 458.1 149.4 458.1 148.6 457.8 148.3 457.5 148.3 457.4 148 457.2 148 457.1 147.6 456.7 147.5 456.9 147 457 146.8 457.4 146.3 458.1 146 458.5 145.6 458.5 145.1 458.9 145.3 459.2 145.3 459.2 145.6 459 146.1 459.2 146.1 459.6 146.2 459.7 146.5 460.2 146.5 460.8 146.8 461.6 146.6 461.8 147.1 461.7 147.5 461.8 148 462.1 148.1 462.4 148.6 462.6 148.8 462.6 149.1 462.9 149.2 463 149.8 463.3 150 463.7 150.9 463.9 150.8 464 151.3 463.9 151.8 464 152.1 464.6 152.2 464.8 151.7 464.7 151.3 465 150.6 465 150.3 465.3 150.2 465.5 149.9 465.8 149.9 465.8 149.7 465.5 149.6 465.6 149.4 465.9 149.2 465.8 149 466.3 148.4 466.5 148.5 466.9 148.1 466.8 147.6 467.1 147.4 466.9 147.1 467.6 146.4 467.7 146.2 468.1 146.3 468.8 145.7 468.9 145.4 469.3 145.4 469.5 145.2 469.5 145 470 145 469.9 144.7 470.3 144.5 470.8 144.6 471.2 144.8 471.5 144.6 471.6 144.3 471.8 144.3 471.9 144 472.3 143.6 472.5 143.1 473 142.8 473.1 142.3 473.6 141.7 474 141.7 474.3 141.4 474.6 141.5 475.1 141.3 475.3 141 475.4 141.2 476 141.8 476.2 141.7 476.5 141.1 476.9 140.7 477.1 140.8 477.1 140.5 477.2 140.6 477.5 140.1 477.7 139.5 477.6 139 477.7 138.8 477.7 138.6 478.3 138.3 478.6 138 478.7 138.1 479.5 138.3 479.8 138.2 479.7 137.7 480.3 138 480.8 138.1 480.9 138.2 481.4 138 481.3 137.7 481.7 137.1 481.5 136.9 481 137 480.7 136.4 481.4 136.1 482.4 136.1 482.5 136.2 482.6 136.5 483 136.6 483.2 136.5 483.9 136.4 483.9 136.5 484.4 136.6 484.9 137 485.1 136.5 485.1 136.3 485.4 136.2 485.6 136.4 485.9 136.1 486.5 136.1 486.9 135.6 487.7 135.1 487.2 134.9 487.3 134.5 487.2 134.1 487.7 133.3 488.1 133.1 489 132.6 489.3 132.4 489.8 132.7 490.1 132.7 490.1 132.3 490.4 131.6 490.3 131 490.5 130.6 490.3 130.3 490.5 130.1 490.3 129.6 490.6 129.5 490.4 128.4 489.7 128.6 489 128.1 488.9 128.3 488.5 127.9 488.2 128 488.1 128.4 487.6 127.8 487.5 127.6 487.1 127.6 487.1 127.3 486.9 127 487.3 126.7 488 126.8 488.1 126.5 487.8 126.5 487.7 126.3 488.4 126.2 488.3 125.8 488.5 125.7 488.3 125.2 488.2 124.9 487.9 124.6 487.9 124.2 487.5 123.7 487.5 123.3 486.7 122.3 486.5 122.2 486.7 122 486.4 121.7 486.1 121.6 485.9 121 486.1 120.8 486.1 120.4 486.2 120 485.7 119.9 485.3 119.6 485.2 119.2 484.4 118.2 483.8 118.1 483.6 117.7 483.8 117.4 483.6 117.1 483.6 116.8 483.5 116.5 483 116.6 482.7 116.8 481.6 118.1 480.9 118.6 480.5 119.2 480.4 119.7 480.1 119.7 479.2 120.3 479 120.5 477.7 120.7 477.3 120.6 477.3 119.9 477.1 118.8 477 118.1 476.5 118.1 476.4 117.6 476.1 117.3 475.5 117.2 475.3 116.8 475.1 116.1 475.2 115.8 475.5 115.4 475.4 115.3 475 115.4 475 115.1 475.3 115.2 475.5 114.9 474.9 114.9 474.8 114.5 474.3 113.5 474.5 113.5 474.5 113 474.3 112.4 474.4 112.2 474.5 111.7 474.3 110.9 474.5 110.4 474.8 110.3 475.1 110 475 109.2 474.3 109.1 474.1 108.2 474.3 107.8 474.2 107.5 473.3 107.3 472.7 106.9 472.6 106.5 472.3 106 472.5 105.9 472.5 105.7 472.1 104.9 471.8 104.8 471.3 104.8 470.9 105 470.9 105.2 470.1 105.2 469.7 104.9 469.5 104.7 469.6 104.5 469.9 104.5 470.3 104.1 470.3 103.7 470.3 103.5 470.6 103.1 470.5 102.8 470.6 102.6 470.4 102.2 470 101.8 470.3 101.5 470.5 101.4 470.7 101.6 471.2 101.5 471.2 101.7 472.2 101.9 472.6 102.3 472.7 102.7 473.6 102.8 473.9 103 474.1 103.4 474.5 103.1 474.6 102.6 474.9 102.6 474.7 101.9 475.4 101.8 475.9 102.4 476.1 103.2 476.2 103.1 476.4 102.7 476.8 103.1 477.1 103.2 477.3 103.6 477.5 103.9 478.1 103.7 478.1 103.4 478.3 103 477.9 102.3 478 102 478.2 102 478.3 101.3 477.7 99.6 479.6 98.9 479.7 98.6 480 98.5 479.9 98.1 480.1 98 480 97.6 480.3 97.1 479.9 96.6 479.4 96.1 478.6 95.3 478.4 94.3 478.3 93.7 478.7 93.6 478.5 93.2 478.8 93.1 479 93.3 479.6 93 480 93.3 480.3 92.9 480.2 92.4 480.5 92.3 480.8 92.1 481.6 91.8 482.6 91.6 482.7 91.1 482.5 90.2 482.1 90.1 482.4 89.8 482.2 89.6 482.2 89.4 482 89.4 482.1 89.9 482 90.2 481.6 90.2 481.4 90.1 481.5 88.9 481.2 88.8 480.7 89.2 480 88.7 479.7 88.6 479.8 89 480.2 88.8 480.6 89.2 480.7 89.5 480.6 90.3 480.3 90.5 479.9 90.1 479.4 90.4 479.5 90.7 479.3 90.9 479.2 91.7 478.7 91.8 478.5 91.7 478.2 92.1 478 92 477.9 91.7 477.1 91.3 476.8 90.3 476.7 89.6 476.3 89.9 475.9 90 476 89.8 475.8 89.6 475.7 89.3 476.1 88.7 476.1 88.4 475.9 88.5 475 88.4 474.8 88.4 474.3 88.2 473.9 87.9 473.5 87.5 473.1 86.9 472.8 86.7 472.6 86.4 472.3 85.9 472.9 85.3 473 84.2 473.3 83.5 474.4 82.6 474.9 81.8 475.4 81.4 476.2 80.7 477 80.2 477.3 79.6 477.5 79 477.7 78.1 479.3 77 479.6 76.7 480.3 75.3 480.5 74.8 481.2 73.8 482.1 72.2 482.5 71.7 482.8 71.3 483.6 70.3 484 70.6 484.1 71.1 484.3 71.3 484.2 71.6 484.4 71.9 484.4 72.3 484.7 72.6 484.9 72.9 485.4 73.3 485.4 73.6 485.5 74 486 74 486 74.4 485.7 74.6 485.7 75 486 74.8 486.1 74.5 486.3 74.5 486.4 74.2 486.2 74 486.4 73.6 486.5 72.9 486.4 72.8 486.5 72.5 486.1 72.1 486.1 71.9 485.8 71.7 485.8 71.1 485.6 71 485.9 70.7 485.6 70.2 485.7 69.9 485.5 69.7 485.8 69.2 485.9 68.8 485.9 68 485.7 67.5 485.9 67 485.8 66.8 485.8 66.5 486.1 66.3 486.2 65.8 486 65.5 486.3 65.4 486.3 64.9 486.5 64.2 486.6 63.6 486.3 63.2 486.6 63 486.6 62.6 486.9 62.3 487.5 62.4 487.9 62.2 487.9 62.4 488.6 62.6 488.8 62.4 488.9 61.9 489.2 61.8 489.1 61.1 488.9 60.8 489.2 60.3 489 59.9 489.2 59.6 489 59.5 488.9 59 488.9 58.8 488.6 58.5 488.3 58 488.5 58 488.3 57.3 488.1 57.4 487.8 57.1 487.7 57.2 487.4 56.8 487.4 56.7 487.7 56.6 487.9 56.8 487.9 57 488.1 56.6 488 55.9 487.8 55.9 487.9 55.6 487.8 55.1 487.4 54.9 487.8 54.6 487.7 54.4 487.8 54.3 487.5 54 487.6 53.8 487.3 53.7 487.2 53.4 487.5 53.4 487.5 53.1 487.8 52.9 487.9 52.7 487.7 52.5 487.5 52.5 487.7 52.2 487.9 52.3 488 52.1 487.6 52.1 487.6 51.8 487.4 51.8 487.5 51.5 487.7 51.3 488.2 51.2 487.8 51 488.1 50.8 488.1 50.5 488.3 50.5 488.5 50.3 488.3 49.8 488.5 49.7 488.4 49.4 488.8 48.9 488.7 48.7 488.9 48.6 488.6 48.1 488.7 47.9 488.9 48.1 489 48 488.8 47.7 488.9 47.6 489.3 47.5 489.4 47.2 489.7 47 489.9 46.5 490 46.7 490.1 46.4 490.2 46.3 490.4 46 490.2 45.5 490.2 45.3 490 45.1 490 44.9 489.9 44.7 490.1 44.4 489.7 44.3 489.8 44.1 489.5 44.1 489.8 43.7 490 43.9 490.1 43.7 489.9 43.4 490.3 43.2 490.2 43.1 490.4 43 490.5 42.6 490.6 42.1 490.9 42.3 490.8 42 490.9 41.7 491.1 41.7 491.2 41.2 491 41.1 490.8 40.8 490.9 40.4 490.3 40.1 490.3 39.7 490.1 39.7 490 39.9 489.7 39.6 489.3 39.6 489.1 38.9 488.8 38.8 488.4 38.9 488.3 38.5 488.2 38.4 487.8 37.9 487.1 37.4 487.1 37.3 486.9 37.2 486.9 37.1 486.8 37.1 486.5 36.7 486.2 36.4 485.3 35.8 484.9 35.6 484.6 35.2 484.4 35.4 484.2 35.2 483.7 35.2 483.7 35.4 483.4 35.3 483.1 35.4 483 35.2 482.8 35.2 482.7 35.9 482.8 36.4 482.7 36.7 482.4 36.7 482.3 37 482 37.2 481.9 37.5 482.2 37.7 481.8 38.2 481.8 38.5 481.2 38.5 481 38.6 481 38.9 480.7 39.3 480.2 39.5 479.8 39.1 479.6 39 479.1 39.1 479.1 39.3 478.8 39.4 478.8 39.7 478.9 40 478.8 40.4 478.2 40.2 477.9 40.2 477.7 40.2 477.4 39.8 477.1 39.9 476.6 39.9 476.4 40 476.3 40.3 475.8 40.4 475.4 40.6 475.3 40.7 475 40.5 474.6 40.1 474.3 40.2 473.6 39.9 473.4 40.6 473.4 40.9 472.9 41.1 472.9 41.2 472.1 41.5 471.9 41.7 471.7 41.6 471.5 41.8 471.2 41.8 470.9 42.1 470.5 42 470.5 41.9 469.7 41.8 469.2 41.6 468.8 41.8 468.4 41.5 468.4 41.1 468.2 40.9 467.9 40.8 467.8 40.5 467.6 40.4 467.4 40.2 467.5 39.8 467.3 39.7 467.5 39.5 467.4 39.3 467 39.1 467.2 38.8 466.9 38.6 466.8 38.3 466.4 37.9 466.1 37.4 466.2 37.1 465.8 36.5 465.7 36.1 465.5 35.9 465.7 35.6 465.5 35 465.2 35.1 465 34.8 464.8 34.2 464.6 34.1 464.7 33.6 464.5 33.4 465 33.3 465.3 33.1 465.4 32.7 465.3 32.2 465.4 31.9 465.2 31.8 464.9 32 464.6 31.8 464 32 463.8 31.9 463.2 31.9 463.1 31.4 462.8 30.8 462.6 31.1 462.3 30.9 462.2 30.7 462 30.8 461.8 30.3 461.7 30.1 461 30.3 460.7 30.1 460.6 29.9 460.4 30 460.5 30.1 460.3 30.6 460.1 30.8 460.2 30.9 459.9 31.1 459.9 31.5 459.6 32 459.5 32.5 459.2 32.7 458.8 32.8 458.2 32.6 457.8 32.6 457.8 32.3 457.3 31.8 457.4 31.5 457.1 31.3 456.7 31.3 456.5 31.2 456.2 31.3 456 31 455.8 31.1 455.4 30.9 455.3 30.7 454.9 30.6 454.6 30.3 454.3 30.2 453.9 30.3 453.6 30.1 453.9 29.9 454.3 29.5 454.3 29.2 454.8 29 455.2 28.4 455.3 27.9 455.6 27.8 455.7 27.6 456 27.2 456.2 26.9 456 26.7 456 26.5 456.4 26.2 456.4 25.8 456.6 25.2 457 24.9 457.2 24.4 456.8 24.2 456.9 24 456.6 23.6 456.4 23.7 455.9 23.5 455.8 23.2 456 23.1 455.9 22.7 455.6 22.5 455.4 22.6 455.1 22.3 454.5 22 454.5 21.9 453.9 22.1 453.4 22.2 453.2 22.5 452.7 22.8 452.2 22.8 452 22.9 451.8 22.6 451.5 22.9 450.8 22.9 450.7 23 450.3 23 450.2 23.2 449.9 23.4 450.1 23.7 450 23.7 449.5 24.1 449.2 24.5 449.2 24.9 449 25 449 25.3 448.5 25.6 448.3 26.1 447.8 26.5 447.6 27.1 447.3 27.4 447.3 27.8 446.9 28 447 28.2 446.5 28.6 446.3 29 446 29 445.8 29.3 445.3 29.5 445.7 30.2 445.5 30.9 445.7 31.4 445.9 31.5 446.3 31.4 446.8 31.5 447.3 30.9 448.1 30.8 448.5 30.5 448.7 30.6 449.3 30.9 449.6 30.9 449.8 31.1 450 31.1 450.3 31.3 450.6 31.3 450.3 31.6 450.5 31.8 450.4 32.2 450.5 32.5 450.3 33 450.3 33.2 450.1 33.3 450.2 33.7 450.4 33.9 450.7 34 450.9 34.3 451.2 34.3 451.2 34.9 451.6 35.3 451.5 35.6 451.6 35.9 451.5 36.2 451.3 36.3 451.1 36.7 451.2 36.9 451.4 37 451.3 37.3 451.1 37.6 451.1 38 450.4 38.3 450.4 38.6 449.9 38.6 450 39 449.5 39.3 449.5 39.5 449.3 39.8 448.9 39.9 448.8 40.3 448.4 40.7 448.1 41.2 447.5 41.3 447.6 41.6 447.4 41.8 447.3 42.4 447.5 42.6 447.3 43.1 447.1 43.3 447.1 43.6 447.3 43.8 447.2 44 447.1 44.5 446.7 44.6 446.8 44.8 447 44.9 446.6 45.2 446.7 45.6 446.2 45.9 446.4 46.1 446.2 46.3 446.4 46.6 446.1 46.6 446 46.7 446.2 47.1 446.2 47.7 446.1 47.8 446.2 48 445.9 48.3 446 48.5 445.7 48.9 445.4 49.1 445.2 49.4 445 50 444.6 50.6 444.7 51.2 444.9 51.3 444.8 51.8 444.9 51.9 444.6 52.7 444.4 52.8 444.1 52.9 444.2 53.1 444 53.5 443.6 53.7 443.5 53.9 443.7 54.2 443.5 54.6 443.5 55.1 443.5 55.6 443.3 55.7 443.3 56 443 56 442.7 56.4 443.1 56.4 443 56.6 443.2 56.8 443.5 56.5 443.8 56.7 443.9 56.5 444.2 56.6 444.5 56.5 444.7 56.8 444.5 57.1 444.5 57.7 444.4 58 444.7 58.2 444.6 58.3 444.7 58.6 444.4 58.7 444.3 59.1 444 59.7 443.7 59.6 443.7 59.8 443.6 60.3 443.3 60.4 443.1 60.8 442.3 61 442.2 60.9 441 61.5 440.8 61.5 440.6 61.6 440.1 61.6 439.7 62 439.4 62 439.2 62.5 438.9 62.8 438.9 63.2 438.6 63.1 438.2 63.3 438.4 63.6 438.3 63.8 437.8 64 437.6 64.3 437.2 64.5 437.2 65 436.8 65.4 436.6 65.3 436.3 65.9 435.8 66 435.7 65.9 435.4 66.3 434.8 66.4 434.7 66.8 434.5 67.2 433.1 66.8 431.9 66.3 430.4 66.4 428.8 66 426.2 64.6 426 64.6 424.4 69.5 422.3 75.9 422.6 76.5 422.6 76.6 421.1 79.6 420.9 80.1 421.4 82.9 421.3 83 419.3 84.3 419.5 84.6 419.5 84.9 420 86.9 423 89.3 423.2 89.2 424.1 87.7 424.3 87.5 425.2 86.8 426.7 87.1 428.2 86.3 429.1 86.1 429.8 86.1 431.5 86.7 434 88.4 434.6 87 434.8 87 434.8 86.7 436.6 83.9 437.2 83.7 437.8 83.8 438.4 83.7 438.8 83.4 438.9 83.2 439.1 83.3 439.8 83.2 439.8 83.3 440.2 83.5 440.7 83.4 440.8 83.3 441.2 83.3 441.4 83.5 442.3 83.4 444.2 85.6 447.1 86.4 447.4 87.8 447.9 87.9 449.1 88.2 448.9 88.8 449.2 88.8 449.4 89.1 449.8 89.3 450 89.5 450.9 90 451 90.6 451.5 90.5 452.2 91 452.7 91.7 453.2 92.4 453.1 92.6 453.1 92.9 453.6 93.4 453.8 93.9 454.3 94 454.4 94.6 454.6 95.2 454.5 95.6 454.7 96.1 454.6 96.6 454.2 96.7 453.8 96.6 453.9 96.7 453.7 97.2 453.4 97.4 453 97.8 453 97.6 452.7 97.4 452.3 97.5 452 97.4 451.5 97.5 451 97.5 450.6 98 450.5 97.8 450.2 98 449.7 97.6 449.2 97.7 448.8 97.6 448.6 97.8 448.2 97.5 447.6 96.8 447.2 97.1 446.9 97 446.8 96.5 446.3 96.7 446 97.3 446 97.7 445.1 97.7 444.8 97.4 444.5 97.8 443.4 97.8 443.1 97.6 442.3 97.6 442 97.9 441.8 98 441.5 98.3 441 98.5 440.4 99.1 440 99.1 440 99.3 439.5 99.4 439.1 99.9 439.2 100.1 438.8 100.4 438.5 100.4 438.3 100.6 438 100.7 437.4 100.3 437.2 99.9 437 99.8 436.3 99.9 435.7 100.2 436 100.8 435.7 101.6 435.6 102.1 435.7 102.4 435.7 102.7 434.7 102.8 433.5 103 431.8 103 431.5 103 431.4 103.3 430.9 103.7 430.3 103.8 429.7 104.2 429.6 104.6 429.4 105 428.8 106.1 428.6 106.2 427.7 108.2 427.6 109.2 428 109.6 427.9 109.7 428.1 110.3 427.9 110.3 427.6 110.7 427.6 111 427.3 111.4 426.9 111.5 426.2 111.5 426.2 111.8 425.5 112.2 425 112.9 423.9 114.4 423 114.7 421.4 115.4 419.9 115.5 418.4 115.8 417.9 115.8 416.5 115.4 415.4 115.9 415 116.1 415 116.8 414.9 117.3 414.5 118.1 414.1 118.5 413.7 119.3 413.4 119.4 412.6 120.3 412.3 120.8 412.1 121.3 411.7 121.6 410.4 121.9 410.1 122.5 409.7 122.7 409 123.4 408.4 124 407.7 123.9 407.4 123.7 404.3 123.7 403.7 123.5 402.9 123.4 402.2 123.4 401.1 123.1 400.1 122.6 399.6 121.8 398.7 121.1 398.4 121.2 396.2 121.2 395.8 121 395.3 121.1 394.6 121.6 393.5 122.6 393 123.9 392.6 124.8 392.3 125.7 392.2 126.4 392.3 127.2 392 127.5 391.9 128 391.6 128.2 391.3 129.3 391.2 129.7 391.3 130.1 392 130.4 392.2 130.7 392.3 131.3 392.5 131.7 393.4 132.9 393.7 133.2 394.3 133.4 395.2 134.2 396 135.5 396.1 136.3 396 136.9 395.5 137.2 394.8 137.3 393.4 139.2 393.1 139.5 392.2 139.5 391.7 139.7 391.4 140.2 390.1 140.7 389.8 140.9 389.2 141.2 388.8 141.6 387.3 143.7 386.9 144.3 386.6 144.4 386.3 145 386.3 145.2 385.9 146.2 384.6 147.4 384.4 148.1 383.7 148.5 382.1 149.4 381.8 149.8 380.2 149.9 378.8 150.7 378.4 150.9 377.3 151.9 376.8 152.1 375.3 152.4 373.1 152.3 372.7 152.4 371.6 153.1 371.2 152.8 370.5 152.9 369 152.6 367.1 152.7 366.6 152.5 365.4 152.8 364.9 152.9 364.6 153.1 364.2 153.2 362.5 153.1 361.2 153.2 360.6 152.7 360.3 152.7 359 153.3 358.7 153.8 357 154.4 354.8 154.7 353.4 155.3 351.4 156.3 351.2 156.4 348.5 157.8 346.2 158.7 345 159.4 343.3 160.5 342.5 161 342 161 340.2 162.9 339.5 162.1 338.5 162.1 337.6 162.2 336.2 162 336.2 159.6 335.3 159.8 334.4 160 332.5 160.4 330.8 160.4 327.4 159.5 327.1 159.4 325.3 158.5 323.8 157.7 321.3 156.2 320.6 156.2 319.9 156.1 319.2 156.3 316.3 155.3 316.1 155.2 314.6 152.8 314 152 313.7 151.9 312 151.6 309.8 150.9 306.4 149.8 306.1 149.8 302 149.4 301.5 150 299.4 149.8 299.1 149.8 295.3 150.5 290.8 149.8 287.5 149.2 284.6 148.8 281.7 148 277.3 146.8Z","210000":"M496.6 168.8 496.8 169.1 497 168.8 497.3 168.8 497.5 168.5 497.5 168.2 497.7 168.1 497.9 168.3 498.7 168 498.9 167.9 500.1 167.8 500.5 167.9 501.3 167.5 501.4 168 501.9 168.3 501.9 167.2 502.1 166.8 502.1 166.6 502.1 166.5 502.1 166.4 502.2 166.1 502.6 166 502.5 165.6 503 165.2 503.1 164.8 502.7 164.6 502.8 164.2 503.3 163.4 503.5 162.9 503.7 162.8 503.8 162.4 503.9 162.4 504.6 161.4 505.3 160.9 505.4 160.3 506 159.6 506.6 158.8 506.9 159 507.2 158.7 507.7 158.7 507.6 158.5 507.3 158.5 507.3 158 507.7 157.6 508 157.4 508.5 156.9 509.1 156.6 509.2 156.2 509.4 156.1 509.6 156.2 510 156 510.4 156.2 510.3 155.8 510.6 155.7 510.5 155.3 510.8 155 511.2 154.9 511.2 154.6 511.4 154.2 511.7 154.4 512.2 154.2 512.1 154 511.8 154 511.8 153.7 512.2 153.1 512 152.8 511.6 152.6 511.1 153 511.1 152.6 511.4 152.4 511.5 152 511.7 152 511.6 151.4 511.9 151 511.9 150.6 511.7 150.5 511.8 150.2 512 150 512.2 149.6 511.7 149.6 511.7 148.9 511.6 148.8 511.2 148.9 511 148.6 510.7 148.8 510.6 148.4 510.4 148.2 510.5 147.9 510.2 147.7 510.1 147.8 509.9 147.4 509.6 147.4 509.4 147.1 509.3 146.6 508.9 146.3 509 146 508.7 145.9 508.4 145.4 508.4 144.9 508.2 144.5 507.8 144.4 507.3 144.7 507.1 144.7 507.2 144.3 507.1 143.7 506.9 143.7 506.9 143.6 506.6 143.1 506.5 142 506.8 141.9 506.2 141.6 506.3 141.4 506.8 141 506.7 140.8 507 140.2 506.9 139.8 507.2 139.8 507.4 139.3 507.1 139.1 506.8 139.2 506.3 139 506.3 139.4 505.9 139.5 505.9 138.9 505.7 139.2 505.8 138.7 505.5 138.6 505.4 138.2 505.5 137.9 505.2 137.7 504.9 137.9 504.5 137.9 504.3 137.4 504.6 137.2 504.4 137.1 504.3 136.6 503.9 136.4 504 136.3 503.5 136 503.2 135.9 503.4 135.7 503.1 135.6 503.2 135.2 503.1 134.9 503.2 134.5 502.7 134.7 502.4 134.6 502.4 134.2 502.2 134.1 501.9 133.6 502.1 133.3 501.8 132.7 501.4 132.6 501.2 133 501 133 500.8 132.7 500.6 132 500.6 131.1 500.5 130.8 500.2 130.4 500.5 129.8 500.3 129.2 499.5 129.5 499.4 130 499.1 130.1 498.9 130.4 498.9 131 498.9 131.3 498.7 131.4 498.7 131.6 498.5 131.8 498.4 132.2 497.6 133 497.3 132.7 496.8 132.8 496.8 132.4 497.1 132.2 497.2 131.8 497 131.7 496.6 131.8 496.2 131.6 496.8 130.5 496.2 130.1 495.3 129.6 495.4 129.3 495.2 129 494.9 129.1 494.7 128.9 494.4 129.1 493.9 129.1 493.9 128.8 493.7 128.6 493.2 128.9 492.5 128.3 491.9 128.2 491.8 127.9 491.5 127.8 491.4 127.2 490.9 126.9 490.5 127.2 490.6 127.5 490.4 127.8 490.4 128.4 490.6 129.5 490.3 129.6 490.5 130.1 490.3 130.3 490.5 130.6 490.3 131 490.4 131.6 490.1 132.3 490.1 132.7 489.8 132.7 489.3 132.4 489 132.6 488.1 133.1 487.7 133.3 487.2 134.1 487.3 134.5 487.2 134.9 487.7 135.1 486.9 135.6 486.5 136.1 485.9 136.1 485.6 136.4 485.4 136.2 485.1 136.3 485.1 136.5 484.9 137 484.4 136.6 483.9 136.5 483.9 136.4 483.2 136.5 483 136.6 482.6 136.5 482.5 136.2 482.4 136.1 481.4 136.1 480.7 136.4 481 137 481.5 136.9 481.7 137.1 481.3 137.7 481.4 138 480.9 138.2 480.8 138.1 480.3 138 479.7 137.7 479.8 138.2 479.5 138.3 478.7 138.1 478.6 138 478.3 138.3 477.7 138.6 477.7 138.8 477.6 139 477.7 139.5 477.5 140.1 477.2 140.6 477.1 140.5 477.1 140.8 476.9 140.7 476.5 141.1 476.2 141.7 476 141.8 475.4 141.2 475.3 141 475.1 141.3 474.6 141.5 474.3 141.4 474 141.7 473.6 141.7 473.1 142.3 473 142.8 472.5 143.1 472.3 143.6 471.9 144 471.8 144.3 471.6 144.3 471.5 144.6 471.2 144.8 470.8 144.6 470.3 144.5 469.9 144.7 470 145 469.5 145 469.5 145.2 469.3 145.4 468.9 145.4 468.8 145.7 468.1 146.3 467.7 146.2 467.6 146.4 466.9 147.1 467.1 147.4 466.8 147.6 466.9 148.1 466.5 148.5 466.3 148.4 465.8 149 465.9 149.2 465.6 149.4 465.5 149.6 465.8 149.7 465.8 149.9 465.5 149.9 465.3 150.2 465 150.3 465 150.6 464.7 151.3 464.8 151.7 464.6 152.2 464 152.1 463.9 151.8 464 151.3 463.9 150.8 463.7 150.9 463.3 150 463 149.8 462.9 149.2 462.6 149.1 462.6 148.8 462.4 148.6 462.1 148.1 461.8 148 461.7 147.5 461.8 147.1 461.6 146.6 460.8 146.8 460.2 146.5 459.7 146.5 459.6 146.2 459.2 146.1 459 146.1 459.2 145.6 459.2 145.3 458.9 145.3 458.5 145.1 458.5 145.6 458.1 146 457.4 146.3 457 146.8 456.9 147 456.7 147.5 457.1 147.6 457.2 148 457.4 148 457.5 148.3 457.8 148.3 458.1 148.6 458.1 149.4 457.8 150 457.8 150.4 458 150.5 457.9 150.9 458 151.1 458 151.9 457.8 152.1 458.1 152.4 458.1 152.8 458 153 458.2 153.6 458.5 154 459.2 154.2 459.2 154.4 458.8 154.5 458.8 154.8 459.2 155.2 459.2 155.5 459.1 155.7 459.1 156.1 458.6 156.4 458.8 156.6 458.6 157.3 458.2 157.5 458.3 157.9 458 158.3 458 158.6 457.7 158.6 457.9 158.9 457.5 159.6 457.2 159.8 457.2 160.2 456.9 160.6 456.3 160.5 456.1 160.8 456.3 161.2 456.8 161.3 456.8 161.7 456.6 161.8 456.1 161.8 455.9 161.9 455.9 163.2 455.7 163.6 456 164 456.3 164 456.2 164.3 456.7 164.3 456.8 164.6 457.3 164.9 457.4 164.8 457.7 165.1 458.2 165 458.6 164.6 458.7 164.8 458.5 165.3 458.7 165.7 458.8 165.6 459.3 165.6 459.2 166 459.6 166.2 460 166.3 461 166 461.4 166.1 461.6 165.8 462.1 165.8 462.2 166.1 462.1 166.3 462.6 166.8 462.6 167.7 462.8 168.2 463.3 168.8 463.3 169.3 463.5 169.1 464 169.6 464.2 169.4 464.4 170.2 464.3 170.6 464.6 170.8 464.8 171.2 465.1 171.1 465.4 171.3 465.4 171.6 465.5 171.8 466 171.7 466.2 171.4 466.2 171.1 467.3 170.4 467.7 170.4 467.9 170.1 468.7 169.7 469.5 169 470.1 168.9 470.4 168.5 470.6 167.9 470.5 167.3 470.6 167.1 471.1 166.6 471 166.2 471.1 165.9 471 165.6 471 165.4 471.4 165.3 471.6 164.8 471.8 164.7 471.8 164.4 472.5 163.7 472.5 163.1 472.4 162.8 472.6 162.6 473.3 162.5 473.6 162.1 474 162.1 473.9 161.7 473.6 161.7 473.5 161.5 473.6 161.2 473.3 161.1 473.6 161 473.7 161.3 474.3 161 474.2 160.8 474.3 160.5 474.5 160.1 474.9 160 475.4 160.2 475.9 160.1 477.2 160.2 477.1 159.6 477.6 159.5 477.8 159.8 478.1 159.8 478.1 160.1 478.3 159.9 478.7 159.7 479.2 159.8 479.5 159.6 479.5 159.4 479.8 159.1 480.1 158.9 480.5 159.6 480.9 159.9 481.3 159.8 481.5 160.8 481.7 161.1 482.3 161.1 482.7 161.3 483.1 161.1 483.3 160.9 483.3 161.6 483.5 161.9 484.4 162.5 484.3 162.7 484.7 162.9 484.3 163 484.5 163.2 484.6 163.3 484.5 163.6 484.1 163.7 484.3 164.1 484 164.5 483.8 164.3 483.6 164.6 483.9 164.7 483.7 165 483.4 164.9 483.1 165 483.2 165.7 483.1 165.9 482.4 166.1 482.6 166.5 482.9 166.8 483.1 166.8 483.1 167.3 482.8 167.3 482.5 168 481.9 168.7 481.7 169 481.7 169.7 481.6 169.8 481 169.9 480.5 170.6 480.1 170.9 479.8 170.8 479.8 171.1 479.4 171.7 479.6 172.2 479.4 172.3 479.8 172.8 479.7 173.3 479.5 173.4 479.5 173.7 478.5 174.2 478.3 174.2 478 174.4 477.8 174.8 477.8 175.2 478.3 175.6 478.4 175.3 478.5 175.6 478.1 175.9 478.4 176.1 478.2 176.3 478.2 176.7 478.5 176.8 478.8 176.6 478.9 176.8 479.2 176.7 479.9 176.8 480 177.1 480.2 177.2 480.3 177.4 480.6 177.4 480.7 177.5 481 177 481.5 176.9 482.3 176.3 482.3 176.6 482.4 176.8 481.9 177 482.1 177.4 481.6 177.3 481.4 177.6 481.8 178 481.5 178 481.5 178.4 481.7 178.7 482 178.6 482.4 179.1 482.1 179.7 481.9 179.7 482.1 179.2 481.6 178.8 481.4 179.2 481.8 179.5 481.7 179.7 481.1 180.3 480.5 180.5 479.9 180.2 479.5 180.8 479.8 181.2 479.3 181.4 478.7 181.8 478.5 181.6 478 181.7 477.8 182.2 477.9 182.5 478.2 182.6 478.1 182.8 478.3 183.5 478.2 183.8 478.6 184.4 479.1 184.3 479.5 183.5 479.7 183.4 479.9 183.3 480.3 182.9 480.6 183 481.5 182.8 481.9 182 482.4 182.1 482.9 182 483.1 181.9 483.1 181.3 482.5 181.1 482.2 181.1 482.6 180.9 482.6 180.4 483.1 180.4 483.2 180.1 483.5 180 483.8 180.6 484.3 180.8 484.7 180.5 484.6 180.2 484 179.8 484.4 179.9 484.7 179.8 484.5 179.5 484.6 179.5 485 179.7 485.3 179.2 485.8 179.2 485.8 179.1 485.6 178.8 485.9 178.6 486.1 178.2 486.5 178 486.1 177.9 485.9 177.4 486.2 177.1 486.9 176.6 487 176 487.3 175.6 487.7 175.3 488 174.7 488.4 174.7 488.5 174.8 488.9 174.6 489 174.5 489.3 173.9 489.7 173.5 489.8 173.2 490.1 173.2 491 172.5 491.3 172.2 491.4 171.9 492.1 171.8 492.3 171.8 492.4 171.6 492.7 171.2 492.5 171.1 493.3 170.7 493.7 171 493.8 170.6 494.2 170.7 494.2 170.3 494.5 170.3 494.7 170.1 494.6 170 494.5 169.6 495.2 169.5 495.5 169.5 495.6 169.7 496.3 169.3 496.6 169ZM490.2 175.8 489.8 176 489.3 175.7 489.1 176 489.7 176.1 490.5 176 490.4 175.9 490.3 175.9ZM487.7 177.6 488 177.9 488.1 177.5 488.4 177.6 488.2 177.3 488.2 177 487.8 177.2 487.7 177.5ZM490.7 176.3 490.8 176.6 491.2 176.3 491.1 176.1 490.2 176.3 490.2 176.4ZM491.5 178.5 491.2 178.4 491.5 178.7 491.7 178.8ZM492.9 172.3 492.3 172.4 492.3 172.7 492.7 172.9 493 172.4ZM489.1 176.5 489.1 176.7 489.5 176.6ZM472.4 165.1 472.8 164.8 472.7 164.5 472.5 164.5 472.3 165ZM493.6 173.6 493.6 173.3 493.3 173.3ZM495.1 178 495.4 177.5 495.3 177.3 494.8 177.2 494.9 177.8ZM498.3 169 498.6 168.8 498.2 168.8Z","220000":"M539.6 128.6 539.6 128.5 539.4 128.3 539.7 128 540 128.4 540.4 128.3 540.6 127.7 540.4 127.4 540.4 126.9 540.3 126.4 540.5 126 540.2 125.8 540.4 125.3 540.1 125 540.1 124.4 540.2 124 540.1 123.4 540.2 123.2 540.1 122.6 540.3 122.4 540.1 122.2 540.1 121.9 540.4 121.9 540.3 121.5 540.7 121.3 540.9 121.7 541.2 121.6 541.4 121.7 541.8 121.5 542 121.2 542.3 121.3 542.2 121.6 542.3 121.8 542.1 122 542.4 122.1 542.7 122 543 122 543.4 121.9 543.6 122 543.5 122.4 543.6 123.1 543.8 123.7 544 124 544.2 124 544.7 124.5 545.1 124.7 545.3 124.9 545.5 124.7 545.7 124.8 545.7 125.2 545.8 125.4 546.1 125.1 545.9 124.9 546 124.5 546.3 124.4 546.4 124.8 547 125.8 547.2 125.8 547.3 126.4 547.8 126.3 547.4 126.2 547.3 125.8 547 125.6 546.9 125.1 547.2 124.8 547.2 124.4 546.7 123.8 546.1 123.6 545.7 123.8 545.3 123.7 545.1 123.5 545.4 122.9 545.9 122.6 546.1 122.2 546.4 122.1 546.8 121.7 547.1 121.6 547.2 121.7 547.5 121.5 547.7 121.5 547.8 121 548.1 120.9 548.5 121.1 548.7 120.9 548.9 120.7 549.2 120.9 549.7 120.7 549.3 120.2 549.4 120 550.1 120 550.3 119.7 550.2 119.3 549.9 119.3 549.9 119 549.7 118.8 549.7 118.3 550.1 118.2 550 117.7 550.2 117.4 550.1 116.7 549.9 116.6 549.9 116.2 550.2 115.8 550.2 115.4 550 114.7 550.3 114.3 550 113.8 550.1 113.6 550 113.1 549.9 113.1 549.9 113.5 549.4 113.6 549.2 114 549 114 548.8 114.3 547.7 113.6 547.2 114 547 114.7 546.6 114.8 546.4 114.6 546.1 114.1 545.7 114 545.2 113.7 544.7 113.8 544.6 113.6 544.3 113.6 544.3 113.2 543.8 113.3 543.2 113.3 543 113.1 542.7 113.3 542.5 113.3 542.2 112.8 542.3 112.3 541.9 112 541.8 111.6 541.5 111.3 541.7 111.2 541.4 110.8 541.5 110.6 541 110.1 541.1 109.7 541 109.1 540.6 109.3 540.6 109.7 540.4 110 540.4 110.4 540 110.5 539.7 111 539.7 111.4 539.5 111.4 539.5 111.7 539.4 112 538.9 111.9 538.7 111.5 538.7 111.2 538.5 110.7 538.1 110.2 537.8 110.1 537.5 110.3 537.3 110.6 537.2 110.5 536.8 111.1 536.9 112 536.5 112 536.6 112.2 536.3 112.2 535.9 112.4 535 112.7 534.5 112.8 534.4 113.1 534.2 113.2 534.2 113.5 533.8 113.8 533.4 113.8 533.3 114 533 113.8 532.7 114.3 533.1 115.1 533 115.2 533.2 115.8 533.3 115.9 533.4 116.3 533 116.8 532.8 116.8 532.5 117.1 532 117.3 531.9 117.5 531.5 117.5 531.3 117.3 530.8 117.6 530.3 117.2 530.1 116.6 529.7 116.2 529.4 115.7 529.1 115.7 529.3 115.5 529 114.9 528.8 114.9 529 114.3 528.7 114 528.4 113.9 528 114.2 527.8 113.6 527.6 113.5 527.3 113.2 527.1 112.6 526.5 112 526 111.6 525.7 111.1 525.7 110.6 525.6 110.5 525.5 109.8 525.3 109.6 525.5 109.5 525.5 109.1 525.2 108.8 525.2 108.6 524.8 108.2 524.5 108.1 524.3 107.8 523.7 108.3 523.8 108.5 523.3 108.8 523.2 109 523.1 110 522.8 110 522.5 110.1 522.3 110 522.2 110.2 522.4 110.7 522.7 110.7 522.6 111.3 522.9 111.4 523 112 522.7 112.2 523 112.3 523.1 112.5 522.8 112.9 522.1 113.3 521.9 113.6 521.5 113.7 521.3 113.6 521 113.6 520.8 113.8 520.3 113.6 520.4 113.4 520 112.5 519.8 112.9 519.4 112.7 519.3 112.8 518.9 112.4 519.1 111.8 518.6 111.5 517.7 110.6 517.8 110.2 517.3 109.8 517.2 109.4 517.4 109.3 517.8 109.2 518 108.9 517.8 108.6 516.4 108.3 515.4 108.4 515.4 108.7 515 108.7 515.1 108.5 514.7 108.5 514.5 109 514.1 109 514.1 109.2 513.9 109.6 513.8 109.4 513.6 108.7 513.5 108.5 513.5 108 513 107.5 512.7 106.9 512.7 106.3 512.8 106 513.2 105.8 513.3 105.3 512.8 104.8 512.5 104.6 512.1 104.2 512 104.2 511.8 103.5 511 103.6 510.5 103.8 510.4 103.5 509.9 103.3 509.5 103.4 509.1 103.2 509.1 103 508.5 102.9 508.3 103.1 508.1 103 507.3 103.5 507 104 506.5 104.1 506.5 104.3 506.2 104.7 506.1 104.5 505.7 104.9 505.5 104.7 505.1 104.8 504.7 104.6 504.3 104.8 504.2 104.5 503.9 104.5 503.6 104.6 503 104.2 502.8 104.3 502.7 104 502.2 103.8 501.8 103.3 501.5 103.2 501.6 102.8 501.4 101.8 501.1 101.4 500.9 101.6 500.5 101.5 500.3 101.8 499.7 102.2 499.6 102.1 499.1 102.2 499.3 102.4 499.1 103 498.9 103.3 498.5 103 498.4 103.3 497.9 103.2 497.5 103.5 497.1 103.5 496.9 103.8 496.6 103.7 496.7 103.4 496.4 103.4 496.1 102.7 495.6 102.8 495.3 102.4 495.1 102.4 495 102.9 495.1 103.5 494.7 103.4 494.4 103.7 494.2 103.4 493.9 103.7 493.6 103.7 493.1 104 492.7 103.9 492.8 104.2 492.5 104.4 492.2 104.3 492 104 491.4 104.3 491.1 104.1 490.9 103.7 491 103.5 490.7 103.2 490.3 103.3 490.1 103.2 490.1 102.9 489.8 102.8 489.6 102.4 489.2 102.7 488.8 102.4 488.9 102.2 488.7 102.2 488.8 101.9 488.5 101.8 488.4 101.6 488 101.3 487.7 101.4 487.6 101.2 488 100.8 487.7 100.4 487.9 100.3 487.8 99.8 487.3 99.7 487 99.4 486.9 99 487.2 98.9 487 98.6 487.3 98.4 487.2 98.1 487 98 487 97.7 486.8 97.6 487 97.3 486.7 97.1 486.7 96.8 486.5 96.8 486.3 96.5 486.4 96.2 486.2 95.9 486.2 95.5 486 95.6 485.9 95.9 485.6 95.5 485.3 95.5 484.8 96.1 484.4 96.2 484 96.3 483.5 96.5 483.3 96.8 482.7 96.5 482.4 96.9 482.2 96.8 481.7 97 481.4 96.8 481.1 96.9 480.8 96.7 480.3 97.1 480 97.6 480.1 98 479.9 98.1 480 98.5 479.7 98.6 479.6 98.9 477.7 99.6 478.3 101.3 478.2 102 478 102 477.9 102.3 478.3 103 478.1 103.4 478.1 103.7 477.5 103.9 477.3 103.6 477.1 103.2 476.8 103.1 476.4 102.7 476.2 103.1 476.1 103.2 475.9 102.4 475.4 101.8 474.7 101.9 474.9 102.6 474.6 102.6 474.5 103.1 474.1 103.4 473.9 103 473.6 102.8 472.7 102.7 472.6 102.3 472.2 101.9 471.2 101.7 471.2 101.5 470.7 101.6 470.5 101.4 470.3 101.5 470 101.8 470.4 102.2 470.6 102.6 470.5 102.8 470.6 103.1 470.3 103.5 470.3 103.7 470.3 104.1 469.9 104.5 469.6 104.5 469.5 104.7 469.7 104.9 470.1 105.2 470.9 105.2 470.9 105 471.3 104.8 471.8 104.8 472.1 104.9 472.5 105.7 472.5 105.9 472.3 106 472.6 106.5 472.7 106.9 473.3 107.3 474.2 107.5 474.3 107.8 474.1 108.2 474.3 109.1 475 109.2 475.1 110 474.8 110.3 474.5 110.4 474.3 110.9 474.5 111.7 474.4 112.2 474.3 112.4 474.5 113 474.5 113.5 474.3 113.5 474.8 114.5 474.9 114.9 475.5 114.9 475.3 115.2 475 115.1 475 115.4 475.4 115.3 475.5 115.4 475.2 115.8 475.1 116.1 475.3 116.8 475.5 117.2 476.1 117.3 476.4 117.6 476.5 118.1 477 118.1 477.1 118.8 477.3 119.9 477.3 120.6 477.7 120.7 479 120.5 479.2 120.3 480.1 119.7 480.4 119.7 480.5 119.2 480.9 118.6 481.6 118.1 482.7 116.8 483 116.6 483.5 116.5 483.6 116.8 483.6 117.1 483.8 117.4 483.6 117.7 483.8 118.1 484.4 118.2 485.2 119.2 485.3 119.6 485.7 119.9 486.2 120 486.1 120.4 486.1 120.8 485.9 121 486.1 121.6 486.4 121.7 486.7 122 486.5 122.2 486.7 122.3 487.5 123.3 487.5 123.7 487.9 124.2 487.9 124.6 488.2 124.9 488.3 125.2 488.5 125.7 488.3 125.8 488.4 126.2 487.7 126.3 487.8 126.5 488.1 126.5 488 126.8 487.3 126.7 486.9 127 487.1 127.3 487.1 127.6 487.5 127.6 487.6 127.8 488.1 128.4 488.2 128 488.5 127.9 488.9 128.3 489 128.1 489.7 128.6 490.4 128.4 490.4 127.8 490.6 127.5 490.5 127.2 490.9 126.9 491.4 127.2 491.5 127.8 491.8 127.9 491.9 128.2 492.5 128.3 493.2 128.9 493.7 128.6 493.9 128.8 493.9 129.1 494.4 129.1 494.7 128.9 494.9 129.1 495.2 129 495.4 129.3 495.3 129.6 496.2 130.1 496.8 130.5 496.2 131.6 496.6 131.8 497 131.7 497.2 131.8 497.1 132.2 496.8 132.4 496.8 132.8 497.3 132.7 497.6 133 498.4 132.2 498.5 131.8 498.7 131.6 498.7 131.4 498.9 131.3 498.9 131 498.9 130.4 499.1 130.1 499.4 130 499.5 129.5 500.3 129.2 500.5 129.8 500.2 130.4 500.5 130.8 500.6 131.1 500.6 132 500.8 132.7 501 133 501.2 133 501.4 132.6 501.8 132.7 502.1 133.3 501.9 133.6 502.2 134.1 502.4 134.2 502.4 134.6 502.7 134.7 503.2 134.5 503.1 134.9 503.2 135.2 503.1 135.6 503.4 135.7 503.2 135.9 503.5 136 504 136.3 503.9 136.4 504.3 136.6 504.4 137.1 504.6 137.2 504.3 137.4 504.5 137.9 504.9 137.9 505.2 137.7 505.5 137.9 505.4 138.2 505.5 138.6 505.8 138.7 505.7 139.2 505.9 138.9 505.9 139.5 506.3 139.4 506.3 139 506.8 139.2 507.1 139.1 507.4 139.3 507.2 139.8 506.9 139.8 507 140.2 506.7 140.8 506.8 141 506.3 141.4 506.2 141.6 506.8 141.9 506.5 142 506.6 143.1 506.9 143.6 506.9 143.7 507.1 143.7 507.2 144.3 507.1 144.7 507.3 144.7 507.8 144.4 508.2 144.5 508.4 144.9 508.4 145.4 508.7 145.9 509 146 508.9 146.3 509.3 146.6 509.4 147.1 509.6 147.4 509.9 147.4 510.1 147.8 510.2 147.7 510.5 147.9 510.4 148.2 510.6 148.4 510.7 148.8 511 148.6 511.2 148.9 511.6 148.8 511.7 148.9 511.7 149.6 512.2 149.6 512 150 511.8 150.2 511.7 150.5 511.9 150.6 511.9 151 511.6 151.4 511.7 152 511.5 152 511.4 152.4 511.1 152.6 511.1 153 511.6 152.6 512 152.8 512.2 153.1 512.7 152.6 513.1 152.9 513.4 152.6 513.5 152.3 513.9 152.6 514.2 152.5 514.5 151.8 514.8 151.8 514.8 151.4 515 151.2 514.8 151 515.1 150.8 515 150.5 515.2 150.2 515.1 149.9 515.4 149.8 515.5 149.5 516.3 148.7 516.4 147.9 516.6 147.8 516.6 147.2 517 146.4 517.4 146 517.7 146.3 517.8 146.1 517.3 145.7 517.5 144 517.6 143.8 517.4 143.3 517.6 143.1 517.6 142.6 517.9 142.6 518.2 142.4 518.4 141.9 518.1 141.8 518.1 141.5 518.3 141.4 519 141.8 519 141.3 519.4 141.4 519.4 141.1 519.5 140.7 519.8 140.4 520 140.4 520 140.8 520.3 140.7 520.6 141 521 140.9 521.1 141.4 521 141.7 521.6 141.9 521.6 142.1 521.9 142.1 522 142.4 522.4 142.3 522 142.8 522 143.1 522.4 143 522.6 143.1 523.1 143.1 523.5 143.2 523.2 143.4 523.6 143.4 524.2 143.5 524.1 143.3 524.5 143.2 524.7 143.4 525 143.3 525 143.1 525.5 143.1 525.7 143 525.9 143.4 526.3 143.3 526.5 143.5 526.9 143.3 527.7 143.1 528.3 143 528.4 143.2 528.4 142.7 528.7 142.8 528.8 142.6 529.2 142.6 529.4 142.8 529.4 142.5 529.9 143 530.4 142.9 530.3 143.1 530.5 143.2 530.9 142.6 531.1 142.5 531.3 141.7 531.2 141.4 531.6 140.9 531.6 140.4 531.3 139.9 530.8 139.4 530.4 139.4 530 139.1 529.7 138.5 529.4 138.4 529.2 137.9 529.1 137.3 528.9 136.7 528.2 136.3 528.6 135.9 530.2 135.5 531.1 135.3 531.6 135.2 531.9 135.4 532.7 135.1 532.7 134.8 533 134.7 533.2 134.9 533.5 134.8 533.7 134.4 534.1 134.5 534.2 134.3 535.1 134.4 535.5 134.2 535.4 133.6 535.5 133.4 535.8 133.4 536 133.1 536 132.8 536.5 132.6 536.8 132 537.1 131.7 537 131.4 536.7 131.4 536.7 131.1 536.9 131 537 130.8 536.8 130.7 537.1 130.2 536.8 130 536.8 129.8 537.5 129.4 537.3 129.3 537.4 129 537.6 129 537.5 128.8 537.6 128.6 537.7 128.9 537.9 128.9 537.9 128.6 538.3 128.6 538.8 128.8 539.3 129.3 539.5 129 539.4 128.8Z","230000":"M483.3 96.8 483.5 96.5 484 96.3 484.4 96.2 484.8 96.1 485.3 95.5 485.6 95.5 485.9 95.9 486 95.6 486.2 95.5 486.2 95.9 486.4 96.2 486.3 96.5 486.5 96.8 486.7 96.8 486.7 97.1 487 97.3 486.8 97.6 487 97.7 487 98 487.2 98.1 487.3 98.4 487 98.6 487.2 98.9 486.9 99 487 99.4 487.3 99.7 487.8 99.8 487.9 100.3 487.7 100.4 488 100.8 487.6 101.2 487.7 101.4 488 101.3 488.4 101.6 488.5 101.8 488.8 101.9 488.7 102.2 488.9 102.2 488.8 102.4 489.2 102.7 489.6 102.4 489.8 102.8 490.1 102.9 490.1 103.2 490.3 103.3 490.7 103.2 491 103.5 490.9 103.7 491.1 104.1 491.4 104.3 492 104 492.2 104.3 492.5 104.4 492.8 104.2 492.7 103.9 493.1 104 493.6 103.7 493.9 103.7 494.2 103.4 494.4 103.7 494.7 103.4 495.1 103.5 495 102.9 495.1 102.4 495.3 102.4 495.6 102.8 496.1 102.7 496.4 103.4 496.7 103.4 496.6 103.7 496.9 103.8 497.1 103.5 497.5 103.5 497.9 103.2 498.4 103.3 498.5 103 498.9 103.3 499.1 103 499.3 102.4 499.1 102.2 499.6 102.1 499.7 102.2 500.3 101.8 500.5 101.5 500.9 101.6 501.1 101.4 501.4 101.8 501.6 102.8 501.5 103.2 501.8 103.3 502.2 103.8 502.7 104 502.8 104.3 503 104.2 503.6 104.6 503.9 104.5 504.2 104.5 504.3 104.8 504.7 104.6 505.1 104.8 505.5 104.7 505.7 104.9 506.1 104.5 506.2 104.7 506.5 104.3 506.5 104.1 507 104 507.3 103.5 508.1 103 508.3 103.1 508.5 102.9 509.1 103 509.1 103.2 509.5 103.4 509.9 103.3 510.4 103.5 510.5 103.8 511 103.6 511.8 103.5 512 104.2 512.1 104.2 512.5 104.6 512.8 104.8 513.3 105.3 513.2 105.8 512.8 106 512.7 106.3 512.7 106.9 513 107.5 513.5 108 513.5 108.5 513.6 108.7 513.8 109.4 513.9 109.6 514.1 109.2 514.1 109 514.5 109 514.7 108.5 515.1 108.5 515 108.7 515.4 108.7 515.4 108.4 516.4 108.3 517.8 108.6 518 108.9 517.8 109.2 517.4 109.3 517.2 109.4 517.3 109.8 517.8 110.2 517.7 110.6 518.6 111.5 519.1 111.8 518.9 112.4 519.3 112.8 519.4 112.7 519.8 112.9 520 112.5 520.4 113.4 520.3 113.6 520.8 113.8 521 113.6 521.3 113.6 521.5 113.7 521.9 113.6 522.1 113.3 522.8 112.9 523.1 112.5 523 112.3 522.7 112.2 523 112 522.9 111.4 522.6 111.3 522.7 110.7 522.4 110.7 522.2 110.2 522.3 110 522.5 110.1 522.8 110 523.1 110 523.2 109 523.3 108.8 523.8 108.5 523.7 108.3 524.3 107.8 524.5 108.1 524.8 108.2 525.2 108.6 525.2 108.8 525.5 109.1 525.5 109.5 525.3 109.6 525.5 109.8 525.6 110.5 525.7 110.6 525.7 111.1 526 111.6 526.5 112 527.1 112.6 527.3 113.2 527.6 113.5 527.8 113.6 528 114.2 528.4 113.9 528.7 114 529 114.3 528.8 114.9 529 114.9 529.3 115.5 529.1 115.7 529.4 115.7 529.7 116.2 530.1 116.6 530.3 117.2 530.8 117.6 531.3 117.3 531.5 117.5 531.9 117.5 532 117.3 532.5 117.1 532.8 116.8 533 116.8 533.4 116.3 533.3 115.9 533.2 115.8 533 115.2 533.1 115.1 532.7 114.3 533 113.8 533.3 114 533.4 113.8 533.8 113.8 534.2 113.5 534.2 113.2 534.4 113.1 534.5 112.8 535 112.7 535.9 112.4 536.3 112.2 536.6 112.2 536.5 112 536.9 112 536.8 111.1 537.2 110.5 537.3 110.6 537.5 110.3 537.8 110.1 538.1 110.2 538.5 110.7 538.7 111.2 538.7 111.5 538.9 111.9 539.4 112 539.5 111.7 539.5 111.4 539.7 111.4 539.7 111 540 110.5 540.4 110.4 540.4 110 540.6 109.7 540.6 109.3 541 109.1 541.1 109.7 541 110.1 541.5 110.6 541.4 110.8 541.7 111.2 541.5 111.3 541.8 111.6 541.9 112 542.3 112.3 542.2 112.8 542.5 113.3 542.7 113.3 543 113.1 543.2 113.3 543.8 113.3 544.3 113.2 544.3 113.6 544.6 113.6 544.7 113.8 545.2 113.7 545.7 114 546.1 114.1 546.4 114.6 546.6 114.8 547 114.7 547.2 114 547.7 113.6 548.8 114.3 549 114 549.2 114 549.4 113.6 549.9 113.5 549.9 113.1 549.7 113.3 549 113 548.9 112.3 548.8 112.1 548.8 111.4 548.7 111.3 548.5 110.8 548.6 110.6 548.3 110 548.2 109.6 548.3 108.9 548.2 108.3 548 108.3 548 107.4 548.1 107.3 548.2 107.2 548.3 107.1 544.8 100.3 544.6 100.3 544.5 99.9 544.3 99.8 544.2 99.6 543.8 99.6 543.7 99.3 543.4 99.4 543.3 99.1 544 98.5 544.2 98.2 544 98 544.5 97.6 544.8 97.7 544.9 97.9 545.3 97.6 545.4 97.7 545.6 97.2 545.6 97.1 545.8 96.7 546 96.8 546.2 96.7 546.7 96.8 547 96.6 546.8 96.4 547.1 96.1 547.3 95.7 547.7 95.2 548 94.5 547.9 94.3 547.6 94.3 547.6 93.6 547.9 93.3 548.2 93.4 548.5 93.4 548.3 93 548.5 92.5 548.5 92.2 548.8 91.8 549 91.7 549.3 92.3 549.7 92.3 550 92.5 551.4 92.5 553.2 92.6 556.3 92.7 557.1 92.7 557.6 93 557.9 93 558.1 92.7 558.4 92.4 558.5 91.9 558.7 91.9 558.7 91.5 558.9 91.4 558.6 90.5 558.2 90.2 558.3 90 558.1 89.8 558.2 89.2 558.1 89 558.2 88.8 558 88.1 558.2 88 558.1 87.7 558.2 87.1 558.5 86.9 559 86.3 559.1 86.3 559.4 85.9 559.6 85.8 559.4 85.5 559.8 85.2 559.6 85.1 559.9 84.9 559.8 84.5 559.4 84.5 559.4 84.2 559.6 84 559.4 83.6 559.6 83.5 559.3 83.4 559.2 83 559.3 82.9 559.2 82.6 559.3 82.4 559.6 82.2 559.9 82.4 560.1 81.9 559.9 81.5 560.4 81.4 560.3 80.9 560.5 80.1 560.5 79.8 559.9 79.3 559.9 78.9 560.3 78.7 560.5 78.4 560.5 78 560.8 78.2 561 77.8 560.8 77.6 561.1 77.5 561.1 77.2 560.9 76.9 561 76.6 560.5 76.7 560.5 76.4 560.9 76.1 560.9 75.8 560.4 75.4 560.1 75.5 560 75.3 560.1 74.6 560.1 73.8 560.6 73.1 560.5 72.3 560.4 71.8 560.5 71.5 560.2 71.2 560.2 70.8 560 70.4 560.1 69.8 559.9 69.3 560.1 69 560 68.3 560.1 67.9 560.7 67.6 560.6 67.3 560.5 66.8 560.2 66.5 559.7 66.2 559.6 65.4 559.7 65.1 560.1 64.7 560 64.5 560.2 64 560.4 63.8 561.5 63.4 561.7 63.1 562 62.9 561.9 62.4 562.2 62 562.4 61.4 562.3 60.9 562.7 59.8 562.5 59.3 561.6 59 561.4 58.5 561.4 58.3 561.2 58.1 560.8 58.2 560.6 57.8 560.2 57.5 560 57 560.4 56.1 560.4 55.2 560.2 54.3 560.8 53.7 561.3 53.1 562.2 52.4 562.7 51.8 562.6 51.4 562.3 51.2 562.2 51.5 561.9 51.6 561.3 51.6 561.1 51.9 561 52.4 560.8 52.7 560.4 52.9 559.9 52.6 559.4 52.7 559 52.9 558.4 52.9 558 53.2 557.6 53.6 556.4 54 556.1 54.5 555.9 54.7 555.5 54.7 555.3 54.9 555.1 55.3 554.7 55.4 554.3 55.8 554 55.9 553.8 56.2 553.4 56.3 553.3 57.2 553.1 57.3 552.6 57.3 552.5 57.5 552.5 58.2 551.8 58.5 551.5 58.5 550.8 58.9 550.2 58.8 549.8 58.8 549.4 58.9 548.9 59.4 548.8 59.7 548.8 60 548.7 60.3 548 60.9 547.8 61.7 547.4 61.8 547 61.6 546.8 61.7 546.6 62 546.7 62.2 547 62.5 546.9 62.9 546.7 63.3 546.6 63.7 546.8 64.3 546.5 64.6 545.9 64.7 545 64.5 544.7 64.6 544.5 64.9 544.5 65.2 544.3 65.4 543.9 65.4 543.7 65.6 543.1 65.8 542.5 65.8 542.4 66.3 541.8 66.3 541.3 66.6 540.6 66.4 540.2 66.5 540 67.1 539.6 67.2 539.4 67 539.2 66.6 539.1 66.5 538.4 66.5 537.8 66.9 537.1 67 536.8 67.1 536.5 67.6 536.1 67.8 535.4 68 535 67.9 534.9 67.7 534.6 66.6 533.8 65.7 533.6 65.6 532.7 65.2 532.3 64.9 532 64.8 531.6 64.2 531.6 64 532.1 63.1 532 62.7 532 62.4 532.2 62.2 532.4 61.8 532 61.4 531.7 61.3 531.3 60.8 531.2 60.4 531.3 60 531.2 59.7 530.8 59.7 530.4 60.2 530.2 60.1 529.9 59.2 529.8 59.1 529.2 59 529.2 58.7 529.3 58.1 529.3 57 529.6 56.1 529.5 55.8 529 56 528.7 56.3 528.2 56.3 527.9 55.9 527.5 56.1 526.6 56.7 526.3 56.8 526.1 56.6 525.2 56.1 524.7 55.9 524.3 55.5 523.7 55.5 523.5 55.3 523.6 55.1 523.3 54.8 523 54.8 522.8 54.6 522.8 54.4 522.6 54.1 522.2 54.2 521.9 54 521.8 53.5 521.5 53.2 521.2 53.1 520.6 53.5 520.3 53.4 519.9 52.4 519.6 52.1 519.1 52.1 518.7 52.3 518.6 52.5 518.8 53 518.7 53.1 518.4 53.2 517.9 52.9 517.5 52.9 517.3 53.1 517.1 53.5 516.7 53.6 516.5 53.5 515.9 52.7 515.3 52.7 514.8 52.5 514.3 52.9 514 52.8 514 52.5 514.2 51.9 514.1 51.7 513.6 51.7 513.5 52 513 52 512.7 51.9 512.1 51.9 511.9 52.1 511.1 52.3 510.9 52.9 510.4 52.8 510.1 52.9 509.7 53.2 509.3 53.2 508.9 53.2 508.3 53 507.9 53 507.6 53.3 506.9 53.3 506.6 52.9 506 52.7 505.7 52.4 505.5 51.6 505.3 51.5 504.8 51.6 504.3 51.2 504.2 50.8 504.2 50.1 504.1 49.9 503.7 49.5 503.5 48.8 503.9 47.8 504 47.3 503.8 46.6 502.6 46.6 502 46.4 501.6 46 501.7 45.2 501.6 44.9 501.2 44.8 501 44.7 501.1 44 501.3 43.7 501.3 43.3 500.6 42.6 500.4 42.2 500.5 41.8 500.3 41.6 499.9 41.4 498.9 40.2 498.6 39.9 498.1 39.7 497.5 39.1 497 38.9 496.8 38.1 496.5 37.4 496.6 36.9 496.8 36.3 496.8 36 496.7 35.9 496.1 36.1 496.1 36.4 496.3 36.5 496.5 36.8 496.4 36.9 496.1 37 495.7 36.7 495.6 36.4 495.7 36 496.2 35.9 496.3 35.7 496 35.2 495.5 35.2 495.2 35.1 495.1 34.9 495.2 34.4 495.3 34.1 495.2 33.9 494.1 33.7 494 33.5 494.3 32.9 494.1 32.6 494.1 32.2 494 32.1 493.6 32.1 493.4 31.8 493.2 31.7 492.8 31.2 492.5 30.7 492 30.3 491.6 30.1 491.6 29.7 491.4 29.5 491.4 29.3 491.6 29 491.8 29.1 491.9 28.1 491.9 27.9 491.4 27.8 491.1 27.8 490.7 27.6 490.3 27.7 490 27.6 489.9 27.2 490.2 26.9 490.4 26.6 490.7 26.6 490.6 26.4 489.9 26.4 489.7 26.1 489.9 25.9 489.9 25.5 489.6 25.2 489.1 24.8 488.7 24.9 488.5 24.7 488.6 24.3 488 23.9 487.4 23.7 487.4 23.9 487.2 24 486.9 23.8 486.6 23.5 486.6 23.3 486.7 23 487.2 22.9 487.2 22.7 486.9 22.3 487.3 22 487.3 21.9 486.8 21.6 486.6 21.7 486.5 22.2 486.3 22.2 486.1 21.9 485.9 21.6 485.3 21.2 485.3 20.9 485.1 20.9 484.7 21 484.6 21.2 484.4 21.2 484.1 21.5 484 21.4 483.9 21 484.3 20.5 484.3 20 483.8 19.9 483.5 19.7 483.4 19.4 483.2 19.2 483 19.3 482.7 19.7 482.5 19.6 482.4 19.3 482 19.2 481.2 19 481 19 480.5 18.7 480.1 18.6 479.7 18.6 479 18.8 478.5 19 478 19.4 478.3 19.9 478.1 20.1 477.7 19.7 477.4 19.8 477 19.8 476.8 19.7 476.8 19.3 476.5 19.2 475.9 19.3 475.7 19.5 475.3 19.5 475.2 19.4 474.8 19.4 474.6 19.2 474.3 19.1 473.9 18.4 473.2 18 472.9 18.1 472.4 18.5 471.9 18 471.6 18 471.3 17.8 470.4 17.3 469.9 17.4 469.5 17.4 469.2 17.4 468.9 17.1 468.6 17 468.4 17.1 468.3 17.5 468.1 17.6 468.2 17.3 468.1 17.1 467.9 17 467.7 17.2 467.9 17.6 467.9 17.7 467.7 17.6 467.5 17.4 467.1 17.4 466.4 17.3 466.2 17.3 465.9 17.5 465.7 18 465.4 18.2 465.1 18.1 464.8 18.2 464.1 18.6 463.8 18.9 463.3 19 462.9 19 462.3 19.2 461.8 19.2 461.4 19.4 461.1 19.4 460.7 19.6 460.2 19.4 460 19.1 459.5 19.5 459.2 19.7 458.8 19.7 458.5 20.2 458.3 20.3 457.9 20.3 456.9 20.5 456.5 20.7 456.1 21 455.7 21 455.1 21.6 454.5 21.9 454.5 22 455.1 22.3 455.4 22.6 455.6 22.5 455.9 22.7 456 23.1 455.8 23.2 455.9 23.5 456.4 23.7 456.6 23.6 456.9 24 456.8 24.2 457.2 24.4 457 24.9 456.6 25.2 456.4 25.8 456.4 26.2 456 26.5 456 26.7 456.2 26.9 456 27.2 455.7 27.6 455.6 27.8 455.3 27.9 455.2 28.4 454.8 29 454.3 29.2 454.3 29.5 453.9 29.9 453.6 30.1 453.9 30.3 454.3 30.2 454.6 30.3 454.9 30.6 455.3 30.7 455.4 30.9 455.8 31.1 456 31 456.2 31.3 456.5 31.2 456.7 31.3 457.1 31.3 457.4 31.5 457.3 31.8 457.8 32.3 457.8 32.6 458.2 32.6 458.8 32.8 459.2 32.7 459.5 32.5 459.6 32 459.9 31.5 459.9 31.1 460.2 30.9 460.1 30.8 460.3 30.6 460.5 30.1 460.4 30 460.6 29.9 460.7 30.1 461 30.3 461.7 30.1 461.8 30.3 462 30.8 462.2 30.7 462.3 30.9 462.6 31.1 462.8 30.8 463.1 31.4 463.2 31.9 463.8 31.9 464 32 464.6 31.8 464.9 32 465.2 31.8 465.4 31.9 465.3 32.2 465.4 32.7 465.3 33.1 465 33.3 464.5 33.4 464.7 33.6 464.6 34.1 464.8 34.2 465 34.8 465.2 35.1 465.5 35 465.7 35.6 465.5 35.9 465.7 36.1 465.8 36.5 466.2 37.1 466.1 37.4 466.4 37.9 466.8 38.3 466.9 38.6 467.2 38.8 467 39.1 467.4 39.3 467.5 39.5 467.3 39.7 467.5 39.8 467.4 40.2 467.6 40.4 467.8 40.5 467.9 40.8 468.2 40.9 468.4 41.1 468.4 41.5 468.8 41.8 469.2 41.6 469.7 41.8 470.5 41.9 470.5 42 470.9 42.1 471.2 41.8 471.5 41.8 471.7 41.6 471.9 41.7 472.1 41.5 472.9 41.2 472.9 41.1 473.4 40.9 473.4 40.6 473.6 39.9 474.3 40.2 474.6 40.1 475 40.5 475.3 40.7 475.4 40.6 475.8 40.4 476.3 40.3 476.4 40 476.6 39.9 477.1 39.9 477.4 39.8 477.7 40.2 477.9 40.2 478.2 40.2 478.8 40.4 478.9 40 478.8 39.7 478.8 39.4 479.1 39.3 479.1 39.1 479.6 39 479.8 39.1 480.2 39.5 480.7 39.3 481 38.9 481 38.6 481.2 38.5 481.8 38.5 481.8 38.2 482.2 37.7 481.9 37.5 482 37.2 482.3 37 482.4 36.7 482.7 36.7 482.8 36.4 482.7 35.9 482.8 35.2 483 35.2 483.1 35.4 483.4 35.3 483.7 35.4 483.7 35.2 484.2 35.2 484.4 35.4 484.6 35.2 484.9 35.6 485.3 35.8 486.2 36.4 486.5 36.7 486.8 37.1 486.9 37.1 486.9 37.2 487.1 37.3 487.1 37.4 487.8 37.9 488.2 38.4 488.3 38.5 488.4 38.9 488.8 38.8 489.1 38.9 489.3 39.6 489.7 39.6 490 39.9 490.1 39.7 490.3 39.7 490.3 40.1 490.9 40.4 490.8 40.8 491 41.1 491.2 41.2 491.1 41.7 490.9 41.7 490.8 42 490.9 42.3 490.6 42.1 490.5 42.6 490.4 43 490.2 43.1 490.3 43.2 489.9 43.4 490.1 43.7 490 43.9 489.8 43.7 489.5 44.1 489.8 44.1 489.7 44.3 490.1 44.4 489.9 44.7 490 44.9 490 45.1 490.2 45.3 490.2 45.5 490.4 46 490.2 46.3 490.1 46.4 490 46.7 489.9 46.5 489.7 47 489.4 47.2 489.3 47.5 488.9 47.6 488.8 47.7 489 48 488.9 48.1 488.7 47.9 488.6 48.1 488.9 48.6 488.7 48.7 488.8 48.9 488.4 49.4 488.5 49.7 488.3 49.8 488.5 50.3 488.3 50.5 488.1 50.5 488.1 50.8 487.8 51 488.2 51.2 487.7 51.3 487.5 51.5 487.4 51.8 487.6 51.8 487.6 52.1 488 52.1 487.9 52.3 487.7 52.2 487.5 52.5 487.7 52.5 487.9 52.7 487.8 52.9 487.5 53.1 487.5 53.4 487.2 53.4 487.3 53.7 487.6 53.8 487.5 54 487.8 54.3 487.7 54.4 487.8 54.6 487.4 54.9 487.8 55.1 487.9 55.6 487.8 55.9 488 55.9 488.1 56.6 487.9 57 487.9 56.8 487.7 56.6 487.4 56.7 487.4 56.8 487.7 57.2 487.8 57.1 488.1 57.4 488.3 57.3 488.5 58 488.3 58 488.6 58.5 488.9 58.8 488.9 59 489 59.5 489.2 59.6 489 59.9 489.2 60.3 488.9 60.8 489.1 61.1 489.2 61.8 488.9 61.9 488.8 62.4 488.6 62.6 487.9 62.4 487.9 62.2 487.5 62.4 486.9 62.3 486.6 62.6 486.6 63 486.3 63.2 486.6 63.6 486.5 64.2 486.3 64.9 486.3 65.4 486 65.5 486.2 65.8 486.1 66.3 485.8 66.5 485.8 66.8 485.9 67 485.7 67.5 485.9 68 485.9 68.8 485.8 69.2 485.5 69.7 485.7 69.9 485.6 70.2 485.9 70.7 485.6 71 485.8 71.1 485.8 71.7 486.1 71.9 486.1 72.1 486.5 72.5 486.4 72.8 486.5 72.9 486.4 73.6 486.2 74 486.4 74.2 486.3 74.5 486.1 74.5 486 74.8 485.7 75 485.7 74.6 486 74.4 486 74 485.5 74 485.4 73.6 485.4 73.3 484.9 72.9 484.7 72.6 484.4 72.3 484.4 71.9 484.2 71.6 484.3 71.3 484.1 71.1 484 70.6 483.6 70.3 482.8 71.3 482.5 71.7 482.1 72.2 481.2 73.8 480.5 74.8 480.3 75.3 479.6 76.7 479.3 77 477.7 78.1 477.5 79 477.3 79.6 477 80.2 476.2 80.7 475.4 81.4 474.9 81.8 474.4 82.6 473.3 83.5 473 84.2 472.9 85.3 472.3 85.9 472.6 86.4 472.8 86.7 473.1 86.9 473.5 87.5 473.9 87.9 474.3 88.2 474.8 88.4 475 88.4 475.9 88.5 476.1 88.4 476.1 88.7 475.7 89.3 475.8 89.6 476 89.8 475.9 90 476.3 89.9 476.7 89.6 476.8 90.3 477.1 91.3 477.9 91.7 478 92 478.2 92.1 478.5 91.7 478.7 91.8 479.2 91.7 479.3 90.9 479.5 90.7 479.4 90.4 479.9 90.1 480.3 90.5 480.6 90.3 480.7 89.5 480.6 89.2 480.2 88.8 479.8 89 479.7 88.6 480 88.7 480.7 89.2 481.2 88.8 481.5 88.9 481.4 90.1 481.6 90.2 482 90.2 482.1 89.9 482 89.4 482.2 89.4 482.2 89.6 482.4 89.8 482.1 90.1 482.5 90.2 482.7 91.1 482.6 91.6 481.6 91.8 480.8 92.1 480.5 92.3 480.2 92.4 480.3 92.9 480 93.3 479.6 93 479 93.3 478.8 93.1 478.5 93.2 478.7 93.6 478.3 93.7 478.4 94.3 478.6 95.3 479.4 96.1 479.9 96.6 480.3 97.1 480.8 96.7 481.1 96.9 481.4 96.8 481.7 97 482.2 96.8 482.4 96.9 482.7 96.5Z","310000":"M490.6 271.7 491 271.7 491 271.5 491.4 271.6 491.7 272.5 491.7 273 492 273.2 491.8 273.6 492.3 273.8 492.4 273.4 492.7 273.2 493.2 273.5 493.1 274.1 493.6 274.1 494 273.8 494.2 274.1 494.6 274.4 494.7 275 495.6 274.8 496.1 274.1 496.8 273.5 497.6 273 498.3 272.7 500.4 272.4 500.8 272.8 501.1 272.6 500.9 272.2 501.2 271.7 500.9 270.6 500.7 270 500.3 269.5 498.8 268.3 497.8 267.2 496.5 266.6 495.7 266.5 494.5 265.7 493.8 265.5 493.5 265.7 493 266 492.9 265.8 492.4 266.4 492.2 267.1 491.9 267.4 492.2 267.7 492.4 268.4 491.9 268.3 491.7 268.9 492 269.9 491.5 270.2 490.7 270.3 490.2 270.4 490.1 270.8 490.4 270.9ZM499.5 263.3 497 263.1 496.3 262.9 495.9 262.9 494.8 262.5 494.2 262.4 493.6 261.8 493 261.5 492.5 261.6 491.9 262.1 491.3 263 491.5 263 493.1 264.4 494 265 494.2 264.6 494.5 264.4 495.7 264.9 496.5 265.1 497 265.2 498.4 265.6 499.1 265.5 499.9 265 499.9 264.7ZM498.4 266.8 498.3 266.4 497.7 266 496.2 265.7 496 265.4 495.5 265.4 495.4 265.5 496.1 266 497.7 266.6 498.1 267 498.3 267ZM498.4 266.5 498.5 266.8 498.9 267.1 499.8 267.1 500.5 267 501.4 267.2 501.5 266.5 501.4 266.4 500.7 266.5 499.8 266.5 498.8 266.2 498.3 266.3ZM496.6 265.8 496.6 265.6 496.1 265.5ZM500 267.9 500.3 268.5 500.6 268.4 500.6 267.7 500 267.7ZM499.4 267.7 499.7 268.1 499.8 267.7Z","320000":"M451.8 236.4 451.5 236.5 451.8 236.6 451.5 236.7 451.6 237.1 451.4 237.3 451.4 237.7 450.7 238 450.3 236.9 450.4 236.6 449.8 235.6 449.6 235.7 449.4 235.3 449.4 234.9 448.9 234.4 448.4 234.3 448.2 233.9 448.5 233.8 448.3 233.5 448 233.6 447.9 233 447.2 232.7 446.9 232.7 446.8 232.3 446.6 232.2 446.6 232.9 445.6 232.8 445.1 232.8 445 233 444.6 233.2 443.6 233.5 443.3 234 443.4 235.1 443.1 235.2 443.1 235.6 443.3 235.7 443.3 236.5 443.8 236.3 443.8 236.5 444.2 236.7 444.4 237.1 445.4 237.7 445.4 237.9 446.1 238.1 446.6 238 447.1 238.2 447.2 238.4 447.7 238.9 448.4 238.5 449 238.7 448.9 239 449.2 239.1 449.1 239.9 449.9 240.5 449.8 241.2 450 241.3 450.7 241.5 450.8 241.8 451.4 242.1 452 242 452.2 241.9 452.5 242 452.9 241.7 453.4 242.3 453.7 242.3 454.4 241.8 454.7 242 455 242.6 455.4 242.4 455.5 242 455.9 242.4 456 243.1 456.5 243.6 456.8 243.5 456.9 243.6 456.9 245 456.7 245.1 457 245.5 457.4 245.2 457.9 245.1 458.4 245.2 459 244.8 459.5 244.9 459.8 244.5 460.3 244.4 460.7 244.7 460.9 245.5 460.5 246.1 460.6 246.4 460.6 247.8 460.1 247.6 459.9 248.1 459.9 248.7 460.1 249 459.8 249.5 459.7 250.1 459.4 250.4 459.5 250.8 459.8 250.7 460 251.2 460.5 251.5 460.5 251.7 461.5 251.2 461.7 250.6 462.1 250.8 462.2 251.7 462.6 252.7 462.6 253 462.9 253.3 463.2 253.3 463.1 253.5 462.8 253.7 462.6 254 462.9 254.7 463.4 254.6 463.5 255.4 463.8 255.6 464.1 255.4 464.3 256 464.6 256 464.9 255.6 465.3 255.8 465.9 255.6 466.1 255.7 466.7 255.4 467.3 255.6 467.7 255.3 467.5 254.9 467.4 254 468.1 253.9 468 253.1 468.3 253.1 468.2 252.7 468.7 252.6 468.7 252.8 469.1 252.8 469.6 252.5 469.8 252.5 470.3 253.4 470.9 253.9 471.5 253.7 472 255 472.1 255.8 472.3 256.2 472.3 256.5 471.7 256.8 471.9 257 471.7 257.5 471.2 258.1 470.7 257.4 470.1 257.6 469.6 257.1 469.3 257.2 469.4 256.7 468.8 257.1 468.5 256.7 468.2 257 468 256.8 467.8 257 467.6 256.7 467.4 257.1 467.1 257 466.9 257.3 466.5 257 466.2 257.3 466.2 257.5 466.7 257.8 466.6 258.4 467 258.5 467.6 258.4 467.6 259.2 467.9 260 467.5 260.4 467.8 260.9 467.5 261.4 466.3 261.8 466.2 262.1 466.3 262.6 465.8 263.1 465.4 263.2 465.5 264.3 465.4 264.9 466.4 265.4 466.4 265.6 466.8 265.8 466.7 266.5 467.2 266.6 467.1 266.8 467.5 267 467.6 266.7 468.2 266.5 468.4 266.8 468.8 267 468.4 267.5 468.4 267.8 469.3 267.8 469.3 267.3 469.6 267.2 469.9 267.9 470.5 267.8 470.8 268.4 470.9 268.9 470.9 269.1 470.8 270.4 470.5 270.6 470 270.8 469.8 270.7 469.6 271.3 469.8 271.8 470 271.8 470.5 272.3 471.2 272.1 472.2 272 472.5 271.9 473.4 271.8 473.4 271.6 473.8 271.1 474.2 271 474.2 271.3 474.9 271.4 475.1 271.3 475.5 271.2 475.6 270.7 475.9 271.2 475.8 271.7 476.2 272.1 476.6 272 476.9 272.2 477.5 272.1 478.2 272.6 478.4 272.3 478.9 271.8 479.2 271.9 479.2 271.7 479.8 271.5 480.1 271.8 480.3 271.5 480.8 271.6 481.1 271.4 481.5 272.1 482 272.6 482.1 272.9 482.7 273.1 483.3 273.6 483.7 273.7 484.4 273.7 485.3 273.5 485.8 273.3 485.7 274 486.3 273.7 486.4 273.5 486.6 274.2 486.8 274.4 487.2 275.2 487.3 275.2 487.8 274.3 488 274 488.6 274 488.8 273.6 489.1 273.5 489 273 488.7 272.7 488.8 272.5 489.3 272.6 489.4 272.1 489.9 272 490.3 272.1 490.6 271.7 490.4 270.9 490.1 270.8 490.2 270.4 490.7 270.3 491.5 270.2 492 269.9 491.7 268.9 491.9 268.3 492.4 268.4 492.2 267.7 491.9 267.4 492.2 267.1 492.4 266.4 492.9 265.8 493 266 493.5 265.7 493.8 265.5 494 265 493.1 264.4 491.5 263 491.3 263 491.9 262.1 492.5 261.6 493 261.5 493.6 261.8 494.2 262.4 494.8 262.5 495.9 262.9 496.3 262.9 497 263.1 499.5 263.3 499.3 262.2 498.2 260.6 497.8 259.7 496.8 258.9 496.7 258.7 494.3 258.2 494.5 258 493.7 257.8 494 257.4 493.8 256.8 493.4 256.6 492.9 255 492.5 254.7 492.1 254.6 491.3 254.6 490.2 254.3 489.8 253.9 489.4 253.9 488.8 253.6 488.3 253.7 488.4 253.4 488.2 252.9 487.7 252.7 488 252.5 488.1 252 488 250.8 487.7 250.5 487.3 249.3 487.1 249.1 486.6 248.9 486.6 248.4 486.1 247.1 485.8 246.8 485.9 246.4 485.7 246.1 485.2 246.1 484.9 245.8 484.5 244.7 484 243.8 483.3 242.8 483.2 242.7 482.9 242.3 482.2 241.1 481.7 240.3 480.2 237.8 479.9 236.8 479.4 236 479.3 235.5 477.3 234.8 475.9 234.2 474.5 234.1 474.2 233.8 472.8 233.4 472.5 233.2 472.1 233 471.1 232.5 471.5 231.7 470.9 231.6 470.2 231.7 471.2 231.5 470.6 231.2 470.7 231.4 470.1 231.5 469.5 231.5 469.1 231.3 468.8 231.3 468.6 231 468.3 230.3 468.4 229.9 468.3 229.3 468.4 228.5 468.8 228.2 468.9 228.7 469 228.6 468.9 228.2 469 228.1 468.7 227.7 468.4 227.6 468.1 227.9 467.4 228.1 467.3 228.6 466.5 228.7 465.8 229 465.6 228.9 465.1 229.2 465.2 230.2 464.8 231 464.8 231.4 464.6 232 464.3 232 464.2 232.6 464.6 232.6 464.8 232.8 464.5 233.2 464.1 233.4 463.8 233.3 463.3 233.3 463.2 233.1 462.7 233.3 462.1 233.9 462.2 234.3 461.9 234.3 461.8 234.7 462.1 235.6 461.9 236.1 461.9 236.6 461.7 236.8 460.9 236.8 460.8 237 460.3 237.1 460.3 237.4 459.9 237.4 459.8 236.6 459.4 236.3 459.6 236 459.7 235.5 458.7 235.4 459 234.8 458.7 234.4 458.4 234.5 457.4 234.3 457.1 234.4 457 234.7 456 234.8 456.1 235.6 456.3 236.3 455.2 236.1 455.1 236.6 454.6 236.8 454.5 237.2 454 237.2 453.3 237.1 452.7 236.4 452.6 236.2 452.3 236 451.9 236.2 451.9 236.3Z","330000":"M471.6 305.9 471.8 306.3 472.2 306.4 472.2 306.1 473.1 305.8 473.2 306 473.7 305.8 474 305.8 474.1 305.3 474.3 305.3 474.8 305.9 475.3 306 475.3 306.3 475 306.6 475.4 306.9 475.5 307.3 475.1 307.5 474.7 308.1 474.9 308.4 475 309.1 475.2 309.3 475.9 309.6 476.1 310.3 476.8 311.6 476.9 312.3 477.3 312.8 477.4 313.4 477 313.7 477.5 314.6 478 314.6 478.3 314.3 478.2 314 478.6 314 478.8 314.2 479.3 314.2 479.7 314.1 479.6 314.5 479.9 314.6 480.7 314.6 481.1 314.5 481.2 314.1 481.7 313.7 481.9 313.2 482.4 313 482.6 313.3 482.9 313 483.1 312 483 311.6 483.4 311.4 484 311.2 484.4 311.2 484.3 311.8 484.4 312.2 484.9 312.2 484.8 312.6 485.1 312.6 485.3 312.8 485.3 313.6 485.2 313.7 485.5 314.1 485.9 314.3 485.8 314.5 486.3 314.8 486.2 315 487 315 487.9 314.6 488 314.1 488.5 313.9 488.7 314.3 489 314.3 489.3 313.6 489.7 313.4 489.6 313.2 490.5 313.1 490.9 312.9 491 313.4 491.7 313.2 491.8 313.6 492.8 314.6 492.5 314.7 492.6 315.3 493.3 315.9 493.6 315.9 494.1 315.6 494.3 314.6 494 314.5 494.2 313.7 494.9 313.1 494.9 312.4 495.1 311.7 494.3 310.9 494.2 310.7 494.7 310.1 494.8 309.4 495.3 308.8 495.3 308.3 495.6 308.2 495.9 308.4 496.4 307.1 496.7 306.7 497 306.7 497.6 307.3 498 307.2 498.4 307.3 498.9 307.2 498.7 307.6 498.9 307.4 498.9 307.3 499.2 307.1 499.2 306.5 498.8 306.5 498.8 306.2 498.2 306.4 497.8 306.5 497.1 306 497.2 305.6 497.4 304.3 497.8 303.7 498 303.8 498.4 304.9 498.7 304.9 499.5 304.6 499.8 304.2 500 303.4 500.4 303.3 500.6 302.6 501 301.9 501.2 301.3 501.7 301.2 502.1 301.4 502.2 301.8 502.7 301.6 502.9 300.6 502.8 300.4 502.5 300.5 502.7 300 503 299.8 502.7 299.1 502.3 298.7 502.1 298.1 501.7 298 501.2 297.3 501.1 297.2 502 296.7 502.4 296.3 502.4 295.3 502.1 294.7 502.9 294.5 502.8 294.1 502.4 293.5 502.1 293.2 502 292.8 501.4 292.5 501.3 291.8 500.9 291.6 500.7 291.4 501.9 291.7 502.2 291.5 502.3 291.1 502.5 291.7 502.8 291.7 503.3 291.9 503.5 291.6 504.4 292.1 504.4 291.6 504.5 291.4 504.4 290.9 504 290.5 504.2 290.5 504 289.9 504.3 289.7 504.3 289.5 503.7 289.5 503.8 288.9 503.5 288.8 503.5 288.4 503.8 288.1 503.9 287.6 503.6 287.3 503.5 286.9 503.7 286.5 503.7 286.1 503.3 285.5 502.7 285.5 502.4 285.7 502 285.6 502.8 284.3 503.4 284.1 503.6 283.3 504.1 282.8 504.5 282.5 504.4 282.3 503.2 282.6 503.1 282.3 502.7 282 502.3 282.4 501.4 282.2 500.8 281.8 500.3 281.9 500 281.8 499.5 281.2 499.3 281.2 498.4 280.1 497.6 279.3 496.5 278.6 496.2 278.3 495.8 278 494.8 278.1 494.3 277.8 493.3 277.1 492.9 276.6 493.7 276 494 275.6 494.5 275.3 494.7 275 494.6 274.4 494.2 274.1 494 273.8 493.6 274.1 493.1 274.1 493.2 273.5 492.7 273.2 492.4 273.4 492.3 273.8 491.8 273.6 492 273.2 491.7 273 491.7 272.5 491.4 271.6 491 271.5 491 271.7 490.6 271.7 490.3 272.1 489.9 272 489.4 272.1 489.3 272.6 488.8 272.5 488.7 272.7 489 273 489.1 273.5 488.8 273.6 488.6 274 488 274 487.8 274.3 487.3 275.2 487.2 275.2 486.8 274.4 486.6 274.2 486.4 273.5 486.3 273.7 485.7 274 485.8 273.3 485.3 273.5 484.4 273.7 483.7 273.7 483.3 273.6 482.7 273.1 482.1 272.9 482 272.6 481.5 272.1 481.1 271.4 480.8 271.6 480.3 271.5 480.1 271.8 479.8 271.5 479.2 271.7 479.2 271.9 478.9 271.8 478.4 272.3 478.7 272.5 478.6 272.8 478.7 273.5 478.3 274.2 478.4 274.6 478.2 274.8 478.2 275.3 478.5 275.8 478.3 275.8 478.1 276.4 477.7 276.5 477.8 277.3 477.5 278 477.2 278.1 477 277.6 476.6 277.9 476.4 278.4 475.7 278.7 476 279.1 475.7 279.4 476.1 279.8 476.6 279.4 476.7 279.7 476.8 280.4 477.2 281.1 477.6 281.1 477.1 281.5 476.9 281.3 476.5 281.7 476.2 281.7 476.1 282.2 475.8 282.3 475.1 282.3 474.7 282.1 474.5 282.4 473.7 282.2 473.4 281.9 472.7 282.5 472.8 282.9 473.1 283.6 473.4 283.7 472.7 284.2 472.7 284.4 473.1 284.4 473 284.8 473.1 285.3 473.4 285.7 473.5 286.7 472.9 286.9 473 287.3 472.2 288.3 472.4 289.2 472 289.6 471.6 290.4 471.3 290.3 470.9 290.5 470.6 291.2 470.3 291.3 470.3 292 469.2 292.3 469 292.7 468.8 292.5 468.6 292.7 468.7 293.3 468.1 293.3 467.6 293.8 467.8 294.3 467.5 294.7 467.6 294.9 467.2 295.1 466.6 295.1 466.7 295.9 466.4 296.1 466.3 296.5 466.5 296.7 466.5 297.3 466.9 297.5 466.9 297.8 467.3 298.4 467.4 298.2 467.6 298.5 467.9 298.4 468.6 298.8 468.4 299.3 469.1 299 469.5 300 470.1 300.1 470.7 301.3 470.9 301.5 471 302.2 471 302.9 471.2 303.4 471.1 303.6 471.7 303.7 471.6 304.4 471.4 304.6 471.7 304.8 472 305.4ZM504.5 281.3 505.2 281.4 505.7 281.7 506.1 281.5 506.2 281.1 506.1 280.6 505.7 280.5 505.5 280.1 505.6 279.9 505.5 279.8 504.1 279.9 503.5 279.5 503.1 279.7 502.1 279.4 502 279.7 502.5 280.3 502.6 280.6 502.6 280.8 503.2 281.5 503.9 281.2 504 281.4ZM504.5 279 504.2 278.9 504 279 503.9 279.3 504.2 279.6ZM505.6 284.3 505.5 284.4 506.1 284.5ZM505.5 272.4 505.5 272.9 506.5 272.7 506.4 272.4 506 272.6 505.6 272.3ZM503.8 277.4 502.9 278 503.9 278.4 504.6 278.4 504.6 277.6 504.4 277.3 504 277.4 503.9 277.2ZM505.4 278.1 505 278.2 505.8 278.2 505.8 277.9 506.4 278 506.2 277.7 505.5 277.8ZM504.7 290.6 504.7 290.9 505.1 290.7 505.2 290.5 504.8 290.2ZM506.6 282 506.9 282.6 507.2 282.6 506.9 282.2 507.2 282 507.1 281.6 506.9 281.3 506.8 281.4 506.3 281.3 506.1 281.6 506.3 281.8 506.4 282 506.5 282ZM506.1 276.1 506.1 275.7 505.5 275.6 504.6 275.7 504.7 276.3 505.1 276.3 505.4 276.1ZM503.7 295.5 503.9 295.3 503.9 294.9ZM505.7 282.7 505.3 282.9 505.6 283.2 506.3 283.5 506.4 283.3 506.1 282.9 506.2 282.8ZM502.7 292 503.1 292.3 503.2 292 502.9 291.8ZM499.7 309.3 499.7 309.4ZM500.8 272.8 501.2 273.7 501.6 274 502.5 274.5 503 274.5 502.3 274 501.7 273.9 501.5 273.6 501.3 273 501.1 272.6ZM504.8 298.7 505 298.4 504.6 298.4ZM505.3 285 505.5 284.5 505.3 284.3 504.8 284 504.5 283.6 504.1 283.7 503.9 284.5 504.2 284.6 504.3 284.4 504.9 285ZM507.4 281.3 507.4 281.2 507.3 281.3 507.3 281.4 507.4 281.5 507.4 281.4 507.5 281.4ZM507 273.2 506.8 272.9 506.8 273.2ZM504.7 299.3 505 299 504.8 298.9ZM503.2 279.3 503 279.1 502.7 279.3 502.8 279.6ZM506.7 281.1 506.7 280.4 506.4 280.5 506.4 281ZM501.5 281.9 501.8 282 502.3 281.6 502.1 280.9 501.6 280.5 501.3 280.5 501.3 281.1 501.4 281.9ZM498.6 311.2 498.7 311.3 499.1 311.5 498.6 311.1ZM504 290.6 504.3 290.9 504.2 290.5ZM503.7 284 503.5 284.2 503.7 284.5ZM502.1 280.2 501.9 280.6 502.2 280.8 502.3 280.3ZM501.9 278.3 502.3 277.9 502.1 277.6 501.7 277.8 501.5 278.1ZM504.8 281.5 504.5 281.3 504.4 281.5 504.7 281.6ZM506.2 284 506.2 283.7 505.8 283.7 505.6 283.4 505.4 283.6 505.8 284ZM498.7 307.6 498.7 307.6ZM509.8 278.5 510.1 278.6 510 278.6 509.9 278.6ZM504.9 278 504.8 278.3 505.4 278.1 505.2 277.9ZM505.8 282.5 506.1 282.6 506.4 282.4 506.4 282.2 506 282.2ZM508.9 272.3 509 272 508.8 271.9 508.6 272.1ZM498.1 306 498.6 305.6 498.2 305.4 497.7 305.5 497.5 305.9ZM498.9 305.5 499.4 305.2 499 305.1 498.7 305.4ZM507.3 281.1 507.2 281.2 507.2 281.3 507.3 281.2ZM509.4 272.2 509.3 271.9 509.1 272.1ZM504.8 281.4 505.2 281.6 505.6 281.7 505.2 281.5ZM503.2 281.9 503.4 282.1 503.5 281.8ZM497.5 305.6 497.9 305.3 497.7 305.2ZM507.5 281.4 507.5 281.5ZM504.4 281.5 504.4 281.5Z","340000":"M446.1 243.4 446.6 243.7 446.7 244.6 446.6 244.8 446 244.6 445.9 244.9 445.3 245.1 444.9 245.4 444.9 245.9 444.7 245.9 444.6 246.2 443.9 246.4 443.4 246.9 443.1 246.9 442.5 247.3 442.2 246.8 441.9 246.5 441.6 246.6 441.4 246.3 441.4 245.7 440.6 245.1 440.7 244.5 440.3 244.1 439.8 244.1 439.5 243.9 439.6 244.2 439.3 244.2 439.3 244 438.9 243.6 438.5 243.7 438.2 243.5 437.9 243.8 437.5 243.8 437.4 244.1 437.1 244.2 436.9 244.9 436.9 245.1 436.7 246 437.5 246 437.5 247.1 437.1 247 437 247.2 437.4 247.7 437.5 248.4 437.9 249.2 437.2 249.4 436.8 249.7 436.3 249.6 436 249.7 435.8 250.4 435.5 250.2 435.3 250.4 435.4 251 435.2 251 435.1 251.3 435.3 251.6 435.2 251.9 435.4 251.9 435.7 252.3 435.7 252.7 435.5 252.8 435.6 253.2 435.3 253.9 435.4 254.5 435.2 254.7 434.8 254.7 434.4 254.9 434.2 255.3 433 255.5 432.5 255.3 432.3 254.8 431.9 254.8 431.7 255.1 431.7 255.6 431.8 255.6 432 256.4 431.7 256.4 431.7 256.7 432 256.9 432.3 257.3 432.9 257.2 433.1 257.2 433.1 257.5 434.1 257.5 434.3 257.9 434.7 257.9 434.7 258.4 434.9 258.7 434.8 258.9 434.7 259.4 434.8 260.1 435.1 260.9 435.5 260.9 435.7 261 436 260.9 436.1 261.3 437 260.9 437 261.2 437.9 261.8 438.1 262 438.1 262.1 438.2 262.3 438.7 262.5 439 262.4 439.2 262.6 439.5 262.3 439.6 262.5 439.9 261.5 440.2 261.7 440.5 261.4 440.7 261.8 441.3 260.9 441.5 260.4 441.7 260.5 441.4 260.8 441.2 261.3 441.5 261.4 441.4 261.8 441.8 262.5 442.1 264.4 442.5 265 442.4 266.4 442.6 266.9 442.4 267.6 442.6 267.8 442.4 268.5 442.4 268.9 442.7 269.1 442.4 269.5 442.1 269.4 441.7 269.7 441.3 269.5 441 269.8 440.5 269.7 439.4 270.8 439.2 270.8 438.9 271.1 438.8 271.4 438.9 271.8 438.5 272.1 438.3 272.8 438 273.2 438.2 273.7 438.1 274.2 438.3 274.4 438.1 274.9 438.5 275 438.8 274.9 439.2 275.7 439.5 275.7 439.8 276 439.9 276.5 440.4 277 440.5 276.6 441 276.2 441.4 276.2 442.2 277.2 442.4 277 442.8 276.9 443 276.7 443.3 277.1 443.8 277.5 443.8 277.7 444.5 277.8 444.6 278.1 445 278 445.2 278.6 444.9 278.6 444.3 279 444 279.5 443.4 279.9 443.3 280.3 443.4 280.4 443.4 281.1 442.7 281.2 442.6 282 443.2 282.5 443.3 282.9 443.5 282.9 443.8 283.1 444 283.5 444.2 283.7 444.2 284.5 444.5 284.9 444.2 285.3 444.5 285.8 444.4 286.1 445.2 286.2 445.4 286.7 446.1 287.1 446 287.4 446.4 288.2 446.4 288.7 446.6 289 446.5 289.8 447.1 290.5 447.3 291.4 447.6 291.3 448.2 291.3 448.4 291.7 448.7 291.6 449.2 291 450.3 290.2 450.9 290.1 451.1 289.9 451.3 288.4 451.6 288 452 287.9 452.6 288.1 452.8 288.1 453.2 288.3 453.4 288.7 453.7 288.6 453.8 289.1 454.1 288.8 454.4 289.1 454.3 289.7 453.5 291 453.3 290.9 452.6 292.1 452.8 292.1 452.9 292.2 452.9 292.3 452.7 292.4 452.5 292.9 453.1 293.4 453.2 293.6 453.5 293.2 453.8 293.5 454.4 293.4 454.6 293 455.2 292.4 455.5 292.3 455.7 292 456.1 292 456.8 291.5 456.7 291.1 456.9 290.8 456.8 290.5 456.2 290.2 456.7 289.8 456.7 289.4 457 289.1 457.5 289 457.8 289.1 458 289.4 457.9 290 458.3 290.1 458.7 289.7 459 290.1 459.2 289.8 459.5 289.6 459.5 290.2 460 290.7 460.1 291.4 460.5 291.7 460.9 291.7 460.8 292 461.1 292.4 461.7 292.3 462 292 462.4 292.2 462.5 292.6 462.9 292.6 463.5 292.3 464.3 292.5 464.9 292.4 465.5 292 465.9 292 466 292.3 466.4 292.3 467 292.8 466.9 293 467 293.6 467.6 293.8 468.1 293.3 468.7 293.3 468.6 292.7 468.8 292.5 469 292.7 469.2 292.3 470.3 292 470.3 291.3 470.6 291.2 470.9 290.5 471.3 290.3 471.6 290.4 472 289.6 472.4 289.2 472.2 288.3 473 287.3 472.9 286.9 473.5 286.7 473.4 285.7 473.1 285.3 473 284.8 473.1 284.4 472.7 284.4 472.7 284.2 473.4 283.7 473.1 283.6 472.8 282.9 472.7 282.5 473.4 281.9 473.7 282.2 474.5 282.4 474.7 282.1 475.1 282.3 475.8 282.3 476.1 282.2 476.2 281.7 476.5 281.7 476.9 281.3 477.1 281.5 477.6 281.1 477.2 281.1 476.8 280.4 476.7 279.7 476.6 279.4 476.1 279.8 475.7 279.4 476 279.1 475.7 278.7 476.4 278.4 476.6 277.9 477 277.6 477.2 278.1 477.5 278 477.8 277.3 477.7 276.5 478.1 276.4 478.3 275.8 478.5 275.8 478.2 275.3 478.2 274.8 478.4 274.6 478.3 274.2 478.7 273.5 478.6 272.8 478.7 272.5 478.4 272.3 478.2 272.6 477.5 272.1 476.9 272.2 476.6 272 476.2 272.1 475.8 271.7 475.9 271.2 475.6 270.7 475.5 271.2 475.1 271.3 474.9 271.4 474.2 271.3 474.2 271 473.8 271.1 473.4 271.6 473.4 271.8 472.5 271.9 472.2 272 471.2 272.1 470.5 272.3 470 271.8 469.8 271.8 469.6 271.3 469.8 270.7 470 270.8 470.5 270.6 470.8 270.4 470.9 269.1 470.6 269.1 470.7 268.9 470.9 268.9 470.8 268.4 470.5 267.8 469.9 267.9 469.6 267.2 469.3 267.3 469.3 267.8 468.4 267.8 468.4 267.5 468.8 267 468.4 266.8 468.2 266.5 467.6 266.7 467.5 267 467.1 266.8 467.2 266.6 466.7 266.5 466.8 265.8 466.4 265.6 466.4 265.4 465.4 264.9 465.5 264.3 465.4 263.2 465.8 263.1 466.3 262.6 466.2 262.1 466.3 261.8 467.5 261.4 467.8 260.9 467.5 260.4 467.9 260 467.6 259.2 467.6 258.4 467 258.5 466.6 258.4 466.7 257.8 466.2 257.5 466.2 257.3 466.5 257 466.9 257.3 467.1 257 467.4 257.1 467.6 256.7 467.8 257 468 256.8 468.2 257 468.5 256.7 468.8 257.1 469.4 256.7 469.3 257.2 469.6 257.1 470.1 257.6 470.7 257.4 471.2 258.1 471.7 257.5 471.9 257 471.7 256.8 472.3 256.5 472.3 256.2 472.1 255.8 472 255 471.5 253.7 470.9 253.9 470.3 253.4 469.8 252.5 469.6 252.5 469.1 252.8 468.7 252.8 468.7 252.6 468.2 252.7 468.3 253.1 468 253.1 468.1 253.9 467.4 254 467.5 254.9 467.7 255.3 467.3 255.6 466.7 255.4 466.1 255.7 465.9 255.6 465.3 255.8 464.9 255.6 464.6 256 464.3 256 464.1 255.4 463.8 255.6 463.5 255.4 463.4 254.6 462.9 254.7 462.6 254 462.8 253.7 463.1 253.5 463.2 253.3 462.9 253.3 462.6 253 462.6 252.7 462.2 251.7 462.1 250.8 461.7 250.6 461.5 251.2 460.5 251.7 460.5 251.5 460 251.2 459.8 250.7 459.5 250.8 459.4 250.4 459.7 250.1 459.8 249.5 460.1 249 459.9 248.7 459.9 248.1 460.1 247.6 460.6 247.8 460.6 246.4 460.5 246.1 460.9 245.5 460.7 244.7 460.3 244.4 459.8 244.5 459.5 244.9 459 244.8 458.4 245.2 457.9 245.1 457.4 245.2 457 245.5 456.7 245.1 456.9 245 456.9 243.6 456.8 243.5 456.5 243.6 456 243.1 455.9 242.4 455.5 242 455.4 242.4 455 242.6 454.7 242 454.4 241.8 453.7 242.3 453.4 242.3 452.9 241.7 452.5 242 452.2 241.9 452 242 451.4 242.1 450.8 241.8 450.7 241.5 450 241.3 449.8 241.2 449.9 240.5 449.1 239.9 449.2 239.1 448.9 239 449 238.7 448.4 238.5 447.7 238.9 447.2 238.4 447.1 238.2 446.6 238 446.1 238.1 445.4 237.9 445.4 237.7 444.4 237.1 444.2 236.7 443.8 236.5 443.8 236.3 443.3 236.5 442.9 236.7 442.9 237 442.5 236.9 442.2 237.6 441.7 237.4 441.7 237.9 441.9 238.1 441.7 238.3 441.6 238.7 441.8 239.1 442.1 239.3 442.1 239.6 442.5 239.6 443 239.9 443.5 240.1 443.7 240.7 444.1 240.6 444.5 240.6 445 240.2 445.4 240.3 445.6 240.5 445.3 240.8 445.4 241.3 445.6 241.6 445.4 241.9 445.3 242.2 445.8 242.8ZM470.7 268.9 470.6 269.1 470.9 269.1 470.9 268.9ZM452.8 292.1 452.6 292.1 452.4 292.3 452.7 292.4 452.9 292.3 452.9 292.2ZM438.1 262 438.1 262.1Z","350000":"M482.4 342.3 482.3 342.2 482.5 341.4 482.4 341.3 482 341.7 481.7 341.7 481.1 341 481.9 340.7 481.6 340.3 481.9 340.1 481.9 339.8 481.4 339.7 481.4 339.6 481.4 339.5 481 339.4 480.9 339.4 481.1 339.3 481.1 339.2 481.5 338.9 481.9 339 481.7 339.3 481.9 339.7 482.5 339.4 482.7 339.5 482.6 340 482.4 339.9 482.4 340.3 482.8 340.7 482.9 340.7 483.5 340.6 483.3 340.9 483.5 341.6 483.7 341.1 483.8 340.1 483.5 340 483.1 339.6 483.3 339.3 484 339.7 484.4 339.5 484.8 339.8 485.2 339.4 484.9 338.9 485.3 338.9 485.8 338.6 485.2 338.2 484.8 337.8 484.3 337.9 484.2 338.1 483.9 337.5 483.2 337.4 483.2 337 483.6 336.9 484 336.7 483.8 336.4 484.1 336.1 484.3 336.2 484.3 336.8 484.6 336.9 485.2 336.8 485 336.2 485.1 335.6 485.6 335.8 486.1 335.8 486.1 336.7 486.3 336.3 486.6 336.3 486.5 336.6 486.8 336.8 486.6 337.1 487.3 337.1 487.5 336.6 487.2 336.3 487.4 336.1 487.6 336.6 487.6 336.9 487.8 337.3 488.3 337.2 488.4 336.8 488.3 336.5 488.4 336.1 487.9 336.2 488.4 335.7 488.5 336 489.5 336.4 489.3 336 489.7 335.6 490.3 335.6 490.2 335.4 489.7 335.1 489.7 334.8 490.1 334.7 490.3 334.5 489.7 334.2 489.8 334 489.3 333.9 489.1 333.3 488.4 334 488.2 334.3 488.6 334.7 488.7 335.2 488.4 335.4 488.3 335.6 487.9 335.7 487.6 335.2 487.6 334.8 487.3 334.5 486.8 334.6 486.8 334.2 486.1 334.2 486 333.9 486.7 333.5 487.3 333.4 487.2 333.1 487.4 333 487.2 331.3 487.3 331.1 487.8 330.8 487.9 329.6 487.7 329.4 487.4 329.5 487.1 328.8 486.7 328.5 486.5 328 487 327.6 487 326.9 488 326.5 488.3 326.6 488.3 326.2 488.6 325.9 488.8 326.1 489.2 326 489.7 325.4 489.5 325.2 489.1 325.5 488.3 324.7 488.3 324.5 487.6 323.1 487.1 322.9 486.4 322.9 485.8 323.3 485.5 323 485.8 322.6 485.9 322 486.2 321.7 486.7 322.1 487.9 321.8 488.2 322 488.4 322.3 488.7 322.1 488.5 321.7 488.8 321.1 488.8 320.6 489.9 320.5 490 320.6 489.4 321.3 489.2 321.7 489.3 322 489.1 322.4 488.7 322.5 488.2 322.9 488.1 323.7 488.5 323.8 489.2 323.1 489.1 323 489.4 322.7 489.8 322.7 490.3 322.2 490.6 322.3 491 322 490.6 321.4 491.1 321.1 490.9 320.7 490.5 320.7 490.7 320.2 490.4 320.3 490.3 319.9 490 320 489.8 319.6 490.4 319.3 490.4 318.8 490.4 318.9 490.9 318.8 491.5 318.8 491.6 318 491.8 317.9 491.7 317.4 491.9 317.3 491.6 316.7 492.7 316.6 492.8 316.4 493.3 315.9 492.6 315.3 492.5 314.7 492.8 314.6 491.8 313.6 491.7 313.2 491 313.4 490.9 312.9 490.5 313.1 489.6 313.2 489.7 313.4 489.3 313.6 489 314.3 488.7 314.3 488.5 313.9 488 314.1 487.9 314.6 487 315 486.2 315 486.3 314.8 485.8 314.5 485.9 314.3 485.5 314.1 485.2 313.7 485.3 313.6 485.3 312.8 485.1 312.6 484.8 312.6 484.9 312.2 484.4 312.2 484.3 311.8 484.4 311.2 484 311.2 483.4 311.4 483 311.6 483.1 312 482.9 313 482.6 313.3 482.4 313 481.9 313.2 481.7 313.7 481.2 314.1 481.1 314.5 480.7 314.6 479.9 314.6 479.6 314.5 479.7 314.1 479.3 314.2 478.8 314.2 478.6 314 478.2 314 478.3 314.3 478 314.6 477.5 314.6 477 313.7 477.4 313.4 477.3 312.8 476.9 312.3 476.8 311.6 476.1 310.3 475.9 309.6 475.2 309.3 475 309.1 474.9 308.4 474.7 308.1 475.1 307.5 475.5 307.3 475.4 306.9 475 306.6 475.3 306.3 475.3 306 474.8 305.9 474.3 305.3 474.1 305.3 474 305.8 473.7 305.8 473.2 306 473.1 305.8 472.2 306.1 472.2 306.4 471.8 306.3 471.6 305.9 471.5 305.9 470.5 306.8 470.8 307.1 471.2 307.1 471.1 307.5 471.1 308.2 470.1 308.6 469.7 308.9 469.2 308.8 468.9 309.1 469 309.4 468.7 309.6 468.8 309.9 467.8 309.8 467.5 310.2 467.3 310.1 467 310.4 466.5 310.5 465.9 311.2 465.9 311.6 465.6 312.3 465.2 312 465 312.1 464.6 311.8 464.2 311.8 463.5 310.7 463.2 310.5 462.8 311.2 462.6 311.1 462.2 311.7 461.8 311.8 461.6 312.2 461.5 311.8 461 312.1 461 312.3 461.2 312.5 461.3 313.3 460.8 313.8 460.4 313.9 460.5 314.3 460.2 314.4 459.6 314.3 459.4 314.6 459.6 314.8 459.5 315 459.1 314.6 458.9 314.6 458.6 315.2 458.8 315.5 458.8 315.9 459.2 316 459.4 315.7 459.7 316.1 459.9 316.9 460.1 317.3 459.9 317.7 460 318.4 460.3 318.4 460.3 318.6 460.7 318.7 460.5 319.3 459.6 320.5 459.8 321 459 321.5 458.7 322.1 458.5 321.9 457.9 322.3 457.6 322.2 456.3 322.8 455.9 323.4 455.6 323.9 455.1 324.5 455.1 324.9 455.3 325.3 455 325.9 455.1 326.3 455.6 326.6 455.5 327.5 455.4 327.7 456.1 328.1 456.2 328.5 456.5 328.5 456.3 329.1 456.3 329.7 455.8 329.8 455.8 329.5 455.4 329.4 455.3 330 454.9 330.2 454.7 330.6 454.5 330.8 454.3 331.5 454.5 331.8 454.5 332.2 454.9 332.3 455.3 332.1 455.5 332.7 454.6 333.8 454.4 334.3 454.5 334.6 454.1 334.7 453.9 335.1 453.5 335.4 453.1 335.3 452.7 335.6 452.2 336 452.3 336.4 452.8 336.8 452.4 337.1 452.2 337.8 451.8 337.8 451.9 338.5 451.6 338.7 451.9 339.4 451.7 339.6 451.7 340 451.4 340.3 451.7 340.9 451.5 341.6 451.7 342.2 451.5 342.5 451.1 342.6 451 343.2 450.3 343.6 450.4 344.1 450.7 344.4 450.7 344.9 451 344.9 451.2 345.3 450.7 345.7 451.3 346.3 450.7 346.4 451 346.6 451.2 346.7 452 346.9 452.3 346.8 452.9 347.4 453.7 347.3 454.1 346.9 454.5 347.4 454.8 347.4 454.7 347.8 455.3 347.6 455.7 347.3 455.8 346.8 456.2 346.7 456.4 347.1 456.1 347.3 456 347.5 456.5 347.9 456.5 348.1 456.9 348.4 457.3 348.3 457.7 349 457.6 349.4 457.9 349.6 458.3 349.3 458.5 348.9 458.8 349 459.2 348.8 460.3 348.4 460.7 348.7 460.3 349.5 460.3 350 460.7 350.4 461.1 350.4 461.4 350.8 461.2 351 462 351.7 461.9 352 462.2 352.3 462.2 352.6 462.5 352.7 462.5 353.4 462.7 353.4 463.2 353.7 462.6 354.4 462.7 355.1 463 355.7 463.3 355.8 463.3 356.5 463.1 356.7 463.5 357.4 463.8 357.3 463.9 357.9 464.3 358.4 464.5 359.1 465.2 359.5 465.4 359.4 466 359.6 466 360.4 467 360.1 467.2 360.3 468.1 360.2 468.8 359.8 468.6 359.3 469 359.1 469 358.4 469.4 358.2 470 358.3 470.5 357.2 470.4 357 470.5 356.2 470.7 356.1 471.4 356 471.7 355.8 471.8 355.3 472.3 354.6 472.8 354.4 472.9 354.1 472.9 353.4 473.5 352.7 473.6 352.2 474.1 351.8 474.5 351.7 474.9 351.2 474.3 350.3 474 350.4 474 349.8 473.6 349.7 473.8 348.4 474.1 347.9 474.4 347.7 474.6 348 475.4 348.4 476.7 348 476.6 347.6 477.3 347 478 347 478.5 347.3 478.6 348 479.2 347.8 479.7 347 479.7 346.4 479.5 346.6 479.4 346.3 479.5 346 479.9 346.1 480.5 345.1 480.5 344.7 479.1 344.5 479 344.2 479.5 343.8 479.5 344 480 344 480.6 343.6 480.9 343.8 481.1 343.4 481.9 343.5 482.4 343.3 482.4 343.1 481.8 343.1 481.6 342.8 481.8 342.5 482.6 342.6 482.7 342.3 482.5 342.3ZM477.1 348.2 476.8 348.8 476.2 348.6 476 348.7 476.2 349.3 476 349.5 476.5 349.7 476.7 349.3 477.2 349.1 477.7 349.2 477.9 348.9 477.5 348.2ZM486.8 339 487.1 339.1 487.4 339.4 487.6 339.3 487.7 338.8 487.4 338.9 487 338.8 486.7 338.3 486.4 338.6 486.5 339ZM487.1 334.1 487.4 333.6 487.1 333.8ZM490.2 327.2 490.5 326.9 490.3 326.7 490.1 326.9ZM475.5 349.7 475.8 349.2 475.4 349.2ZM488.6 321.8 488.9 322 489.1 321.7ZM475 348.5 474.9 348.2 474.3 348 473.8 348.3 473.7 349.2 473.9 349.5 474.5 349.6 475 349ZM489.8 327.9 490.1 327.7 489.6 327.5ZM486.9 328.4 487.1 328.1 486.7 327.9 486.5 328.2ZM490.2 323.8 490.5 323.7 490.5 323.4 490.2 323.5ZM487.9 333.8 488.1 333.9 488.5 333.8 488.4 333.5ZM487.3 322.8 487.5 323 487.9 322.7 487.6 322.6ZM491.1 323 491.4 322.7 491.2 322.3 490.9 322.8ZM492.7 318.5 493 318.3 492.6 318 492.3 318.1 492.3 318.3ZM490.8 320.2 490.7 320.2 491 320.2 490.9 320.1ZM486.4 322.8 486.9 322.6 487.2 322.3 487.1 322.1 486.7 322.3 486.3 322.2 486.2 322.5Z","360000":"M467.6 293.8 467 293.6 466.9 293 467 292.8 466.4 292.3 466 292.3 465.9 292 465.5 292 464.9 292.4 464.3 292.5 463.5 292.3 462.9 292.6 462.5 292.6 462.4 292.2 462 292 461.7 292.3 461.1 292.4 460.8 292 460.9 291.7 460.5 291.7 460.1 291.4 460 290.7 459.5 290.2 459.5 289.6 459.2 289.8 459 290.1 458.7 289.7 458.3 290.1 457.9 290 458 289.4 457.8 289.1 457.5 289 457 289.1 456.7 289.4 456.7 289.8 456.2 290.2 456.8 290.5 456.9 290.8 456.7 291.1 456.8 291.5 456.1 292 455.7 292 455.5 292.3 455.2 292.4 454.6 293 454.4 293.4 453.8 293.5 453.5 293.2 453.2 293.6 453.1 293.4 452.5 292.9 452.7 292.4 452.4 292.3 452.6 292.1 453.3 290.9 453.5 291 454.3 289.7 454.4 289.1 454.1 288.8 453.8 289.1 453.7 288.6 453.4 288.7 453.2 288.3 452.8 288.1 452.6 288.1 452 287.9 451.6 288 451.3 288.4 451.1 289.9 450.9 290.1 450.3 290.2 449.2 291 448.7 291.6 448.4 291.7 448.2 291.3 447.6 291.3 447.3 291.4 446.8 291.7 446.5 292.2 445.8 292.7 445.2 292.7 444.5 292.5 443.7 292.1 443.1 291.7 442.7 291.6 442.2 291.7 441.3 291.8 441 292.2 441 293 440.5 293.7 440 294.2 439.5 294.3 439.4 294.6 439 294.1 438.3 294.3 437.6 294 437.7 294.3 438 294.4 437.8 295 438.2 295.1 438.2 295.9 437.5 295.8 437.5 295.4 437 295.6 436.7 295.4 436.2 295.8 436.4 296 436.2 296.3 435.8 296.2 435.4 296.6 435.7 297 436 296.8 435.9 296.6 436.1 296.4 436.3 296.6 436.2 297.1 435.9 297.5 435.6 297.4 435.1 297.7 434.8 297.7 434.6 298 434.4 297.7 433.7 297.7 433.2 297.9 433 298.3 432.3 298.6 431.8 298.7 431.5 298.5 430.9 298.8 430.6 298.8 430.2 298.4 429.8 298.7 429.8 299.9 429 300.2 428 300.4 427.8 301 427.4 301.4 427.1 301.8 427 302.3 427.3 302.8 427.2 303.1 427.4 303.5 427.8 303.3 427.8 303.7 428 304 428.3 303.8 428.3 304.2 428.5 304.6 429 304.4 429.3 304.6 429.2 305.1 429.4 305.3 429.2 306.9 429.3 307.1 428.9 307.7 429.5 307.9 429.6 308.2 430.3 308.4 430.3 308.6 429.9 309 430.3 309.3 430.7 309.4 430.8 310.2 430.3 310.6 430.2 311.1 429.8 311.2 429.5 311.7 429.5 311.9 429.1 312.1 428.6 312.1 428.4 312.3 428.8 313.1 429.1 313.4 428.9 313.7 428.3 313.6 428.3 313.9 428 313.9 427.8 314.3 427.3 314.1 427.2 314.5 426.9 314.4 426.3 315 426.1 315.7 426.4 315.9 426.5 316.6 426 317.3 426 317.5 425.6 318.2 425.2 318.6 425.2 319.1 425 319.6 425 319.8 425.5 320.1 425.2 320.4 425.3 320.9 425.6 321.1 425.4 321.3 425.5 321.8 425.9 321.7 426.4 321.9 426.6 321.6 428 321.1 428.1 321.6 427.9 322 428.1 322.2 427.9 323 427.3 324 427.3 324.5 427.6 324.4 427.9 325.1 428.3 325.3 428.6 325.8 429 326 428.7 326.6 428.6 327 428.2 327.7 428.5 328.1 428.6 329.3 429.2 329.8 430 329.7 430.3 330 431.2 330.1 430.9 331.1 431.3 331.1 431.1 331.4 431.1 332 430.9 332 430.6 332.3 430.8 332.8 430.6 333.3 430.7 333.6 430.2 333.9 430.2 334.3 430 334.5 430.2 334.9 430.6 334.5 431.4 334.6 431.5 334.4 432.3 334 432.7 334.1 432.9 334.7 432.5 335.1 431.7 335.4 431.8 335.5 431.5 335.8 431.1 335.7 430.8 336.4 431 336.8 431.1 337.8 430.6 338.5 430.5 339.1 430.2 339.6 430.1 340 430.7 341 430.9 341.1 431 341.9 430.8 341.9 430.7 342.9 431.3 342.8 431.1 343.2 431.9 343.7 431.7 344.1 431.6 344.7 431.9 345 432 344.7 432.3 344.6 432.6 344.3 433.3 344.1 433.5 344.3 434.1 344.3 434.4 344.2 434.6 343.7 435.3 343.9 435.7 343.6 435.8 343.2 436.2 343.2 436.8 342.6 437.4 342.9 437.8 343.6 438.6 343.6 439 344 438.9 344.6 438.5 344.8 438.5 345.2 439 345.4 439 345.7 438.4 346 438.1 346.4 437.8 346.3 437.3 346.4 437.1 347.1 436.9 347.3 436.3 347.4 436.4 347.6 435.8 348 435.9 348.8 435.7 349 435.4 349.7 435.4 350.3 434.9 350.6 434.8 350.9 433.8 351.1 434 351.5 434.7 351.6 435.1 351.8 435.2 352.2 435.9 352.1 436.2 352.3 436.3 353.1 436.6 353.2 437.6 352.2 438.2 352.4 438.5 352 438.9 351.8 439.4 352.4 439.7 352 439.5 351.5 440.1 351.4 440.6 351.6 440.7 351.4 441 351.9 441.2 351.6 441.3 350.7 441.6 350.8 442.3 350.4 442.5 350.5 442.8 350.1 443.1 350.1 443.3 350.4 444.1 349.9 444.8 349.6 444.9 349.4 445.3 349.2 445.8 349.4 445.9 349 446.3 348.7 447 349 447.5 349.6 447.9 349.8 448.1 350.5 448.4 350.4 449.1 350.5 449.4 351.2 450 351.1 450.3 350.8 450.9 350.8 450.9 350.6 450.4 350.1 450.2 349.8 450.3 349.3 450 349.3 449.8 348.8 450 348.5 449.9 348.4 450 347.6 450.2 347.5 450.3 347 450.7 347.1 450.8 347.4 451.2 347.2 451 347 451 346.6 450.7 346.4 451.3 346.3 450.7 345.7 451.2 345.3 451 344.9 450.7 344.9 450.7 344.4 450.4 344.1 450.3 343.6 451 343.2 451.1 342.6 451.5 342.5 451.7 342.2 451.5 341.6 451.7 340.9 451.4 340.3 451.7 340 451.7 339.6 451.9 339.4 451.6 338.7 451.9 338.5 451.8 337.8 452.2 337.8 452.4 337.1 452.8 336.8 452.3 336.4 452.2 336 452.7 335.6 453.1 335.3 453.5 335.4 453.9 335.1 454.1 334.7 454.5 334.6 454.4 334.3 454.6 333.8 455.5 332.7 455.3 332.1 454.9 332.3 454.5 332.2 454.5 331.8 454.3 331.5 454.5 330.8 454.7 330.6 454.9 330.2 455.3 330 455.4 329.4 455.8 329.5 455.8 329.8 456.3 329.7 456.3 329.1 456.5 328.5 456.2 328.5 456.1 328.1 455.4 327.7 455.5 327.5 455.6 326.6 455.1 326.3 455 325.9 455.3 325.3 455.1 324.9 455.1 324.5 455.6 323.9 455.9 323.4 456.3 322.8 457.6 322.2 457.9 322.3 458.5 321.9 458.7 322.1 459 321.5 459.8 321 459.6 320.5 460.5 319.3 460.7 318.7 460.3 318.6 460.3 318.4 460 318.4 459.9 317.7 460.1 317.3 459.9 316.9 459.7 316.1 459.4 315.7 459.2 316 458.8 315.9 458.8 315.5 458.6 315.2 458.9 314.6 459.1 314.6 459.5 315 459.6 314.8 459.4 314.6 459.6 314.3 460.2 314.4 460.5 314.3 460.4 313.9 460.8 313.8 461.3 313.3 461.2 312.5 461 312.3 461 312.1 461.5 311.8 461.6 312.2 461.8 311.8 462.2 311.7 462.6 311.1 462.8 311.2 463.2 310.5 463.5 310.7 464.2 311.8 464.6 311.8 465 312.1 465.2 312 465.6 312.3 465.9 311.6 465.9 311.2 466.5 310.5 467 310.4 467.3 310.1 467.5 310.2 467.8 309.8 468.8 309.9 468.7 309.6 469 309.4 468.9 309.1 469.2 308.8 469.7 308.9 470.1 308.6 471.1 308.2 471.1 307.5 471.2 307.1 470.8 307.1 470.5 306.8 471.5 305.9 471.6 305.9 472 305.4 471.7 304.8 471.4 304.6 471.6 304.4 471.7 303.7 471.1 303.6 471.2 303.4 471 302.9 471 302.2 470.9 301.5 470.7 301.3 470.1 300.1 469.5 300 469.1 299 468.4 299.3 468.6 298.8 467.9 298.4 467.6 298.5 467.4 298.2 467.3 298.4 466.9 297.8 466.9 297.5 466.5 297.3 466.5 296.7 466.3 296.5 466.4 296.1 466.7 295.9 466.6 295.1 467.2 295.1 467.6 294.9 467.5 294.7 467.8 294.3Z","370000":"M443.3 236.5 443.3 235.7 443.1 235.6 443.1 235.2 443.4 235.1 443.3 234 443.6 233.5 444.6 233.2 445 233 445.1 232.8 445.6 232.8 446.6 232.9 446.6 232.2 446.8 232.3 446.9 232.7 447.2 232.7 447.9 233 448 233.6 448.3 233.5 448.5 233.8 448.2 233.9 448.4 234.3 448.9 234.4 449.4 234.9 449.4 235.3 449.6 235.7 449.8 235.6 450.4 236.6 450.3 236.9 450.7 238 451.4 237.7 451.4 237.3 451.6 237.1 451.5 236.7 451.8 236.6 451.5 236.5 451.8 236.4 451.9 236.3 451.9 236.2 452.3 236 452.6 236.2 452.7 236.4 453.3 237.1 454 237.2 454.5 237.2 454.6 236.8 455.1 236.6 455.2 236.1 456.3 236.3 456.1 235.6 456 234.8 457 234.7 457.1 234.4 457.4 234.3 458.4 234.5 458.7 234.4 459 234.8 458.7 235.4 459.7 235.5 459.6 236 459.4 236.3 459.8 236.6 459.9 237.4 460.3 237.4 460.3 237.1 460.8 237 460.9 236.8 461.7 236.8 461.9 236.6 461.9 236.1 462.1 235.6 461.8 234.7 461.9 234.3 462.2 234.3 462.1 233.9 462.7 233.3 463.2 233.1 463.3 233.3 463.8 233.3 464.1 233.4 464.5 233.2 464.8 232.8 464.6 232.6 464.2 232.6 464.3 232 464.6 232 464.8 231.4 464.8 231 465.2 230.2 465.1 229.2 465.6 228.9 465.8 229 466.5 228.7 467.3 228.6 467.4 228.1 468.1 227.9 468.4 227.6 468.7 227.7 469 228.1 469.4 228 469.6 228 470 227.4 469.7 227.3 469.6 226.2 469.9 225.5 470.2 225.1 470.7 225.3 470.6 224.7 471 224.4 470.9 224 471.1 223.3 471.3 222.1 471.3 221.8 471.7 221.5 472 221.4 472.3 221.8 472.3 221.7 472.4 221.4 472.6 221 472.7 221.2 473.1 221.3 473.5 220.9 473.4 220.7 473.6 219.8 473.3 219.8 473.3 219.5 473.6 219.5 474.2 219.9 474.4 219.1 474.2 218.8 474.4 218.1 474.8 217.9 474.8 217.6 475.1 217.6 475.5 217 475.3 217.8 475.5 217.7 475.6 217.4 476 216.7 476.3 216.6 476.4 216.3 476.1 216.1 476.1 216.2 475.8 216.5 475.8 216.1 475.3 216.5 475.6 216.1 475.6 215.7 475.1 215.7 474.8 215.4 474.4 215.4 474.3 215.1 474.6 214.9 474.5 214.6 474.8 214.2 475.2 214.1 475.2 214.2 475.5 214.1 475.6 214.3 476 214.2 475.8 213.8 476 213.7 476.4 214 476.4 214.3 476 215.8 476.5 215.6 477.3 215.5 477.6 215.1 478.2 214.9 478.2 214.8 478.6 214.8 478.8 214.5 479 214.5 479.3 214.3 479.6 214.3 479.4 214 479.4 213.5 479.2 213.1 479.1 212.6 478.9 212.7 478.8 212.1 479.5 212 479 211.4 479.4 210.4 480 210.3 480.1 210.4 480.4 210.7 480.3 211 480.6 211.4 480.9 210.8 480.9 210.7 480.8 210.4 481 210.4 481.2 210.1 481.1 209.7 481.2 209.2 481 209 480.6 209 480.3 208.7 479.9 208.6 480.2 208.4 480.6 208.5 480.9 208.9 481.6 208.8 482 208.4 482.6 207.7 483.4 207.4 483.7 207 483.8 206.9 484.2 206.8 484.6 206.8 484.5 206.4 485 206.2 485.3 205.6 485.3 205.5 485.8 205.1 485.7 205.4 485.2 205.7 485.7 206.2 486.1 206.1 485.8 205.9 486.8 206.2 486.4 205.4 486.8 205.1 487.2 204.9 487.5 204.7 487.5 204.3 488.8 203.4 489.1 203.3 489.4 203 489.9 203.9 489.9 203.6 490.2 203.4 490.4 203.1 490.4 203 490.6 203.1 490.5 203.6 491 203.5 491.2 203.8 491.1 204.1 491.5 203.9 492 204 492.6 204 492.8 203.7 492.9 203.5 493.1 203.5 493.4 203.2 493.2 202.9 493.6 202.8 493.7 203.1 494.1 202.9 494.2 202.1 494 201.7 494.2 201.3 494.1 201.1 493.5 201.4 493.2 201.4 493.3 201.2 493.2 200.4 493.6 200 494 200 493.9 199.7 494.3 199.5 493.9 198.7 493.7 198.8 493.6 198.4 493.9 197.8 493.8 197.5 494.1 197.2 494.5 197.3 494.7 197 494.5 196.8 494.3 196.9 494 196.8 493.2 197.1 492.7 197.1 492.6 196.9 492 197.3 491.4 197.4 490.8 197.3 490.9 197.1 490.5 196.9 490 197.1 489.8 197.4 489.4 196.7 489.6 196.5 489.5 196.1 488.9 196.2 488.8 196.4 488.4 196.5 488.3 197 487.7 197.3 486.4 197.6 485.4 197.7 485.1 197.5 484.7 198 484.7 198.2 483.8 198 483.6 197.5 483 197.2 482.9 196.8 483.2 196.7 482.8 196.4 482.4 196.3 482.6 196.8 482.1 197 481.4 197.1 481 197 480.7 196.7 480.8 196.5 480.6 196.3 480.7 195.9 480.4 195.7 479.6 195.8 479.1 195.4 478.6 195.2 478.5 194.8 478 194.8 477.7 194.9 476.7 195 476.1 195.5 475.9 195.5 475.6 196 475 196.2 474.5 196.2 473.8 197 472.6 197.2 472.6 197.5 473 197.6 473.1 197.8 472.6 198.1 472.6 198.5 473 198.8 472.9 199.1 472.3 199.7 471.8 200 471.6 200.2 471.2 200.4 470.7 200.7 470.6 201.1 469.8 201.3 469.8 201.7 470.3 202 470.5 202.5 470.3 202.9 470 203.1 469.8 203.4 469.4 204.2 468.9 204.2 468.8 204 467.9 204.5 467.2 204.5 466.7 204.7 466.1 204.8 465.8 205 465.5 204.7 465.4 204.1 464.6 203.9 464.4 203.5 464.5 203.2 463.9 203.9 463.8 203.6 463.5 203.6 463.5 203.9 463.2 203.7 463 203.2 462.6 203.1 461.8 201.1 461.8 200.8 462 199.7 462.3 199.4 463.4 199.1 464.1 199 464.3 198.9 464.4 198.5 464.5 197.2 464.2 196.5 463.8 196.4 463.6 196.9 463.2 197.2 462.9 196.9 462.6 196.1 461.5 195.4 461.1 194.3 460.5 193.9 459.6 193.8 458.7 194 458.1 194.2 457.9 194.3 457.9 194.9 457.6 195.2 457.4 195.2 457.2 194.9 457.1 194.6 456.6 194.6 456.5 194.8 456.2 194.7 455.6 194.7 454.5 194.6 454.2 194.2 453.6 194 453 194 452.8 194.2 451.6 193.5 451.6 193.2 451.2 193.8 450.9 194.1 450.8 194.7 450.7 195 450.7 195.2 450.5 195.4 450.2 196 449.2 196.2 449 196.5 448.8 197.2 448.8 197.7 448.5 198.1 448.3 198.8 448 198.9 447.2 198.8 446.8 199.1 446.1 199.1 445.8 199.3 445.1 199.2 444.7 199.5 443.8 199.4 443.1 199.7 442.8 199.5 442.4 200.2 442.5 200.5 442.2 200.8 441.9 201 441.8 201.5 441.4 202.3 441.1 202.5 440.4 203.6 440.2 203.8 440.1 204.2 439.5 203.7 439.4 203.2 439.1 203.1 438.8 203.4 438.7 203.7 438.8 204.2 438.7 204.4 438.4 204.2 438.2 204.3 438.4 204.7 438.3 204.9 438.9 205.1 438.5 205.7 438.1 205.6 437.9 205.5 437.4 205.7 437.2 205.7 436.7 205.9 436.3 206.2 436.3 207.3 435.8 207.7 435.9 208.1 435.7 208.4 435.8 208.8 435.6 209.4 434.9 210.3 435.2 210.5 434.9 211.3 434.5 211.6 434.4 212.5 433 213.1 432.6 213.2 432.4 213.9 432.2 214.1 431.8 214.9 431.7 214.9 431.6 215.8 431.1 216.4 431.3 216.8 431.6 216.9 431.4 217.3 431.8 217.5 432.1 218.1 432.2 218.5 432.7 218.3 432.6 218.6 433.1 218.8 433.1 218.9 433.2 219.1 433.4 220.2 433.4 220.4 433.2 221.4 433.2 221.8 432.5 222.3 432.5 222.7 432.6 223.2 432.5 224.3 432.8 224.5 433.1 224.1 433.5 223.4 433.8 223.2 433.8 223.1 433.9 223 434 223.1 434.6 222.7 435.1 222.6 435.5 222.1 436.2 221.9 436.2 221.7 436.5 221.4 436.9 221.5 437.2 221.2 438 220.9 438.5 220.1 438.9 220 438.7 221 438.6 221.7 438.1 221.7 437.4 221.9 437.4 222.3 437.1 222.4 437.3 222.9 437.1 223.1 436.7 223.3 436.3 223.3 436 223.5 435.7 224.1 435.7 224.5 435.1 224.7 434.3 224.9 433.9 225.2 433.2 226.9 432.9 227.1 433.1 227.8 432.6 228 432.1 228.7 431.5 228.7 431.1 228.8 431 229.1 430.8 228.9 430.7 229.4 430.4 229.4 429.7 230.8 429.5 231 429.6 231.5 429 231.8 428.8 232.1 429.3 232.7 428.9 233 428.7 233.3 429.1 233.4 428.8 233.7 429.4 233.8 429.8 234.1 430 233.9 430.5 233.8 430.7 234 431.1 233.6 431.6 233.6 431.9 234.1 432.5 234 432.4 234.5 432.8 234.6 432.7 234.9 432.9 235.2 433.5 235 434.5 235.5 434.8 236.2 434.7 236.4 435 237.4 435.6 238 435.9 238.1 436.6 238 437.1 238.1 437.2 237.7 438 237.7 438.4 238 438.5 237.8 439.8 237.5 439.8 237.1 440.3 237.4 440.8 237.1 441.2 237.6 441.4 237.7 441.7 237.4 442.2 237.6 442.5 236.9 442.9 237 442.9 236.7ZM476.5 193.7 476.5 194 476.9 194.2 476.8 193.9ZM476.1 193.3 476.5 193.5 476.4 193.2ZM481.6 210.7 481.4 210.5 481.2 210.7ZM476.3 191.4 476.6 191.2 476.1 190.8ZM477.4 188.9 477.3 188.6 477.2 188.8ZM475.4 219.2 475.5 219.4 475.7 219.2 475.5 218.9ZM475.6 193.8 475.6 193.4 475.3 193.5ZM476.5 189.8 476.9 189.5 476.6 189.4ZM483.7 196.8 483.7 196.8ZM483.7 196.8 483.7 196.8ZM483.7 196.8 483.7 196.8ZM433.8 223.1 433.8 223.2 434 223.1 433.9 223Z","410000":"M412.2 265.7 412.4 265.7 412.8 265.6 413.5 265.1 413.8 265.3 414 265.2 414.8 265.3 414.8 264.8 415 264.7 415.5 265 415.8 264.9 415.9 265.2 416.3 265.1 416.3 264.8 416.8 264.5 417 264.7 418 265.5 417.8 265.6 418.2 265.9 418.4 265.9 418.9 266.1 419.7 265.6 420.7 265 420.9 264.3 421.3 264.2 421.6 264.3 422 264.7 421.9 265.2 422.1 265.5 422.1 265.7 422 265.8 421.9 265.9 421.8 266.1 422 266.5 422.3 266.8 422.1 267.6 421.8 267.6 421.9 268 422.5 268.5 422.3 269.1 422.9 269.3 422.8 269.7 423 269.8 423.1 270.3 423.3 270.7 423.7 270.6 423.9 270.2 424.3 270.5 424.3 271.1 424.7 271.6 424.9 271.3 425.6 271.2 425.9 270.8 425.9 270.4 426.5 270.3 426.9 270.4 427.5 271.3 428.1 271.2 428.6 271.3 429 271.5 429.8 271.2 429.9 270.9 430.3 270.9 430.2 272.1 430.1 272.5 430.3 273.2 430.4 273.3 430.8 272.9 431 272.9 431.6 273.5 432.4 273.5 432.5 274 432.9 274.2 433.3 273.9 433.4 274 434.1 273.6 434.4 273.9 434.6 273.2 435.3 273.3 435.5 273.1 435.4 272.7 435.5 272.3 435.9 272.2 436.4 272.7 436.6 272.7 436.5 273.1 436.5 274 436.9 274.2 436.9 274.5 437.4 274.6 437.8 274.3 438.1 274.2 438.2 273.7 438 273.2 438.3 272.8 438.5 272.1 438.9 271.8 438.8 271.4 438.9 271.1 439.2 270.8 439.4 270.8 440.5 269.7 441 269.8 441.3 269.5 441.7 269.7 442.1 269.4 442.4 269.5 442.7 269.1 442.4 268.9 442.4 268.5 442.6 267.8 442.4 267.6 442.6 266.9 442.4 266.4 442.5 265 442.1 264.4 441.8 262.5 441.4 261.8 441.5 261.4 441.2 261.3 441.4 260.8 441.7 260.5 441.5 260.4 441.3 260.9 440.7 261.8 440.5 261.4 440.2 261.7 439.9 261.5 439.6 262.5 439.5 262.3 439.2 262.6 439 262.4 438.7 262.5 438.2 262.3 438.1 262.1 438.1 262 437.9 261.8 437 261.2 437 260.9 436.1 261.3 436 260.9 435.7 261 435.5 260.9 435.1 260.9 434.8 260.1 434.7 259.4 434.8 258.9 434.9 258.7 434.7 258.4 434.7 257.9 434.3 257.9 434.1 257.5 433.1 257.5 433.1 257.2 432.9 257.2 432.3 257.3 432 256.9 431.7 256.7 431.7 256.4 432 256.4 431.8 255.6 431.7 255.6 431.7 255.1 431.9 254.8 432.3 254.8 432.5 255.3 433 255.5 434.2 255.3 434.4 254.9 434.8 254.7 435.2 254.7 435.4 254.5 435.3 253.9 435.6 253.2 435.5 252.8 435.7 252.7 435.7 252.3 435.4 251.9 435.2 251.9 435.3 251.6 435.1 251.3 435.2 251 435.4 251 435.3 250.4 435.5 250.2 435.8 250.4 436 249.7 436.3 249.6 436.8 249.7 437.2 249.4 437.9 249.2 437.5 248.4 437.4 247.7 437 247.2 437.1 247 437.5 247.1 437.5 246 436.7 246 436.9 245.1 436.9 244.9 437.1 244.2 437.4 244.1 437.5 243.8 437.9 243.8 438.2 243.5 438.5 243.7 438.9 243.6 439.3 244 439.3 244.2 439.6 244.2 439.5 243.9 439.8 244.1 440.3 244.1 440.7 244.5 440.6 245.1 441.4 245.7 441.4 246.3 441.6 246.6 441.9 246.5 442.2 246.8 442.5 247.3 443.1 246.9 443.4 246.9 443.9 246.4 444.6 246.2 444.7 245.9 444.9 245.9 444.9 245.4 445.3 245.1 445.9 244.9 446 244.6 446.6 244.8 446.7 244.6 446.6 243.7 446.1 243.4 445.8 242.8 445.3 242.2 445.4 241.9 445.6 241.6 445.4 241.3 445.3 240.8 445.6 240.5 445.4 240.3 445 240.2 444.5 240.6 444.1 240.6 443.7 240.7 443.5 240.1 443 239.9 442.5 239.6 442.1 239.6 442.1 239.3 441.8 239.1 441.6 238.7 441.7 238.3 441.9 238.1 441.7 237.9 441.7 237.4 441.4 237.7 441.2 237.6 440.8 237.1 440.3 237.4 439.8 237.1 439.8 237.5 438.5 237.8 438.4 238 438 237.7 437.2 237.7 437.1 238.1 436.6 238 435.9 238.1 435.6 238 435 237.4 434.7 236.4 434.8 236.2 434.5 235.5 433.5 235 432.9 235.2 432.7 234.9 432.8 234.6 432.4 234.5 432.5 234 431.9 234.1 431.6 233.6 431.1 233.6 430.7 234 430.5 233.8 430 233.9 429.8 234.1 429.4 233.8 428.8 233.7 429.1 233.4 428.7 233.3 428.9 233 429.3 232.7 428.8 232.1 429 231.8 429.6 231.5 429.5 231 429.7 230.8 430.4 229.4 430.7 229.4 430.8 228.9 431 229.1 431.1 228.8 431.5 228.7 432.1 228.7 432.6 228 433.1 227.8 432.9 227.1 433.2 226.9 433.9 225.2 434.3 224.9 435.1 224.7 435.7 224.5 435.7 224.1 436 223.5 436.3 223.3 436.7 223.3 437.1 223.1 437.3 222.9 437.1 222.4 437.4 222.3 437.4 221.9 438.1 221.7 438.6 221.7 438.7 221 438.9 220 438.5 220.1 438 220.9 437.2 221.2 436.9 221.5 436.5 221.4 436.2 221.7 436.2 221.9 435.5 222.1 435.1 222.6 434.6 222.7 434 223.1 433.8 223.2 433.5 223.4 433.1 224.1 432.8 224.5 432.5 224.3 432.6 223.2 432.5 222.7 432.5 222.3 433.2 221.8 433.2 221.4 433.4 220.4 433.4 220.2 433.2 220 433.1 220.2 432.5 220.5 432.4 220.9 432 221 431.8 220.6 431.6 220.5 431.2 219.9 430.8 219.8 430.8 219.7 430.7 220 430.1 219.8 430 220.3 429.6 220.2 429.5 220.4 429.6 221 429.2 221.5 428.5 221.8 428.5 221.4 428.3 220.8 427.9 220.8 427.9 221 427.1 221.1 426.7 220.8 426.6 221 425.9 221.1 425.5 221.3 425.5 221.1 424.9 220.8 424.5 220.8 424.3 220.5 423.9 220.5 423.8 220.3 423.3 220.3 423.2 220 422.8 220.1 422.4 220 422.3 220.1 422 219.9 421.9 220.2 421.6 220.2 421.7 220 421.2 219.9 420.8 220 420.5 219.7 420.5 219.4 420.1 219.4 419.9 219.6 419.7 219.2 419.3 219.7 419 219.2 418.7 219.3 418.8 219.5 418.4 219.5 417.8 219.2 417.6 219.2 417.7 219.7 417.5 219.9 417.6 220.4 417.3 221 417.5 221.3 417.1 221.5 417.6 221.7 417.7 221.9 417.2 222 417.4 222.1 417.5 222.8 417.3 223.1 417.6 223.1 417.5 223.6 417.3 223.5 417.4 224.2 417.3 224.9 417.5 225.3 416.9 225.6 417.1 225.8 417 226.5 417.1 227 417.4 227.2 417.4 227.7 417 227.7 416.7 227.5 416.8 227.8 416.5 228.4 416.4 228.9 415.9 229.2 415.5 229.3 415.1 229.8 414.8 229.6 414.7 230.3 414.2 230 413.7 230.1 413.7 230.5 413.5 230.5 413.4 231.2 413.2 231.5 412.7 231.3 412 231.2 412 231.5 412.1 232 411.6 232.2 411.6 232.4 411.1 232.7 410.6 232.5 410.2 233.1 409.7 233.2 408.8 232.6 408.9 233 407.8 233.2 406.7 233.1 406.5 233.3 405.8 233.3 405.9 233 405.4 233.2 405.1 233 404.4 232.9 403.7 232.8 403.9 233.5 403.6 233.8 403.9 234.2 403.8 234.9 403.9 235.4 403.7 235.5 403.5 235.2 403.1 235.3 402.7 235.1 401.6 235.4 401.6 235.8 401 236.1 400.4 236.4 400.6 236.8 400.3 237 400 237.5 399.8 237.6 399.6 238.1 399.4 238 399 238.3 398.5 238.2 398 238.5 397.6 238.4 397.1 238.7 396.8 238.6 396.6 238.9 395.8 238.7 395.6 239.3 394.9 239.6 394.4 240 393.8 239.8 393.7 240.5 393.6 240.8 393 241.1 392.7 240.7 392.3 240.7 392 241.3 391.1 241.3 390.4 241.6 390 241.3 389.4 241.6 389 241.5 388.9 241.9 389.3 242 389 242.2 388.9 242.5 389.3 243.4 390 243.8 390.3 244.5 389.9 245 389.7 245.1 389.8 245.6 390.4 245.8 390.8 245.9 390.9 246.1 391.5 246.2 391.7 246.4 391.5 247 391.3 247.1 391.3 248 391.6 247.9 392.1 248.6 392 248.9 391.7 249.1 391.7 249.3 391.4 249.6 391.6 249.9 392.1 249.9 392.5 250.1 392.8 250.5 393.2 250.5 393.6 251 393.7 251.4 393.7 251.7 394.2 252.3 395 252.5 395.4 252.9 395.4 253.4 395.7 254 395.7 254.1 395.4 254.5 395.7 255.2 395.8 255.7 395.4 256.6 396 257.1 396.1 257.5 396.4 257.3 396.8 257.6 397 258 397.3 258.1 397.5 258.5 397.1 258.9 397.8 258.9 398.1 259.3 398.3 259.6 398 260.1 398.2 260.7 398.4 260.4 398.6 260.9 399.4 261.2 399.8 262 400.3 261.9 400.2 262.3 400.7 262.9 400.9 263.4 401.4 263.8 402 263.3 402 263.6 402.7 263.5 403.6 264.3 404.1 264.3 404.4 264.6 404.9 264.4 405.2 264.9 405.6 265.1 406 264.8 406.2 265.4 407 265.9 406.9 265.5 407.1 265.8 407.4 265.6 408.6 266.4 408.9 265.9 409.2 265.8 409.7 266 410 265.6 410.5 265.6 410.6 265.3 411 265.5 411.2 265.4 411.5 265.6ZM422.1 265.7 422.1 265.5 421.9 265.9 422 265.8Z","420000":"M396.1 257.5 395.9 257.4 396 257.3 396 257.1 395.4 256.6 395.2 256.6 394.9 257.2 394.4 257.1 394 257.3 394 257.8 393.4 257.9 392.9 258.5 392.4 257.9 392.2 258 391.9 257.8 391.7 256.8 391.3 256.8 390.7 257.8 390.1 257.8 389.8 257.7 389.5 258 389 257.9 388.4 258 387.9 257.5 386.7 257.8 386.4 257.6 386.1 257.7 385.6 257.4 385 257.2 384.6 257.4 383.9 257.5 383.5 257.2 383.1 257.3 382.8 257 382.7 257.5 381.9 257.5 381.7 257.8 381.2 258.5 381.5 258.6 382 258.6 382.5 258.9 383.5 258.8 383.7 259 384.5 259.3 384.5 260.2 384.4 261.1 384.6 261.4 385.1 261.3 385.2 261.1 385.7 261.1 385.9 261.3 386.4 261.3 387.1 261.7 387.6 261.8 387.9 262.2 387.8 262.5 388.1 262.6 388.1 263.5 388.6 264.1 388.2 264.6 387.9 264.3 387.5 264.3 387.5 264.7 386.9 265.1 386.5 264.8 385.9 264.7 385 264.9 384.4 264.7 384.2 264.6 383.3 264.7 383.2 265.1 383.4 265.4 382.8 265.8 382.4 266.7 382.4 267 382.2 267.2 382.3 267.7 382.2 268.2 382.5 268.5 382.7 269 383.1 269.1 383.2 269.3 383.1 269.7 383.5 270.4 383.2 271 383.2 271.4 383.6 272 383.5 272.4 383.2 272.7 383.4 272.9 383.7 273.6 383.7 273.8 383.3 274 383.3 274.7 383.7 274.9 384.2 274.7 384.7 274.9 384.8 275.7 385.1 276 384.9 276.1 384.8 276.7 385.8 276.5 386.3 276.9 387.1 277 386.8 277.5 387.2 277.4 387.7 277.8 387.9 278.1 388.5 278.1 389 279.1 388.9 279.5 389.2 280.7 389.4 280.9 389.3 281.3 389 281.4 388.7 281.7 388.8 282.4 388.9 282.4 389 282.9 389.3 282.9 389.1 283.2 389.1 283.7 388.5 285 388.2 285 387.9 284.7 387.8 284.1 387.2 284.2 386.7 284 386.1 284.4 385.6 284.6 384.9 285.4 384.5 285.7 384.6 285.9 384.2 286.3 383.9 286.5 383.8 287 383.5 287.1 383.4 286.8 382.5 287.6 382.3 288.1 381.8 288.9 381.6 288.5 381.8 288.2 381.3 287.7 381.2 287.3 380.7 287.9 380.2 288.3 379.7 288.6 379.3 288.1 379.2 288 379.3 287.6 379.4 287.2 379 287.3 378.7 287.1 378.4 287.5 378 287.5 377.3 288.2 376.8 288.9 376.5 289.1 376.4 288.8 375.9 289.1 375.5 288.5 375.4 288 374.9 288.1 375 288.6 374.3 289.4 374.1 289.2 373.7 289.1 373.3 289.3 372.9 289.2 372.8 289.8 373 290.1 372.7 290.5 373 290.8 373.3 290.7 373.7 291.2 373.9 291.3 374.1 291.7 374.5 291.8 374.2 292.9 374.4 293 374.2 293.6 373.9 294.1 374.1 294.2 374.1 295 374 295.5 374 296.1 373.5 296.3 373.2 296.2 372.6 296.6 373.1 296.9 373.1 297.4 373.3 297.3 373.3 297.7 373.5 297.7 374 298.1 373.9 297.9 374.4 297.6 374.1 297.4 374.4 296.8 374.8 296.3 375.4 296.4 375.6 297 375.6 297.6 375.8 298.2 376.4 298.7 376.7 298.2 376.8 298.5 376.7 298.8 377.3 298.5 377.7 298.9 377.5 299.2 377.8 299.1 378 299.5 377.6 299.9 377.7 300.3 377.5 300.7 377.7 301 378.2 301 378.2 301.5 378.1 302.3 378.7 302.2 378.9 301.8 379.2 301.9 379.5 301.4 380 301.8 380 302.6 380.3 302.8 380 303.5 380.3 304 380.6 303.8 381.1 304.2 381.3 304.5 381.7 304.5 381.5 304 381.6 303.6 381.5 303.3 382 303 382.3 302.6 382.2 301.6 382.7 301.6 382.4 301.1 382.9 300.6 382.9 300.1 383.1 300.2 383 299.8 383.3 299.9 383.3 299.4 383.5 299.5 383.8 298.6 384.2 298.8 384.4 298.6 385.1 298.6 385.2 298.9 385.7 298.7 385.5 298.4 385.6 298 386.1 297.8 386 297.3 386.2 297 387.1 296.8 387.5 296.9 387.8 296.8 388.6 296.8 389.4 296.5 389.9 296.9 390.5 296.9 391.2 297.5 391.3 297.9 391.7 297.8 392 298.1 392.7 297.7 392.9 297.2 393.3 297.4 393.8 297.1 394.5 296.4 394.1 295.7 393.6 295.6 393.5 295.1 393.1 294.9 393.2 294.3 393.6 294 392.9 293.7 393 293.3 393.3 293.2 393.9 293.2 394.4 292.9 395 293.4 395.4 293.2 395.3 292.5 396.3 292.3 397 292.4 397.1 293 398.1 293.1 400.1 293 400.4 293.3 401 293.8 401.1 294.1 401.5 294 401.7 294.4 402.1 294.2 402.4 294.3 402.9 294.2 403.2 294.5 404.3 294.5 404.7 294.4 404.8 294.2 405.2 294.1 405.7 294.3 406.2 294.7 406.6 294.7 406.8 294.9 407.2 294.9 407.1 295.3 407.7 295.5 408.4 295.9 408.3 296.6 408.5 296.5 408.8 296.8 409.4 296.8 409.7 297 410 296.7 410 297.2 410.7 297.5 410.5 298.1 410.6 298.3 411 297.9 411.3 298 411.8 297.3 411.9 296.8 412.5 296.9 413 297.1 413.2 296.9 413.9 297 414 297.2 414.4 297 414.6 296.5 414.8 296.5 415.3 296.1 415.3 295.4 415.9 294.8 416.2 294.8 416.3 294.7 416.5 294.9 416.5 295 416.6 295.8 416.8 295.9 417 295.3 417.5 294.8 417.3 295.7 416.5 296.6 416.5 296.8 417 298.3 417.8 297.7 418 297.6 418.3 298.6 418.5 298.3 418.9 298.4 419.2 298 419.6 297.3 420.1 296.7 420.9 295.3 422.6 293.5 422.7 294 422.5 294.5 422.6 294.9 422.5 295.3 422.6 295.5 423.1 295.6 423.7 295.3 423.9 295.8 424.1 295.9 424.5 296.4 424.3 296.7 423.5 297.2 424 297.2 424.8 297.9 424.6 298.6 424.1 298.7 424 299.3 423.7 299.5 423.6 300.3 424 300.5 424.4 300.5 424.4 300.8 424.2 301.2 424.5 301.8 424.6 302.2 424.8 301.8 425.1 302.3 425.4 301.9 425.7 301.8 426.1 302.2 426.4 302.1 426.4 302.5 426.6 302.5 427 302.3 427.1 301.8 427.4 301.4 427.8 301 428 300.4 429 300.2 429.8 299.9 429.8 298.7 430.2 298.4 430.6 298.8 430.9 298.8 431.5 298.5 431.8 298.7 432.3 298.6 433 298.3 433.2 297.9 433.7 297.7 434.4 297.7 434.6 298 434.8 297.7 435.1 297.7 435.6 297.4 435.9 297.5 436.2 297.1 436.3 296.6 436.1 296.4 435.9 296.6 436 296.8 435.7 297 435.4 296.6 435.8 296.2 436.2 296.3 436.4 296 436.2 295.8 436.7 295.4 437 295.6 437.5 295.4 437.5 295.8 438.2 295.9 438.2 295.1 437.8 295 438 294.4 437.7 294.3 437.6 294 438.3 294.3 439 294.1 439.4 294.6 439.5 294.3 440 294.2 440.5 293.7 441 293 441 292.2 441.3 291.8 442.2 291.7 442.7 291.6 443.1 291.7 443.7 292.1 444.5 292.5 445.2 292.7 445.8 292.7 446.5 292.2 446.8 291.7 447.3 291.4 447.1 290.5 446.5 289.8 446.6 289 446.4 288.7 446.4 288.2 446 287.4 446.1 287.1 445.4 286.7 445.2 286.2 444.4 286.1 444.5 285.8 444.2 285.3 444.5 284.9 444.2 284.5 444.2 283.7 444 283.5 443.8 283.1 443.5 282.9 443.3 282.9 443.2 282.5 442.6 282 442.7 281.2 443.4 281.1 443.4 280.4 443.3 280.3 443.4 279.9 444 279.5 444.3 279 444.9 278.6 445.2 278.6 445 278 444.6 278.1 444.5 277.8 443.8 277.7 443.8 277.5 443.3 277.1 443 276.7 442.8 276.9 442.4 277 442.2 277.2 441.4 276.2 441 276.2 440.5 276.6 440.4 277 439.9 276.5 439.8 276 439.5 275.7 439.2 275.7 438.8 274.9 438.5 275 438.1 274.9 438.3 274.4 438.1 274.2 437.8 274.3 437.4 274.6 436.9 274.5 436.9 274.2 436.5 274 436.5 273.1 436.6 272.7 436.4 272.7 435.9 272.2 435.5 272.3 435.4 272.7 435.5 273.1 435.3 273.3 434.6 273.2 434.4 273.9 434.1 273.6 433.4 274 433.3 273.9 432.9 274.2 432.5 274 432.4 273.5 431.6 273.5 431 272.9 430.8 272.9 430.4 273.3 430.3 273.2 430.1 272.5 430.2 272.1 430.3 270.9 429.9 270.9 429.8 271.2 429 271.5 428.6 271.3 428.1 271.2 427.5 271.3 426.9 270.4 426.5 270.3 425.9 270.4 425.9 270.8 425.6 271.2 424.9 271.3 424.7 271.6 424.3 271.1 424.3 270.5 423.9 270.2 423.7 270.6 423.3 270.7 423.1 270.3 423 269.8 422.8 269.7 422.9 269.3 422.3 269.1 422.5 268.5 421.9 268 421.8 267.6 422.1 267.6 422.3 266.8 422 266.5 421.8 266.1 421.9 265.9 422.1 265.5 421.9 265.2 422 264.7 421.6 264.3 421.3 264.2 420.9 264.3 420.7 265 419.7 265.6 418.9 266.1 418.4 265.9 418.2 265.9 417.8 265.6 418 265.5 417 264.7 416.8 264.5 416.3 264.8 416.3 265.1 415.9 265.2 415.8 264.9 415.5 265 415 264.7 414.8 264.8 414.8 265.3 414 265.2 413.8 265.3 413.5 265.1 412.8 265.6 412.4 265.7 412.3 265.7 412.2 265.7 411.5 265.6 411.2 265.4 411 265.5 410.6 265.3 410.5 265.6 410 265.6 409.7 266 409.2 265.8 408.9 265.9 408.6 266.4 407.4 265.6 407.1 265.8 406.9 265.5 407 265.9 406.2 265.4 406 264.8 405.6 265.1 405.2 264.9 404.9 264.4 404.4 264.6 404.1 264.3 403.6 264.3 402.7 263.5 402 263.6 402 263.3 401.4 263.8 400.9 263.4 400.7 262.9 400.2 262.3 400.3 261.9 399.8 262 399.4 261.2 398.6 260.9 398.4 260.4 398.2 260.7 398 260.1 398.3 259.6 398.1 259.3 397.8 258.9 397.1 258.9 397.5 258.5 397.3 258.1 397 258 396.8 257.6 396.4 257.3ZM379.3 288.1 379.3 288ZM396 257.1 396 257.3 395.9 257.4 396.1 257.5ZM412.2 265.7 412.4 265.7 412.3 265.7ZM416.3 294.7 416.2 294.8 416.5 295 416.5 294.9Z","430000":"M411.9 352.3 411.9 352 412.8 351.1 413.1 351.2 413.2 350.9 413.2 350.1 412.7 349.8 412.6 349.5 413 349 412.9 348.7 413.1 348.1 413.2 347.3 413.8 347.2 413.9 347.5 414.4 347.5 414.5 347.3 415 347 415.5 347.5 415.8 347 415.9 347.4 417 347.6 417.7 347.4 418 347.5 418.6 348 418.6 348.6 418.9 348.9 419 349.3 419.4 349.4 419.4 350 420.4 349.9 420.7 349.6 421 349.7 421.6 349.5 421.7 348.9 421.3 348.3 421.5 347.7 421.1 347.1 421.1 346.8 421.7 346.4 421.3 345.9 420.9 345.9 420.3 346.1 420 346 419.8 345 420.2 345 420.5 345.4 420.6 345.1 420.9 344.8 421.4 344.7 422 344.3 422.2 344 422.5 343.9 422.4 343.6 422.9 343.3 423.4 342.8 423.6 342.7 424.3 342.9 424.3 343.5 424.6 343.4 425 343.9 425.3 343.8 425.8 344.3 426.1 344.1 426.7 344.1 427.1 344.3 427.2 344.8 427.5 344.5 428.1 344.4 428.2 344.2 428.9 344 429 344.3 429.5 344.3 429.7 343.9 430.1 343.7 430.1 343 430.7 342.9 430.8 341.9 431 341.9 430.9 341.1 430.7 341 430.1 340 430.2 339.6 430.5 339.1 430.6 338.5 431.1 337.8 431 336.8 430.8 336.4 431.1 335.7 431.5 335.8 431.8 335.5 431.7 335.4 432.5 335.1 432.9 334.7 432.7 334.1 432.3 334 431.5 334.4 431.4 334.6 430.6 334.5 430.2 334.9 430 334.5 430.2 334.3 430.2 333.9 430.7 333.6 430.6 333.3 430.8 332.8 430.6 332.3 430.9 332 431.1 332 431.1 331.4 431.3 331.1 430.9 331.1 431.2 330.1 430.3 330 430 329.7 429.2 329.8 428.6 329.3 428.5 328.1 428.2 327.7 428.6 327 428.7 326.6 429 326 428.6 325.8 428.3 325.3 427.9 325.1 427.6 324.4 427.3 324.5 427.3 324 427.9 323 428.1 322.2 427.9 322 428.1 321.6 428 321.1 426.6 321.6 426.4 321.9 425.9 321.7 425.5 321.8 425.4 321.3 425.6 321.1 425.3 320.9 425.2 320.4 425.5 320.1 425 319.8 425 319.6 425.2 319.1 425.2 318.6 425.6 318.2 426 317.5 426 317.3 426.5 316.6 426.4 315.9 426.1 315.7 426.3 315 426.9 314.4 427.2 314.5 427.3 314.1 427.8 314.3 428 313.9 428.3 313.9 428.3 313.6 428.9 313.7 429.1 313.4 428.8 313.1 428.4 312.3 428.6 312.1 429.1 312.1 429.5 311.9 429.5 311.7 429.8 311.2 430.2 311.1 430.3 310.6 430.8 310.2 430.7 309.4 430.3 309.3 429.9 309 430.3 308.6 430.3 308.4 429.6 308.2 429.5 307.9 428.9 307.7 429.3 307.1 429.2 306.9 429.4 305.3 429.2 305.1 429.3 304.6 429 304.4 428.5 304.6 428.3 304.2 428.3 303.8 428 304 427.8 303.7 427.8 303.3 427.4 303.5 427.2 303.1 427.3 302.8 427 302.3 426.6 302.5 426.4 302.5 426.4 302.1 426.1 302.2 425.7 301.8 425.4 301.9 425.1 302.3 424.8 301.8 424.6 302.2 424.5 301.8 424.2 301.2 424.4 300.8 424.4 300.5 424 300.5 423.6 300.3 423.7 299.5 424 299.3 424.1 298.7 424.6 298.6 424.8 297.9 424 297.2 423.5 297.2 424.3 296.7 424.5 296.4 424.1 295.9 423.9 295.8 423.7 295.3 423.1 295.6 422.6 295.5 422.5 295.3 422.6 294.9 422.5 294.5 422.7 294 422.6 293.5 420.9 295.3 420.1 296.7 419.6 297.3 419.2 298 418.9 298.4 418.5 298.3 418.3 298.6 418 297.6 417.8 297.7 417 298.3 416.5 296.8 416.5 296.6 417.3 295.7 417.5 294.8 417 295.3 416.8 295.9 416.6 295.8 416.5 295 416.2 294.8 415.9 294.8 415.3 295.4 415.3 296.1 414.8 296.5 414.6 296.5 414.4 297 414 297.2 413.9 297 413.2 296.9 413 297.1 412.5 296.9 411.9 296.8 411.8 297.3 411.3 298 411 297.9 410.6 298.3 410.5 298.1 410.7 297.5 410 297.2 410 296.7 409.7 297 409.4 296.8 408.8 296.8 408.5 296.5 408.3 296.6 408.4 295.9 407.7 295.5 407.1 295.3 407.2 294.9 406.8 294.9 406.6 294.7 406.2 294.7 405.7 294.3 405.2 294.1 404.8 294.2 404.7 294.4 404.3 294.5 403.2 294.5 402.9 294.2 402.4 294.3 402.1 294.2 401.7 294.4 401.5 294 401.1 294.1 401 293.8 400.4 293.3 400.1 293 398.1 293.1 397.1 293 397 292.4 396.3 292.3 395.3 292.5 395.4 293.2 395 293.4 394.4 292.9 393.9 293.2 393.3 293.2 393 293.3 392.9 293.7 393.6 294 393.2 294.3 393.1 294.9 393.5 295.1 393.6 295.6 394.1 295.7 394.5 296.4 393.8 297.1 393.3 297.4 392.9 297.2 392.7 297.7 392 298.1 391.7 297.8 391.3 297.9 391.2 297.5 390.5 296.9 389.9 296.9 389.4 296.5 388.6 296.8 387.8 296.8 387.5 296.9 387.1 296.8 386.2 297 386 297.3 386.1 297.8 385.6 298 385.5 298.4 385.7 298.7 385.2 298.9 385.1 298.6 384.4 298.6 384.2 298.8 383.8 298.6 383.5 299.5 383.3 299.4 383.3 299.9 383 299.8 383.1 300.2 382.9 300.1 382.9 300.6 382.4 301.1 382.7 301.6 382.2 301.6 382.3 302.6 382 303 381.5 303.3 381.6 303.6 381.5 304 381.7 304.5 381.3 304.5 381.4 304.9 382.1 305.1 382.1 305.4 381.9 305.7 381.9 306 381.6 306.4 381.4 307.2 381.6 308.1 381.5 308.4 382.1 308.7 382.1 309 381.7 309.4 381.9 309.6 381.1 310 381.2 310.4 381.5 310.2 381.7 310.3 382.2 310.1 382.4 310.6 381.9 311.1 382 311.6 381.9 311.9 381.9 312.7 382.2 312.9 382 313.4 382.1 313.6 382.5 314 382.7 313.8 383.2 314.1 383 314.3 382.8 315 382.8 315.6 382.6 316 382.4 316.8 382.8 316.4 383.2 316.8 383.1 317.1 382.7 317.3 382.5 317.7 382.7 318.7 383 319 382.9 319.6 383.4 320.1 383.3 320.3 383.7 320.2 384.3 320.7 384.2 320.8 384.3 321.3 384.2 321.8 384.3 322 383.7 322.2 382.8 323.1 382.7 323.7 382.2 323.8 381.8 323.4 381.4 323.8 381.2 323.5 381.2 323.8 380.8 324.8 380.3 324.8 380.4 325.3 379.7 325.6 379.5 326 379 326.3 379.2 326.8 378.7 327.5 377.8 327.7 378.7 328.5 379.4 328.4 379.4 328.1 380 327.7 380.2 327.4 381.2 327.2 380.9 327.8 381.6 327.8 382.1 327.2 382.3 326.8 382.5 327 383.2 326.9 383.5 326.7 384 326.7 384.3 327.1 384.6 326.9 384.5 327.6 384.8 327.8 384.9 327.5 385.1 327.7 385.5 329 384.4 329.6 384.5 330 384.9 329.6 385.1 329.8 385.2 330.2 385 330.5 385.3 331.2 385.4 331.3 385.6 331.4 386 331.1 385.8 331.5 385.4 331.3 385.3 331.2 384.9 331.1 384.5 331.1 384.2 331.6 383.7 331.9 382.9 331.9 383.2 332.3 383.5 332.5 383.7 332.3 384.1 333 384.3 333.7 384 333.9 384.1 334.2 383.8 334.4 384 334.6 383.4 335 383.2 335.8 383 336.1 383.2 336.4 383.6 336.5 383.8 336.8 384 336.6 384.7 336.4 385 336.2 384.7 337 385.1 338 385.5 338.2 385.4 338.6 384.9 338.6 385 339.1 385.3 339.4 385.6 339.7 386.1 339.4 386.3 339.4 386.8 339.1 387 339.4 387.8 339.7 387.6 340.1 387.4 340 387.3 340.5 387.4 340.9 388.2 340.8 388.3 341.1 388.7 340.9 388.8 340.5 388.6 339.8 388.3 339.6 388.6 339.1 389.1 339.2 389.4 338.4 389.5 338 390.1 337.3 390.7 337.5 391.4 337.5 391.4 337.9 391.1 338.8 391.5 339.2 392.2 339 392.3 338.7 393 339.2 393.1 339.7 393.8 339.5 394.2 338.2 394.8 337.5 395.2 337.2 395.4 337.3 395.8 336.5 395.9 336 396.2 335.8 396.4 335.3 396.8 335.6 397.1 335.5 397.6 335.7 397.8 335.5 397.7 336 398 336.2 398.7 336.1 399.8 335.7 399.6 335.3 399.8 335.2 399.7 334.7 400 334.6 400.4 334.8 400.4 335.1 401.3 335.4 402.4 335.3 402.4 335.6 402.7 335.8 403.2 335.6 403.3 336.2 403.1 336.3 403.2 336.6 403 337 403.2 337.6 403 337.8 403.2 338.1 402.9 338.2 402.5 339.3 402.9 339.7 403.2 340.2 403.6 340.3 403.6 340.1 404.1 339.7 404.4 339.7 404.5 340 405.3 339.9 405.5 340.2 405 340.3 405.2 341.2 404.8 341.5 403.9 341.8 403.9 342.7 404.3 343.1 404.1 343.6 404.2 344.1 403.8 345.2 403.1 345.9 402.9 345.9 402.4 346.6 402.1 346.9 402.2 347.6 401.1 348.3 401 349 400.7 349.7 400.9 350.4 401.4 351 402.3 350.7 402.2 349.7 402.6 349.6 403.2 349.2 403.4 348.8 403.9 348.3 404.4 348.7 404.9 348.7 405 348.4 405.6 348.8 405.4 349.3 406 349.6 405.9 349.9 405.7 350.1 405.7 350.4 406.1 350.6 405.9 351 405.9 351.4 406.3 352.1 406.1 352.9 405.8 353.3 406.1 353.6 406.6 353.5 406.9 353.8 407.3 353.7 407.5 353.2 408 353.2 407.9 352.9 408.2 352.4 408.6 352 409.4 352 409.7 352.2 410.2 352.1 410.3 352.3 410.9 352.2 411.1 352.1ZM385.4 331.3 385.3 331.2Z","440000":"M429.9 379.3 430.3 379.1 430.2 378.2 430.4 378.1 430.3 377.8 430.5 377.7 430.9 376.9 430.8 376.7 430.4 376.7 430.3 377.1 429.9 377.1 430.4 376.3 430.8 376.2 431 375.8 431.5 375.6 431.2 374.3 430.7 373.5 431.2 373.3 431.5 373.9 431.6 374.1 432.1 374.8 432.7 375.4 432.9 376.3 433.2 376.4 433.8 375.9 433.8 375.8 434 375.6 434.6 375.6 435.1 375.5 435.2 375.2 435.8 375.1 435.9 374.9 436.5 374.9 436.6 375 437.3 374.7 437.5 374.4 438.1 374.2 438.6 374.3 439.2 375 439.3 375.7 439.6 375.9 440 375.5 440.6 375.3 440.8 374.9 440.6 374.6 440.1 374.5 440 374.2 440.4 373.6 440.1 373.3 439.5 373.5 440 373.1 440.2 373 440.3 372.5 441.2 372.1 441.3 371.8 441.8 372 441.7 372.5 441.7 373.3 441.9 373.5 441.9 374.1 443.2 373.8 443.4 374.4 443.8 374.2 443.8 373.4 443.9 373.1 444.8 372.3 444.7 372.2 445 371.9 445.1 371.4 445.9 371.2 446.4 371.5 446.3 371 446.8 370.8 446.8 371.4 447.7 371.2 447.9 371.3 448.1 372 448.4 372.2 448.9 372.2 449.4 372 450.5 372.4 450.3 372 450.7 371.2 450 371.3 450.3 370.9 450.4 370.4 451.1 369.9 451.5 370.1 452.2 370.2 452.5 370.4 452.7 371.2 453 371.2 453.5 370.6 454 370.3 454.4 370.3 454.7 370 455.2 369.7 455.8 370 456.1 369.7 457.1 368.6 457.2 368.5 457.7 368.2 458.5 368.5 459.2 368.2 459.8 368.2 460.1 367.4 460.4 367.2 460.2 366.8 460.2 366.4 460 366.2 460.2 365.9 461.2 365.5 461.5 365 461.9 364.8 462.6 364.9 462.7 364.4 462.4 364.4 462.2 363.6 462.9 362.4 462.9 362 463.1 361.7 463 361.4 463.4 361 463.8 361.3 464.3 361.2 464.6 360.8 465 360.8 466 360.4 466 359.6 465.4 359.4 465.2 359.5 464.5 359.1 464.3 358.4 463.9 357.9 463.8 357.3 463.5 357.4 463.1 356.7 463.3 356.5 463.3 355.8 463 355.7 462.7 355.1 462.6 354.4 463.2 353.7 462.7 353.4 462.5 353.4 462.5 352.7 462.2 352.6 462.2 352.3 461.9 352 462 351.7 461.2 351 461.4 350.8 461.1 350.4 460.7 350.4 460.3 350 460.3 349.5 460.7 348.7 460.3 348.4 459.2 348.8 458.8 349 458.5 348.9 458.3 349.3 457.9 349.6 457.6 349.4 457.7 349 457.3 348.3 456.9 348.4 456.5 348.1 456.5 347.9 456 347.5 456.1 347.3 456.4 347.1 456.2 346.7 455.8 346.8 455.7 347.3 455.3 347.6 454.7 347.8 454.8 347.4 454.5 347.4 454.1 346.9 453.7 347.3 452.9 347.4 452.3 346.8 452 346.9 451.2 346.7 451 346.6 451 347 451.2 347.2 450.8 347.4 450.7 347.1 450.3 347 450.2 347.5 450 347.6 449.9 348.4 450 348.5 449.8 348.8 450 349.3 450.3 349.3 450.2 349.8 450.4 350.1 450.9 350.6 450.9 350.8 450.3 350.8 450 351.1 449.4 351.2 449.1 350.5 448.4 350.4 448.1 350.5 447.9 349.8 447.5 349.6 447 349 446.3 348.7 445.9 349 445.8 349.4 445.3 349.2 444.9 349.4 444.8 349.6 444.1 349.9 443.3 350.4 443.1 350.1 442.8 350.1 442.5 350.5 442.3 350.4 441.6 350.8 441.3 350.7 441.2 351.6 441 351.9 440.7 351.4 440.6 351.6 440.1 351.4 439.5 351.5 439.7 352 439.4 352.4 438.9 351.8 438.5 352 438.2 352.4 437.6 352.2 436.6 353.2 436.3 353.1 436.2 352.3 435.9 352.1 435.2 352.2 435.1 351.8 434.7 351.6 434 351.5 433.8 351.1 434.8 350.9 434.9 350.6 435.4 350.3 435.4 349.7 435.7 349 435.9 348.8 435.8 348 436.4 347.6 436.3 347.4 436.9 347.3 437.1 347.1 437.3 346.4 437.8 346.3 438.1 346.4 438.4 346 439 345.7 439 345.4 438.5 345.2 438.5 344.8 438.9 344.6 439 344 438.6 343.6 437.8 343.6 437.4 342.9 436.8 342.6 436.2 343.2 435.8 343.2 435.7 343.6 435.3 343.9 434.6 343.7 434.4 344.2 434.1 344.3 433.5 344.3 433.3 344.1 432.6 344.3 432.3 344.6 432 344.7 431.9 345 431.6 344.7 431.7 344.1 431.9 343.7 431.1 343.2 431.3 342.8 430.7 342.9 430.1 343 430.1 343.7 429.7 343.9 429.5 344.3 429 344.3 428.9 344 428.2 344.2 428.1 344.4 427.5 344.5 427.2 344.8 427.1 344.3 426.7 344.1 426.1 344.1 425.8 344.3 425.3 343.8 425 343.9 424.6 343.4 424.3 343.5 424.3 342.9 423.6 342.7 423.4 342.8 422.9 343.3 422.4 343.6 422.5 343.9 422.2 344 422 344.3 421.4 344.7 420.9 344.8 420.6 345.1 420.5 345.4 420.2 345 419.8 345 420 346 420.3 346.1 420.9 345.9 421.3 345.9 421.7 346.4 421.1 346.8 421.1 347.1 421.5 347.7 421.3 348.3 421.7 348.9 421.6 349.5 421 349.7 420.7 349.6 420.4 349.9 419.4 350 419.4 349.4 419 349.3 418.9 348.9 418.6 348.6 418.6 348 418 347.5 417.7 347.4 417 347.6 415.9 347.4 415.8 347 415.5 347.5 415 347 414.5 347.3 414.4 347.5 413.9 347.5 413.8 347.2 413.2 347.3 413.1 348.1 412.9 348.7 413 349 412.6 349.5 412.7 349.8 413.2 350.1 413.2 350.9 413.1 351.2 412.8 351.1 411.9 352 411.9 352.3 411.2 352.6 411 353 411.2 353.4 411 353.7 411.1 354 411.5 354.2 411.8 354.7 411.9 355 411.7 355.4 412.1 355.7 412.5 356.3 412.5 356.8 412.2 357.3 411.9 357.5 411.8 357.8 411.6 357.7 411.1 358.2 410.8 358.2 410.7 358.8 410.9 358.9 410.9 359.5 411.4 360.6 411.6 360.8 411.3 361.3 410.7 361.3 410.7 361.8 410.4 362 410.5 362.7 410.4 362.9 409.5 362.8 409.1 362.9 408.8 362.8 408.5 363.3 408.5 364 409 364 408.5 364.7 408.5 365 407.9 365 407.2 365.2 407.2 366.2 406.7 367 406.4 367 406.3 367.8 406.4 368.1 406.1 368.5 406.3 368.9 406.1 369.1 406.2 369.6 406.5 369.9 406.5 370.4 406.3 370.6 406.5 371.3 406.7 371.5 407 371.4 407.1 371.8 406.6 372.2 406.8 372.3 406.4 372.6 406.5 372.9 406.4 373.5 405 375.2 404.7 375.3 404 375.3 403.4 375.5 403.7 375.8 403.4 376.4 402.8 376.6 402.4 376.6 402.3 376.9 401.8 376.9 401.8 377.1 400.9 377.3 400.6 377.3 400.3 377.6 400.4 378 400.2 378.2 400.2 378.6 399.7 378.5 400 378.9 400 379.7 400.3 379.8 400.4 380.1 400.8 380.6 400.6 380.7 400.2 380.5 399.8 381 399.4 381.4 399.8 381.9 399.3 382.2 398.9 382.1 399 381.8 398.5 381.7 398 382.3 397.4 381.9 397 381.7 396.6 382.2 396.3 381.8 396.1 382.3 396.5 382.6 396.4 382.9 396.5 383.8 396.5 384.3 396.7 384.4 396.8 384.7 396.9 385.2 396.4 385.3 395.9 385 395.8 385.3 395.2 385.4 395 385.4 394.9 385.2 394.2 385.2 393.9 385.6 393.4 385.8 392.8 385.5 392.3 386 392.2 386.8 392 387.9 391.8 388.1 391.3 388.3 390.7 388.4 390.6 388 390.2 388.6 390.4 389.3 390.8 390 390.8 390.4 391.1 390.5 391.9 390.5 392.1 390.6 391.7 391.3 390.7 391.4 390.5 391.6 390.7 392.9 389.8 394 389.8 394.7 389.7 396.3 389.8 397 390.4 398 390.6 398.6 390.8 399.6 391.3 399.7 391.6 400.1 391.6 400.5 391.9 401 392.4 401.2 392.5 401.7 392.2 402 392.2 402.3 392.8 402.9 392.8 403.8 393 404.1 393.7 403.6 394.6 403.5 395 403.9 395.5 403.9 396.1 403.5 396.9 403.5 397.5 403.3 397.8 402.9 398.3 402.9 398.5 402.7 398.9 402 399.4 401.4 399.5 400.8 398.9 399.8 398.7 399 398.5 398.6 397.9 398.7 397.7 398.6 397.8 398.1 397.6 397.1 397.1 396.9 396.9 396.8 396.3 396.9 395.6 396.7 395.3 396.4 395.2 395.4 395.5 395.2 395.5 394.6 395.9 395 395.9 394.7 396.4 394.1 397.4 393.7 397.7 393 398 393 398.5 392.6 398.9 392.8 399.8 392.6 400.2 392.3 400.7 391.4 401.2 390.8 401.5 390.7 402.5 390.7 402.9 390.6 404 389.8 404.7 389.6 405.4 389.5 406.6 389.2 406.6 389.6 406.3 389.6 406.4 390 406.7 389.9 407.4 389.3 407.6 389 408.3 388.7 408.8 388.8 409.1 388.6 409.5 388.8 410 388.4 410.5 388.6 410.7 388.4 410.9 387.7 411.3 387.5 411.9 387.4 412.3 387.7 412.1 388 412.9 387.7 413.5 387.3 413.8 387.4 414.3 387 414 386.8 413.5 386.7 413.5 386.2 414.3 385.6 415.4 385.1 416 385.1 416 385.7 416.5 385.8 416.5 386.1 417.7 385.9 418.4 385.6 418.4 384.9 418.6 384.8 419.2 384.9 419.6 385.3 420.8 385.1 421.1 384.5 422.2 383.2 422.7 383.2 423.3 384 423.7 384 424.3 383.6 424.8 382.6 424.8 382 424.6 381.6 424.7 381.1 425.1 380.7 425.2 381.3 425.8 381.9 425.9 382.2 426.8 383.2 427.2 383.3 427.7 382.9 427.8 382.3 428.9 381.7 429 381.3 429.7 380.9 430.1 380.8 430 380.5 429.9 380.1 429.7 379.7 429.7 379.4ZM464.5 362 464 361.7 463.7 362 463.8 362.2 464.5 362.2 464.8 362.3 465.1 362.2 465.6 362.4 465.8 362.2 465.7 361.6 465.5 361.3 465.2 361.6 464.8 361.5 464.5 361.9ZM423 385.2 423.2 384.8 422.8 384.8 422.2 385.2 421.6 385.5 421.5 386 421.8 386.1 422.2 386 421.8 386.7 422.3 387.2 422.7 386.8 422.5 386.6 422.7 386.1 422.5 385.8 422.7 385.2ZM419.7 387.2 420 387 420.1 386.7 420.6 386.8 421.1 386.4 420.8 386.1 421 385.9 421 385.6 420.2 385.9 419.9 386.2 420.1 386.4 419.7 386.6ZM437.2 380.8 438 380.5 437.9 380.4 437.2 380.6ZM397.8 393.2 398.4 393.5 398.6 393.5 399 394.1 399.4 393.9 399.9 392.6 399.4 392.8 398.8 392.9 398.5 392.7 397.9 393 397.8 393.1ZM418.6 386.3 418.9 386.5 418.8 386ZM398.8 394.1 398.2 394.4 397.5 394 397 394.2 396.5 394.2 396.2 394.8 395.6 395.3 395.5 395.9 396.6 395.5 397 395.3 397.6 395.2 398.3 395.2 398.8 395.9 399 395.9 399 395.1 399.2 394.3ZM432.3 381.9 432.4 381.5 432.1 381.6ZM431.9 382.4 432.1 382 431.9 382ZM425.9 383.9 426.1 383.6 426.5 383.5 426.1 383.4 425.8 383.5ZM432.5 377 432.4 376.8 432.1 376.9ZM436.8 381.2 437.2 381.1 436.6 381ZM436.4 381.4 436.6 381.1 436.1 381.3ZM465.4 391.8 465.3 392 466.5 392 466.8 392.6 466.4 393.2 465.4 393.7 465.9 393.8 466.6 393.6 467 393.3 467.2 392.6 467.1 392 466.6 391.6 465.9 391.6ZM424.7 383.8 424.9 383.4 424.5 383.6ZM397.8 398.7 398.2 398.6 397.9 398.3ZM400.2 395.7 399.5 395.5 399.2 396 399.4 396.5 399.9 396.5 400.2 395.9ZM399.6 402.4 400 402.1 399.9 401.8ZM456.2 389.2 456.4 389.5 456.8 389.8 457.3 389.9 457.6 389.6 457.3 388.9 457 388.8 456.4 388.9ZM456.2 390.5 456.4 390.8 456.7 391.1 457 391 457 390.7 456.5 390.2ZM453.1 371.3 453.1 371.3ZM453.1 371.3 453.1 371.3Z","450000":"M385.3 339.4 385.2 339.6 384.6 340.1 384.8 340.5 384.5 340.9 384.1 341.6 383.9 341.6 383.8 342.4 384 342.8 383.5 343 382.6 342.7 382.6 342.2 382 342.7 381.9 342.5 382 342.1 381.5 342 381.3 342.4 381 342.2 380.4 342.4 380.5 342.5 380.2 342.9 379.9 342.8 379.5 343.2 379.6 343.5 380.1 343.4 380.6 342.9 381 342.8 381.3 343 381.3 343.3 380.9 344.1 381.1 344.7 381.5 344.9 380.9 345.4 380.1 344.9 379.5 345.1 379.5 344.9 378.9 345 378.8 345.3 378.4 345 378.6 344.7 378.4 344.2 377.8 344.1 377.5 344.3 377.4 344.7 377.2 344.7 377.2 345.1 377.5 345.3 376.9 345.4 376.7 345.8 376.6 346.4 377 347.5 376.9 347.8 376.6 347.5 376.5 347.2 375.3 346.2 374.8 346.4 374.6 345.8 374.2 345.6 374 345.4 373.6 345.5 373.4 346 373 346.2 373.1 346.6 372.5 346.3 372.2 346.5 372.5 346.9 372 347.1 372.1 347.8 372.1 348.4 371.8 349.1 371.4 349.3 370.6 349.3 369.9 349.8 369.3 350 369 350.3 368.2 350.2 368.5 349.8 368.2 349.5 368.2 349 368 348.9 367.6 349.4 367.5 349.1 367.2 348.7 367.1 348 366.9 348.1 366.5 348.8 366.3 348.7 365.7 349.3 365.3 349.2 365.4 348.5 365.3 348.3 364.8 348.4 364.6 347.8 364.7 347.2 364.2 347 364.1 347.3 363.6 347.2 363.5 346.8 363.8 346.5 363.1 345.6 362.7 345.4 362.7 344.9 362.4 344.9 362.3 345.2 361 345.5 361.1 346 360.6 346.2 360.4 346.8 360 346.8 360.3 347.7 360.6 347.8 360.6 348.7 360.2 349.1 359.8 349 359.5 349.2 359.3 349.7 359 349.7 358.3 349.9 358.1 349.7 357.7 350 357.3 349.8 356.9 350 356.8 350.3 356.3 350.9 355.9 350.9 355.6 351.2 354.9 351.5 354.8 351.6 353.7 352 353.4 352.2 352.9 352.2 352.5 352.1 352.3 352.4 351.8 352.4 352.3 353.2 352.4 353.6 352.1 354.6 351.9 354.6 351.5 355.1 350.8 355.5 350.6 356 350 355.5 349.8 355 349 355 348.6 355.3 348 355.1 347.3 354.5 346.4 354.4 346.3 354.2 346 354.2 345.2 354.1 345.2 353.8 344.8 353.4 344.5 352.7 343.9 352.6 343.5 352.8 342.9 352.8 342.7 352.3 342.3 352 341.9 352.1 341.7 352.4 341.5 352.4 341.1 352.8 341 352.9 340.9 352.9 340.5 353.4 340.4 354 340.5 354.4 339.1 354.7 338.8 355 338.5 355.6 337.8 355.8 337.4 356.3 337.1 355.9 336.3 355.8 336 355.2 335.3 355 334.9 355.8 335.2 357.2 335.5 357.4 335.8 358.4 336.2 358.5 336.3 358.7 336.1 359 336.4 359.1 337.1 359.6 337.3 359.4 337.1 358.5 337.2 358.2 337.5 358.3 337.7 358 337.9 358.2 338.4 358.2 339.2 358.4 339.4 358.6 339.9 358.6 340.6 358.2 341.2 358.5 341.3 359 341.5 359 342.1 359.3 342.1 359.5 341.8 360 342.3 360.8 342.6 360.9 342.5 361.3 342 361.3 342.2 362 342.8 362.5 343.1 362.4 342.9 362.1 343.4 361.9 343.6 362.1 344.2 362.5 344.3 362.7 345.2 363 345.6 361.7 346.2 361.6 346.6 361.8 346.8 362.8 347.4 362.4 347.7 362.5 348 362.3 348.4 362.6 348.3 362.9 348.8 362.8 349 362.5 349.3 362.7 349.5 362.4 349.4 362 349.6 361.8 350 361.9 350.4 361.8 350.5 362 350.9 362.1 351 362.6 351.4 362.9 351.4 363.1 351.8 363.6 352.1 364.3 352.4 364.5 352.2 364.7 352.4 365.1 351.9 365.4 352.1 366.2 352 366.9 351.7 367.6 351.9 367.9 351.4 368.5 351.2 368.8 350.9 368.9 350.5 369.3 350.3 368.9 349.8 368.7 349.6 368.8 349.4 368.5 349 368.5 348.6 368.7 348.5 369.1 348 369.2 347.4 369.9 346.7 369.8 347.3 370.3 347.4 370.7 346.9 370.5 346.3 370.9 345.9 371.5 345.6 371.7 345.8 372.3 345.9 372.4 346.1 373.6 346.6 373.6 346.9 373.5 347.7 373.7 347.8 374 348.2 374.1 348.5 374.4 348.9 374.5 349.3 375.3 349.4 375.1 350.1 374.9 350.5 375 350.7 374.4 351.4 374.4 351.7 374.5 352.1 374.4 352.7 374.5 353.4 375.3 353.2 375.5 353.5 375.8 354.4 375.9 354.4 375.6 354.9 375.7 355.8 375.3 356 374.9 356.4 375.1 356.9 375.1 357.1 375.6 357.4 375.8 357.6 375.5 358 375.6 358 375.7 358.6 376.3 358.7 376.3 358.8 376.3 358.9 376.3 359 376.3 359.1 376.3 359.3 376.4 359.1 376.8 358.6 377.1 358.7 377.5 358.5 377.7 358 379 357.4 379 357 378.7 356.7 379.6 356.8 380.1 356.5 380.3 356.8 381.2 356.5 381.6 357.6 381.7 357.7 382.2 357.9 382.5 358 383.1 357.7 383.4 358.1 383.6 357.9 383.9 358.2 384.4 358.1 385.1 357.8 385.4 358 385.8 358.4 385.3 359 385.3 359.1 385.6 359.7 385.5 360.4 385.7 360.5 386.1 360.9 386.2 361.2 385.9 361.8 386.3 361.8 386.6 361.4 386.9 361.4 387.3 362.2 387.5 362.8 388 363.3 388.2 363.3 388.4 363.8 388.6 364.1 388.3 364.5 388.2 365 388.9 365.1 389.7 365.4 389.8 365.8 389.2 366.3 389 366.6 389.5 366.4 389.7 367.1 389.8 367.4 389.5 367.6 389.7 368.8 389.4 369.8 389 370.1 389.1 370.4 389 370.7 389.3 370.7 389.6 371.1 389.7 371.4 390.3 372.2 390.1 373 390.5 373.9 390.3 373.5 390 374 389.5 374.4 389.4 374.5 389.9 374.1 390.5 374.3 390.6 375.4 390.1 376.1 390.1 377.1 389.8 378.1 388.4 378.4 388.4 378.8 388.8 379 388.6 379.6 388.9 379.6 389 379.7 389.2 380.3 388.9 380.6 389.1 381.1 388.9 381.8 389.3 383.4 389.3 383.5 389.4 383.6 389.4 383.9 389.4 384 390.1 383.2 390.3 382.9 390.7 383 391.1 383.5 391.1 384 391.4 384.5 391.4 385.1 391 386.9 390.7 387.6 390.5 388.1 390.7 388.2 390.4 388.6 390.1 388.8 389.7 388.9 389.3 389.4 390 389.9 390.3 390.8 390.4 390.8 390 390.4 389.3 390.2 388.6 390.6 388 390.7 388.4 391.3 388.3 391.8 388.1 392 387.9 392.2 386.8 392.3 386 392.8 385.5 393.4 385.8 393.9 385.6 394.2 385.2 394.9 385.2 395 385.4 395.2 385.4 395.8 385.3 395.9 385 396.4 385.3 396.9 385.2 396.8 384.7 396.7 384.4 396.5 384.3 396.5 383.8 396.4 382.9 396.5 382.6 396.1 382.3 396.3 381.8 396.6 382.2 397 381.7 397.4 381.9 398 382.3 398.5 381.7 399 381.8 398.9 382.1 399.3 382.2 399.8 381.9 399.4 381.4 399.8 381 400.2 380.5 400.6 380.7 400.8 380.6 400.4 380.1 400.3 379.8 400 379.7 400 378.9 399.7 378.5 400.2 378.6 400.2 378.2 400.4 378 400.3 377.6 400.6 377.3 400.9 377.3 401.8 377.1 401.8 376.9 402.3 376.9 402.4 376.6 402.8 376.6 403.4 376.4 403.7 375.8 403.4 375.5 404 375.3 404.7 375.3 405 375.2 406.4 373.5 406.5 372.9 406.4 372.6 406.8 372.3 406.6 372.2 407.1 371.8 407 371.4 406.7 371.5 406.5 371.3 406.3 370.6 406.5 370.4 406.5 369.9 406.2 369.6 406.1 369.1 406.3 368.9 406.1 368.5 406.4 368.1 406.3 367.8 406.4 367 406.7 367 407.2 366.2 407.2 365.2 407.9 365 408.5 365 408.5 364.7 409 364 408.5 364 408.5 363.3 408.8 362.8 409.1 362.9 409.5 362.8 410.4 362.9 410.5 362.7 410.4 362 410.7 361.8 410.7 361.3 411.3 361.3 411.6 360.8 411.4 360.6 410.9 359.5 410.9 358.9 410.7 358.8 410.8 358.2 411.1 358.2 411.6 357.7 411.8 357.8 411.9 357.5 412.2 357.3 412.5 356.8 412.5 356.3 412.1 355.7 411.7 355.4 411.9 355 411.8 354.7 411.5 354.2 411.1 354 411 353.7 411.2 353.4 411 353 411.2 352.6 411.9 352.3 411.1 352.1 410.9 352.2 410.3 352.3 410.2 352.1 409.7 352.2 409.4 352 408.6 352 408.2 352.4 407.9 352.9 408 353.2 407.5 353.2 407.3 353.7 406.9 353.8 406.6 353.5 406.1 353.6 405.8 353.3 406.1 352.9 406.3 352.1 405.9 351.4 405.9 351 406.1 350.6 405.7 350.4 405.7 350.1 405.9 349.9 406 349.6 405.4 349.3 405.6 348.8 405 348.4 404.9 348.7 404.4 348.7 403.9 348.3 403.4 348.8 403.2 349.2 402.6 349.6 402.2 349.7 402.3 350.7 401.4 351 400.9 350.4 400.7 349.7 401 349 401.1 348.3 402.2 347.6 402.1 346.9 402.4 346.6 402.9 345.9 403.1 345.9 403.8 345.2 404.2 344.1 404.1 343.6 404.3 343.1 403.9 342.7 403.9 341.8 404.8 341.5 405.2 341.2 405 340.3 405.5 340.2 405.3 339.9 404.5 340 404.4 339.7 404.1 339.7 403.6 340.1 403.6 340.3 403.2 340.2 402.9 339.7 402.5 339.3 402.9 338.2 403.2 338.1 403 337.8 403.2 337.6 403 337 403.2 336.6 403.1 336.3 403.3 336.2 403.2 335.6 402.7 335.8 402.4 335.6 402.4 335.3 401.3 335.4 400.4 335.1 400.4 334.8 400 334.6 399.7 334.7 399.8 335.2 399.6 335.3 399.8 335.7 398.7 336.1 398 336.2 397.7 336 397.8 335.5 397.6 335.7 397.1 335.5 396.8 335.6 396.4 335.3 396.2 335.8 395.9 336 395.8 336.5 395.4 337.3 395.2 337.2 394.8 337.5 394.2 338.2 393.8 339.5 393.1 339.7 393 339.2 392.3 338.7 392.2 339 391.5 339.2 391.1 338.8 391.4 337.9 391.4 337.5 390.7 337.5 390.1 337.3 389.5 338 389.4 338.4 389.1 339.2 388.6 339.1 388.3 339.6 388.6 339.8 388.8 340.5 388.7 340.9 388.3 341.1 388.2 340.8 387.4 340.9 387.3 340.5 387.4 340 387.6 340.1 387.8 339.7 387 339.4 386.8 339.1 386.3 339.4 386.1 339.4 385.6 339.7ZM341.1 352.8 340.9 352.9 341 352.9ZM383.6 395.6 383.9 395.5 384.2 395.3 384.1 395 383.6 395.1 383.6 395.4Z","460000":"M395 406 394.3 406.4 393.8 406.6 393.5 406.5 392.8 406.5 392.3 406.6 391.9 406.5 391.3 406.7 390.8 406.3 390.2 406.4 389.4 406.7 388.8 407.2 388.5 408 387.6 407.8 386.9 407.8 386.4 407.6 386 407.9 385.9 408.2 385.7 408.3 384.9 409.1 385.1 409.7 384.8 410.1 384.3 410.2 383.8 411 383.2 411.4 382.6 412.1 381.8 412.8 381.3 413 380.9 413.6 380.1 413.7 379.6 414.2 379.2 415 379.1 416.5 379.2 417.4 379.6 418 379.7 418.9 379.2 419.4 379.2 420.1 379.9 420.9 380.1 421.6 379.8 422.8 379.9 423.7 380.4 424.1 381.4 424.1 382.5 424.3 382.8 424.6 383.3 425.4 383.9 425.3 385.1 425.3 385.4 425.9 385.8 425.9 387 425.8 387.8 426.3 388.7 426.5 389 426.7 389.7 426.7 390.3 427 391.2 426.6 391.9 426.6 392.1 426.4 392.4 424.7 393.9 424.3 395 424.4 395.5 424.2 395.7 423.9 396 422.7 397 421.9 397.3 421.5 398.2 421.1 398.6 421.2 400 420.9 400 419.8 400.8 419.4 400.9 418.8 400.8 418.4 401 415.4 401.6 413.8 401.9 413.5 402.1 412.8 402.7 412.5 403.3 411.9 403.7 411.2 404 410.8 405 410.1 405.5 410 405.6 409.8 405.2 408.4 404.8 407.4 404.2 405.6 403.9 405.5 403.2 405.7 402.5 405.5 402.2 405.2 401.8 405.1 401.5 404.3 401.1 404.2 400.8 404.5 399.8 404.8 399.5 405.2 399.1 405.2 398 404.9 397.2 405 396.9 405.6 396.4 405.4 395.4 405.5ZM426.4 410.1 426.9 409.9 427 409.7 426.8 409.4 426.4 409.5 426.3 409.8ZM435.8 412.7 436.3 412.8 436.7 412.5 436.7 412 436.2 411.8 435.5 412.1 435.4 412.3ZM406.8 406.5 406.8 406.5Z","500000":"M353.6 312 353.9 311.5 354.6 312 354.9 311.8 354.5 311.3 354.7 311.3 354.8 310.5 355.1 310.3 354.7 309.6 354.4 309.4 354.3 308.7 354.5 308.5 355.4 309.4 355.4 309.8 355.6 310.1 355.9 310.1 355.9 310.4 356.3 310.6 355.9 310.6 356.1 310.9 355.8 311.2 355.9 311.7 355.5 312 355.4 312.5 356.1 312.3 356.8 312.5 356.9 312.8 357.2 312.6 357 312.1 357.1 311.7 357.5 311.6 357.3 311.1 357.6 310.8 357.8 311.2 358 310.9 358.4 310.8 358.6 310 358.4 310.1 357.9 309.4 358.1 309.1 358.4 309.1 358.9 308.7 359.2 309.2 359.5 309.1 359.5 308.2 359.8 308.1 359.8 307.9 361 307.8 361.6 308 361.5 308.3 361.9 308.4 361.7 308.6 361.8 309.1 362.1 309.2 362.2 308.9 362.8 308.6 362.9 308.2 363.4 308.2 363.6 307.5 363.9 307.1 363.6 306.9 363.5 306.5 363.1 306.4 363.4 306 363.2 305.4 363.6 305.4 363.7 305 363.5 304.9 363.5 304.4 363.8 304.1 364.3 304.5 365.1 303.9 365.3 304.7 365.4 304.5 366 304.6 366.4 304.8 366.8 304.1 367.4 304.8 367.2 305.8 367.6 306 367.5 306.5 368.1 306.8 368.2 306.3 368.4 306.2 368.6 306 369.6 305.8 370 305.3 370.8 305.7 371.2 305.4 371.8 305.8 372 305.2 372.3 305.3 372.2 305.7 372.5 306.6 372.7 306.8 372.8 307.4 372.8 307.8 372.8 308.3 373.2 308.4 373.2 308.8 372.8 309.2 372.7 309.8 373.7 310.3 374.4 310.4 374.4 310.3 375.1 310 375.7 310.4 375.4 310.8 375.5 311.3 375.1 311.4 375.3 312.2 375.5 312.5 375.5 312.8 375.2 313.1 375.2 313.6 375.6 313.8 376.1 313.6 376 313.4 376.4 312.9 376.3 312.6 375.8 312.3 375.9 312 376.4 312 376.4 311.7 376.8 312.3 377.2 312.6 377 313 377.2 313.1 377 313.9 376.7 314.2 376.8 314.8 377.2 315 377.6 314.6 378 315.1 378.4 314.9 378.7 314.9 378.7 315.2 379.5 315.5 379.7 314.8 380.3 315.2 380.4 315 380.2 314.5 380.5 314.1 380.8 313.3 380.8 312.5 381.2 311.9 381.6 311.8 382 311.6 381.9 311.1 382.4 310.6 382.2 310.1 381.7 310.3 381.5 310.2 381.2 310.4 381.1 310 381.9 309.6 381.7 309.4 382.1 309 382.1 308.7 381.5 308.4 381.6 308.1 381.4 307.2 381.6 306.4 381.9 306 381.9 305.7 382.1 305.4 382.1 305.1 381.4 304.9 381.3 304.5 381.1 304.2 380.6 303.8 380.3 304 380 303.5 380.3 302.8 380 302.6 380 301.8 379.5 301.4 379.2 301.9 378.9 301.8 378.7 302.2 378.1 302.3 378.2 301.5 378.2 301 377.7 301 377.5 300.7 377.7 300.3 377.6 299.9 378 299.5 377.8 299.1 377.5 299.2 377.7 298.9 377.3 298.5 376.7 298.8 376.8 298.5 376.7 298.2 376.4 298.7 375.8 298.2 375.6 297.6 375.6 297 375.4 296.4 374.8 296.3 374.4 296.8 374.1 297.4 374.4 297.6 373.9 297.9 374 298.1 373.5 297.7 373.3 297.7 373.3 297.3 373.1 297.4 373.1 296.9 372.6 296.6 373.2 296.2 373.5 296.3 374 296.1 374 295.5 374.1 295 374.1 294.2 373.9 294.1 374.2 293.6 374.4 293 374.2 292.9 374.5 291.8 374.1 291.7 373.9 291.3 373.7 291.2 373.3 290.7 373 290.8 372.7 290.5 373 290.1 372.8 289.8 372.9 289.2 373.3 289.3 373.7 289.1 374.1 289.2 374.3 289.4 375 288.6 374.9 288.1 375.4 288 375.5 288.5 375.9 289.1 376.4 288.8 376.5 289.1 376.8 288.9 377.3 288.2 378 287.5 378.4 287.5 378.7 287.1 379 287.3 379.4 287.2 379.3 287.6 379.3 287.9 379.3 288 379.3 288.1 379.7 288.6 380.2 288.3 380.7 287.9 381.2 287.3 381.3 287.7 381.8 288.2 381.6 288.5 381.8 288.9 382.3 288.1 382.5 287.6 383.4 286.8 383.5 287.1 383.8 287 383.9 286.5 384.2 286.3 384.6 285.9 384.5 285.7 384.9 285.4 385.6 284.6 386.1 284.4 386.7 284 387.2 284.2 387.8 284.1 387.9 284.7 388.2 285 388.5 285 389.1 283.7 389.1 283.2 389.3 282.9 389 282.9 388.9 282.4 388.8 282.4 388.7 281.7 389 281.4 389.3 281.3 389.4 280.9 389.2 280.7 388.9 279.5 389 279.1 388.5 278.1 387.9 278.1 387.7 277.8 387.2 277.4 386.8 277.5 387.1 277 386.3 276.9 385.8 276.5 384.8 276.7 384.9 276.1 385.1 276 384.8 275.7 384.7 274.9 384.2 274.7 383.7 274.9 383.3 274.7 383 274.7 382.5 274.9 382 274.8 381.4 275 380.5 274.9 380.5 274.6 380.2 274.5 380.4 274.3 380.4 274 379.6 273.8 379.5 273.4 378.9 273 378.5 272.6 377.6 272.1 376.8 272 376.1 271.4 375.7 271.3 375.3 271 375.1 270.7 374.6 270.8 373.7 270 373.3 270 373 269.7 372.7 269.9 372 269.8 371.7 270.1 371.8 270.3 372 270.4 372.5 271 372.3 271.3 371.8 271.2 371.5 271.3 371.7 271.6 371.4 271.8 371.8 272.2 371.6 272.4 371.2 272.1 370.7 272.5 371.6 273.6 372 273.7 372 274 372.4 274.2 372.6 274.1 372.7 274.5 373.4 274.8 373.1 275 373.3 275.5 373.6 275.8 373.3 275.8 372.8 276.2 372.6 276.2 372.1 276.7 372.1 277.2 371.7 277.3 371.7 277.6 370.9 277.8 370.7 277.7 370.3 277.9 370.3 278.2 370.6 278.2 370.5 278.8 370 279.3 370.3 279.7 369.4 280.5 368.9 280.7 368.9 281.1 369.3 280.9 369.4 281.2 368.8 282.2 368.7 282.3 368.9 282.8 369.2 282.9 368.7 283.3 368.5 283.7 368.1 283.7 368.2 284.5 368.6 284.6 368.3 284.9 367.3 286 366.7 285.7 366.5 285.7 366.4 285.2 366.2 284.9 365.8 285.1 365.3 285.7 364.7 285.4 364.1 285.3 363.8 285.5 363.9 285.9 363.5 286.3 363.2 286.7 363.6 287.1 363.8 287.5 364.2 287.7 363.9 288.3 363.3 288.9 363.5 289 363.2 289.2 362.8 289.8 362.5 290.7 362.1 291.3 361.8 292.1 361.4 292.7 360.3 294.1 360.1 294.1 360.2 294.4 359.9 294.7 359.6 294.8 359.2 294.2 359.1 294.2 358.8 294.8 358.5 294.9 358 294.8 357.8 294.6 357.7 294.9 357.3 295 356.8 294.9 356.7 294.6 356.5 294.4 356.5 294 356.2 293.8 356.2 293.5 355.8 293.1 355.6 292.6 355.9 292.4 355.6 291.9 355.1 291.7 354.9 291.9 354.5 291.9 353.9 291.8 353.8 292.4 353.6 292.5 353.1 292.5 352.9 292.7 352.7 292.6 352.6 293 352.3 292.9 352.2 293.1 352 293.2 351.4 292.7 351.3 291.9 351 291.6 351 291.9 350.4 291.5 350 291.1 349.2 291.1 348.7 290.7 348.2 290.7 348 290.4 347.7 290.5 347.4 291 347.4 291.4 347 291.7 347 292.5 346.6 292.5 346.1 292.2 346.1 292.7 346.5 293 346.3 293.2 345.5 293.3 345.4 293.3 345.3 293.6 345.9 293.5 345.6 293.9 345.7 293.9 345.7 294 346.3 294.2 346.3 294.5 346.6 294.6 346.7 294.9 347 294.9 347.4 295.1 347.1 295.6 347.2 295.8 346.9 296.2 347 296.6 347.2 296.6 346.9 297.2 346 297.2 345.7 297.4 345.7 298.3 345.2 298.7 344.8 298.6 344.7 299.1 344.2 298.9 343.8 299.6 343.5 299.7 343.3 300 343 300.3 343.1 300.7 343.4 301.5 343.4 301.7 343.9 301.6 344 301.8 343.7 302 344.3 302 344.4 302.2 344.2 302.7 344.2 303.2 344.6 303.1 344.6 303.5 345.1 303.5 345.2 303.7 345.5 303.6 346.3 303.5 346.4 303.9 346.9 303.5 347 304.2 347 304.7 347.2 305.2 347.4 305.2 347.2 305.5 347.5 305.9 347.3 306.3 347.6 306.6 347.5 306.8 347.9 307.2 347.9 307.4 348.2 307.3 348.4 307.5 349 307.6 349.6 307.1 349.9 307 350.3 307.2 350.4 307.8 350.6 307.6 350.9 307.8 351.3 307.8 351.6 307.6 351.9 307.8 352.5 308.4 352.3 308.7 352.5 309.2 352.6 309.6 352.9 310 352.9 310.6 353.3 311.4 353.2 311.7ZM379.3 287.9 379.3 287.6 379.2 288 379.3 288ZM345.7 294 345.7 293.9 345.6 293.9ZM379.3 288 379.2 288 379.3 288.1ZM359.9 294.7 359.9 294.7Z","510000":"M302 326.4 302.1 326.7 301.8 327.5 301.9 327.6 301.6 328.4 302.6 328.9 302.5 329.2 302.9 329.2 302.9 329.8 303.3 329.8 303.9 330.1 304.2 330.6 303.8 331.3 304 331.5 304 331.9 304.5 331.7 304.7 331.8 304.6 331.3 304.8 331.2 305.3 331.4 304.7 332.3 304.9 332.5 304.7 332.8 304.7 333.2 304.1 333.2 304.1 333.4 304.3 334.1 304.6 334.5 305.1 334.4 305.3 334.8 305.7 335 306.4 335.7 306.4 336.1 306.6 336.2 306.4 336.5 306 336.7 305.8 337 306.3 337.6 306.9 337.4 307.3 337.7 307.7 338.3 308 338.4 307.9 338.9 308.3 339.3 308.3 339.7 308.5 339.7 308.9 339.1 309.2 339 309.5 339.3 310.1 339.2 310.7 339.5 311 339.5 311.5 339.1 311.7 338.6 312.4 338.2 312.4 337.9 313.5 337.6 313.9 337 314.4 337 315.5 336.6 315.7 336.3 316.3 336.6 316.4 337 316 337.6 316.6 337.9 317.1 338.1 317.4 337.4 317.9 337.1 318.4 337 318.8 336.4 319 336.7 319.8 336.7 320 336.3 320 335.8 320 335.1 320.4 335 320.6 334.7 320.6 334.2 320.5 334.2 320.4 333 320.2 332.8 320.2 332.5 320 331.8 320.1 331.8 319.8 331 319.7 331 319.1 330.2 319.2 329.2 318.9 328.9 319.4 327.7 319.3 326.6 319.1 326.3 319.1 325.8 319.3 325.6 319.7 324.6 320.2 325.1 320.8 324.6 321.1 324.7 321.7 324.5 321.7 324.1 322.2 323.3 322.6 322.8 323.2 322.9 323.2 322.1 323.8 321.6 324 321.3 324.2 321.3 324.9 320.5 325.2 320.3 325.4 319.8 325.4 319 325.9 318.2 325.5 318.4 325.2 317.6 325 317.7 324.7 317.5 325.1 316.6 325.7 316.1 326.1 315.4 326.8 315.1 327.3 315.4 327.4 315.8 327.7 315.3 328.1 315.4 328.6 314.8 329.1 314.4 328.9 314 328.9 313.7 328.6 313 328.7 312.8 328.2 312.1 328.4 311.6 328.8 311.4 328.7 311.2 328.9 310.5 329.2 311 329.5 310.9 329.9 311.2 330.9 310.9 331.3 311.2 331.5 310.9 332 310.8 332.6 310.9 332.8 310.6 333.1 310.9 333.4 311.1 334 310.7 334.5 311 334.4 311.3 334 311.3 333.8 311.8 333.5 311.9 332.9 312 333 312.4 332.8 313.5 333.1 314.2 333.4 314.6 333.7 314.3 334.1 314.3 334.2 314.8 334.4 315 334.7 315 334.8 315.3 334.7 315.7 334.3 315.8 334.3 316.1 334.7 316.2 334.7 316.8 334.2 317 334 317.5 333.3 317.5 333.3 317.7 333.8 317.9 334.2 318.6 334.7 318.9 335.3 319.5 335.4 319.3 335.9 319.9 336.3 319.7 336.5 319.8 336.9 319.4 337.6 319.2 337.8 319.4 338.1 319.2 338.6 319.2 339 319.1 339.3 318.8 339.2 318.5 339.9 317.9 339.9 317.4 340.1 317.4 340.7 317 341.3 317.3 341.8 317.3 342 317.5 341.8 317.9 342 318.1 342.3 318.2 342.6 318 342.8 318.1 342.9 318.8 342.4 319.3 342.7 320 343.2 320.2 342.8 320.4 343 320.7 343 321.3 343.2 321.4 343.6 320.9 344.5 320.6 345.1 320.7 345.7 321.3 346.1 321.3 346.3 321.9 346.7 321.7 347.2 321.7 347.3 321.4 347.7 321.3 348.5 321.4 348.7 321.1 349.2 320.9 349.3 321.1 349.9 320.9 350.2 320.9 350.6 320.6 351.2 320.5 351.9 320.8 352.4 320.7 353 320.2 353.3 319.6 353.2 319.2 353 319.2 353 318.7 353.2 318.5 352.8 317.9 352.4 317.9 352.6 317.3 352 316.5 351.4 316.2 350.9 316.2 349.7 316.8 349.4 316.4 348.9 316.7 348.6 316.2 348.9 315.4 348.5 315.2 348.2 314.6 347.9 314.3 347.6 314.6 347.4 314.6 347.3 315 346.9 314.8 346.4 314.4 346.5 314 346.4 313.2 346.1 313.1 346.2 312.2 346.8 312 346.9 311.4 347.1 311.4 347.4 311.1 347.5 311.4 347.8 311.1 348 311.3 348.8 311.3 348.8 310.4 349.3 310.3 349.6 309.4 349.9 309.6 350.2 310.2 350.7 310.3 350.9 310.8 351.4 310.7 351.6 310.9 351.7 311.3 352.4 311.9 352.8 311.9 352.9 312.3 353.3 312.6 353.6 312.6 353.6 312 353.2 311.7 353.3 311.4 352.9 310.6 352.9 310 352.6 309.6 352.5 309.2 352.3 308.7 352.5 308.4 351.9 307.8 351.6 307.6 351.3 307.8 350.9 307.8 350.6 307.6 350.4 307.8 350.3 307.2 349.9 307 349.6 307.1 349 307.6 348.4 307.5 348.2 307.3 347.9 307.4 347.9 307.2 347.5 306.8 347.6 306.6 347.3 306.3 347.5 305.9 347.2 305.5 347.4 305.2 347.2 305.2 347 304.7 347 304.2 346.9 303.5 346.4 303.9 346.3 303.5 345.5 303.6 345.2 303.7 345.1 303.5 344.6 303.5 344.6 303.1 344.2 303.2 344.2 302.7 344.4 302.2 344.3 302 343.7 302 344 301.8 343.9 301.6 343.4 301.7 343.4 301.5 343.1 300.7 343 300.3 343.3 300 343.5 299.7 343.8 299.6 344.2 298.9 344.7 299.1 344.8 298.6 345.2 298.7 345.7 298.3 345.7 297.4 346 297.2 346.9 297.2 347.2 296.6 347 296.6 346.9 296.2 347.2 295.8 347.1 295.6 347.4 295.1 347 294.9 346.7 294.9 346.6 294.6 346.3 294.5 346.3 294.2 345.7 294 345.6 293.9 345.9 293.5 345.3 293.6 345.4 293.3 345.5 293.2 345.5 293.3 346.3 293.2 346.5 293 346.1 292.7 346.1 292.2 346.6 292.5 347 292.5 347 291.7 347.4 291.4 347.4 291 347.7 290.5 348 290.4 348.2 290.7 348.7 290.7 349.2 291.1 350 291.1 350.4 291.5 351 291.9 351 291.6 351.3 291.9 351.4 292.7 352 293.2 352.2 293.1 352.2 293 352.2 292.9 352.3 292.9 352.6 293 352.7 292.6 352.9 292.7 353.1 292.5 353.6 292.5 353.8 292.4 353.9 291.8 354.5 291.9 354.9 291.9 355.1 291.7 355.6 291.9 355.9 292.4 355.6 292.6 355.8 293.1 356.2 293.5 356.2 293.8 356.5 294 356.5 294.4 356.7 294.6 356.8 294.9 357.3 295 357.7 294.9 357.8 294.6 358 294.8 358.5 294.9 358.8 294.8 359.1 294.2 359.2 294.2 359.6 294.8 359.9 294.7 360.2 294.4 360.1 294.1 360.3 294.1 361.4 292.7 361.8 292.1 362.1 291.3 362.5 290.7 362.8 289.8 363.2 289.2 363.5 289 363.3 288.9 363.9 288.3 364.2 287.7 363.8 287.5 363.6 287.1 363.2 286.7 363.5 286.3 363.9 285.9 363.8 285.5 364.1 285.3 364.7 285.4 365.3 285.7 365.8 285.1 366.2 284.9 366.4 285.2 366.5 285.7 366.7 285.7 367.3 286 368.3 284.9 368.6 284.6 368.2 284.5 368.1 283.7 368.5 283.7 368.7 283.3 369.2 282.9 368.9 282.8 368.7 282.3 368.8 282.2 369.4 281.2 369.3 280.9 368.9 281.1 368.9 280.7 369.4 280.5 370.3 279.7 370 279.3 370.5 278.8 370.6 278.2 370.3 278.2 370.3 277.9 370.7 277.7 370.9 277.8 371.7 277.6 371.7 277.3 372.1 277.2 372.1 276.7 372.6 276.2 372.8 276.2 373.3 275.8 373.6 275.8 373.3 275.5 373.1 275 373.4 274.8 372.7 274.5 372.6 274.1 372.4 274.2 372 274 372 273.7 371.6 273.6 370.7 272.5 371.2 272.1 371.6 272.4 371.8 272.2 371.4 271.8 371.7 271.6 371.5 271.3 371.8 271.2 372.3 271.3 372.5 271 372 270.4 371.8 270.3 371.7 270.1 372 269.8 372.7 269.9 373 269.7 373 269.2 372.6 268.9 372.1 269.1 371.9 269 371.1 269.4 370.5 268.9 369.9 269.6 369.7 269.4 369.6 269.6 369 269.5 368.4 269.7 368.5 270.1 368.1 270.5 367.5 269.9 367.2 269.7 367 269.9 366.4 269.4 365.9 268.4 365.4 268.4 365.2 267.7 364.9 267.5 364.4 267.6 363.7 267.9 363.4 267.4 363.1 267.5 363.1 267.1 362.9 267 362.9 266.2 362.3 266.1 362.1 266.5 361.7 266.7 361.5 267.1 361.3 267.7 360.8 267.4 360.6 267 360 266.9 359.5 266.2 359.8 265.5 359.7 265 359.3 264.5 359.4 264.3 358.9 264.1 357.9 264.4 357.8 264.2 357.4 264.1 357.1 264.4 356.8 264.3 356.7 264 356.3 264 355.7 264.5 355.3 264.7 354.9 264.6 354.3 264.8 354.1 265.1 353.6 264.9 353.4 265.4 353.1 265.3 352.7 264.8 352.2 264.7 351.9 264.8 351.8 264.6 351.1 264.5 350.6 264.3 350.1 263.9 350.1 263.8 350.3 263.1 350.1 263.1 349.8 262.6 349.5 263.1 349.1 262.8 348.8 263.1 348.4 263 348 263.2 347.8 263.1 347.8 263.7 347.4 264 347.3 263.8 346.8 263.9 346.4 264.3 345.7 264.6 345.6 264.2 345.4 264.3 345.3 263.5 345.1 263.5 345 262.9 344.7 262.6 344.8 262.1 344.5 261.9 344 262 343.9 262.4 343.7 262.6 343.8 262.9 344.1 263.6 344.4 263.8 344.3 264.2 343.6 264.4 343.4 264.8 342.9 265.1 342.6 265.1 342.2 265 342.1 265.3 341.8 265.5 341.2 265.8 340.9 265.3 340.4 265.1 339.4 265.6 339 265.7 338.7 265.1 338.5 265 338.2 265.2 337.7 265.3 337.3 264.9 336.8 265 336.3 264.6 336.2 264.3 335.7 264.2 335.6 264 335.1 264 334.2 263.2 333.6 263 333.4 262.2 333.5 261.8 334 261.8 334.4 261.7 334.4 261.2 334.8 261 334.5 260.7 334 260.7 334.4 259.9 334.1 259.3 333.9 258.6 333.9 258.1 333.7 257.6 334 257.5 334.5 257.7 334.8 257.4 334.3 257.2 333.6 257.3 333.4 256.7 332.9 256.5 332.9 256 332.6 255.7 332.3 254.9 332.5 254.3 331.9 253.5 331.4 253.3 330.7 253.4 329.7 253.3 328.9 253.5 328.1 253.1 327.9 253.2 327.7 253 327.2 252.9 326.9 253.1 326.8 253.4 326.5 253.3 326.8 252.8 326.5 251.8 326 251.9 325.7 252.4 325 252.5 324.3 252.2 324.4 251.8 324.1 251.7 323.9 251.9 323.3 251.8 323.2 251.6 323.4 250.7 323.3 250.4 323 250.3 322.9 250.1 323.2 249.6 323.2 249.1 322.9 249.2 323 248.8 323.5 248.7 322.9 248.3 323 247.7 322.8 247.5 322.3 247.3 321.9 247.4 321.6 247.2 321.7 246.6 321.4 246.2 321.1 245.9 320.6 246.1 320.6 246.4 320 246.4 319.8 246.8 319.4 246.8 319.1 247.2 318.8 247.3 318.7 247.6 318.2 247.8 318.7 248.2 318.6 248.5 318.3 248.3 317.4 248.4 317 248.6 316.7 248.4 316.4 249 316.2 249.7 315.8 249.7 315.5 249.5 315.3 249.6 314.9 249.5 314.7 249.8 314.2 249.5 313.9 249.7 314.9 251 315 251.4 314.8 251.8 315.3 251.9 315.5 252.2 315.2 252.6 315.7 252.5 315.4 253.2 315.7 253.9 316.6 254.3 316.9 254.6 316.6 254.8 316.7 255.1 316.7 255.7 316.6 255.6 316.1 256.2 315.8 256.1 315.3 256.3 315.2 256.1 314.8 256.1 314.4 256.8 314.2 256.9 314.4 258 314.2 258.2 313.9 258 313.7 257.6 313.5 257.5 313.2 258.2 313.2 258.4 312.9 258.6 312.3 258.4 311.8 258.6 311.6 259 311.3 259.1 311.1 259.5 310.7 259.3 310.9 258.6 310.8 258.2 310.3 257.8 310.3 257.6 311.3 257.1 311.4 256.3 311.7 255.8 312 255.7 311.6 255.2 311.6 254.5 311.4 254.1 311.1 253.8 310.9 254.3 310.5 254.3 310.4 254.5 310.4 254.6 310.3 255.5 309.6 255.7 309.3 256.2 309.2 256.9 309.4 257.2 310 257.5 309.7 258.2 309.2 258.8 309.2 259.1 308.9 259.5 308.3 258.7 307.9 258.4 307.6 258 306.9 258 306.7 258.2 306.7 258.7 306.6 258.8 305.9 257.5 305.2 257.6 304.8 257.4 304.6 257.8 304.3 257.9 304.2 258.2 304.6 259.3 304.4 259.5 304.4 259.8 304.8 260 304.6 260.4 304.7 260.7 304.2 260.6 304.3 261 304.1 261.5 304.6 261.7 305 262.1 305.2 262.5 305 263.6 304.3 264.3 304 264.4 303.6 264.1 303.2 264.3 302.8 264.7 302.5 264.7 302.2 264.9 301.8 264.6 301.3 264.4 300.7 264.4 300 264 300.2 264.3 300.2 264.7 299.8 264.5 299.7 264.7 299.6 265.5 299.5 265.7 299.1 265.3 298.6 265.1 298.4 264.4 298 263.7 297.8 263.7 297.5 263.2 297.1 263.6 297.3 262.9 296.8 263.3 296 263 295.7 263.6 295.7 264.1 295.5 264.6 295.3 264.3 294.6 264.1 294.4 263.8 294.9 263.2 294.7 262.3 294.8 261.9 294.3 261.2 294 261.2 294.1 260.8 293.3 260.6 293.3 260.1 292.7 259.4 292.6 260 292.3 260.6 291.9 260.6 291.8 260.4 291.5 260.7 291.8 261.2 291.5 261.9 291.4 262.5 291 262.9 290.8 262.5 290.3 262.4 290.3 262.2 289.8 262.2 289.6 261.6 288.6 261.3 287.9 260.8 287.7 261 286.9 261 286.7 260.5 286.7 259.8 286.5 259.7 286.3 259.2 285.7 259 285.4 258.6 284.8 258.4 284.7 258.6 284.3 258.3 284.3 258.1 283.9 258.1 283.3 257.7 282.8 256.9 282.9 256.3 282.5 256.2 282.7 255.1 282.4 254.7 282.5 253.9 282.3 253.6 281.9 253.3 281.6 253 281.7 252.5 281.5 252.3 281.4 252 281.8 251.9 281.4 251.5 281.2 250.9 280.8 250.7 280.6 250.4 280.4 250.4 280.4 250.1 280.2 249.5 279.9 249.5 279.7 249.2 279.9 248.7 279.8 248.2 280.1 247.9 280 247.4 279.7 247.1 279.8 246.7 279.3 246.6 278.5 246.7 278 246.6 277.6 246.3 277 246.1 276.4 246.1 275.8 245.3 275.3 245 274.5 245 274.4 245.1 274.3 245.2 274 245.5 273.1 245.8 273.4 246.8 272.9 247.2 272.9 247.7 272.6 248.1 272.3 248 271.6 248.2 271.4 248.1 271 248.4 270.4 248.3 270.4 248.8 270.2 248.8 270.2 249.1 270.4 249.4 270.6 249.9 270.5 250.2 270.6 250.7 270.4 251.6 270.7 251.9 271.3 252 271.2 252.6 271.5 253.3 272.2 253.4 272.6 253.7 273.3 254 272.5 254.8 272 254.8 271.8 255.6 271.2 256.2 270.6 256.6 270.7 257 270.6 257.3 270.9 257.4 271 258.1 270.6 258.4 270.8 258.7 270 258.8 269.4 258.9 269.1 259.6 269.4 259.7 269.5 260.4 269.4 261 269.7 261.7 269.7 261.8 270.2 262.5 270.6 262.7 270.7 262.9 271.3 263 271.3 263.3 272.1 264 272.4 264.1 273 264.2 273 264.4 273.6 264.5 273.7 264.6 274.3 264.7 275.5 265.6 275.8 265.9 275.9 265.8 276.8 266.5 276.6 266.8 276.8 267.4 276.7 267.7 277 268.1 277.4 269.1 277.9 269.5 278.3 270 278.2 270.2 278.5 270.5 278.4 271.4 278.1 271.7 278.3 272.2 278.2 272.4 278.6 272.8 279 273.4 279.1 273.8 279.3 273.8 279.4 274.5 279.9 275.3 280.2 275.5 280.6 276 280.8 276.3 282 277.3 281.9 277.4 282.3 277.9 281.5 278.7 281.5 279 281.1 279.3 280.4 278.3 280 278.2 279.7 278.6 279.6 279.1 279.7 279.5 279.5 279.8 280.2 280.3 280.5 280.8 280.5 281.2 280.7 281.6 281 281.8 281.3 282.2 281.2 282.7 280.9 283.2 281.1 283.5 281.6 283.9 282.1 284.7 282.6 284.9 282.6 285.3 282 285.6 282.1 286.7 282.3 286.8 282.1 287.1 282.1 287.7 282.4 288.5 282.3 289.8 282.5 290.4 282.3 290.7 282.5 291.2 282.4 291.5 282.4 291.9 282.9 292.8 282.8 293 282.9 294.1 283 294.5 282.6 295.4 282.5 296 282.1 297.3 282.3 298.1 282.6 298.6 282.5 299.1 282.7 300.2 282.6 300.3 282.7 301.4 283 302.3 283 302.5 282.9 303.2 283 303.9 282.9 304.2 283 305.6 282.9 306.3 282.7 306.8 282.7 307.7 282.9 308.1 282.8 308.5 282.9 309.1 283.3 309.8 283.1 310 283.3 310.8 283.2 311.4 283 311.6 283.3 312.3 283.5 312.5 283.6 312.9 284.1 313.2 284.2 313.9 284.9 314.5 285.3 313.2 285.1 312.9 285.6 312 285.3 311.5 285.5 311.4 285.3 311 285.4 310.4 286 310.4 286 310 286.4 309.6 286.8 309.6 286.7 308.9 286.9 308.6 287.6 308.3 287.5 307.8 287.7 307.4 288.2 307.5 288.6 307.1 288.6 308.1 288.9 308.8 289.3 308.8 289.7 309.3 289.6 309.7 290 309.6 290 309.9 290.4 310 291.1 310.9 291.1 311.4 291.9 312.1 291.7 312.7 292.4 313 292.8 313.3 292.5 313.7 292.9 314.1 292.5 314.6 292 314.6 291.9 314.8 291.6 314.7 291.3 314.8 291.2 315.2 291.5 315.8 291.8 316.6 292.1 316.7 292.8 317.7 292.5 318 292.9 318.3 293.9 318.6 293.8 318.9 293.6 319.2 293.8 319.4 293.8 320.1 294 320.2 294.2 319.8 294.9 319.1 295.2 318.6 295.8 318.8 295.8 319 296.2 319.3 296.8 318.7 297.1 318.1 297.6 318 297.9 318.8 297.8 319.4 298.2 319.8 298.4 320.1 298.4 320.7 299.1 321 298.9 321.6 299.1 321.5 299.6 322.7 299.5 323.4 299.9 323.3 300 323.8 300.6 324.9 300.7 325.6 300.8 326.1 301.1 326.4 301.6 326.3ZM352.3 292.9 352.2 292.9 352.2 293 352.2 293.1ZM359.1 294.2 359.2 294.2ZM345.5 293.3 345.5 293.2 345.4 293.3Z","520000":"M382 311.6 381.6 311.8 381.2 311.9 380.8 312.5 380.8 313.3 380.5 314.1 380.2 314.5 380.4 315 380.3 315.2 379.7 314.8 379.5 315.5 378.7 315.2 378.7 314.9 378.4 314.9 378 315.1 377.6 314.6 377.2 315 376.8 314.8 376.7 314.2 377 313.9 377.2 313.1 377 313 377.2 312.6 376.8 312.3 376.4 311.7 376.4 312 375.9 312 375.8 312.3 376.3 312.6 376.4 312.9 376 313.4 376.1 313.6 375.6 313.8 375.2 313.6 375.2 313.1 375.5 312.8 375.5 312.5 375.3 312.2 375.1 311.4 375.5 311.3 375.4 310.8 375.7 310.4 375.1 310 374.4 310.3 374.4 310.4 373.7 310.3 372.7 309.8 372.8 309.2 373.2 308.8 373.2 308.4 372.8 308.3 372.8 307.8 372.8 307.4 372.7 306.8 372.5 306.6 372.2 305.7 372.3 305.3 372 305.2 371.8 305.8 371.2 305.4 370.8 305.7 370 305.3 369.6 305.8 368.6 306 368.4 306.2 368.2 306.3 368.1 306.8 367.5 306.5 367.6 306 367.2 305.8 367.4 304.8 366.8 304.1 366.4 304.8 366 304.6 365.4 304.5 365.3 304.7 365.1 303.9 364.3 304.5 363.8 304.1 363.5 304.4 363.5 304.9 363.7 305 363.6 305.4 363.2 305.4 363.4 306 363.1 306.4 363.5 306.5 363.6 306.9 363.9 307.1 363.6 307.5 363.4 308.2 362.9 308.2 362.8 308.6 362.2 308.9 362.1 309.2 361.8 309.1 361.7 308.6 361.9 308.4 361.5 308.3 361.6 308 361 307.8 359.8 307.9 359.8 308.1 359.5 308.2 359.5 309.1 359.2 309.2 358.9 308.7 358.4 309.1 358.1 309.1 357.9 309.4 358.4 310.1 358.6 310 358.4 310.8 358 310.9 357.8 311.2 357.6 310.8 357.3 311.1 357.5 311.6 357.1 311.7 357 312.1 357.2 312.6 356.9 312.8 356.8 312.5 356.1 312.3 355.4 312.5 355.5 312 355.9 311.7 355.8 311.2 356.1 310.9 355.9 310.6 356.3 310.6 355.9 310.4 355.9 310.1 355.6 310.1 355.4 309.8 355.4 309.4 354.5 308.5 354.3 308.7 354.4 309.4 354.7 309.6 355.1 310.3 354.8 310.5 354.7 311.3 354.5 311.3 354.9 311.8 354.6 312 353.9 311.5 353.6 312 353.6 312.6 353.3 312.6 352.9 312.3 352.8 311.9 352.4 311.9 351.7 311.3 351.6 310.9 351.4 310.7 350.9 310.8 350.7 310.3 350.2 310.2 349.9 309.6 349.6 309.4 349.3 310.3 348.8 310.4 348.8 311.3 348 311.3 347.8 311.1 347.5 311.4 347.4 311.1 347.1 311.4 346.9 311.4 346.8 312 346.2 312.2 346.1 313.1 346.4 313.2 346.5 314 346.4 314.4 346.9 314.8 347.3 315 347.4 314.6 347.6 314.6 347.9 314.3 348.2 314.6 348.5 315.2 348.9 315.4 348.6 316.2 348.9 316.7 349.4 316.4 349.7 316.8 350.9 316.2 351.4 316.2 352 316.5 352.6 317.3 352.4 317.9 352.8 317.9 353.2 318.5 353 318.7 353 319.2 353.2 319.2 353.3 319.6 353 320.2 352.4 320.7 351.9 320.8 351.2 320.5 350.6 320.6 350.2 320.9 349.9 320.9 349.3 321.1 349.2 320.9 348.7 321.1 348.5 321.4 347.7 321.3 347.3 321.4 347.2 321.7 346.7 321.7 346.3 321.9 346.1 321.3 345.7 321.3 345.1 320.7 344.5 320.6 343.6 320.9 343.2 321.4 343.1 322.3 343.1 322.5 342.7 322.8 342.4 323.2 342.7 323.6 342.4 323.9 342.4 324.5 341.9 325.3 342 325 341.3 324.7 340.8 324.7 340.2 325.1 339.3 325.7 338.8 326.1 338.7 326 338.7 325.7 338.4 325.4 337.9 325.8 337.7 325.5 336.3 325.9 335.9 325.7 335.6 325.7 335.1 324.7 334.8 324.7 333.8 324.1 333.3 324.8 333.1 325.2 332.7 325.6 332.7 326.1 332.3 326 331.9 326.4 331.3 325.5 331 325.6 330.4 325 330.4 324.5 329.8 324.5 329.5 324.3 329.3 325 329.2 325.4 329 325.6 328.9 326.2 328.2 326.3 328.2 326.5 327.7 327 327.2 327.9 326.5 328 326.4 328.2 326.7 328.3 326.8 328.6 326.3 328.4 326.2 328.6 326.4 328.9 326.4 329.2 326.9 328.7 327.2 328.8 327.5 329.1 327.7 329.7 327.9 329.9 327.8 330.4 327.9 330.8 327.4 331 327.2 331.7 327.4 332.2 327.9 332.5 327.7 332.8 327.6 333.6 327.7 334 328.3 334.4 328.3 334.7 328.8 334.9 329.6 334.8 330.2 334.9 330.8 334.9 330.8 334.2 331.3 333.5 331.7 333.4 332.3 333.7 332.8 333.7 332.9 333.5 333.3 333.8 333.7 333.7 334.1 332.9 334.4 332.7 334.8 333.4 334.7 333.9 335 334.2 335.7 334 335.9 334.3 335.8 334.8 336.1 334.8 336.5 335.3 336.4 335.6 336.8 335.8 336.8 336.2 337 336.4 336.7 336.9 336 337.1 335.5 337.8 335.6 338.1 335.3 338.8 335.4 339.4 335.1 339.9 334.7 339.7 334.8 340.6 334.5 341.5 334.2 341.7 334.5 342.2 334.3 342.5 334 343.4 333.8 343.7 333.3 343.4 333.1 344.7 333.4 345.2 333.9 345.2 334.3 345.5 334.4 346.1 334.2 346.3 334.4 346.6 334.5 346.4 334.9 346.4 335.3 346 335.6 346.1 335.5 347.4 335.7 347.4 336.2 347.9 336.5 347.9 336.5 348.6 337 348.6 337.4 348.9 338.3 349 338.4 349.3 338.2 349.4 338.3 350.1 338.1 350.1 337.6 349.6 337.3 349.8 337.4 350.1 337 350.6 336.9 351.1 336.3 351.3 336.9 351.4 337.2 352 336.7 352.4 336.4 353 335.9 353.4 335.4 354.1 335.5 354.7 335.3 355 336 355.2 336.3 355.8 337.1 355.9 337.4 356.3 337.8 355.8 338.5 355.6 338.8 355 339.1 354.7 340.5 354.4 340.4 354 340.5 353.4 340.9 352.9 341.1 352.8 341.5 352.4 341.7 352.4 341.9 352.1 342.3 352 342.7 352.3 342.9 352.8 343.5 352.8 343.9 352.6 344.5 352.7 344.8 353.4 345.2 353.8 345.2 354.1 346 354.2 346.3 354.2 346.4 354.4 347.3 354.5 348 355.1 348.6 355.3 349 355 349.8 355 350 355.5 350.6 356 350.8 355.5 351.5 355.1 351.9 354.6 352.1 354.6 352.4 353.6 352.3 353.2 351.8 352.4 352.3 352.4 352.5 352.1 352.9 352.2 353.4 352.2 353.7 352 354.8 351.6 354.9 351.5 355.6 351.2 355.9 350.9 356.3 350.9 356.8 350.3 356.9 350 357.3 349.8 357.7 350 358.1 349.7 358.3 349.9 359 349.7 359.3 349.7 359.5 349.2 359.8 349 360.2 349.1 360.6 348.7 360.6 347.8 360.3 347.7 360 346.8 360.4 346.8 360.6 346.2 361.1 346 361 345.5 362.3 345.2 362.4 344.9 362.7 344.9 362.7 345.4 363.1 345.6 363.8 346.5 363.5 346.8 363.6 347.2 364.1 347.3 364.2 347 364.7 347.2 364.6 347.8 364.8 348.4 365.3 348.3 365.4 348.5 365.3 349.2 365.7 349.3 366.3 348.7 366.5 348.8 366.9 348.1 367.1 348 367.2 348.7 367.5 349.1 367.6 349.4 368 348.9 368.2 349 368.2 349.5 368.5 349.8 368.2 350.2 369 350.3 369.3 350 369.9 349.8 370.6 349.3 371.4 349.3 371.8 349.1 372.1 348.4 372.1 347.8 372 347.1 372.5 346.9 372.2 346.5 372.5 346.3 373.1 346.6 373 346.2 373.4 346 373.6 345.5 374 345.4 374.2 345.6 374.6 345.8 374.8 346.4 375.3 346.2 376.5 347.2 376.6 347.5 376.9 347.8 377 347.5 376.6 346.4 376.7 345.8 376.9 345.4 377.5 345.3 377.2 345.1 377.2 344.7 377.4 344.7 377.5 344.3 377.8 344.1 378.4 344.2 378.6 344.7 378.4 345 378.8 345.3 378.9 345 379.5 344.9 379.5 345.1 380.1 344.9 380.9 345.4 381.5 344.9 381.1 344.7 380.9 344.1 381.3 343.3 381.3 343 381 342.8 380.6 342.9 380.1 343.4 379.6 343.5 379.5 343.2 379.9 342.8 380.2 342.9 380.5 342.5 380.4 342.4 381 342.2 381.3 342.4 381.5 342 382 342.1 381.9 342.5 382 342.7 382.6 342.2 382.6 342.7 383.5 343 384 342.8 383.8 342.4 383.9 341.6 384.1 341.6 384.5 340.9 384.8 340.5 384.6 340.1 385.2 339.6 385.3 339.4 385 339.1 384.9 338.6 385.4 338.6 385.5 338.2 385.1 338 384.7 337 385 336.2 384.7 336.4 384 336.6 383.8 336.8 383.6 336.5 383.2 336.4 383 336.1 383.2 335.8 383.4 335 384 334.6 383.8 334.4 384.1 334.2 384 333.9 384.3 333.7 384.1 333 383.7 332.3 383.5 332.5 383.2 332.3 382.9 331.9 383.7 331.9 384.2 331.6 384.5 331.1 384.9 331.1 384.8 330.3 384.7 330.3 384.5 330 384.4 329.6 385.5 329 385.1 327.7 384.9 327.5 384.8 327.8 384.5 327.6 384.6 326.9 384.3 327.1 384 326.7 383.5 326.7 383.2 326.9 382.5 327 382.3 326.8 382.1 327.2 381.6 327.8 380.9 327.8 381.2 327.2 380.2 327.4 380 327.7 379.4 328.1 379.4 328.4 378.7 328.5 377.8 327.7 378.7 327.5 379.2 326.8 379 326.3 379.5 326 379.7 325.6 380.4 325.3 380.3 324.8 380.8 324.8 381.2 323.8 381.2 323.5 381.4 323.8 381.8 323.4 382.2 323.8 382.7 323.7 382.8 323.1 383.7 322.2 384.3 322 384.2 321.8 384.3 321.3 384.2 320.8 384.3 320.7 383.7 320.2 383.3 320.3 383.4 320.1 382.9 319.6 383 319 382.7 318.7 382.5 317.7 382.7 317.3 383.1 317.1 383.2 316.8 382.8 316.4 382.4 316.8 382.6 316 382.8 315.6 382.8 315 383 314.3 383.2 314.1 382.7 313.8 382.5 314 382.1 313.6 382 313.4 382.2 312.9 381.9 312.7 381.9 311.9ZM384.8 330.3 384.9 331.1 385.3 331.2 385 330.5 385.2 330.2 385.1 329.8 384.9 329.6 384.5 330 384.7 330.3ZM385.4 331.3 385.8 331.5 386 331.1 385.6 331.4Z","530000":"M343.2 321.4 343 321.3 343 320.7 342.8 320.4 343.2 320.2 342.7 320 342.4 319.3 342.9 318.8 342.8 318.1 342.6 318 342.3 318.2 342 318.1 341.8 317.9 342 317.5 341.8 317.3 341.3 317.3 340.7 317 340.1 317.4 339.9 317.4 339.9 317.9 339.2 318.5 339.3 318.8 339 319.1 338.6 319.2 338.1 319.2 337.8 319.4 337.6 319.2 336.9 319.4 336.5 319.8 336.3 319.7 335.9 319.9 335.4 319.3 335.3 319.5 334.7 318.9 334.2 318.6 333.8 317.9 333.3 317.7 333.3 317.5 334 317.5 334.2 317 334.7 316.8 334.7 316.2 334.3 316.1 334.3 315.8 334.7 315.7 334.8 315.3 334.7 315 334.4 315 334.2 314.8 334.1 314.3 333.7 314.3 333.4 314.6 333.1 314.2 332.8 313.5 333 312.4 332.9 312 333.5 311.9 333.8 311.8 334 311.3 334.4 311.3 334.5 311 334 310.7 333.4 311.1 333.1 310.9 332.8 310.6 332.6 310.9 332 310.8 331.5 310.9 331.3 311.2 330.9 310.9 329.9 311.2 329.5 310.9 329.2 311 328.9 310.5 328.7 311.2 328.8 311.4 328.4 311.6 328.2 312.1 328.7 312.8 328.6 313 328.9 313.7 328.9 314 329.1 314.4 328.6 314.8 328.1 315.4 327.7 315.3 327.4 315.8 327.3 315.4 326.8 315.1 326.1 315.4 325.7 316.1 325.1 316.6 324.7 317.5 325 317.7 325.2 317.6 325.5 318.4 325.9 318.2 325.4 319 325.4 319.8 325.2 320.3 324.9 320.5 324.2 321.3 324 321.3 323.8 321.6 323.2 322.1 323.2 322.9 322.6 322.8 322.2 323.3 321.7 324.1 321.7 324.5 321.1 324.7 320.8 324.6 320.2 325.1 319.7 324.6 319.3 325.6 319.1 325.8 319.1 326.3 319.3 326.6 319.4 327.7 318.9 328.9 319.2 329.2 319.1 330.2 319.7 331 319.8 331 320.1 331.8 320 331.8 320.2 332.5 320.2 332.8 320.4 333 320.5 334.2 320.6 334.2 320.6 334.7 320.4 335 320 335.1 320 335.8 320 336.3 319.8 336.7 319 336.7 318.8 336.4 318.4 337 317.9 337.1 317.4 337.4 317.1 338.1 316.6 337.9 316 337.6 316.4 337 316.3 336.6 315.7 336.3 315.5 336.6 314.4 337 313.9 337 313.5 337.6 312.4 337.9 312.4 338.2 311.7 338.6 311.5 339.1 311 339.5 310.7 339.5 310.1 339.2 309.5 339.3 309.2 339 308.9 339.1 308.5 339.7 308.3 339.7 308.3 339.3 307.9 338.9 308 338.4 307.7 338.3 307.3 337.7 306.9 337.4 306.3 337.6 305.8 337 306 336.7 306.4 336.5 306.6 336.2 306.4 336.1 306.4 335.7 305.7 335 305.3 334.8 305.1 334.4 304.6 334.5 304.3 334.1 304.1 333.4 304.1 333.2 304.7 333.2 304.7 332.8 304.9 332.5 304.7 332.3 305.3 331.4 304.8 331.2 304.6 331.3 304.7 331.8 304.5 331.7 304 331.9 304 331.5 303.8 331.3 304.2 330.6 303.9 330.1 303.3 329.8 302.9 329.8 302.9 329.2 302.5 329.2 302.6 328.9 301.6 328.4 301.9 327.6 301.8 327.5 302.1 326.7 302 326.4 301.6 326.3 301.1 326.4 300.8 326.1 300.7 325.6 300.6 324.9 300 323.8 299.9 323.3 299.5 323.4 299.6 322.7 299.1 321.5 298.9 321.6 299.1 321 298.4 320.7 298.4 320.1 298.2 319.8 297.8 319.4 297.9 318.8 297.6 318 297.1 318.1 296.8 318.7 296.2 319.3 295.8 319 295.8 318.8 295.2 318.6 294.9 319.1 294.2 319.8 294 320.2 293.8 320.1 293.8 319.4 293.6 319.2 293.8 318.9 293.9 318.6 292.9 318.3 292.5 318 292.8 317.7 292.1 316.7 291.8 316.6 291.5 315.8 291.2 315.2 291.3 314.8 291.6 314.7 291.9 314.8 292 314.6 292.5 314.6 292.9 314.1 292.5 313.7 292.8 313.3 292.4 313 291.7 312.7 291.9 312.1 291.1 311.4 291.1 310.9 290.4 310 290 309.9 290 309.6 289.6 309.7 289.7 309.3 289.3 308.8 288.9 308.8 288.6 308.1 288.6 307.1 288.2 307.5 287.7 307.4 287.5 307.8 287.6 308.3 286.9 308.6 286.7 308.9 286.8 309.6 286.4 309.6 286 310 286 310.4 285.4 310.4 285.3 311 285.5 311.4 285.3 311.5 285.6 312 285.1 312.9 285.3 313.2 284.9 314.5 284.2 313.9 284.1 313.2 283.6 312.9 283.5 312.5 283.3 312.3 283 311.6 283.2 311.4 283.3 310.8 283.1 310 283.3 309.8 282.9 309.1 282.8 308.5 282.9 308.1 282.7 307.7 282.7 306.8 282.9 306.3 283 305.6 282.9 304.2 283 303.9 282.9 303.2 283 302.5 282.3 302.7 282.1 302.9 281.7 302.6 281.5 303.1 281.5 303.5 281.7 303.8 281.9 304.6 281 305.2 280.9 306.2 281.4 306.5 281.4 306.9 280.9 306.9 280.8 307.2 280.2 307.2 279.9 306.9 280 305.8 279.7 304.9 279.4 304.8 278.8 305.2 278.4 305 278.1 305.2 278.3 305.8 278.2 306 278.4 306.6 278.2 306.8 278.5 307.7 278.3 308 277.6 308.5 277.9 309.8 277.7 310.3 277.7 310.5 278.2 310.7 278.4 311.2 278.8 312.2 278.8 312.5 278.4 312.9 278.4 313.5 277.8 313.8 277.5 314.2 276.9 314 276.2 314.4 275.9 314.3 275.5 314.8 275.1 314.6 275.2 314.1 275 313.8 275.1 313.1 274.9 312.6 274.6 312.2 274.5 311.5 273.6 311.8 273.5 312.1 273.8 312.3 274 313.1 273.5 313.4 273.1 313.5 273.1 313.9 272.7 314.2 272.9 314.6 272.5 315.9 272.6 316.3 273 316.5 273.2 317.1 272.8 317.5 273.2 318 273.3 319.3 273.8 319.8 274 320.6 274 321.3 274.2 321.4 274.7 321.4 275.1 321.1 275.2 319.9 275.3 319.7 275.6 320.1 276.2 320.3 276.4 320 276.7 320.7 276.7 320.9 277.3 321 277.4 320.8 277.9 321.2 277.6 321.9 277.8 322.2 277.6 322.6 277.7 322.8 277.7 323.3 278 323.7 277.9 324.2 277.8 324.4 277.8 324.9 277.5 325 277.6 325.9 277.6 326.6 278.1 326.9 278 327.3 277.7 327.4 277.9 328.8 277.6 329.1 277.9 329.7 277.6 330.9 277.9 331 277.8 331.3 277.9 331.8 277.8 332.2 277.6 332.4 277.6 333.2 277.4 333.8 277.5 333.9 277.3 334.8 276.7 335.2 276.6 336 277 336.1 277.2 336.6 276.9 336.9 277 337.3 276.4 337.7 276.3 337.1 276.1 337 275.5 337.3 275.7 338 275.8 339 276 339 276.5 339.5 276.6 340.3 276.3 340.7 275.9 340.9 275.1 340.3 274.8 340.4 274.3 341.1 274.1 341.5 274 342.1 273.5 342.3 273.4 343.1 272.6 343.3 272.5 343.6 271.8 342.8 271.1 342.6 271.2 343.2 270.9 343.7 270.6 343.8 270.8 344.4 270.5 345.3 270.2 345.2 270.1 345.6 269.8 346 269.2 346.1 269.1 346.3 268.4 347 268 347 267.8 346.5 267.4 346.3 266.9 347.6 266.3 348.4 266.1 348.3 266.1 348.8 266 349.5 266 350.3 266.6 350.7 266.7 351 266.3 351.3 265.5 351.2 265.1 351.5 264.3 351.8 264 352 264.2 352.4 264.2 353.6 263.9 354.8 263.6 355.3 264.2 355.5 265 355.3 265.1 355.9 265.4 356.4 264.9 356.6 264.9 357.1 265.4 357.1 265.9 357.6 265.5 357.9 265.4 358.4 265.7 358.6 265.6 358.7 265.5 358.7 265.4 359.2 265.1 359.4 265 359.4 264.4 359.8 264.2 360.3 263.7 360.5 263.2 360.9 263.1 361.1 264 361.6 264.3 361.9 264.3 362.2 264.7 361.8 265.1 361.9 265.2 361.6 265.6 361.5 265.9 361 266.1 361.1 266.6 360.8 267 360.9 267.1 360.4 267.9 360.3 268 360.1 269.1 359.8 269.4 359.7 269.5 359.7 270.2 359.7 270.4 359.5 271.7 359.8 272 359.6 273.1 359.6 273.2 359.6 273.8 359.6 274.2 360.2 274.8 359.9 275.1 360 275.5 359.7 276.6 359.7 276.8 359.8 277.2 359.6 277.3 360.2 276.4 360.9 276 360.9 275.5 361.5 275.3 361.3 275 361.6 275.2 361.7 275 362.2 275.2 363 274.8 363.3 275.1 363.5 276 363.6 276.3 364.3 276.2 364.5 276.4 364.8 276.5 365.3 276.9 365.5 276.8 365.8 276.4 365.9 276 366.3 276.2 367.1 276.7 367 277 367.7 277.1 368.4 276.6 368.7 276.9 368.7 277.2 369 277.1 369.5 276.7 370.1 276.8 370.4 277.8 370.7 278.4 370.7 278.2 371.3 278.8 371.6 279.7 371.5 280.4 371.8 280.7 371.5 281.4 371.3 281.7 371.6 282.3 371.9 282.7 371.9 283.2 372.1 283 372.7 283.2 373.2 283.5 373.7 283.1 374 282.3 373.5 282.1 373.7 282.4 374.5 281.7 374.7 281.5 375.4 280.9 375.5 280.8 375.6 281 376 281.4 377.5 281.1 377.9 281.3 378.4 280.4 379.2 279.9 379.4 280.1 380 279.6 380.5 279.6 381 279.3 381.2 279 381.7 279.1 381.9 278.7 382 279.4 382.5 280.2 382.6 280.8 382.8 281.3 382.8 282.2 382.5 282.5 382.8 283 382.7 283.1 382.9 283.2 382.8 283.9 382.9 284.4 383.3 285 383.3 286.2 383.8 286.2 383.4 287.2 383.6 287.1 384 287.5 384.5 287.3 385.1 287 385.2 286.8 386.2 287.2 387.5 287.8 387.9 288.3 387.6 288.7 387.6 289.1 388 288.4 388.9 288.6 389.1 288.6 389.8 289 390 289.2 389.7 289.4 389.8 289.7 390.3 290.4 390.2 290.9 389.6 291.9 389.6 292.3 390.5 292.8 390.4 293.3 390.6 294.5 390 295 389.9 295.2 389.5 295.6 389.4 295.8 388.9 296.2 388.7 296.5 388.3 296.8 388.2 297.2 388.1 298 388 298.9 387.2 299.2 387.3 299.1 387.6 299.1 388.2 299.5 388.4 299.6 389.3 299.4 389.6 300 389.7 300 390.2 300.2 390.4 299.8 390.6 299.8 391.2 299.3 391.3 299.7 392.2 300.3 392.5 300.3 392.8 300 393.3 300.7 393.9 301.8 393.4 302.3 393.5 303.3 393.2 304.1 393.4 303.9 393.9 304.1 394.1 304.8 393.9 305.1 394.5 305.8 394.5 306.1 393.8 306.5 393.8 306.5 393.3 306.1 392.9 305.6 392.8 305.5 392.3 305.7 391.5 305.6 390.7 306 390.4 305.8 390.1 305.8 389.6 306.3 389.7 306.6 389.3 306.4 389 306.1 389 306 388.1 305.8 388 306.1 386.8 305.8 386.7 305.7 386.4 305.3 386.1 305.4 385.6 305 385.7 304.4 385.3 304.6 384.9 304.1 383.6 304.4 383.5 304.4 383.1 303.9 382.3 304.1 381.9 304.7 381.8 305.2 380.8 305 380.5 305.3 379.7 305.7 379.6 306.4 379.4 306.9 379.9 306.8 380.2 307.2 380.7 307.6 380.7 307.7 380.2 308.5 380.3 309.2 380 310.1 380.3 310.2 380.7 310.6 380.3 311.5 380.5 311.4 380 312.1 379 312.5 378.9 313 378.2 312.8 377.6 313.3 377.4 313.6 376.7 314.1 376.6 314.5 376.9 314.7 377.4 315.1 377.1 315.6 377.6 316 377.5 317.1 378.4 317.4 378.3 317.9 378.8 318.1 379.4 318.5 379.9 319 380 319.5 380.4 320 380.3 319.9 379.9 321.1 379.1 320.9 378.8 321.3 378.1 321.5 378.2 322.2 377.8 322.2 377.2 322.6 376.7 322.6 376.4 323.2 376.5 323.8 377 323.8 377.6 324 378.1 324.5 378.7 324.7 378.8 325.3 378 325.2 377.6 325.9 376.6 327 377.5 327 377.7 327.2 377.8 327.8 378.6 328.2 379 328.4 379.2 328.6 379.2 329.3 379.9 329.8 379.7 329.8 379.1 329.9 378.9 330.1 377.9 330.2 377.4 330.6 376.9 330.9 376.5 332 376.3 332.4 376.1 332.5 376.3 332.4 376.9 332.5 377.3 333.1 377.4 333.6 377.8 334.1 377.3 334.9 376.9 335.2 376.4 335.9 376.1 336.7 376.4 337.4 376.3 337.3 376 337.6 375.9 337.8 375.6 338.5 375.2 338.7 374.7 338.3 374 338.1 373.2 338.8 373 338.9 372.6 339.2 372.4 339.6 372.7 339.7 372.3 341.1 371.5 341.4 371.6 342 371.3 342.6 371.4 342.8 370.8 343.5 370 343.8 370.3 344 370.8 344.4 371.2 344.8 371.1 345.3 372.1 345.8 372.3 345.6 371.7 345.9 371.5 346.3 370.9 346.9 370.5 347.4 370.7 347.3 370.3 346.7 369.8 347.4 369.9 348 369.2 348.5 369.1 348.6 368.7 349 368.5 349.4 368.5 349.6 368.8 349.8 368.7 350.3 368.9 350.5 369.3 350.9 368.9 351.2 368.8 351.4 368.5 351.9 367.9 351.7 367.6 352 366.9 352.1 366.2 351.9 365.4 352.4 365.1 352.2 364.7 352.4 364.5 352.1 364.3 351.8 363.6 351.4 363.1 351.4 362.9 351 362.6 350.9 362.1 350.5 362 350.4 361.8 350 361.9 349.6 361.8 349.4 362 349.5 362.4 349.3 362.7 349 362.5 348.8 362.8 348.3 362.9 348.4 362.6 348 362.3 347.7 362.5 347.4 362.4 346.8 362.8 346.6 361.8 346.2 361.6 345.6 361.7 345.2 363 344.3 362.7 344.2 362.5 343.6 362.1 343.4 361.9 342.9 362.1 343.1 362.4 342.8 362.5 342.2 362 342 361.3 342.5 361.3 342.6 360.9 342.3 360.8 341.8 360 342.1 359.5 342.1 359.3 341.5 359 341.3 359 341.2 358.5 340.6 358.2 339.9 358.6 339.4 358.6 339.2 358.4 338.4 358.2 337.9 358.2 337.7 358 337.5 358.3 337.2 358.2 337.1 358.5 337.3 359.4 337.1 359.6 336.4 359.1 336.1 359 336.3 358.7 336.2 358.5 335.8 358.4 335.5 357.4 335.2 357.2 334.9 355.8 335.3 355 335.5 354.7 335.4 354.1 335.9 353.4 336.4 353 336.7 352.4 337.2 352 336.9 351.4 336.3 351.3 336.9 351.1 337 350.6 337.4 350.1 337.3 349.8 337.6 349.6 338.1 350.1 338.3 350.1 338.2 349.4 338.4 349.3 338.3 349 337.4 348.9 337 348.6 336.5 348.6 336.5 347.9 336.2 347.9 335.7 347.4 335.5 347.4 335.6 346.1 335.3 346 334.9 346.4 334.5 346.4 334.4 346.6 334.2 346.3 334.4 346.1 334.3 345.5 333.9 345.2 333.4 345.2 333.1 344.7 333.3 343.4 333.8 343.7 334 343.4 334.3 342.5 334.5 342.2 334.2 341.7 334.5 341.5 334.8 340.6 334.7 339.7 335.1 339.9 335.4 339.4 335.3 338.8 335.6 338.1 335.5 337.8 336 337.1 336.7 336.9 337 336.4 336.8 336.2 336.8 335.8 336.4 335.6 336.5 335.3 336.1 334.8 335.8 334.8 335.9 334.3 335.7 334 335 334.2 334.7 333.9 334.8 333.4 334.4 332.7 334.1 332.9 333.7 333.7 333.3 333.8 332.9 333.5 332.8 333.7 332.3 333.7 331.7 333.4 331.3 333.5 330.8 334.2 330.8 334.9 330.2 334.9 329.6 334.8 328.8 334.9 328.3 334.7 328.3 334.4 327.7 334 327.6 333.6 327.7 332.8 327.9 332.5 327.4 332.2 327.2 331.7 327.4 331 327.9 330.8 327.8 330.4 327.9 329.9 327.7 329.7 327.5 329.1 327.2 328.8 326.9 328.7 326.4 329.2 326.4 328.9 326.2 328.6 326.3 328.4 326.8 328.6 326.7 328.3 326.4 328.2 326.5 328 327.2 327.9 327.7 327 328.2 326.5 328.2 326.3 328.9 326.2 329 325.6 329.2 325.4 329.3 325 329.5 324.3 329.8 324.5 330.4 324.5 330.4 325 331 325.6 331.3 325.5 331.9 326.4 332.3 326 332.7 326.1 332.7 325.6 333.1 325.2 333.3 324.8 333.8 324.1 334.8 324.7 335.1 324.7 335.6 325.7 335.9 325.7 336.3 325.9 337.7 325.5 337.9 325.8 338.4 325.4 338.7 325.7 338.7 326 338.8 326.1 339.3 325.7 340.2 325.1 340.8 324.7 341.3 324.7 342 325 341.9 325.3 342.4 324.5 342.4 323.9 342.7 323.6 342.4 323.2 342.7 322.8 343.1 322.5 343.1 322.3Z","540000":"M204.3 215.3 203.5 215 203.3 214.7 202.4 214.3 201.6 213.3 201.2 213.1 200.8 213.1 200.4 212.3 200.1 212.7 199.4 212.6 199.3 212.3 198.9 212.1 198.6 211.8 198.1 211.7 197.9 211.1 197.4 211.2 197.1 211.1 196.7 211.2 196.5 211.7 196.3 211.7 195.8 210.7 195.3 210.4 195.3 209.9 195 209.5 194.3 209.6 194.1 209.1 193.6 209.1 193.1 209 193.1 209.2 192.4 209 192.1 208.9 191.9 209.1 191.5 209 191.1 209.2 190.7 209.1 189.9 209 189.8 208.9 189.5 209.2 189.1 209.3 188.4 209.3 188.3 209.2 187.7 209.3 187.4 209.1 186.4 209.2 186 209.3 185.1 209 185.1 208.4 184.9 208.2 184.5 208.3 184.3 208.1 184.1 208.4 183.5 208.7 182.7 208.7 182.3 208.9 182.2 209.2 181.6 208.9 181.3 209 180.9 208.8 180.3 209 180.2 209.2 179.8 209.1 179.7 208.7 179.4 208.7 178.6 208.6 178.1 209 177.2 209.1 176.6 209 176.4 209.2 175.9 208.9 175.4 209 175 209.3 174.3 209.2 174 209.5 173.4 209.5 173.2 210.2 173.3 210.4 173 210.8 172.8 210.8 172.5 211.5 172.1 211.8 172 212.2 171.6 212.5 171.5 212.4 170.5 213 170.2 212.9 169.5 212.9 169.3 212.8 168.2 212.9 167.8 213.1 167.3 213.9 166.9 213.9 166.5 213.4 165.3 212.9 165.2 212.3 164.6 211.7 163.4 212 162.6 211.8 162.1 211.8 161.8 212.1 161.3 212.2 160.1 212.5 159.5 212.7 159.2 212.7 158.5 212.8 158 212.7 157.4 212.9 156.8 212.9 157 213.4 156.7 213.8 156.4 213.8 155.5 214.2 155 214.2 154.3 214.4 153.9 214.5 153.7 214.3 153.3 214.4 153.2 213.9 152.6 213.5 151.7 213.6 151.4 213.9 150.6 213.9 150.6 213.8 149.6 213.6 149.1 213.8 148.9 213.6 148.4 213.6 148.4 213.3 148.1 213.3 147.6 212.9 147.3 212.9 146.7 212.5 146.2 212.4 146 212.1 145.3 212.3 144.9 212.1 144.6 211.7 144.5 211.3 143.9 210.9 143.9 210.1 144.1 209.6 144 209.1 144.1 208.8 143.5 208.6 143.4 208.4 142.7 208.2 142.5 208.4 142 208.7 141.4 208.1 141.2 207.8 140.6 207.5 140.1 207.5 139.9 207.2 139.5 207.2 139.1 207.8 138.6 207.7 138.6 208.2 138.3 208.7 138 208.8 137.7 208.7 137.3 209 136.9 209 136.7 209.1 135.9 209.3 135.7 209.4 135.4 209.3 135.3 209.6 135.3 210.5 135 210.8 134.6 210.9 134.3 210.8 134 211.1 133.3 211.1 132.9 210.9 132.3 210.8 131.8 211 130.3 210.6 130.3 210.1 129.9 209.6 129.9 209.4 129.4 209.3 129.3 209 128.8 209.1 128.6 208.9 128.3 209.1 127.9 209.1 127.8 208.5 127.4 208.4 127.1 208.1 127.1 207.8 126.7 207.8 126.4 208 126.3 208.5 126.1 208.4 126.2 208.8 125.7 208.6 125.4 208.3 125.1 208.3 124.7 208 123.9 207.9 123.3 207.7 123.4 207.4 123.2 207 122.8 206.7 122.4 206.9 122.2 206.6 122 206.8 121.4 206.3 121.4 205.9 120.7 206.5 120.3 206.4 119.9 206.7 119.5 207.3 120.1 208.4 119.2 208.3 118.8 208.5 118.8 208.8 117.6 209.5 117.3 209.3 116.7 209.6 116.8 209.8 116.5 210.3 116.6 210.7 116.4 211.1 116.1 211.1 115.9 211.5 115.6 211.4 115.3 211.5 115.4 211.8 114.7 212.7 114.6 213.2 114.3 213.3 114.3 213.7 113.7 214.5 113.8 214.9 113.1 215.3 112.5 215.2 112.2 215.1 111.9 215.3 111.1 215 110.9 214.7 110.4 214.9 109.8 214.8 109.1 214.8 108.8 214.6 108.4 214.5 108 214.7 107.5 214.5 107.4 214.2 106.5 214.3 106.2 214.1 105.9 214.3 106.1 215 106 215.1 105.8 215.3 105.4 215.1 105 216.1 104.8 216.2 104.5 216.8 104.3 216.9 104.1 216.6 103.5 216.9 103.3 216.7 102.6 217.1 101.9 216.9 101.7 217.6 102.3 218.1 102.3 218.3 102.1 219 102.3 219.1 102.1 219.5 102 220.1 101.9 220.4 101.9 221.1 101 221.6 100.8 221.8 101 222.2 101.4 222.3 101 223 101.5 224 101.6 224.8 102 225 102.4 225.5 102.4 226 102.8 226.2 102.9 226.9 103.2 227.2 103 227.4 103.3 227.8 103.6 228.1 103.6 228.3 103.3 228.8 103.2 230 103.4 230.6 103.8 231 103.4 231.5 103.4 232 103.1 232.7 103.5 232.9 103.6 233.5 103.2 234 103.3 234.5 103.3 234.9 102.8 235.3 102.5 235.7 102 235.6 101.8 235.8 101.3 235.9 101.1 236.5 100.8 237 100.5 236.8 99.9 236.7 99.4 237.1 99 236.4 98.8 236 98.3 235.5 98.2 235 98.2 234 98.6 233.6 98.3 232.9 98.5 232.4 97.9 232.5 97.8 232.7 97.2 232.9 96.9 232.8 96.7 233 96.2 232.9 95.9 233.2 95.2 233.1 94.9 233.5 95 233.8 95.3 234.7 95 235.3 95.1 235.6 95 235.9 95.2 236.3 94.7 236.9 94.2 237.1 94.1 237.2 94.3 238.1 94.7 238 94.8 238.4 95.3 239.3 95.2 239.6 96 240.2 96.4 240.8 96.4 241 96 241.4 95.2 241.6 95.1 241.9 95.4 242.5 95.6 243.9 95.9 243.9 95.9 244.3 96.2 244.7 96 245 95.4 245.3 95 245.3 94.7 245.9 95 245.9 95.2 246.5 94.7 246.9 94.6 247.3 94.8 248 95.3 248.3 95.5 248 95.5 248.5 95.8 248.9 95.8 249.2 96.2 250.1 95.9 250.5 96 251.4 96.4 251.6 96.6 252.1 97.5 252.1 97.7 252.3 97.7 252.9 98.7 253 98.7 252.4 99.2 252.3 99.7 252 99.9 252.2 99.8 252.7 100.5 252.7 100.7 253.6 101.1 254.1 101.7 253.9 101.9 253.7 102.3 254.2 102.6 254.4 103 255.5 103.6 255.6 103.7 255.9 103.5 256.2 104 256.7 103.8 257 103.8 257.6 104.1 258 104.2 258.7 105 259.4 105.8 259.3 106.2 259.6 106.7 259.8 106.9 260.4 107.6 260.6 107.7 260.9 108.2 261.1 108.5 261.6 108.9 261.5 109.3 261.7 109.7 262.3 110 262.4 110.6 263.6 111.5 264.1 111.6 264.5 112.2 264.6 112.5 265 112.4 265.4 112.6 266.1 112.5 266.7 112.7 266.9 112.5 267.2 112.7 267.7 113.6 268.1 113.9 268.1 113.9 267.8 114.3 267.6 114.5 267.2 114.4 266.5 115 266.7 115.7 266.3 115.8 265.9 116.1 265.6 116 265.3 116.3 265.2 116.1 265 116.2 264.4 116.5 264.4 116.3 264.1 116.5 263.9 116.8 264.1 117.1 264.5 117.6 264.8 117.9 264.2 118.3 264.4 118.5 264.1 119.3 264.7 119.6 265.1 120.6 265.5 121.2 265.9 121.3 265.8 121.6 266.3 121.9 266.2 122.2 266.3 122.7 266.3 122.9 266.8 122.7 267 122.5 267.6 122.7 268 123.1 268.2 123.1 268.7 122.8 268.9 122.7 269.5 123.3 269.6 123.8 270.2 124.1 270.1 124.3 270.5 124.7 270.6 124.8 270.9 125.2 271.2 125.3 271.5 126 271.6 126.2 272.5 126.5 272.7 126.2 273.1 127 273.1 127.2 273.6 126.7 274 127.3 274.2 127.4 274.6 127.8 274.8 127.8 275.1 128.3 275.2 129 275.2 129 275.7 129.5 275.7 130 276.6 130.5 276.5 130.7 276.6 130.7 276.9 131.2 276.9 131.6 277.4 131.6 278.1 132 278.2 132.4 279.2 132.7 279.3 132.6 280 132.8 280.4 132.8 280.9 133.1 281.1 133.4 282 133.7 282.1 133.8 282.4 134.3 282.6 134.5 282.3 135.2 281.9 135.9 282 136.2 281.6 136.5 281.6 137.1 281.4 137.5 281.6 137.9 281.6 137.9 282 138.4 282 139 282.3 139 282.8 139.7 283 139.6 283.3 139.3 283.4 139.2 284.1 139.5 284.3 139.2 284.7 139.2 285.1 139.5 285.1 139.6 285.4 139.3 286.2 139.2 286.9 139.5 286.9 140 287.4 140.1 287.4 140.7 287.7 140.6 287.9 140.9 288 140.9 288.7 141.2 289.1 141.9 289.2 142.5 289.4 142.7 289.7 142.8 290.1 143.1 290.3 143 290.7 143.7 291.1 144.4 291.7 144.8 291.6 145.6 291.8 145.8 291.5 146.5 290.9 147.2 291.1 147.4 291.5 147.8 291.8 147.6 292.2 147.5 292.6 147.1 293.2 146.5 293.4 146.6 294.4 146.3 294.7 146.9 295.1 147.2 295 147.7 295.7 148.5 295.7 148.7 296 149.2 295.6 149.6 295.5 150.2 295.7 150.9 296.2 150.8 296.7 151.4 296.4 151.9 295.5 152.2 295.6 152.2 297.2 152.5 297.7 153.1 298.1 153.1 298.6 153.4 298.9 153.3 299.5 153.9 300.4 153.5 300.8 153.9 301.3 154.4 301.4 155.2 301.3 155 300.2 155.1 299.4 155.5 299.5 155.7 299.2 156.3 298.7 156.5 299.6 156.3 299.7 156.3 301 156.7 301 157 301.4 157.8 301.8 157.9 302.1 158.3 302.1 158.6 301.7 159 301.7 159.1 301.2 159.4 300.7 159.6 300.7 159.8 300.1 160.1 300.3 160.2 300.6 160.5 300.7 160.7 300.4 161.1 300.4 161.5 300.6 161.7 300.9 161.5 301.3 162.2 301.6 162.5 301.6 162.7 301.9 163.1 302.1 163.1 302.5 164 302.7 164.4 303.2 164.6 304.1 165.1 304.4 165.6 304.6 165.9 304.3 166.2 304.3 166.5 304.6 167 304.7 167.6 304.4 167.5 304.7 167.9 304.9 169.2 304.7 169.2 305.2 170 305.1 169.9 305.4 170.5 305.5 171.1 305 171.2 304.6 171.7 304.3 172.6 304.7 173.1 305.1 173.7 305 174.2 305.2 174.3 305.5 174.6 305.4 174.5 304.9 174.9 304.5 175.4 304.8 175.8 304.6 175.8 304.9 176.9 304.5 177.3 304.7 177.7 304.5 178.1 304.5 178.4 304.2 178.9 304.4 179.1 303.8 179.7 303.8 180 303.6 180.2 304.1 181 304.3 181.4 304.9 181.7 305.1 181.6 306.1 181.7 306.1 181.8 307 181.5 307.3 181.5 308.1 181.2 308.4 181.2 308.9 180.8 309.1 180.7 309.5 180.2 309.9 180.4 310.5 180.1 311 180.3 311.8 180.5 312.1 180.8 312.1 181 312.8 181.2 312.8 181 313.4 181.3 313.6 181.6 314.2 182.5 314 182.7 313.5 183.5 313.3 183.9 312.7 183.5 311.9 183.2 311.5 183.4 310.8 184 310.4 183.8 310 183.8 309.7 184.4 309.4 185.2 308.1 185.8 307.6 186.6 307.4 187.5 306.5 187.8 305.8 188.3 305.3 188.6 305.3 189.4 304.6 190.5 304.6 191.1 304.4 191.3 303.9 192 304.3 192.3 304.8 193 304.8 193.4 305.2 193.5 305.5 193.9 305.3 194.2 305.5 194.5 305 194.9 305.1 195.1 305.4 195.4 305.7 196.1 305.7 196.7 306.5 196.8 306.8 197.3 306.9 197.7 307.2 198 307 198.6 307.3 198.7 307.6 199.9 307.1 200.2 307.4 200.8 307.7 200.8 308 201.2 308.5 201.6 308.8 202.2 308.9 202.4 309.1 202.2 309.5 202.7 310 203.5 310.3 204 309.8 204 309.4 204.2 309 204.8 308.8 205.1 309.1 205.8 308.2 207.2 309 207.4 309.4 207.3 309.8 207.9 310.2 208.5 310.4 208.5 310.8 207.9 310.8 207.7 311.1 208.4 311.2 208.6 311.9 208.3 312.7 207.7 313.1 207.6 313.3 207.8 313.7 207.6 313.8 207.7 314.3 208.1 314.7 208.4 314.8 208.9 315.3 209.2 315.4 210.1 315.2 211.1 315.7 211.8 315.6 211.8 316 212.2 316.6 212.6 318 212.3 318.1 212 318.4 211.8 318.9 211.5 319.1 211.4 319.8 211.5 320.4 211.8 320.6 212.1 321.6 211.8 322.7 212.7 322.7 213.6 322.5 214.8 322.6 215.8 322.5 216.3 322.3 217.3 322.3 217.6 322.4 218.8 323.1 219.8 323.1 221.2 323.6 221.8 323.7 223 323.5 226.4 323.6 227 323.4 228.3 322.9 229 322.9 229.2 322.7 229.5 321.3 230.8 319.9 231.8 319.2 232.8 318.4 233.6 317.6 234.2 317.1 234.9 317.2 235.4 317.2 235.8 317.2 236.2 317.1 236.7 317.2 238.1 316.7 238.7 316.4 239.3 316.3 239.9 316 240.4 315.9 241 315.4 241.7 315.1 242.3 315 244.5 314.1 245 313.3 245.3 313 245.6 312.3 245.8 311.9 246.3 311.7 247.2 311.6 248.7 310.9 249.3 310.7 249.8 310.8 250.3 310.6 250.7 310.6 250.9 310.8 250.9 311.3 251.2 311.3 251.7 311.8 252.5 312 252.8 311.8 253.7 311.8 254.5 311.7 254.7 312.8 255.3 313.1 255.6 313.1 255.6 312.8 255.9 312.6 256.3 312.9 256.6 313.8 257 313.7 257.7 314.3 257.8 314.7 258.3 315.2 258.5 315.2 259.2 315.5 259.4 316 259.8 316.2 260.4 316.2 261 316.5 261.3 317.1 261.7 317.1 261.8 317.9 262.1 317.9 262.2 317.5 262.9 317.2 263.8 316.3 264.3 316.1 264.5 316.5 265.1 316.5 265 316.3 265.1 315.6 265.5 315.1 265.2 314.9 265.2 314.5 264.6 314.6 264.5 314.4 264.8 314 264.7 313.7 265 313.5 265.1 313 265.1 312.5 265.5 312.5 265.6 312.1 265.8 311.9 266.2 312.2 266.3 311.9 266.8 311.6 266.5 311.4 266.5 310.9 266.7 310.5 266.9 310.3 266.8 310.1 267 309.7 267.5 309.2 267.8 309.6 268.1 309.4 268.6 309.6 269 310.2 269 311 269.3 311.3 269.5 311.8 270 311.9 270.3 311.5 270.6 311.5 271.6 312.8 271.5 313.3 271.7 313.6 272 313.4 272.3 313.5 272.3 313.8 272.7 314.2 273.1 313.9 273.1 313.5 273.5 313.4 274 313.1 273.8 312.3 273.5 312.1 273.6 311.8 274.5 311.5 274.6 312.2 274.9 312.6 275.1 313.1 275 313.8 275.2 314.1 275.1 314.6 275.5 314.8 275.9 314.3 276.2 314.4 276.9 314 277.5 314.2 277.8 313.8 278.4 313.5 278.4 312.9 278.8 312.5 278.8 312.2 278.4 311.2 278.2 310.7 277.7 310.5 277.7 310.3 277.9 309.8 277.6 308.5 278.3 308 278.5 307.7 278.2 306.8 278.4 306.6 278.2 306 278.3 305.8 278.1 305.2 278.4 305 278.8 305.2 279.4 304.8 279.7 304.9 280 305.8 279.9 306.9 280.2 307.2 280.8 307.2 280.9 306.9 281.4 306.9 281.4 306.5 280.9 306.2 281 305.2 281.9 304.6 281.7 303.8 281.5 303.5 281.5 303.1 281.7 302.6 282.1 302.9 282.3 302.7 283 302.5 283 302.3 282.7 301.4 282.6 300.3 282.7 300.2 282.5 299.1 282.6 298.6 282.3 298.1 282.1 297.3 282.5 296 282.6 295.4 283 294.5 282.9 294.1 282.8 293 282.9 292.8 282.4 291.9 282.4 291.5 282.5 291.2 282.3 290.7 282.5 290.4 282.3 289.8 282.4 288.5 282.1 287.7 282.1 287.1 282.3 286.8 282.1 286.7 282 285.6 282.6 285.3 282.6 284.9 282.1 284.7 281.6 283.9 281.1 283.5 280.9 283.2 281.2 282.7 281.3 282.2 281 281.8 280.7 281.6 280.5 281.2 280.5 280.8 280.2 280.3 279.5 279.8 279.7 279.5 279.6 279.1 279.7 278.6 280 278.2 280.4 278.3 281.1 279.3 281.5 279 281.5 278.7 282.3 277.9 281.9 277.4 282 277.3 280.8 276.3 280.6 276 280.2 275.5 279.9 275.3 279.4 274.5 279.3 273.8 279.1 273.8 279 273.4 278.6 272.8 278.2 272.4 278.3 272.2 278.1 271.7 278.4 271.4 278.5 270.5 278.2 270.2 278.3 270 277.9 269.5 277.4 269.1 277 268.1 276.7 267.7 276.8 267.4 276.6 266.8 276.8 266.5 275.9 265.8 275.8 265.9 275.5 265.6 274.3 264.7 273.7 264.6 273.6 264.5 273 264.4 273 264.2 272.4 264.1 271.9 264 271.8 264.1 270.6 263.8 270.2 263.9 269.9 263.6 269.8 263.2 269.4 263.3 269.1 263.6 268.9 263.4 268.7 263.6 268.7 263.9 269.2 264.1 268.7 264.8 269.1 265 269.3 266.2 269.2 266.5 268.8 266.7 268.4 266.3 268.1 266.4 267.7 267.7 267.7 268.2 268.1 268.3 267.9 268.7 268 268.9 267.6 268.9 267.2 268.5 267 268.7 267.3 269 267.1 269.2 266.9 269.1 266.7 269.3 266.3 269.1 265.4 269 265.2 268.8 264.5 269 264.8 269.4 264.5 269.7 264.1 269.3 263.8 269.5 263.8 269.9 263.4 269.3 262.5 269.2 262.7 269.3 262.7 270 262.9 270.1 263.2 270.6 263 270.9 262.7 271 262.7 271.4 263 271.8 263.3 272.6 262.8 272.8 262.7 273.1 262.2 272.9 261.9 272.5 261.6 272.6 261.2 272.2 260.8 272.5 260.3 272 259.9 271.8 259.6 271.4 259.4 270.8 259.3 270 258.3 269.9 258 269.8 257.7 270 257.4 270 257.6 270.3 257.5 270.7 257.3 270.8 257.2 271.5 257.6 271.8 257.5 272 257.8 272.4 257.7 272.8 257.4 272.9 257.3 273.5 256.8 273.4 256.8 272.4 256.7 272.3 256 272 255.4 271.2 255.4 270.8 254.6 270.7 254 271.6 254 271.9 253.7 272.2 253.4 271.4 252.1 270.9 251.5 271 251.2 271.3 250.9 271.2 250.6 270.6 250.4 270.5 250.1 269.4 250.1 269.2 249.7 269 249.7 268.6 250.1 268.2 250.6 268.2 250.3 267.9 250.7 267.6 250.7 266.5 250.4 266.2 250 266.2 250 266.5 249.5 266.5 249.1 265.9 248.9 264.8 249 264.4 248.7 264.4 248.6 264.7 247.7 265 247.4 264.7 247.6 264.3 248.5 264.3 249.2 264.1 248.9 263.9 248.9 263.5 248.2 263.6 247.6 263.6 247.5 263.6 247.4 263.4 246.7 263 246.3 263.2 246 263 245.9 262.4 245.5 262.4 245.1 262.1 245 261.7 244.8 261.6 244.6 260.9 243.8 260.2 243.6 259.8 243.3 260.2 242.6 260.6 242 260.5 242 260.8 241.8 260.9 241.4 260.5 241.1 261.3 241 261.2 240.4 261.3 240.4 261.5 240 261.2 239.5 261.2 239.2 261.9 238.9 262.1 238.5 261.7 238.1 261.6 237.9 261.8 237.4 261.6 237.3 261.3 236.8 261.5 236.3 261.4 236.3 260.9 236.1 260.4 235.4 260.2 235.2 260 234.5 260 234.2 260.5 233.1 261 233 260.6 232.8 260.6 232.8 260 232.3 259.9 232 260.2 231.6 259.7 231.4 259.5 231.3 259.1 231 259 230.8 258.5 230.6 258.6 230.3 258.4 230.1 258.6 229.4 258.7 229.2 258.8 228.9 257.8 228.9 257.4 228.7 257.4 228.4 257.6 228.1 257.5 227.4 257.7 227.1 257.3 226.7 257.4 226.5 257.1 225.9 256.7 225.6 257.1 225.3 257.2 224.8 256.9 224.7 257 224 256.7 223.8 256.5 223.3 256.6 222.8 256.4 222.7 256.6 222.4 256.5 221.8 256.7 221.3 256.3 221.5 255.9 221.4 255.7 221.7 255.6 221.6 255 221 254.7 220.6 255 220 254.9 219.8 255.2 219.2 255.3 218.8 254.2 218.4 254.2 218.3 253.7 217.9 253.7 217.6 253.3 217 253 216.8 252.7 216.1 252.3 215.9 252 215.8 251.6 215.4 251.4 214.8 251.8 214.2 251.3 213.7 251.2 213.3 250.8 213 250.7 212.6 251.1 212.3 251 212.2 251.4 211.5 250.8 211.2 250.9 210.9 250.7 210.2 250.6 209.9 250.9 209.8 250.5 209.1 250.5 208.5 250.1 208.2 250.1 207.6 249.5 207.1 248.8 206.4 248.3 205.7 248.3 205.3 248 205.1 247.6 204.5 246.2 204.3 246 203.3 245.6 203.1 245.4 203.2 244.8 202.6 244.4 202.4 243.7 202.8 242.9 202.5 242.7 202.6 242.4 201.9 242.2 201.9 242 202.4 241.5 202 241.4 201.5 240.6 201.1 240.6 200.7 239.9 200.6 239.6 200.3 239.4 200.4 239 200 238.3 200.2 238.2 200.3 237.8 200.9 237.5 201.2 237.6 201.3 237.3 201.6 237.4 201.9 237.2 202.2 236.2 202.2 235.8 202.6 235.5 202.6 235.1 202.2 234.9 202.1 234.6 202.3 234.3 202.4 234 202.5 232.9 202.2 232.6 202.5 232 202.1 231.7 201.9 231.5 202.1 230.7 202.7 230.7 203 230.1 203.4 230 203.3 229.3 203.1 229.3 203.2 228.9 202.9 228.6 202.5 228.8 202.2 228.5 201.8 228.9 201 228.6 200.9 228.1 201.4 226.8 201.5 226.3 201.4 226.1 200.9 225.9 200.6 224.9 200.4 224.7 200.8 224.4 201.3 224.3 201 224 201.2 223.6 201.1 223.3 201.9 223.1 202.3 222.9 202.6 222.8 202.9 222.9 203.4 222.4 203.7 222.3 203.5 221.9 203.3 222 203.2 221.5 203.4 221.1 203.7 221.1 203.9 220.9 203.6 220.3 203.9 220.2 204 219.2 204.4 219 204.3 218.7 204.7 218.2 204.5 218 203.8 218 203.4 218 203.1 217.8 202.5 217.7 202.5 217.5 202 217.1 201.5 216.9 201.7 216 201.5 215.7 201.6 215.4 202.1 215.8 203.3 215.8 204.1 215.3Z","610000":"M389 241.5 388.2 241.4 388 241.2 387.6 240.5 387.7 240.2 387.7 239.4 387.5 238.4 387.7 237.6 388.2 236.9 388.6 235.4 388.5 234.7 388.6 234.5 388.6 234.1 389.2 233.2 389.4 232.2 389.8 231 390.1 230.7 390.3 230 390.4 229.6 390.1 228.8 390 227.7 389.8 227.3 389.7 226.8 389.4 226.8 389.4 226.4 389.3 226.1 389.4 225.8 389.2 225.5 389.1 225.1 388.9 224.6 388.6 223.6 388.7 222.9 388.8 222.6 388.8 222 388.7 221.7 388.9 221 388.9 220.5 388.7 220.3 388.9 219.9 388.8 219.1 388.8 218.8 388.4 218.4 388.2 218 387.9 217.8 387.9 217.5 388.2 217.6 388.3 217 387.9 216.6 388 216.1 387.9 216.1 388 215.7 387.6 215.4 387.8 215.3 387.9 214.5 387.5 214.1 387.5 213.8 387.9 214 387.8 213.7 388.2 213.5 388.5 213 388.8 212.7 388.8 212.4 389.3 211.8 389.7 211 389.8 210.7 390.1 210.6 389.9 210.3 390.1 209.9 389.6 209.8 389.5 209.7 389.6 209 390.4 208.8 390.6 208.5 390.6 207.7 390.8 207.5 390.6 207.1 390.5 206.6 390.7 206.4 390.6 206.1 389.9 205.9 390 205.6 390.3 205.5 390.2 205.1 389.7 204.9 388.8 203.4 388.2 203.1 388.2 202.7 388 202.4 387.9 201.5 388 201.1 387.9 200.4 388.1 200.1 388.4 200.1 388.4 199.1 388.6 199 389.1 199 389.5 198.4 389.9 198.3 390.1 197.4 390.2 197.3 390.6 197.4 390.9 197.2 390.8 196.6 391.1 196.4 391.2 195.7 391 195.7 390.8 195.2 391.1 194.7 391.1 194.3 391.5 193.7 391.8 192.6 391.7 192.4 391.8 192.2 391.7 191.7 391.5 191.3 391.6 190.9 391.9 190.7 392.4 190.5 392.7 190.1 392.8 189.7 393 189.3 392.9 189.1 393.3 188 393.2 187.9 393.5 187.3 393.1 187.3 392.9 187.1 392.9 186.8 392.7 187 392.7 186.7 392.4 186.7 392.1 186.6 392.2 186.3 391.9 186.3 391.8 185.8 392.2 185.5 392.2 185.2 392.5 184.8 392.5 184.3 392.4 184.1 392.1 184.5 391.4 184.6 390.9 185 390.3 185.1 390.1 185.3 389.5 186.6 389.1 187.1 389.1 187.5 388.9 187.9 388.2 188 388 187.9 387.7 187.5 387.6 187.1 387.3 186.8 386.9 187 386.5 186.8 386.5 187.3 386.1 187.7 385 186.6 384.9 186.4 384.1 186.1 383.8 186.4 384 186.8 384.2 186.9 384.4 187.2 384.7 188.1 383.8 188.5 383.3 188.9 382.6 189 382 188.3 381.8 188.7 382.6 189.2 382 189.8 382.3 190.2 382 190.2 381.7 190 381.2 190.6 381 190.8 380.7 191.3 380.2 191.7 380.3 191.9 380.3 192.3 379.9 193.2 379.3 193.8 378.9 193.5 378.4 194.1 378.1 194.8 377.5 195.1 377.4 195.5 377.8 195.9 377.5 196.2 377 196 376.4 196.8 376.2 197.2 375.8 197.7 375.2 198.2 375.2 198.8 374.8 199.1 374.5 200.2 374.6 200.4 374.3 200.9 374.5 201.4 375.5 202.1 375.3 202.6 375.5 202.9 375.2 202.9 375.1 203.5 374.8 203.6 374.7 204 374.4 204.1 374 203.5 373.9 203.1 373.4 202.7 373.1 202.7 373.4 203.4 373.2 204 373.2 204.7 373.3 205.7 373.1 206 373.2 206.7 373.1 206.9 372.6 206.9 372.4 207.1 371.8 207.3 371 206.9 370.6 207.1 370 207.4 369 207.5 368.9 207.4 368.5 207.3 368.1 207.4 368 207.6 367.5 207.8 366.8 207.5 366.6 207.5 366.4 207.3 366.6 207 366.3 206.5 366.1 206 365.3 205.7 364.9 205.5 363.9 205.3 363.5 204.9 363.2 205.2 363.3 205.4 363.2 205.8 363 206.2 362.8 206 362.6 206.2 361.9 206.3 361.8 207 361.3 207.3 361 207.2 361 207.4 361.3 207.5 360.8 208.1 360.3 208.1 360.5 208.4 360.8 208.4 360.7 209.2 360.1 209.6 360.1 210.1 359.9 211.3 360.1 211.8 360.4 212.4 360.1 212.5 360.5 212.8 360.7 213.2 360.7 213.5 360.4 214 360.2 213.7 360.1 214 360.3 214.5 360.3 215 360.3 215.4 360.5 216.1 360.7 216 361 216.2 362 216.1 362.5 216.6 362.6 217 363 216.9 363.5 217.1 363.7 217 364.2 217.3 364.4 217.2 364.6 217.4 365.5 217.7 365.8 217.8 365.9 218.2 366.1 218.5 366.1 218.9 366.7 218.6 366.9 219 366.7 219.1 367.2 219.6 367.4 219.4 367.5 219.7 368.2 219.9 368.4 219.1 368.7 219.1 368.5 219.4 368.6 219.7 368.9 219.8 369 220 369.7 219.9 370 220.4 370.2 220.5 370.4 221 370.9 221.4 371.2 221.4 371.3 221.2 371.3 220.8 371.8 221.2 372.3 221.3 372.6 221.8 372.5 222.1 372.6 223.3 373.2 224.6 373 225.5 373 226 372.8 226.3 372.8 226.8 372.2 226.8 372 227.1 371.6 227.3 371.4 227.7 371.7 228.3 371.8 229.2 371.7 229.7 371.9 230.8 372.6 231.3 372.7 231.5 372.5 231.9 372.8 232.9 372.6 233.6 372.7 233.9 372.4 234.3 372.1 234.2 371.6 234.6 370.4 234.6 370.3 234.3 369.8 234.7 369.3 234.9 369.2 234.4 368.7 234.3 368 234.6 367.6 234.9 366.7 235.1 366.8 234.9 366 235 365.7 234.7 364.9 234.4 364.8 234.9 364.2 235 364 235.1 364.4 235.4 364.6 236 364.8 236.6 365.2 237.2 365.6 237.6 365.9 237.6 366 237.9 365.8 238.1 364.9 238.5 364.3 238.5 364 238.7 363.8 238.4 363.3 238.3 363 239 362.4 238.9 361.9 238.8 361.6 239 361.4 238.8 360.8 238.8 360.5 239.4 360 239.3 359.7 238.7 359.3 238.6 359 238.3 359 237.8 358.3 237.7 358.1 237.3 357.8 237.3 357.3 237 356.7 237.2 355.6 237 355.5 237.2 354.7 237.3 354.4 237.1 354.1 237.2 353.9 237.8 353.6 238.1 353.6 238.4 353.6 238.8 354 239.6 354.2 239.7 354.2 240.1 354.4 240.8 354.1 241.1 353.8 241.1 353.6 241.4 353.4 241.6 353.2 241.9 353.5 242.4 353 242.3 352.1 243 352.3 243.1 352.3 243.7 353.4 243.5 353.9 243.8 353.9 243.9 354.3 244 354.8 244.4 355.1 245.1 355.8 245.4 355.5 245.7 355.7 246.2 355.5 246.7 355.2 246.8 355 246.6 354.6 246.7 354.5 246.4 354.1 246.3 353.8 246.9 354.1 246.7 354.4 247 354.6 247.9 354.4 248.4 353.9 248.4 353.9 249 353.6 249.3 353.6 250 353.1 250.7 353.2 251.2 353.7 251 353.8 251.5 353.6 252 353.8 252.4 353.8 253 354.2 253.1 354.6 253.8 354.7 254.4 354.3 255.2 353.6 255 353.4 254 352.9 254.1 352.6 254.4 352.1 254.2 351.5 254.6 351.1 254.8 350.3 254.6 350.4 254.2 350.1 254 349.8 254.1 349.1 254.1 348.8 254.6 348.4 254.8 348.2 255.3 347.9 255.5 347.8 256 347.9 256.4 347.8 256.8 346.7 256.8 347.1 257.4 347.1 257.8 347.4 257.9 347.5 258.2 348.1 258.4 348.6 258.4 349.1 258.8 349.1 259.3 348.7 259.1 348.4 259.4 348.7 259.4 348.8 259.8 348.6 260.4 348.7 260.6 348.6 261.2 348.1 261.8 347.8 261.7 347 262.2 346.2 262.3 346.1 262.5 345.6 262.5 345.4 262.2 345 262.1 344.8 262.1 344.7 262.6 345 262.9 345.1 263.5 345.3 263.5 345.4 264.3 345.6 264.2 345.7 264.6 346.4 264.3 346.8 263.9 347.3 263.8 347.4 264 347.8 263.7 347.8 263.1 348 263.2 348.4 263 348.8 263.1 349.1 262.8 349.5 263.1 349.8 262.6 350.1 263.1 350.3 263.1 350.1 263.8 350.1 263.9 350.6 264.3 351.1 264.5 351.8 264.6 351.9 264.8 352.2 264.7 352.7 264.8 353.1 265.3 353.4 265.4 353.6 264.9 354.1 265.1 354.3 264.8 354.9 264.6 355.3 264.7 355.7 264.5 356.3 264 356.7 264 356.8 264.3 357.1 264.4 357.4 264.1 357.8 264.2 357.9 264.4 358.9 264.1 359.4 264.3 359.3 264.5 359.7 265 359.8 265.5 359.5 266.2 360 266.9 360.6 267 360.8 267.4 361.3 267.7 361.5 267.1 361.7 266.7 362.1 266.5 362.3 266.1 362.9 266.2 362.9 267 363.1 267.1 363.1 267.5 363.4 267.4 363.7 267.9 364.4 267.6 364.9 267.5 365.2 267.7 365.4 268.4 365.9 268.4 366.4 269.4 367 269.9 367.2 269.7 367.5 269.9 368.1 270.5 368.5 270.1 368.4 269.7 369 269.5 369.6 269.6 369.7 269.4 369.9 269.6 370.5 268.9 371.1 269.4 371.9 269 372.1 269.1 372.6 268.9 373 269.2 373 269.7 373.3 270 373.7 270 374.6 270.8 375.1 270.7 375.3 271 375.7 271.3 376.1 271.4 376.8 272 377.6 272.1 378.5 272.6 378.9 273 379.5 273.4 379.6 273.8 380.4 274 380.4 274.3 380.2 274.5 380.5 274.6 380.5 274.9 381.4 275 382 274.8 382.5 274.9 383 274.7 383.3 274.7 383.3 274 383.7 273.8 383.7 273.6 383.4 272.9 383.2 272.7 383.5 272.4 383.6 272 383.2 271.4 383.2 271 383.5 270.4 383.1 269.7 383.2 269.3 383.1 269.1 382.7 269 382.5 268.5 382.2 268.2 382.3 267.7 382.2 267.2 382.4 267 382.4 266.7 382.8 265.8 383.4 265.4 383.2 265.1 383.3 264.7 384.2 264.6 384.4 264.7 385 264.9 385.9 264.7 386.5 264.8 386.9 265.1 387.5 264.7 387.5 264.3 387.9 264.3 388.2 264.6 388.6 264.1 388.1 263.5 388.1 262.6 387.8 262.5 387.9 262.2 387.6 261.8 387.1 261.7 386.4 261.3 385.9 261.3 385.7 261.1 385.2 261.1 385.1 261.3 384.6 261.4 384.4 261.1 384.5 260.2 384.5 259.3 383.7 259 383.5 258.8 382.5 258.9 382 258.6 381.5 258.6 381.2 258.5 381.7 257.8 381.9 257.5 382.7 257.5 382.8 257 383.1 257.3 383.5 257.2 383.9 257.5 384.6 257.4 385 257.2 385.6 257.4 386.1 257.7 386.4 257.6 386.7 257.8 387.9 257.5 388.4 258 389 257.9 389.5 258 389.8 257.7 390.1 257.8 390.7 257.8 391.3 256.8 391.7 256.8 391.9 257.8 392.2 258 392.4 257.9 392.9 258.5 393.4 257.9 394 257.8 394 257.3 394.4 257.1 394.9 257.2 395.2 256.6 395.4 256.6 395.8 255.7 395.7 255.2 395.4 254.5 395.7 254.1 395.6 254.1 395.6 254 395.7 254 395.4 253.4 395.4 252.9 395 252.5 394.2 252.3 393.7 251.7 393.7 251.4 393.6 251 393.2 250.5 392.8 250.5 392.5 250.1 392.1 249.9 391.6 249.9 391.4 249.6 391.7 249.3 391.7 249.1 392 248.9 392.1 248.6 391.6 247.9 391.3 248 391.3 247.1 391.5 247 391.7 246.4 391.5 246.2 390.9 246.1 390.8 245.9 390.4 245.8 389.8 245.6 389.7 245.1 389.9 245 390.3 244.5 390 243.8 389.3 243.4 388.9 242.5 389 242.2 389.3 242 388.9 241.9ZM395.7 254 395.6 254 395.6 254.1 395.7 254.1ZM350.1 263.8 350.1 263.9Z","620000":"M353.6 229.7 353.6 229.8 353.5 229.8 353 230.3 353.2 230.8 353.4 231.6 353.2 231.5 353.1 232.1 353.3 232.7 353.5 232.7 353.5 233 353.7 233.4 353.6 234 353.4 234.6 352.9 235 352.5 235.1 352.4 235.5 352 235.2 351.3 234.1 351.3 233.5 350.9 233.5 350.7 233.2 350.3 233.7 350.1 234.1 349.9 233.4 349.8 233.4 349.7 233.2 349.8 233.1 349.7 233 349.8 232.9 349.6 233 349.4 232.8 349.1 233.2 348.2 233.5 348.2 233.1 349.6 232.6 349.5 232.5 349.3 232.6 349.3 232.3 348.2 232 347.9 232.1 347.7 232.6 347.5 231.7 347.3 231.8 347 231.3 346.9 231 346.5 230.8 346.6 230.5 346.3 230.2 346.6 229.9 346.8 230.2 346.9 229.9 346.4 229.9 346.1 229.7 345.5 230.1 344.4 229.9 344.2 229.4 344 229.2 344 228.9 343.8 228.8 343.5 229.2 343.4 228.6 343.7 228.4 343.3 228.2 343 227.5 343.2 226.4 343.7 226 344 225.6 344.5 225.7 344.7 225.1 344.4 224.4 344.2 224.2 344.2 223.7 344.4 223.4 344.2 223.1 343.9 223 343.7 222.6 343.7 221.9 343.3 221.7 343.3 221.1 343 220.7 342.6 220.8 342.4 220.5 342.6 220.4 342.4 219.9 342.1 219.6 342.1 219.2 341.9 218.8 342.1 218.4 342.5 218.3 342.6 218.2 343 218.3 343.1 218.1 343.1 217.6 342.8 217.4 342.6 216.9 342.3 216.6 341.7 216.6 341.8 216 341.6 215.4 341.3 215.4 340.6 215.1 340.5 215.3 340.2 215 339.7 214.9 339.7 214.5 339.4 214.2 339.1 213.5 338.9 213.4 338.9 212.9 338.2 212.5 337.6 213 336.9 213 336.6 212.6 336.8 211.9 337.1 212 337.3 211.7 337.6 211.6 337.2 211.1 337.3 210.7 335.9 210.4 335.7 210.5 335.3 210.5 335.2 210.2 334.6 210.6 334 210.6 333.9 210.4 333.4 210.6 333 210.7 332.1 210 330.8 208.8 330.3 208.4 330 207.9 328.6 206.4 328.2 206.1 326.2 205.4 325.9 203.4 325.9 202.8 327.4 202 327.2 200.6 326.8 199.8 326.4 199.2 330.3 196.5 331.6 194 331.9 193.6 333 193.1 333.2 192.6 333.2 191.9 333.3 191.5 333 190.6 332 189 332.2 188.4 332.4 187.6 331.2 187.2 330.3 187.1 329.3 187.5 328.1 188 326.7 188.3 326 188.5 325.2 189.3 324.6 189.9 324.1 190.1 323 191.1 322 190.9 319.7 190.3 319.4 190.1 318.3 189.3 317.5 189.5 316.8 190 314.9 190.5 314.5 190.6 313.6 190.8 313 191 313.7 192 314 192.2 314.7 193.2 315 193.3 313.8 194.2 313.2 195.1 312.3 195.9 311.5 195.5 310.8 195.9 310.5 195.2 309.2 194.6 308.5 194.4 308.3 194.1 308.7 193.9 308.6 193.6 307.8 193.4 307.8 192.9 307.5 192.5 307.8 191.6 306.8 192.1 305.5 192.4 305.5 191.7 305 191.4 304.7 191.7 304.4 191.4 304.4 190.8 304.7 190.5 304.5 189.4 304.6 187.1 303.5 187 302.6 187.2 301.7 187 301.8 186.1 301.3 186 300.3 185.7 300.1 185 300.2 184.6 299.7 183.7 298.7 183.4 298 182.7 297.3 182.6 296.9 182.4 296.2 181.5 295 181.1 293.2 181.1 293 181 293.2 180.9 293.4 181 293.8 181 295.4 180.1 295.7 179.8 296.5 179.7 297.2 179.2 297.5 178.2 298 177.7 299.4 176.9 299.5 173.8 300.2 173 300.2 171.9 300.1 171.7 299.2 170 298.8 169.6 298.2 169.6 295.6 169.2 294.7 170.1 291.4 169.8 291.3 171 290.9 171.4 290.7 171.8 290.2 171.6 289.8 170.5 288.1 171.3 288.2 171.9 288.1 172.5 287.8 172.1 287.5 171.8 287.2 171.4 287.1 170.5 286.3 170.7 286.7 171.6 284.2 172.6 284.4 168.6 283.7 168.4 283.2 167.8 282.9 167.6 281.5 166.4 281 165.6 279 162.3 278.9 161.9 281 160 279.6 156.1 278.6 153.1 277.7 150.6 276.4 146.6 274.7 146.9 272.9 146.8 270 146.8 268.1 147.9 267.5 148 267.2 148.4 266.8 148.7 266.7 149.4 266.3 149.8 267 150.2 266.8 150.8 266.7 151.1 267.8 152.5 266.9 153.2 267.3 154.3 267.2 154.7 267 155.1 266.5 155.6 266 155.9 264.7 156.4 264.3 156.4 263.9 156.5 263.1 156.5 262.3 156.8 261.2 157.6 260.8 157.8 260.2 158.3 259.8 159.2 259.5 158.6 259.1 157.7 259.2 157.4 258.9 157.2 258.7 156.7 258.5 156.7 257.7 157.1 257.3 157.2 256.4 157.7 255.9 158.2 255.3 159.1 253.5 159.2 250.3 161.6 248.6 163.2 247.6 164.6 246.7 165.7 246.7 166.7 246 168.1 243.9 168 238.9 168.3 238.6 170.4 238.4 171.3 237.2 172.9 236.4 176.1 235.6 178.5 235 180 233.8 181.6 232.4 182.7 232.1 182.9 232 183.9 232.1 184.5 232.1 184.9 232.4 185.2 232.8 185.2 232.8 184.9 233.2 184.6 233.7 184.5 234.6 184.6 235.6 184.4 236.4 184.5 236.6 184.3 237.1 184.3 237.4 184.6 237.9 184.6 238.6 184.3 238.8 184.6 238.6 185.2 238.9 185.4 239.1 185.9 238.8 187.3 239.3 187.4 239.6 187.7 241.1 187.7 243.5 187.8 244.3 188.6 244.7 188.6 244.7 189.1 243.7 189.1 243.6 189.2 243.7 189.6 243.9 189.9 244.5 190.3 245.1 190.4 245.3 190.3 248 190.2 248.8 190.3 249.6 194 249.7 194.3 249.6 194.9 249.9 195.1 250.1 195 250.9 194.8 252.1 195 252.5 194.9 252.8 194.7 253.5 194.6 254.1 194.8 254.4 195 254.8 194.9 254.9 195.2 255.3 195.4 255.5 196 255.6 196 255.9 196.3 256.4 196.2 257.1 196.5 257.4 196.4 257.5 196.6 257.8 196.4 258.1 196.6 258.7 196.1 258.9 196.2 259.5 195.7 259.8 195.6 259.9 195.8 260.4 196.1 260.9 196.3 261 197 261.3 197 261.6 197.4 261.6 197.6 262.2 198 262.7 198.4 263.1 198.3 264 198.8 264.3 198.6 264.4 198.9 264.8 198.8 264.7 198.5 265.1 197.8 265.5 197.5 266.2 197.6 267.9 198.2 267.9 197.5 267.8 197.3 267.7 196.8 268.4 196.1 268.5 195.7 268.2 195.4 268.5 195.1 269.2 195.2 269.4 194.9 269.1 194.6 269.5 194.3 269.4 194 269.8 194.2 270.1 194.4 270.8 194.7 271.6 194.4 271.6 193.7 271.7 193.5 271.3 193.1 271.5 192.5 271.3 192.4 271.2 192 271.3 191.6 271.3 191.2 270.9 190.7 271 190.2 271.2 189.5 271.2 189.2 271.4 188.6 271.8 188.1 271.4 187.4 271.9 187.3 272.2 187.5 272.9 187.5 273.6 187.6 274.4 188 274.6 188 274.8 188.3 275.1 188.3 275.6 188.7 275.9 189.2 276.5 189.5 277.3 190 277.5 190.6 278.6 191 278.9 191.4 280 192 280.2 192.3 280.5 192.5 280.7 192.8 281.4 192.3 282.1 191.9 282 191.4 282.4 190.9 282.5 190.6 282.5 190.2 282.8 190.1 283.4 190.2 283.5 190.6 283.8 190.6 283.7 190.9 284 191.1 284.6 191.2 285 191.5 285.4 191.2 285.3 191 285.7 190.8 286.2 190.3 286.4 190.1 286.5 189.8 287.1 189.8 287.1 190.1 287.7 190.4 287.8 190.7 288.2 191 289.1 191.2 289.5 191.5 289.2 191.8 289.2 192.1 289.8 192.7 290.4 193.4 291 193.7 291.6 194.3 291.7 194.7 292 194.9 292.3 195.7 292.7 195.6 292.9 196.4 293.4 196.9 293.8 197.2 294 197.5 294.5 197.9 294.8 198 295.4 198.5 296.5 199.1 296.8 199.2 297.2 199.6 297.4 199.6 297.8 200 297.9 200.2 298.4 200.4 298.2 199.6 298.3 199.1 298 199 297.7 198.2 297.1 197.9 296.9 197.5 297.2 197 297.5 196.9 297.7 197.2 297.9 197.2 298.3 197.6 299 197.9 299.1 198.7 299.5 198.5 299.7 199.1 299.6 199.2 300.2 199.6 300.5 199.5 300.5 199.8 300.8 200 300.9 199.7 301.3 199.9 301.5 200.2 301.9 200.3 302.2 200 303 200.2 303.3 200.4 303.9 201.3 304.2 201.5 304.7 201.1 304.9 201.4 304.7 201.7 304.7 202.2 304.4 202.5 304.4 203 304.6 203.2 305 203.1 306 203.9 306.2 203.9 306.3 204.2 306.6 204.5 306.7 204.8 307 205 307.7 205.2 308.4 205.7 308.6 205.4 309.3 204.9 310.1 205.3 310.5 205.4 311.1 206.2 311 206.5 312.1 206.9 312.3 207.4 312.6 207.3 312.8 207.1 313.5 206.6 313.9 206.7 314.2 207.1 314.3 207.5 314.2 207.8 314.8 208.3 315 208.7 314.8 209.5 314.9 209.4 315.4 209.8 315.6 210.2 316.4 210.6 316.4 210.8 317 211.3 317.5 211.5 317.5 211.7 317.8 212 317.8 212.2 318.1 212.5 318.4 212.6 318.8 213.1 319 213.1 319.4 214 318.9 213.9 318 214.2 318.2 214.9 317.6 215.4 318.1 215.6 318.3 215.9 318.6 216 318.8 216.6 319.3 216.8 320 217.8 319.7 217.7 319.2 218.2 319 218.1 318.9 218.4 319.1 219.1 319.6 219.5 320 219.6 319.9 219.7 320.3 220.1 320 220.1 320.2 220.6 320.5 220.9 320.3 221.2 320.8 222.4 320.9 222.4 320.9 222.6 320.9 222.7 321 222.8 321.4 222.8 321.6 223.2 322.5 223.7 322.5 224 322.9 224.2 322.7 224.4 322.2 224.4 322 224.9 321.8 224.9 321.8 225.4 321.2 225.7 321.7 226.1 322 226.1 321.8 226.4 322 226.7 321.7 227.5 321.8 228.2 321.7 228.6 321.5 228.4 320.6 228.3 320.3 228.2 319.9 228.6 319.7 228.7 319.4 229.2 319.6 230 319.9 230.5 320.1 230.6 320.1 231 320.4 231.6 319.9 231.8 319.7 232 320.2 232 319.8 232.4 319.4 232 318.3 231.7 318 231.3 317.7 231.3 317.7 231.7 317.1 232.8 317.2 233 316.8 233.3 316 233 315.8 233.1 315.7 233.8 316 234 315.9 234.3 315.6 234.5 315.9 234.7 316.4 234.9 316.4 235.3 316.7 235.9 316.2 236.1 315.8 236.5 315.7 237.1 315.3 237.4 315 237.3 314.9 237.5 314.6 237.5 314.4 237.8 314.2 237.7 313.8 238 313.4 238.9 313.6 239.2 312.8 239 312.2 239.3 312.2 239.7 312.1 241.2 312.1 242.2 312.3 242.6 312.4 242.6 312.6 243 312.8 243.1 313.7 243.2 314.1 243.6 314.2 243.5 314.3 244.1 314.7 244.7 315.1 245.3 314.9 245.4 314.5 245.3 314.1 246.2 313.4 246 313.3 246.7 312.8 246.8 313 247.1 312.7 247.4 312.4 247.4 312.3 248 311.8 247.7 311.5 247.8 311.3 247.5 311.2 247.8 310.8 247.7 310.5 247.8 310.3 248.3 310.1 248.3 310 247.8 309.7 247.9 309.2 247.1 308.5 246.7 308.1 246.9 308 246.6 307.4 246.5 307 246.3 306.6 246.3 306.6 246 306.1 245.9 305.7 245.6 305.8 245.3 305.4 245.2 305.3 245.4 304.5 245.2 304.1 245.3 303.5 244.7 303.2 244.6 302.7 244.6 302.4 245.1 302 245.3 301.8 245.9 301.9 246.1 301.4 246.8 301.8 247.1 302.1 247.9 302.3 248 302.4 248.5 302.9 249.1 302.8 249.2 303.2 249.6 303.4 250.2 303.7 250.2 303.9 250.6 304.8 250.8 304.8 251.1 305.1 251.4 305.1 252 304.9 252.2 305 252.6 304.9 252.9 305.3 252.8 305.5 252.7 306.1 253 306.9 253.2 307.2 253.1 307.3 252.8 308 252.6 308.7 252.9 308.7 253.2 309 253.8 308.9 254.2 309 254.9 309.9 255 310.2 254.9 310.4 254.5 310.5 254.3 310.9 254.3 311.1 253.8 311.4 254.1 311.6 254.5 311.6 255.2 312 255.7 311.7 255.8 311.4 256.3 311.3 257.1 310.3 257.6 310.3 257.8 310.8 258.2 310.9 258.6 310.7 259.3 311.1 259.5 311.3 259.1 311.6 259 311.8 258.6 312.3 258.4 312.9 258.6 313.2 258.4 313.2 258.2 313.5 257.5 313.7 257.6 313.9 258 314.2 258.2 314.4 258 314.2 256.9 314.4 256.8 314.8 256.1 315.2 256.1 315.3 256.3 315.8 256.1 316.1 256.2 316.6 255.6 316.7 255.7 316.7 255.1 316.6 254.8 316.9 254.6 316.6 254.3 315.7 253.9 315.4 253.2 315.7 252.5 315.2 252.6 315.5 252.2 315.3 251.9 314.8 251.8 315 251.4 314.9 251 313.9 249.7 314.2 249.5 314.7 249.8 314.9 249.5 315.3 249.6 315.5 249.5 315.8 249.7 316.2 249.7 316.4 249 316.7 248.4 317 248.6 317.4 248.4 318.3 248.3 318.6 248.5 318.7 248.2 318.2 247.8 318.7 247.6 318.8 247.3 319.1 247.2 319.4 246.8 319.8 246.8 320 246.4 320.6 246.4 320.6 246.1 321.1 245.9 321.4 246.2 321.7 246.6 321.6 247.2 321.9 247.4 322.3 247.3 322.8 247.5 323 247.7 322.9 248.3 323.5 248.7 323 248.8 322.9 249.2 323.2 249.1 323.2 249.6 322.9 250.1 323 250.3 323.3 250.4 323.4 250.7 323.2 251.6 323.3 251.8 323.9 251.9 324.1 251.7 324.4 251.8 324.3 252.2 325 252.5 325.7 252.4 326 251.9 326.5 251.8 326.8 252.8 326.5 253.3 326.8 253.4 326.9 253.1 327.2 252.9 327.7 253 327.9 253.2 328.1 253.1 328.9 253.5 329.7 253.3 330.7 253.4 331.4 253.3 331.9 253.5 332.5 254.3 332.3 254.9 332.6 255.7 332.9 256 332.9 256.5 333.4 256.7 333.6 257.3 334.3 257.2 334.8 257.4 334.5 257.7 334 257.5 333.7 257.6 333.9 258.1 333.9 258.6 334.1 259.3 334.4 259.9 334 260.7 334.5 260.7 334.8 261 334.4 261.2 334.4 261.7 334 261.8 333.5 261.8 333.4 262.2 333.6 263 334.2 263.2 335.1 264 335.6 264 335.7 264.2 336.2 264.3 336.3 264.6 336.8 265 337.3 264.9 337.7 265.3 338.2 265.2 338.5 265 338.7 265.1 339 265.7 339.4 265.6 340.4 265.1 340.9 265.3 341.2 265.8 341.8 265.5 342.1 265.3 342.2 265 342.6 265.1 342.9 265.1 343.4 264.8 343.6 264.4 344.3 264.2 344.4 263.8 344.1 263.6 343.8 262.9 343.7 262.6 343.9 262.4 344 262 344.5 261.9 344.8 262.1 345 262.1 345.4 262.2 345.6 262.5 346.1 262.5 346.2 262.3 347 262.2 347.8 261.7 348.1 261.8 348.6 261.2 348.7 260.6 348.6 260.4 348.8 259.8 348.7 259.4 348.4 259.4 348.7 259.1 349.1 259.3 349.1 258.8 348.6 258.4 348.1 258.4 347.5 258.2 347.4 257.9 347.1 257.8 347.1 257.4 346.7 256.8 347.8 256.8 347.9 256.4 347.8 256 347.9 255.5 348.2 255.3 348.4 254.8 348.8 254.6 349.1 254.1 349.8 254.1 350.1 254 350.4 254.2 350.3 254.6 351.1 254.8 351.5 254.6 352.1 254.2 352.6 254.4 352.9 254.1 353.4 254 353.6 255 354.3 255.2 354.7 254.4 354.6 253.8 354.2 253.1 353.8 253 353.8 252.4 353.6 252 353.8 251.5 353.7 251 353.2 251.2 353.1 250.7 353.6 250 353.6 249.3 353.9 249 353.9 248.4 354.4 248.4 354.6 247.9 354.4 247 354.1 246.7 353.8 246.9 354.1 246.3 354.5 246.4 354.6 246.7 355 246.6 355.2 246.8 355.5 246.7 355.7 246.2 355.5 245.7 355.8 245.4 355.1 245.1 354.8 244.4 354.3 244 353.9 243.9 353.9 243.8 353.4 243.5 352.3 243.7 352.3 243.1 352.1 243 353 242.3 353.5 242.4 353.2 241.9 353.4 241.6 353.6 241.4 353.8 241.1 354.1 241.1 354.4 240.8 354.2 240.1 354.2 239.7 354 239.6 353.6 238.8 353.6 238.4 353.6 238.1 353.9 237.8 354.1 237.2 354.4 237.1 354.7 237.3 355.5 237.2 355.6 237 356.7 237.2 357.3 237 357.8 237.3 358.1 237.3 358.3 237.7 359 237.8 359 238.3 359.3 238.6 359.7 238.7 360 239.3 360.5 239.4 360.8 238.8 361.4 238.8 361.6 239 361.9 238.8 362.4 238.9 363 239 363.3 238.3 363.8 238.4 364 238.7 364.3 238.5 364.9 238.5 365.8 238.1 366 237.9 365.9 237.6 365.6 237.6 365.2 237.2 364.8 236.6 364.6 236 364.4 235.4 364 235.1 364.2 235 364.8 234.9 364.9 234.4 365.7 234.7 366 235 366.8 234.9 366.7 235.1 367.6 234.9 368 234.6 368.7 234.3 369.2 234.4 369.3 234.9 369.8 234.7 370.3 234.3 370.4 234.6 371.6 234.6 372.1 234.2 372.4 234.3 372.7 233.9 372.6 233.6 372.8 232.9 372.5 231.9 372.7 231.5 372.6 231.3 371.9 230.8 371.7 229.7 371.8 229.2 371.7 228.3 371.4 227.7 371.6 227.3 372 227.1 372.2 226.8 372.8 226.8 372.8 226.3 373 226 373 225.5 373.2 224.6 372.6 223.3 372.5 222.1 372.6 221.8 372.3 221.3 371.8 221.2 371.3 220.8 371.3 221.2 371.2 221.4 370.9 221.4 370.4 221 370.2 220.5 370 220.4 369.7 219.9 369 220 368.9 219.8 368.6 219.7 368.5 219.4 368.7 219.1 368.4 219.1 368.2 219.9 367.5 219.7 367.4 219.4 367.2 219.6 366.7 219.1 366.9 219 366.7 218.6 366.1 218.9 366.1 218.5 365.9 218.2 365.8 217.8 365.5 217.7 364.6 217.4 364.4 217.2 364.2 217.3 363.7 217 363.5 217.1 363 216.9 362.6 217 362.5 216.6 362 216.1 361 216.2 360.7 216 360.5 216.1 360.3 215.4 360.3 215 360.3 214.5 360.1 214 359.8 214 359.3 213.5 358.9 213.6 358.6 213.8 358 213.6 358 213.9 357.7 214 356.9 213.5 357 213.9 356.8 214.1 356.1 213.6 355.7 213.4 355.7 213.8 355.5 214.1 355.3 213.8 355 213.7 354.9 214 354.4 213.7 354.3 213.8 354.6 214.5 354.8 215 354.6 215.2 354.6 215.7 354.2 215.6 354.2 215.9 353.7 215.4 353.8 215.9 354.3 216.2 354.3 216.6 354.5 216.5 354.6 216.8 354.8 217.3 354.5 218.1 354.7 218.4 354.2 218.1 353.5 218.5 353.6 218.6 353.7 218.8 353.3 218.9 353.3 219.5 352.9 219.6 353.1 220 352.9 220.3 352.5 220.1 352.5 220.4 352.2 220.1 352.3 220.4 352.5 220.4 353 221 353.4 221.1 353.6 221.3 353.4 221.9 353.5 222.4 353.4 223.1 353.2 223.2 353.5 223.7 353.8 223.8 354 223.4 354.8 223.7 355.1 223.6 355.2 223.9 355.6 224 355.9 224.2 356.2 224.3 356.4 224 356.7 224.3 356.8 224.6 357.3 225.1 357.3 225.3 357.6 225.6 357.4 225.9 357.3 226.5 357.5 226.8 357.1 227.3 357.4 227.2 357.5 227.4 357.2 227.4 356.7 228 357.4 228.8 357.1 229.4 356.9 229.3 356.9 229.7 356.4 229.6 356.3 230 355.8 229.8 355.8 230.2 355.1 229.8 355 230 354.8 230 354.6 229.6 354.4 229.8 354.2 229.7ZM349.5 232.5 349.6 232.6 349.6 233 349.8 232.9 349.8 232.4ZM320.9 222.4 320.8 222.4 320.9 222.7 320.9 222.6ZM349.8 233.1 349.7 233.2 349.8 233.4 349.9 233.4ZM353.6 229.7 353.5 229.8 353.6 229.8Z","630000":"M320.8 222.4 320.3 221.2 320.5 220.9 320.2 220.6 320 220.1 320.3 220.1 319.9 219.7 320 219.6 319.6 219.5 319.1 219.1 318.9 218.4 319 218.1 319.2 218.2 319.7 217.7 320 217.8 319.3 216.8 318.8 216.6 318.6 216 318.3 215.9 318.1 215.6 317.6 215.4 318.2 214.9 318 214.2 318.9 213.9 319.4 214 319 213.1 318.8 213.1 318.4 212.6 318.1 212.5 317.8 212.2 317.8 212 317.5 211.7 317.5 211.5 317 211.3 316.4 210.8 316.4 210.6 315.6 210.2 315.4 209.8 314.9 209.4 314.8 209.5 315 208.7 314.8 208.3 314.2 207.8 314.3 207.5 314.2 207.1 313.9 206.7 313.5 206.6 312.8 207.1 312.6 207.3 312.3 207.4 312.1 206.9 311 206.5 311.1 206.2 310.5 205.4 310.1 205.3 309.3 204.9 308.6 205.4 308.4 205.7 307.7 205.2 307 205 306.7 204.8 306.6 204.5 306.3 204.2 306.2 203.9 306 203.9 305 203.1 304.6 203.2 304.4 203 304.4 202.5 304.7 202.2 304.7 201.7 304.9 201.4 304.7 201.1 304.2 201.5 303.9 201.3 303.3 200.4 303 200.2 302.2 200 301.9 200.3 301.5 200.2 301.3 199.9 300.9 199.7 300.8 200 300.5 199.8 300.5 199.5 300.2 199.6 299.6 199.2 299.7 199.1 299.5 198.5 299.1 198.7 299 197.9 298.3 197.6 297.9 197.2 297.7 197.2 297.5 196.9 297.2 197 296.9 197.5 297.1 197.9 297.7 198.2 298 199 298.3 199.1 298.2 199.6 298.4 200.4 297.9 200.2 297.8 200 297.4 199.6 297.2 199.6 296.8 199.2 296.5 199.1 295.4 198.5 294.8 198 294.5 197.9 294 197.5 293.8 197.2 293.4 196.9 292.9 196.4 292.7 195.6 292.3 195.7 292 194.9 291.7 194.7 291.6 194.3 291 193.7 290.4 193.4 289.8 192.7 289.2 192.1 289.2 191.8 289.5 191.5 289.1 191.2 288.2 191 287.8 190.7 287.7 190.4 287.1 190.1 287.1 189.8 286.5 189.8 286.4 190.1 286.2 190.3 285.7 190.8 285.3 191 285.4 191.2 285 191.5 284.6 191.2 284 191.1 283.7 190.9 283.8 190.6 283.5 190.6 283.4 190.2 282.8 190.1 282.5 190.2 282.5 190.6 282.4 190.9 282 191.4 282.1 191.9 281.4 192.3 280.7 192.8 280.5 192.5 280.2 192.3 280 192 278.9 191.4 278.6 191 277.5 190.6 277.3 190 276.5 189.5 275.9 189.2 275.6 188.7 275.1 188.3 274.8 188.3 274.6 188 274.4 188 273.6 187.6 272.9 187.5 272.2 187.5 271.9 187.3 271.4 187.4 271.8 188.1 271.4 188.6 271.2 189.2 271.2 189.5 271 190.2 270.9 190.7 271.3 191.2 271.3 191.6 271.2 192 271.3 192.4 271.5 192.5 271.3 193.1 271.7 193.5 271.6 193.7 271.6 194.4 270.8 194.7 270.1 194.4 269.8 194.2 269.4 194 269.5 194.3 269.1 194.6 269.4 194.9 269.2 195.2 268.5 195.1 268.2 195.4 268.5 195.7 268.4 196.1 267.7 196.8 267.8 197.3 267.9 197.5 267.9 198.2 266.2 197.6 265.5 197.5 265.1 197.8 264.7 198.5 264.8 198.8 264.4 198.9 264.3 198.6 264 198.8 263.1 198.3 262.7 198.4 262.2 198 261.6 197.6 261.6 197.4 261.3 197 261 197 260.9 196.3 260.4 196.1 259.9 195.8 259.8 195.6 259.5 195.7 258.9 196.2 258.7 196.1 258.1 196.6 257.8 196.4 257.5 196.6 257.4 196.4 257.1 196.5 256.4 196.2 255.9 196.3 255.6 196 255.5 196 255.3 195.4 254.9 195.2 254.8 194.9 254.4 195 254.1 194.8 253.5 194.6 252.8 194.7 252.5 194.9 252.1 195 250.9 194.8 250.1 195 249.9 195.1 249.6 194.9 249.7 194.3 249.6 194 248.8 190.3 248 190.2 245.3 190.3 245.1 190.4 244.5 190.3 243.9 189.9 243.7 189.6 243.6 189.2 243.7 189.1 244.7 189.1 244.7 188.6 244.3 188.6 243.5 187.8 241.1 187.7 239.6 187.7 239.3 187.4 238.8 187.3 239.1 185.9 238.9 185.4 238.6 185.2 238.8 184.6 238.6 184.3 237.9 184.6 237.4 184.6 237.1 184.3 236.6 184.3 236.4 184.5 235.6 184.4 234.6 184.6 233.7 184.5 233.2 184.6 232.8 184.9 232.8 185.2 232.4 185.2 232.4 185.5 232.1 185.6 231.1 185.4 230.5 185.6 230.3 185.8 229.7 185.7 228.5 185.9 227.7 186.2 227.6 186.3 227 186.4 226 186.3 225.9 186.5 224.3 186.7 223.8 186.6 222.5 187.2 222 187.1 221.5 187.3 219.8 187.5 219.6 187.4 219 187.5 217.4 187.5 216.9 187.3 216.5 187.3 216.7 187.7 216.4 187.9 216.3 188.1 215.9 188.1 215.6 188.4 215 188.4 215 188.8 214.6 189 214 189.1 213.7 188.8 213.1 188.8 212.1 188.6 211.9 188.8 211.8 189.5 211.9 189.7 212.3 189.8 211.9 190.4 212.9 191.7 213.5 191.9 213.7 191.1 214.1 191.1 215.2 191.1 214.9 192.4 214.1 197.8 214.6 198 214.7 198.2 215.2 198.3 216.2 199 216.6 199.5 216.8 199.6 217 200 216.8 200.5 217.2 200.7 217.5 201.2 218.1 201.1 218.5 201.4 218.7 201.7 218.7 202.4 218.9 202.8 218.8 203.2 219.3 203.8 219.1 204.6 219.8 205.2 219.8 205.8 219.9 206.1 219.7 206.6 219.8 206.9 219 206.8 218.7 206.6 218.3 206.8 218.2 207.1 217.5 207.1 217.3 207.5 216.8 207.6 216.3 207.5 215.7 207.5 214.7 208.4 214.5 208.3 214.3 209.1 214.5 209.5 214.2 209.6 214 210.2 214.2 210.2 214.1 210.6 214.2 211 214.8 211.1 214.9 211.5 215.6 211.5 216.5 211.9 216.7 212.1 216.6 212.7 216.5 213 216.7 213.2 216.3 214.4 216.6 214.7 216.3 215.4 216.7 215.6 216.6 216.3 216.8 216.9 216.4 217.1 215.5 216.8 214.9 217.6 214.2 217.6 213.9 217.4 213.7 216.8 212.7 216.1 212.3 216.1 211.6 215.8 211.1 215.9 210.6 215.8 209.8 215.3 209 215.2 208.7 214.9 208.2 214.5 208.4 214.2 207.6 213.9 207.5 213.6 207.2 213.6 207.4 213.8 207.2 214.3 206.9 214.8 206.4 215.1 206.3 215.9 206.1 215.7 205.2 215.6 204.7 215.6 204.3 215.3 204.1 215.3 203.3 215.8 202.1 215.8 201.6 215.4 201.5 215.7 201.7 216 201.5 216.9 202 217.1 202.5 217.5 202.5 217.7 203.1 217.8 203.4 218 203.8 218 204.5 218 204.7 218.2 204.3 218.7 204.4 219 204 219.2 203.9 220.2 203.6 220.3 203.9 220.9 203.7 221.1 203.4 221.1 203.2 221.5 203.3 222 203.5 221.9 203.7 222.3 203.4 222.4 202.9 222.9 202.6 222.8 202.3 222.9 201.9 223.1 201.1 223.3 201.2 223.6 201 224 201.3 224.3 200.8 224.4 200.4 224.7 200.6 224.9 200.9 225.9 201.4 226.1 201.5 226.3 201.4 226.8 200.9 228.1 201 228.6 201.8 228.9 202.2 228.5 202.5 228.8 202.9 228.6 203.2 228.9 203.1 229.3 203.3 229.3 203.4 230 203 230.1 202.7 230.7 202.1 230.7 201.9 231.5 202.1 231.7 202.5 232 202.2 232.6 202.5 232.9 202.4 234 202.3 234.3 202.1 234.6 202.2 234.9 202.6 235.1 202.6 235.5 202.2 235.8 202.2 236.2 201.9 237.2 201.6 237.4 201.3 237.3 201.2 237.6 200.9 237.5 200.3 237.8 200.2 238.2 200 238.3 200.4 239 200.3 239.4 200.6 239.6 200.7 239.9 201.1 240.6 201.5 240.6 202 241.4 202.4 241.5 201.9 242 201.9 242.2 202.6 242.4 202.5 242.7 202.8 242.9 202.4 243.7 202.6 244.4 203.2 244.8 203.1 245.4 203.3 245.6 204.3 246 204.5 246.2 205.1 247.6 205.3 248 205.7 248.3 206.4 248.3 207.1 248.8 207.6 249.5 208.2 250.1 208.5 250.1 209.1 250.5 209.8 250.5 209.9 250.9 210.2 250.6 210.9 250.7 211.2 250.9 211.5 250.8 212.2 251.4 212.3 251 212.6 251.1 213 250.7 213.3 250.8 213.7 251.2 214.2 251.3 214.8 251.8 215.4 251.4 215.8 251.6 215.9 252 216.1 252.3 216.8 252.7 217 253 217.6 253.3 217.9 253.7 218.3 253.7 218.4 254.2 218.8 254.2 219.2 255.3 219.8 255.2 220 254.9 220.6 255 221 254.7 221.6 255 221.7 255.6 221.4 255.7 221.5 255.9 221.3 256.3 221.8 256.7 222.4 256.5 222.7 256.6 222.8 256.4 223.3 256.6 223.8 256.5 224 256.7 224.7 257 224.8 256.9 225.3 257.2 225.6 257.1 225.9 256.7 226.5 257.1 226.7 257.4 227.1 257.3 227.4 257.7 228.1 257.5 228.4 257.6 228.7 257.4 228.9 257.4 228.9 257.8 229.2 258.8 229.4 258.7 230.1 258.6 230.3 258.4 230.6 258.6 230.8 258.5 231 259 231.3 259.1 231.4 259.5 231.6 259.7 232 260.2 232.3 259.9 232.8 260 232.8 260.6 233 260.6 233.1 261 234.2 260.5 234.5 260 235.2 260 235.4 260.2 236.1 260.4 236.3 260.9 236.3 261.4 236.8 261.5 237.3 261.3 237.4 261.6 237.9 261.8 238.1 261.6 238.5 261.7 238.9 262.1 239.2 261.9 239.5 261.2 240 261.2 240.4 261.5 240.4 261.3 241 261.2 241.1 261.3 241.4 260.5 241.8 260.9 242 260.8 242 260.5 242.6 260.6 243.3 260.2 243.6 259.8 243.8 260.2 244.6 260.9 244.8 261.6 245 261.7 245.1 262.1 245.5 262.4 245.9 262.4 246 263 246.3 263.2 246.7 263 247.4 263.4 247.5 263.6 247.6 263.6 248.2 263.6 248.9 263.5 248.9 263.9 249.2 264.1 248.5 264.3 247.6 264.3 247.4 264.7 247.7 265 248.6 264.7 248.7 264.4 249 264.4 248.9 264.8 249.1 265.9 249.5 266.5 250 266.5 250 266.2 250.4 266.2 250.7 266.5 250.7 267.6 250.3 267.9 250.6 268.2 250.1 268.2 249.7 268.6 249.7 269 250.1 269.2 250.1 269.4 250.4 270.5 250.6 270.6 250.9 271.2 251.2 271.3 251.5 271 252.1 270.9 253.4 271.4 253.7 272.2 254 271.9 254 271.6 254.6 270.7 255.4 270.8 255.4 271.2 256 272 256.7 272.3 256.8 272.4 256.8 273.4 257.3 273.5 257.4 272.9 257.7 272.8 257.8 272.4 257.5 272 257.6 271.8 257.2 271.5 257.3 270.8 257.5 270.7 257.6 270.3 257.4 270 257.7 270 258 269.8 258.3 269.9 259.3 270 259.4 270.8 259.6 271.4 259.9 271.8 260.3 272 260.8 272.5 261.2 272.2 261.6 272.6 261.9 272.5 262.2 272.9 262.7 273.1 262.8 272.8 263.3 272.6 263 271.8 262.7 271.4 262.7 271 263 270.9 263.2 270.6 262.9 270.1 262.7 270 262.7 269.3 262.5 269.2 263.4 269.3 263.8 269.9 263.8 269.5 264.1 269.3 264.5 269.7 264.8 269.4 264.5 269 265.2 268.8 265.4 269 266.3 269.1 266.7 269.3 266.9 269.1 267.1 269.2 267.3 269 267 268.7 267.2 268.5 267.6 268.9 268 268.9 267.9 268.7 268.1 268.3 267.7 268.2 267.7 267.7 268.1 266.4 268.4 266.3 268.8 266.7 269.2 266.5 269.3 266.2 269.1 265 268.7 264.8 269.2 264.1 268.7 263.9 268.7 263.6 268.9 263.4 269.1 263.6 269.4 263.3 269.8 263.2 269.9 263.6 270.2 263.9 270.6 263.8 271.8 264.1 271.9 264 272.4 264.1 272.1 264 271.3 263.3 271.3 263 270.7 262.9 270.6 262.7 270.2 262.5 269.7 261.8 269.7 261.7 269.4 261 269.5 260.4 269.4 259.7 269.1 259.6 269.4 258.9 270 258.8 270.8 258.7 270.6 258.4 271 258.1 270.9 257.4 270.6 257.3 270.7 257 270.6 256.6 271.2 256.2 271.8 255.6 272 254.8 272.5 254.8 273.3 254 272.6 253.7 272.2 253.4 271.5 253.3 271.2 252.6 271.3 252 270.7 251.9 270.4 251.6 270.6 250.7 270.5 250.2 270.6 249.9 270.4 249.4 270.2 249.1 270.2 248.8 270.4 248.8 270.4 248.3 271 248.4 271.4 248.1 271.6 248.2 272.3 248 272.6 248.1 272.9 247.7 272.9 247.2 273.4 246.8 273.1 245.8 274 245.5 274.3 245.2 274.4 245.1 274.5 245 275.3 245 275.8 245.3 276.4 246.1 277 246.1 277.6 246.3 278 246.6 278.5 246.7 279.3 246.6 279.8 246.7 279.7 247.1 280 247.4 280.1 247.9 279.8 248.2 279.9 248.7 279.7 249.2 279.9 249.5 280.2 249.5 280.4 250.1 280.4 250.4 280.6 250.4 280.8 250.7 281.2 250.9 281.4 251.5 281.8 251.9 281.4 252 281.5 252.3 281.7 252.5 281.6 253 281.9 253.3 282.3 253.6 282.5 253.9 282.4 254.7 282.7 255.1 282.5 256.2 282.9 256.3 282.8 256.9 283.3 257.7 283.9 258.1 284.3 258.1 284.3 258.3 284.7 258.6 284.8 258.4 285.4 258.6 285.7 259 286.3 259.2 286.5 259.7 286.7 259.8 286.7 260.5 286.9 261 287.7 261 287.9 260.8 288.6 261.3 289.6 261.6 289.8 262.2 290.3 262.2 290.3 262.4 290.8 262.5 291 262.9 291.4 262.5 291.5 261.9 291.8 261.2 291.5 260.7 291.8 260.4 291.9 260.6 292.3 260.6 292.6 260 292.7 259.4 293.3 260.1 293.3 260.6 294.1 260.8 294 261.2 294.3 261.2 294.8 261.9 294.7 262.3 294.9 263.2 294.4 263.8 294.6 264.1 295.3 264.3 295.5 264.6 295.7 264.1 295.7 263.6 296 263 296.8 263.3 297.3 262.9 297.1 263.6 297.5 263.2 297.8 263.7 298 263.7 298.4 264.4 298.6 265.1 299.1 265.3 299.5 265.7 299.6 265.5 299.7 264.7 299.8 264.5 300.2 264.7 300.2 264.3 300 264 300.7 264.4 301.3 264.4 301.8 264.6 302.2 264.9 302.5 264.7 302.8 264.7 303.2 264.3 303.6 264.1 304 264.4 304.3 264.3 305 263.6 305.2 262.5 305 262.1 304.6 261.7 304.1 261.5 304.3 261 304.2 260.6 304.7 260.7 304.6 260.4 304.8 260 304.4 259.8 304.4 259.5 304.6 259.3 304.2 258.2 304.3 257.9 304.6 257.8 304.8 257.4 305.2 257.6 305.9 257.5 306.6 258.8 306.7 258.7 306.7 258.2 306.9 258 307.6 258 307.9 258.4 308.3 258.7 308.9 259.5 309.2 259.1 309.2 258.8 309.7 258.2 310 257.5 309.4 257.2 309.2 256.9 309.3 256.2 309.6 255.7 310.3 255.5 310.4 254.6 310.4 254.5 310.2 254.9 309.9 255 309 254.9 308.9 254.2 309 253.8 308.7 253.2 308.7 252.9 308 252.6 307.3 252.8 307.2 253.1 306.9 253.2 306.1 253 305.5 252.7 305.3 252.8 304.9 252.9 305 252.6 304.9 252.2 305.1 252 305.1 251.4 304.8 251.1 304.8 250.8 303.9 250.6 303.7 250.2 303.4 250.2 303.2 249.6 302.8 249.2 302.9 249.1 302.4 248.5 302.3 248 302.1 247.9 301.8 247.1 301.4 246.8 301.9 246.1 301.8 245.9 302 245.3 302.4 245.1 302.7 244.6 303.2 244.6 303.5 244.7 304.1 245.3 304.5 245.2 305.3 245.4 305.4 245.2 305.8 245.3 305.7 245.6 306.1 245.9 306.6 246 306.6 246.3 307 246.3 307.4 246.5 308 246.6 308.1 246.9 308.5 246.7 309.2 247.1 309.7 247.9 310 247.8 310.1 248.3 310.3 248.3 310.5 247.8 310.8 247.7 311.2 247.8 311.3 247.5 311.5 247.8 311.8 247.7 312.3 248 312.4 247.4 312.7 247.4 313 247.1 312.8 246.8 313.3 246.7 313.4 246 314.1 246.2 314.5 245.3 314.9 245.4 315.1 245.3 314.7 244.7 314.3 244.1 314.2 243.5 314.1 243.6 313.7 243.2 312.8 243.1 312.6 243 312.4 242.6 312.3 242.6 312.1 242.2 312.1 241.2 312.2 239.7 312.2 239.3 312.8 239 313.6 239.2 313.4 238.9 313.8 238 314.2 237.7 314.4 237.8 314.6 237.5 314.9 237.5 315 237.3 315.3 237.4 315.7 237.1 315.8 236.5 316.2 236.1 316.7 235.9 316.4 235.3 316.4 234.9 315.9 234.7 315.6 234.5 315.9 234.3 316 234 315.7 233.8 315.8 233.1 316 233 316.8 233.3 317.2 233 317.1 232.8 317.7 231.7 317.7 231.3 318 231.3 318.3 231.7 319.4 232 319.8 232.4 320.2 232 319.7 232 319.9 231.8 320.4 231.6 320.1 231 320.1 230.6 319.9 230.5 319.6 230 319.4 229.2 319.7 228.7 319.9 228.6 320.3 228.2 320.6 228.3 321.5 228.4 321.7 228.6 321.8 228.2 321.7 227.5 322 226.7 321.8 226.4 322 226.1 321.7 226.1 321.2 225.7 321.8 225.4 321.8 224.9 322 224.9 322.2 224.4 322.7 224.4 322.9 224.2 322.5 224 322.5 223.7 321.6 223.2 321.4 222.8 321 222.8 320.9 222.7Z","640000":"M360.1 214 360.2 213.7 360.4 214 360.7 213.5 360.7 213.2 360.5 212.8 360.1 212.5 360.4 212.4 360.1 211.8 359.9 211.3 360.1 210.1 360.1 209.6 360.7 209.2 360.8 208.4 360.5 208.4 360.3 208.1 360.8 208.1 361.3 207.5 361 207.4 361 207.2 361.3 207.3 361.8 207 361.9 206.3 362.6 206.2 362.8 206 363 206.2 363.2 205.8 363.3 205.4 363.2 205.2 362.4 204.8 361.8 204.3 361.4 204.4 361.1 204.3 361.4 203.7 360.9 203.5 360.4 202.7 359.6 202.4 359.1 201.9 358.7 201.9 358.5 202.2 358.1 202.1 357.9 202.3 357.6 202.4 357 202.2 356.3 202 355.6 201.8 355.2 201.5 354.5 201.2 354.2 201.1 353.6 200.8 353 200.2 354 199.3 354.4 198.4 354.5 196.9 354.9 195.6 355.3 195.2 355.9 194.1 356.9 193 357 192 357 191.7 356.7 191.4 356.2 191.3 356.1 191.1 355.8 190.1 355.5 189.9 355.4 189.6 355.6 189.1 355.6 188.7 355.3 188.1 355.1 188 354.5 188.2 354.2 188.2 353.8 188.1 353.4 188.7 353.2 188.8 353.1 189.2 352.1 189 351.1 189.4 351.2 190.5 351.1 190.7 350.8 190.9 350.3 190.8 350.2 190.5 349.9 190.7 349.5 191.4 349.4 192.1 349.5 192.3 349.2 192.8 348.9 192.9 348.5 193.5 348.7 194.1 348 194.8 347.9 195.4 347.8 195.7 347.8 195.9 347.5 196.5 347.7 197.1 347.5 197.4 347.6 197.8 347.4 198.4 347.5 198.8 347.3 198.9 347.4 199.4 347.2 199.7 347.6 200.5 347.4 201.1 347.1 201.4 346.9 201.7 346.8 202.5 346.9 202.9 347.4 203.8 347.1 204.6 347.1 205.5 346.8 206.2 346 206.5 345.6 206.4 345.5 207.1 345.4 207.3 344.2 207.4 343.7 207.2 342.9 207.3 342.1 207.6 341.8 207.8 341.1 208.1 340.4 208.7 339 208.9 338.4 209.2 336.8 209.4 335.2 209.4 335 209.5 334.9 210 334.2 210.2 333.9 210.4 334 210.6 334.6 210.6 335.2 210.2 335.3 210.5 335.7 210.5 335.9 210.4 337.3 210.7 337.2 211.1 337.6 211.6 337.3 211.7 337.1 212 336.8 211.9 336.6 212.6 336.9 213 337.6 213 338.2 212.5 338.9 212.9 338.9 213.4 339.1 213.5 339.4 214.2 339.7 214.5 339.7 214.9 340.2 215 340.5 215.3 340.6 215.1 341.3 215.4 341.6 215.4 341.8 216 341.7 216.6 342.3 216.6 342.6 216.9 342.8 217.4 343.1 217.6 343.1 218.1 343 218.3 342.6 218.2 342.5 218.3 342.1 218.4 341.9 218.8 342.1 219.2 342.1 219.6 342.4 219.9 342.6 220.4 342.4 220.5 342.6 220.8 343 220.7 343.3 221.1 343.3 221.7 343.7 221.9 343.7 222.6 343.9 223 344.2 223.1 344.4 223.4 344.2 223.7 344.2 224.2 344.4 224.4 344.7 225.1 344.5 225.7 344 225.6 343.7 226 343.2 226.4 343 227.5 343.3 228.2 343.7 228.4 343.4 228.6 343.5 229.2 343.8 228.8 344 228.9 344 229.2 344.2 229.4 344.4 229.9 345.5 230.1 346.1 229.7 346.4 229.9 346.9 229.9 346.8 230.2 346.6 229.9 346.3 230.2 346.6 230.5 346.5 230.8 346.9 231 347 231.3 347.3 231.8 347.5 231.7 347.7 232.6 347.9 232.1 348.2 232 349.3 232.3 349.3 232.6 349.5 232.5 349.8 232.4 349.8 232.9 349.7 233 349.8 233 349.8 233.1 349.9 233.4 350.1 234.1 350.3 233.7 350.7 233.2 350.9 233.5 351.3 233.5 351.3 234.1 352 235.2 352.4 235.5 352.5 235.1 352.9 235 353.4 234.6 353.6 234 353.7 233.4 353.5 233 353.5 232.7 353.3 232.7 353.1 232.1 353.2 231.5 353.4 231.6 353.2 230.8 353 230.3 353.5 229.8 353.6 229.7 354.2 229.7 354.4 229.8 354.6 229.6 354.8 230 355 230 355.1 229.8 355.8 230.2 355.8 229.8 356.3 230 356.4 229.6 356.9 229.7 356.9 229.3 357.1 229.4 357.4 228.8 356.7 228 357.2 227.4 357.5 227.4 357.4 227.2 357.1 227.3 357.5 226.8 357.3 226.5 357.4 225.9 357.6 225.6 357.3 225.3 357.3 225.1 356.8 224.6 356.7 224.3 356.4 224 356.2 224.3 355.9 224.2 355.6 224 355.2 223.9 355.1 223.6 354.8 223.7 354 223.4 353.8 223.8 353.5 223.7 353.2 223.2 353.4 223.1 353.5 222.4 353.4 221.9 353.6 221.3 353.4 221.1 353 221 352.5 220.4 352.3 220.4 352.2 220.1 352.5 220.4 352.5 220.1 352.9 220.3 353.1 220 352.9 219.6 353.3 219.5 353.3 218.9 353.7 218.8 353.6 218.6 353.5 218.5 354.2 218.1 354.7 218.4 354.5 218.1 354.8 217.3 354.6 216.8 354.5 216.5 354.3 216.6 354.3 216.2 353.8 215.9 353.7 215.4 354.2 215.9 354.2 215.6 354.6 215.7 354.6 215.2 354.8 215 354.6 214.5 354.3 213.8 354.4 213.7 354.9 214 355 213.7 355.3 213.8 355.5 214.1 355.7 213.8 355.7 213.4 356.1 213.6 356.8 214.1 357 213.9 356.9 213.5 357.7 214 358 213.9 358 213.6 358.6 213.8 358.9 213.6 359.3 213.5 359.8 214ZM349.6 232.6 348.2 233.1 348.2 233.5 349.1 233.2 349.4 232.8 349.6 233ZM349.8 233 349.7 233 349.8 233.1Z","650000":"M270 146.8 269.9 144.9 266.7 140.8 266.4 140.2 266.4 138.6 265.6 136.5 265.4 135.7 265.1 134.3 265 133.5 264.4 131.7 263.6 131.6 263.2 131.4 262.8 131.3 263.1 130.6 263.2 129.8 263.4 129.1 263.7 128.9 263.9 128.5 263.8 128.3 262.4 128.4 261.5 128.4 260.4 128.5 260.1 128 259.1 127.6 258.7 127.4 258.3 127.3 258 126.6 257.6 126 257.2 125.8 256.6 125.2 255.9 125 255.7 125 255.5 124.3 255.2 124 254.8 123.5 254.7 123.2 254.3 123 253.6 122.3 251.1 120.5 251.1 120.2 250.3 119.8 249.6 119.2 249 119.3 248.5 118.9 248.1 118.7 248 118.9 247.6 118.7 247 118.3 246.4 118.4 246.1 118.2 245.6 118.2 245.1 118.1 245.1 117.9 244.8 117.7 244.5 117.8 243.9 117.6 243.2 117.8 242.1 117.7 241.7 117.9 241 117.6 240.5 117.6 240.3 117.4 239.7 117.4 238.7 116.6 238.3 116.4 237 116.4 236.4 116.2 235.5 116.3 234.5 116.1 234 115.7 233.7 115 233.5 115 233.1 115.5 232.8 115.2 232.1 115 232 114.8 231.7 114.7 231.6 114.2 231.3 114 230.7 114 230.4 113.9 230 114 229.3 114 229.2 113.8 229.5 113.4 229.4 113 229.1 112.7 228.9 112.8 229 112.4 228.8 111.5 228.9 111.2 228.5 110.8 228.2 110.5 228.4 109.4 228.9 107.8 229.7 106.7 230.6 105.9 231.8 104.9 231.8 104.4 231.9 103.8 231.7 103.3 231.5 102.6 231.6 102.4 231.3 101.5 232 100.9 232.2 100.4 232.4 100.2 232.6 99.6 232.8 99.4 233 98.9 233 98.7 232.6 98.6 232.9 97.7 233.1 97.2 232.9 96.6 232.7 96.5 232.7 96.3 232.4 95.8 232.6 95.2 232.4 95.1 232.4 94.5 232.3 94.3 231.8 93.8 231.3 93.8 230.9 92.7 230.7 92.3 230.3 91.3 230.1 91.2 230 90.3 229.8 89.9 230.1 89.2 230 89 229.7 88.9 229.7 88.5 229.9 88.2 229.9 87.8 229.5 87.2 229.4 86.6 229.2 86.2 229.5 86.1 229.2 85.6 228.3 85.2 228.1 85 227.8 85 227.4 84.3 227.4 83.8 227.6 83.3 227.5 83.1 227.3 83.2 226.7 83 226.6 83.4 226 83.4 225.2 83.3 225.1 82.6 224.5 82.3 224.5 81.9 224.2 81.6 224.3 81.1 224.1 80.8 223.5 80.8 222.7 80.5 222.5 80.7 222.1 80.7 221.9 81 221.4 81.1 220.9 80.8 220.3 80.8 220.1 80.5 220.1 80 219.6 79.5 219.5 79.2 218.6 79.2 218.5 78.8 218 78.5 217.9 78.2 217.6 78.3 217.4 78.1 217.2 77.6 217.2 77.2 217.1 77 217.4 76.4 217.2 76.2 217.3 76 217 75.9 216.9 75.5 216.8 75.4 216.5 75.6 216.3 75.5 215.8 75 215.9 74.7 215.6 74.4 215 74.1 214.7 74.1 214.4 73.7 214.3 73.7 214.1 73.4 213.7 73.3 213.2 72.9 213.2 72.7 213.6 72.5 213.7 72.2 214.3 71.8 214.3 71.5 214.1 71.5 213.9 71.1 213.5 70.7 213.3 70.9 212.9 70.3 212.6 70.3 212.4 70 212.6 70 212.4 69.7 212.4 69.4 212.1 69.3 212.3 68.8 212.6 68.8 212.7 68.7 213.2 68.7 213.2 68.5 213.5 68.4 213.3 68.2 213.4 67.9 213.1 67.5 213.3 67.3 213.2 67.1 213.4 66.9 213.4 66.5 213.2 66.5 213.2 66.2 213 66 212.8 66.1 212.4 66 212.1 66.2 211.6 66.1 211.3 66.2 211 66.1 210.8 66.2 210.8 66.6 210.2 66.8 209.9 66.4 209.3 66.2 208.9 66.1 208.7 65.7 208 65.5 207.8 65.7 207.2 65.4 206.8 65.5 206.3 65.4 206 65.6 205.9 66.1 205.8 66.2 205.3 66.4 204.9 66.7 204.8 67.1 204.9 67.8 205.1 67.9 205.3 68.4 205.2 68.6 204.8 68.8 204.6 69 204.7 69.7 204.6 69.8 204 70.3 203.9 70.5 203.5 70.6 203.4 70.8 203 71.1 202.9 71.5 201.5 71.9 201.3 71.7 200.7 71.6 200.4 72 200 72.2 198.8 71.8 197.8 71.7 196.8 71.7 196.5 71.8 195.9 72.5 195.8 72.8 195.6 73.2 195.2 73.5 195.1 73.8 194.8 73.9 194.6 74.2 194.4 74.5 194.3 75 194.1 75.4 194.1 75.8 193.6 81 193.5 81.6 193.9 82.4 193.9 82.9 193.6 83.6 193.7 84 193.5 84.4 193.4 84.7 193 85.1 192.5 85.4 192.1 85.9 192 86.3 191.2 86.1 190.6 86.1 190.3 86.1 190 85.8 189.5 86 189.1 86.4 188.5 86.6 188.3 86.9 187.5 87 187.4 87.4 187.1 87.6 187 87.5 186.6 86.7 186.6 86.4 186.1 86 185.9 85.6 185.5 85.6 185.3 85.7 184.5 85.5 184 85.6 183.5 85.1 183 85.2 182.8 85 182.4 85.1 181.8 84.8 181.4 85 180.8 85.1 180.5 84.9 180.3 84.6 179.9 84.6 179.7 84.8 179.4 84.6 178.6 83.9 178.1 83.9 178.1 83.7 177.2 83.2 177.2 82.9 177 82.9 176.6 82.2 176.2 82.3 176 81.6 175.6 81.6 175.5 81.4 175.1 81.4 174.9 81.2 174.9 80.9 174.6 80.8 174.5 80.6 174.1 80.6 173.5 80.6 173.4 81.1 172.9 82.2 172.4 82.6 172.1 83.5 171.4 84.6 171.4 84.9 170.9 85.1 170.4 86.1 170.1 86.9 169.5 88 168.1 90 167.1 91.4 166.2 93.2 165.7 93.2 165.2 93.5 165 94 164.9 94.7 164.7 95.2 164.2 95.8 164 96.4 163.8 96.8 163.7 97.7 164.8 98.9 165.4 99.4 165.6 100.4 165.2 101.7 165 101.9 164.3 102 163.3 101.3 163 100.9 162.3 100.9 161.5 101 161.4 100.9 161.5 100.6 161.2 100.4 160.7 100.5 160.1 100.4 160 99.8 159.7 99.3 159.5 98.5 158.6 98.6 158.4 98.5 157.8 98.7 157.7 99 157.4 98.9 157.3 99.1 156.7 99.2 156.6 99 156.3 99 156.1 99.2 155.7 99 155.3 99.2 154.9 99 154.4 99.1 154.3 99.3 153.9 99.1 153.6 99.4 153.1 99.5 152.7 99.4 152.4 99.4 152 99.7 151.8 99.6 151.5 99.3 150.8 99.1 150.4 99.3 149.7 99.4 149.1 99.2 148.9 98.9 148.5 99.2 148.4 99.4 148 99.6 147.7 99.6 147.5 99.2 147.2 99.2 146.8 99.5 146.4 99.4 146.1 99 146 99.2 145.8 99 145.3 99.2 145.3 99.3 144.6 99.7 144.3 99.7 144.2 99.9 143.7 100.1 144.2 100.6 144 100.9 144.3 101.2 144.2 101.6 145 101.5 145.2 101.6 145.7 101.4 145.8 101.6 145.6 101.9 145.7 102.4 145.9 102.9 146.4 103.2 146.8 104.2 146.9 104.5 146.1 105.7 146.1 106.7 145.9 107.8 145.9 108.2 145.6 108.9 145.6 109.5 145.4 109.7 145.7 110.4 145.7 110.7 145.5 111.5 145.6 111.8 145.5 112 145.7 112.4 145.5 113.4 146.5 117.4 146.4 117.9 146.2 118 146 118.5 145.5 119 145.5 119.2 146.1 119.5 145.9 120 146 120.2 145.9 120.7 146 121 145.8 121.4 145.5 121.2 145.3 121.4 145.1 121.2 144.7 121 144.2 121.1 143.8 121.3 143.1 121.6 142.6 121.6 142.2 121.8 142.3 122.2 142.8 122.9 143.6 123.4 143.6 123.7 142.8 123.7 142.3 123.8 141.9 124 141.3 123.9 140.9 123.7 140.7 123.8 140.6 124.2 140.1 125 140.1 125.2 139.6 125.3 139.4 125.8 139.4 126.2 139.6 126.9 139.8 127.4 139.5 127.5 139.2 128 139.3 128.6 139.1 128.9 139.5 129.4 139.3 129.8 139.4 130.1 139.3 130.4 138.8 130.5 138.2 130.5 138 131 137.9 131 137.9 131.7 138.1 131.9 137.5 132.3 137.2 132 135.8 131.8 135.2 131.9 135.1 132.3 134.8 132.4 134.2 133.1 133.8 133 133.1 132.9 132.8 133.2 132.2 133.3 131.9 133.2 131.5 132.9 131.2 133 130.6 133.3 130.4 133.1 129.9 133.3 129.8 133.4 129.3 133.8 128.6 133.6 128.3 133.9 127.7 133.9 127.5 134.1 127.3 134 127 134 126.3 134.5 126.1 134.5 125.6 134.8 124.9 134.6 124.6 134.7 124.6 134.9 124.3 135.1 124 135.4 123.5 135.1 122.9 135.4 122.2 135.6 121.7 135.5 121.6 135.6 121.3 135.5 121.1 135.6 120.4 135.2 119.8 135.3 119.7 135.4 119.7 135.7 119.3 136.3 119.1 136.9 118.8 136.9 117.6 137.1 117.1 136.9 116.5 137.1 116.3 137.2 116.1 137.7 116.1 138.1 115.8 138.1 115.6 138.4 115.3 138.2 114.8 138.3 114.6 138.2 114.1 138.1 114 138.3 113.7 138 113.1 137.9 113.2 137.7 112.7 137.4 112.3 137.2 111.7 137.5 111.3 137.1 110.7 137.1 110.3 136.7 110.2 136.4 109.7 136.2 109.5 136 108.9 136.4 108.5 136.3 108 136.7 107.8 136.7 107.2 136.8 106.9 137.2 106.6 138.2 106.1 138.5 105.7 138.6 105.6 138.9 105.7 139.4 105.4 139.8 105.3 140.2 104.9 140.3 104.7 140.5 104.3 140.8 104.1 141.1 103.9 141.6 103.5 141.9 103.2 141.9 102.8 142.2 102.4 142.2 102.4 142 101.8 142.5 101.9 141.9 101.6 141.5 101.7 141.3 101.1 141.6 100.7 141.7 100.4 141.4 99.9 141.3 99.7 141.3 99.6 141.6 99.4 141.6 99.1 141.2 98.6 141.5 98.3 142 98.1 141.8 97.7 141.6 97.7 141.4 97.2 141.6 96.9 141.5 96.6 141.6 96.6 140.9 96.5 140.6 96.8 140.1 97.2 139.9 97.4 139.6 96.8 138.9 96.8 138.5 97 137.9 97.1 137.7 96.9 137.2 96.5 137.2 95.7 137.5 95.3 137.9 94.6 137.9 93.9 138.4 93.7 138.3 93.4 138.6 93.1 138.6 92.6 138.2 92.2 138.4 91.8 138.2 91.7 137.9 91.4 138 91.2 137.8 90.7 137.1 90.4 136.9 90.2 137 90 137.4 89.8 137.6 90.3 139 89.9 139 89.7 138.7 88.7 138.4 88.5 138.8 88.2 139.1 87.8 138.9 87.4 139 86.8 139.5 86.4 139.6 85.8 140.1 85 140.3 84.7 140 84.4 140 84.4 139.7 83.2 139.6 83 139.7 82.3 139.5 82.1 139.8 81.4 140 81.7 140.3 80.9 140.9 80.6 141.5 80 141.8 79.7 142.6 80.1 142.9 80.2 143.2 80 144.6 79.7 144.6 79.6 144.9 79.3 145.1 79.3 145.2 78.9 145.7 78.6 145.7 77.9 145.6 77.1 145.2 76.8 145.2 76.4 145.7 75.6 145.8 75.9 146.3 75.7 146.9 75.5 147.1 75.7 147.2 75.7 147.6 76.1 147.7 76.1 147.9 76.1 148.5 76.3 148.7 76.4 149.3 76.3 149.7 76.3 150.3 76.6 150.4 77 150.3 77 150.7 76.9 151.3 76.6 151.7 76.2 151.3 76 151.3 75.6 151.6 75.3 152 75.5 152.3 75.6 153.1 75.3 153.7 75.5 154.7 75.3 155 75.6 155.4 76 155.6 76.1 156.1 76.7 156.5 77 156.3 77.4 156.5 77.4 156 77.7 155.7 77.9 155.8 78.4 155.2 79 155.6 80 155.9 80.5 156.2 80.8 156.5 81.2 156.5 81.4 157 81.9 157.3 82.2 157.3 82.6 158.1 83.1 158.3 83.3 159 83.6 159.1 83.4 160 82.9 160.4 82.4 160.7 82.5 161.2 82.3 161.3 82.3 162 82 162.5 82 163.2 82.2 164.2 82.5 164.4 82.2 164.9 82.1 165.6 82.1 166 81.9 166.3 82.3 167 82.4 167.3 81.7 167.7 81.5 167.7 81.3 168 81 168.1 81.1 169.5 81.5 169.9 81.4 170.1 81.7 170.3 82.1 170.3 82.1 170.6 82.3 171 82.4 171.6 82 171.8 82.1 172.2 81.8 172.5 81.4 172.4 80.8 172.6 80 172.5 79.7 172.9 78.9 172.9 78.8 172.5 78.6 172 78.4 171.9 77.7 172.3 77.6 171.9 77.2 171.8 76.9 172.1 76.7 171.8 76.4 171.8 76 172.2 75.9 172.6 75.7 172.7 75.8 173.1 75.7 173.6 76 173.6 76.2 174.2 76.6 174.2 76.8 174 77.5 174 77.6 174.7 78 174.9 78.2 174.6 78.6 174.7 78.4 175.2 78.5 175.5 78.6 176.1 79 176.2 79 175.8 79.7 175.8 80 175.6 80.2 175.8 81.2 176 81.1 176.2 81.6 176.8 82 176.7 82.5 177.1 83 177.3 82.7 177.8 82.9 178.2 82.8 178.7 82.5 179.2 82.6 180 83.1 179.8 83.3 180.1 83.4 179.6 83.8 179.8 84.3 179.9 84.9 180.3 85.5 181 85.9 181.6 86.3 182.7 86 182.9 86.4 183.7 86.5 184.9 85.9 185.4 85.8 185.8 86.1 186.6 86.1 187 85.7 186.8 85.5 187.5 85.1 187.4 84.7 187.6 84.6 188.4 84.8 188.9 85.1 189.2 85.3 189.1 85.7 189.3 85.7 189.8 85.9 190.7 85.5 191.4 85.6 191.6 86.1 191.8 86.2 191.6 86.8 191.8 87.4 192.1 87.5 191.7 88 192 88.5 191.7 88.8 191.9 89.3 191.5 89.6 191.9 89.3 192.2 89.3 192.5 89.1 192.7 89.1 193.3 89.9 193.8 90.3 195 91 195.1 91.3 195.8 91.8 196.2 92.1 196.1 92.7 196.5 92.8 196.8 93.5 197.6 94.6 197.6 94.7 197.8 94.8 198.2 95.1 198.6 95.6 198.9 96.2 198.8 96.7 199 96.8 199.2 97.2 199.4 97.4 199.2 97.6 199.6 98 199.5 98.3 199.2 98.6 199.4 98.9 199.1 99.1 199.5 99.3 199.5 99.6 199.9 99.7 199.7 99.9 199.9 100.5 199.9 100.6 200.2 100.8 200 101.6 200.2 101.3 200.4 101.2 200.7 100.5 201.1 100.1 201.3 100 201.8 99.7 202.8 100 203.4 99.8 204.2 99.9 204.4 100.3 204.4 100.4 204.9 100.1 205.2 100.3 205.8 100.6 206 100.3 206.4 100.4 207 100.6 207.1 100.2 208.3 100 208.4 99.9 208.9 100.3 209.2 100.1 209.8 100.2 210.1 100.7 210.5 101.2 210.6 101.4 210.8 101.3 211.4 101.9 211.1 102.3 211.3 102.4 211.5 102.3 212 102.5 212.1 103 211.9 103.6 212.2 103.6 212.5 104 212.8 103.7 213.1 104.3 213.5 104.7 214.1 104.8 214.6 105.4 214.3 105.5 214.6 106 215.1 106.1 215 105.9 214.3 106.2 214.1 106.5 214.3 107.4 214.2 107.5 214.5 108 214.7 108.4 214.5 108.8 214.6 109.1 214.8 109.8 214.8 110.4 214.9 110.9 214.7 111.1 215 111.9 215.3 112.2 215.1 112.5 215.2 113.1 215.3 113.8 214.9 113.7 214.5 114.3 213.7 114.3 213.3 114.6 213.2 114.7 212.7 115.4 211.8 115.3 211.5 115.6 211.4 115.9 211.5 116.1 211.1 116.4 211.1 116.6 210.7 116.5 210.3 116.8 209.8 116.7 209.6 117.3 209.3 117.6 209.5 118.8 208.8 118.8 208.5 119.2 208.3 120.1 208.4 119.5 207.3 119.9 206.7 120.3 206.4 120.7 206.5 121.4 205.9 121.4 206.3 122 206.8 122.2 206.6 122.4 206.9 122.8 206.7 123.2 207 123.4 207.4 123.3 207.7 123.9 207.9 124.7 208 125.1 208.3 125.4 208.3 125.7 208.6 126.2 208.8 126.1 208.4 126.3 208.5 126.4 208 126.7 207.8 127.1 207.8 127.1 208.1 127.4 208.4 127.8 208.5 127.9 209.1 128.3 209.1 128.6 208.9 128.8 209.1 129.3 209 129.4 209.3 129.9 209.4 129.9 209.6 130.3 210.1 130.3 210.6 131.8 211 132.3 210.8 132.9 210.9 133.3 211.1 134 211.1 134.3 210.8 134.6 210.9 135 210.8 135.3 210.5 135.3 209.6 135.4 209.3 135.7 209.4 135.9 209.3 136.7 209.1 136.9 209 137.3 209 137.7 208.7 138 208.8 138.3 208.7 138.6 208.2 138.6 207.7 139.1 207.8 139.5 207.2 139.9 207.2 140.1 207.5 140.6 207.5 141.2 207.8 141.4 208.1 142 208.7 142.5 208.4 142.7 208.2 143.4 208.4 143.5 208.6 144.1 208.8 144 209.1 144.1 209.6 143.9 210.1 143.9 210.9 144.5 211.3 144.6 211.7 144.9 212.1 145.3 212.3 146 212.1 146.2 212.4 146.7 212.5 147.3 212.9 147.6 212.9 148.1 213.3 148.4 213.3 148.4 213.6 148.9 213.6 149.1 213.8 149.6 213.6 150.6 213.8 150.6 213.9 151.4 213.9 151.7 213.6 152.6 213.5 153.2 213.9 153.3 214.4 153.7 214.3 153.9 214.5 154.3 214.4 155 214.2 155.5 214.2 156.4 213.8 156.7 213.8 157 213.4 156.8 212.9 157.4 212.9 158 212.7 158.5 212.8 159.2 212.7 159.5 212.7 160.1 212.5 161.3 212.2 161.8 212.1 162.1 211.8 162.6 211.8 163.4 212 164.6 211.7 165.2 212.3 165.3 212.9 166.5 213.4 166.9 213.9 167.3 213.9 167.8 213.1 168.2 212.9 169.3 212.8 169.5 212.9 170.2 212.9 170.5 213 171.5 212.4 171.6 212.5 172 212.2 172.1 211.8 172.5 211.5 172.8 210.8 173 210.8 173.3 210.4 173.2 210.2 173.4 209.5 174 209.5 174.3 209.2 175 209.3 175.4 209 175.9 208.9 176.4 209.2 176.6 209 177.2 209.1 178.1 209 178.6 208.6 179.4 208.7 179.7 208.7 179.8 209.1 180.2 209.2 180.3 209 180.9 208.8 181.3 209 181.6 208.9 182.2 209.2 182.3 208.9 182.7 208.7 183.5 208.7 184.1 208.4 184.3 208.1 184.5 208.3 184.9 208.2 185.1 208.4 185.1 209 186 209.3 186.4 209.2 187.4 209.1 187.7 209.3 188.3 209.2 188.4 209.3 189.1 209.3 189.5 209.2 189.8 208.9 189.9 209 190.7 209.1 191.1 209.2 191.5 209 191.9 209.1 192.1 208.9 192.4 209 193.1 209.2 193.1 209 193.6 209.1 194.1 209.1 194.3 209.6 195 209.5 195.3 209.9 195.3 210.4 195.8 210.7 196.3 211.7 196.5 211.7 196.7 211.2 197.1 211.1 197.4 211.2 197.9 211.1 198.1 211.7 198.6 211.8 198.9 212.1 199.3 212.3 199.4 212.6 200.1 212.7 200.4 212.3 200.8 213.1 201.2 213.1 201.6 213.3 202.4 214.3 203.3 214.7 203.5 215 204.3 215.3 204.7 215.6 205.2 215.6 206.1 215.7 206.3 215.9 206.4 215.1 206.9 214.8 207.2 214.3 207.4 213.8 207.2 213.6 207.5 213.6 207.6 213.9 208.4 214.2 208.2 214.5 208.7 214.9 209 215.2 209.8 215.3 210.6 215.8 211.1 215.9 211.6 215.8 212.3 216.1 212.7 216.1 213.7 216.8 213.9 217.4 214.2 217.6 214.9 217.6 215.5 216.8 216.4 217.1 216.8 216.9 216.6 216.3 216.7 215.6 216.3 215.4 216.6 214.7 216.3 214.4 216.7 213.2 216.5 213 216.6 212.7 216.7 212.1 216.5 211.9 215.6 211.5 214.9 211.5 214.8 211.1 214.2 211 214.1 210.6 214.2 210.2 214 210.2 214.2 209.6 214.5 209.5 214.3 209.1 214.5 208.3 214.7 208.4 215.7 207.5 216.3 207.5 216.8 207.6 217.3 207.5 217.5 207.1 218.2 207.1 218.3 206.8 218.7 206.6 219 206.8 219.8 206.9 219.7 206.6 219.9 206.1 219.8 205.8 219.8 205.2 219.1 204.6 219.3 203.8 218.8 203.2 218.9 202.8 218.7 202.4 218.7 201.7 218.5 201.4 218.1 201.1 217.5 201.2 217.2 200.7 216.8 200.5 217 200 216.8 199.6 216.6 199.5 216.2 199 215.2 198.3 214.7 198.2 214.6 198 214.1 197.8 214.9 192.4 215.2 191.1 214.1 191.1 213.7 191.1 213.5 191.9 212.9 191.7 211.9 190.4 212.3 189.8 211.9 189.7 211.8 189.5 211.9 188.8 212.1 188.6 213.1 188.8 213.7 188.8 214 189.1 214.6 189 215 188.8 215 188.4 215.6 188.4 215.9 188.1 216.3 188.1 216.4 187.9 216.7 187.7 216.5 187.3 216.9 187.3 217.4 187.5 219 187.5 219.6 187.4 219.8 187.5 221.5 187.3 222 187.1 222.5 187.2 223.8 186.6 224.3 186.7 225.9 186.5 226 186.3 227 186.4 227.6 186.3 227.7 186.2 228.5 185.9 229.7 185.7 230.3 185.8 230.5 185.6 231.1 185.4 232.1 185.6 232.4 185.5 232.4 185.2 232.1 184.9 232.1 184.5 232 183.9 232.1 182.9 232.4 182.7 233.8 181.6 235 180 235.6 178.5 236.4 176.1 237.2 172.9 238.4 171.3 238.6 170.4 238.9 168.3 243.9 168 246 168.1 246.7 166.7 246.7 165.7 247.6 164.6 248.6 163.2 250.3 161.6 253.5 159.2 255.3 159.1 255.9 158.2 256.4 157.7 257.3 157.2 257.7 157.1 258.5 156.7 258.7 156.7 258.9 157.2 259.2 157.4 259.1 157.7 259.5 158.6 259.8 159.2 260.2 158.3 260.8 157.8 261.2 157.6 262.3 156.8 263.1 156.5 263.9 156.5 264.3 156.4 264.7 156.4 266 155.9 266.5 155.6 267 155.1 267.2 154.7 267.3 154.3 266.9 153.2 267.8 152.5 266.7 151.1 266.8 150.8 267 150.2 266.3 149.8 266.7 149.4 266.8 148.7 267.2 148.4 267.5 148 268.1 147.9Z","710000":"M501.3 368.1 502.1 368.3 502.8 368.7 503.7 369.9 504 370.9 504.2 371.8 504.2 372.2 504.4 372.7 504.9 373.3 505.3 373.4 505.7 373.2 506.6 373.5 506.7 373.3 506.5 372.4 506.8 371.8 506.8 371.2 506.6 370.8 506.4 368.8 506.7 366.2 507 365.5 507 364.8 507.5 364.5 508.3 363.8 508.7 363.2 508.8 362.4 509.1 361.9 509.5 361 509.7 360.3 509.7 359.4 510.1 359.2 510.2 358.7 510 358.1 510.1 357.2 510.4 356.6 510.4 355.5 510.5 354.8 510.4 354.2 510.7 351.6 510.7 349.8 511 348.7 510.7 348.1 510.6 347.8 510.9 347.3 511 346.9 511.9 344.8 511.9 343.9 512.2 343.2 512.3 342.6 512.2 341.6 511.8 341.1 511.4 340.4 511.3 339.3 512 338 512.6 337.1 512.3 336.9 511.9 336.9 511.4 335.8 510.7 335.9 510 335.8 509.7 335.8 509.2 335.6 509.1 335.2 508.6 335.1 508.2 334.6 507.8 334.5 507.3 334.6 506.4 335.1 506.2 335.5 505.9 336.5 505.4 336.8 504.3 337.1 503.7 337.8 503.4 337.9 502.6 338.4 502.6 338.9 502.2 339.6 501.9 340.5 501.8 341.6 501.3 342.6 500.7 343 500 343.8 499.8 345.1 499.3 345.8 499 346.6 498.9 347.3 498.5 348.1 498.4 348.8 497.9 349.6 497.3 351.2 497.1 351.9 496.9 352.9 496.2 353.4 495.6 354.7 495.8 356 496.2 356.8 496.3 358.7 496.1 359.3 495.9 361.8 496 362 497.2 362.4 497.5 363.5 498.3 365.4 499.4 367 499.6 367.3ZM536 322.5 536.4 322.3 536.2 322ZM525.5 326.5 525.8 326.6 526.1 326.4 526.1 326.1 525.8 326 525.5 326.3ZM491.2 357.1 491.7 357 491.5 356.5 490.8 356.5 490.7 356.9 490.4 356.8 490.4 357.4 490.6 357.7 490.9 357.6ZM527.3 324 527.7 323.9 527.5 323.7ZM489.7 356.4 489.8 357 489.4 357.3 489.9 357.2 489.9 356.4ZM490 359.1 490 359.5 490.2 359.5ZM490.1 355.9 490.7 356.4 490.7 355.9 490.4 355.8ZM512 330.1 512.2 330.3 512.2 329.9ZM511.5 363.8 511.6 364.1 512 364.2 512 363.7ZM513 370.2 513 370.6 513.4 370.8 514 371 514.1 370.7 513.8 370.6 513.7 370.1ZM512.5 331.5 512.7 331.8 512.8 331.5ZM489.5 361.1 489.7 361.4 489.8 361.1ZM500.6 369.5 501 369.2 500.8 369.1Z","810000":"M434.6 375.6 434.3 375.8 434.1 376.2 433.5 376.7 433.6 377.2 433.9 377.4 433.9 377.3 434.2 377.2 434.7 377.4 434 378 434.1 377.7 433.4 377.9 433.3 378.3 432.9 378.9 433 379.3 433.5 379 433.9 379 434.3 378.7 434.5 379 434.8 378.7 434.6 378.6 434.8 378.3 434.8 377.9 435.2 377.6 435.7 377.6 436 377.8 435.7 378.1 436.3 378.6 436.6 378.5 436.7 378.8 437.3 378.8 437.1 378 437.2 377.7 437.5 378 437.8 378 437.8 377.6 437.3 377.3 437.3 376.7 437.7 376.7 438.1 377.1 438.5 376.9 438.4 376.3 438.6 376.1 438.6 376 438.2 376 437.7 375.6 437.2 376.1 436.6 376.3 436.4 376.1 436.7 375.8 436.9 376.1 437.8 375.3 437.5 375.4 437.2 375.2 437 375 436.9 374.9 436.6 375.2 436.6 375 436.5 374.9 435.9 374.9 435.8 375.1 435.2 375.2 435.1 375.5ZM436 378.7 435.8 378.5 435.8 379.2 436.2 379.1 436.3 378.8ZM437.6 376.8 437.7 377.2 437.9 377ZM437.7 376.7 437.7 376.7ZM437.6 376.9 437.6 376.8ZM437.8 377.6 437.8 377.6ZM437.7 376.7 437.7 376.7ZM438.3 377.3 438.3 377.3ZM437.8 377.6 437.8 377.6Z","820000":"M430 380.5 430.5 380.1 430.1 379.5 429.9 379.3 429.7 379.4 429.7 379.7 429.9 380.1ZM430.2 379.4 430.1 379.4 430.1 379.5Z"},"islands":"M553.2 327 552.8 327.2 552.6 327.3 552.4 327.2 552 327.2 551.8 327.2 551.6 327.2 551.3 327.3 551 327.1 550.7 327.1 550.3 327.2 550 327.5 549.8 327.9 549.4 327.7 549 327.7 548.8 327.6 548.5 327.7 548.5 327.9 548.4 327.9 548 328.3 548 328.6 547.9 328.8 547.6 328.9 547.4 329.3 547.1 329.5 546.7 329.8 546.3 330.2 546.1 330.3 545.8 330.5 545.4 330.6 545.2 330.8 545 331.2 544.9 332 544.9 332.5 545.1 332.8 545.1 333.2 544.9 333.5 544.9 333.9 545.2 334.3 545.3 334.7 545.2 335.3 545.2 335.7 545.4 335.9 545.9 336 546.5 336.1 546.6 336.3 546.8 336.7 547.2 336.6 547.7 336.6 547.9 336.9 548.1 337 548.7 337 549.1 337.2 549.5 337.3 549.7 337.5 550 337.5 550.3 337.6 550.7 337.5 551.1 337.5 551.2 337.4 551.4 336.5 552.1 336.3 552.7 336.4 553 336.3 553.1 336.2 553.2 335.6 553.7 335.2 553.9 335 554.4 334.8 554.6 334.9 555.3 334.8 555.3 334.2 555.7 334 555.8 333.7 555.8 333.5 556 331.9 556.3 331.2 556.4 331 556.6 330.7 556.9 330.5 557.2 330.3 557.4 329.9 557.6 329.7 558.1 329.4 558.4 329.3 558.3 328.5 558.1 328 557.8 327.1 557.7 327 557.3 327.1 557 327 556.8 326.8 556.6 326.7 556.5 326.3 556.3 326.2 556.1 326.4 555.6 326.5 555.4 326.7 555.3 326.7 554.7 326.5 554.3 326.5 554.2 326.8 553.9 326.7 553.4 326.7ZM564.6 418.3 564.8 418.5 565 418.3 564.9 418.1 564.7 418.1ZM570.4 394.3 570.6 394 570.8 393.9 570.5 394.3 570.8 394 571 393.6 571 393.3 570.9 393.3 570.9 393.6 570.5 394ZM563.5 418.5 563.6 418.6 563.8 418.6 563.9 418.4 563.7 418.2ZM560.6 343.7 561 343.5 560.7 343.8 561.1 343.6 561 343.4 560.5 343.6ZM594.6 354.4 594.6 354.7 594.7 354.8 595.3 354.8 594.7 354.7 594.7 354.3 594.8 354.2 595 354.5 595.3 354.5 595 354.4 594.8 354.1 594.7 354.2ZM564.8 417.9 565.1 417.9 565.1 417.7 564.9 417.7ZM562 348.6 562.3 348.6 562.5 348.5 562.5 348.3 562.3 348.2 561.9 348.4 562.3 348.4 562.3 348.5ZM561.6 348.3 561.2 348.6 561.1 348.8 561.4 348.9 561.8 348.6 561.3 348.8 561.3 348.6 561.7 348.3ZM573.8 397.2 574 397.4 574.3 397.6 574.7 397.6 575.2 397.5 576 397.1 576.4 397 576.6 396.8 576.7 396.3 576.9 396 577.3 395.8 577.4 395.6 577.3 395.3 577.2 395.2 577 395.2 576.7 395.2 575.9 395.7 575.5 396.2 574.9 396.6 574.6 396.8 574 397ZM574.3 390 574.5 390.3 574.6 390.6 574.7 390.4 574.6 390.2ZM574.2 390.2 574.3 390.5 574.5 390.5 574.3 390.2ZM563.3 347.9 563.5 348 563.9 347.9 563.9 347.8 563.7 347.7 563.5 347.8ZM562.1 347.2 562.2 347.1 562.3 346.8 562.2 346.7 562.2 347ZM564.7 390.1 564.6 390 564.5 390.1ZM573.3 398.5 573.5 398.6 573.5 398.5ZM575.5 390.7 575.5 390.9 575.7 390.9 575.6 390.5ZM564.7 344.1 564.6 344.2 564.7 344.3 565.1 344.3 564.9 344.1ZM578.2 381.7 578.2 381.9 578.3 381.9 578.5 381.6 578.3 381.5ZM584.4 385.3 584.5 385.4 584.6 385.7 584.8 385.5 584.9 384.9 584.8 384.8 584.6 384.9ZM577.8 383.9 577.9 384.1 578.1 384.1 578.1 383.8ZM573.1 397 573.2 397.2 573.4 397.2 573.5 397ZM549.6 398.7 549.6 398.9 549.9 398.8 550.2 398.5 550.7 397.9 551 397.7 551.4 397.7 552.2 397.8 552.3 397.7 552.1 397.5 551.6 397.4 551.1 397.4 550.7 397.5 550 398.1ZM586.8 390 586.9 390.1 587.1 389.9 587 389.8ZM566.1 349.8 566.6 349.7 566.8 349.5 566.7 349.4 566 349.5 565.9 349.7ZM566.4 390.2 566.6 390.4 567 390.4 566.7 390.1ZM576.9 379 577 379.1 577.2 378.9 577.5 379 577.6 378.8 577.6 378.5 577.4 378.6ZM565.7 348.1 565.6 348.3 565.7 348.3 566.1 348.1 566.4 348.1 566.4 348 566.3 348ZM555.6 325.3 555.8 325.1 555.8 325ZM588 381.4 587.8 381.7 587.8 381.9 588.1 382 588.4 382 588.8 381.8 588.8 381.6 588.1 381.7 588.3 381.3 588.2 381.3ZM560.8 347.2 560.7 347.3 561 347.3 561 347.2ZM565.4 344.6 565.4 344.5 565.3 344.3 565.1 344.3ZM582.6 384.3 582.8 384.4 583 384.3 583 384.1 582.7 384.1ZM578 393.8 578.2 393.9 578.4 393.9 578.4 393.8ZM577.2 394.3 577.3 394.4 577.6 394.3 577.8 394.1 577.6 394.1ZM573.8 395 573.9 395.2 574.2 395.3 574.2 395.1 574.1 394.9ZM580.8 392.8 580.8 393 581.1 393.2 581.4 393.2 581.6 393 581.5 392.9 581 392.7ZM582.2 387.1 582.3 387.4 582.4 387.3 582.3 387ZM587.8 388.3 587.9 388.6 588 388.4ZM572.4 389.5 572.5 389.5 572.9 389.3 572.9 389.2 572.5 389.4ZM578.2 378 578.3 378 578.7 377.6 578.8 377.4 578.6 377.4 578.3 377.8ZM577.8 375.6 577.9 375.6 578 375.1 577.8 375.1ZM579.4 378.8 579.5 378.9 579.6 378.6 579.5 378.6ZM561.2 347.1 561.2 347.2 561.4 347.3 561.3 347ZM574.1 390 573.9 390 573.8 390.1 573.9 390.2ZM552.2 395.8 552.2 396 552.5 396 552.8 395.9 553 395.6 553 395.3 552.8 395.3 552.3 395.6ZM589.3 375.2 589.5 375.6 589.5 375.5 589.3 375.1ZM561.8 346.4 562 346.6 561.9 346.4ZM566.2 347.1 566.7 346.8 566.6 346.7 566.2 347ZM562.2 349.4 562.3 349.6 562.5 349.5 562.6 349.4ZM573.5 383.6 573.7 383.7 573.7 383 573.6 383ZM578.7 394.1 578.6 394.3 578.8 394.4 578.9 394.2ZM588.3 385.1 588.4 385.3 588.5 385.2ZM581.4 382.6 581.4 382.7 581.7 382.5 581.4 382.5ZM589.8 381 590 381 590 380.9ZM578.2 348.8 578.8 348.6 578.8 348.5 578.2 348.6ZM585.2 387.5 584.9 387.6 585 387.8 585.2 387.8 585.3 387.7ZM572.5 388 572.6 388.2 572.7 388.1ZM578 397.3 578.1 397.4 578.3 397.3 578.2 397.2ZM595 379.3 595.1 379.4 595.3 379.1 595.3 378.9 595.1 378.9 595 379.1ZM577.1 379.6 577.2 379.6 577.5 379.3 577.3 379.2ZM578.1 375.4 578.3 375.6 578.4 375.4 578.3 375.2ZM575.7 382.3 575.8 382.3 576.2 382.1 576.1 382 575.8 382.1ZM588.8 380.8 588.9 380.9 589.2 380.9 589.1 380.8ZM555.1 394.3 555.1 394.6 555.6 394.5 555.8 394.1 555.7 394ZM560.6 392 560.7 392 560.8 391.9ZM581.3 392.1 581.3 392.3 581.5 392.1ZM570.1 394.6 570.2 394.6 570.5 394.4 570.4 394.3ZM574.8 378.4 574.7 378.6 575 378.5 574.9 378.3ZM592.2 381.9 592.4 381.9 592.4 381.7 592.3 381.7ZM575.6 349.5 576.1 349.6 576.1 349.4 575.9 349.4ZM555.9 394.9 556.1 395 556.1 394.8 556 394.8ZM582.6 392.2 582.7 392.4 582.9 392.4 582.9 392.2 582.9 392 582.7 392ZM561 397.6 561 397.7 561.2 397.6 561.4 397.3 561.1 397.2ZM561.6 391.2 561.7 391.5 561.9 391.3 561.8 391.1ZM555.1 396.1 555.2 396.2 555.4 396.1 555.2 396ZM565.4 389.7 565.6 389.8 565.6 389.6ZM563.1 394.6 563.2 394.7 563.5 394.7 563.6 394.6 563.6 394.5 563.2 394.4ZM587.9 384.8 587.9 384.9 588.1 384.9 588 384.7ZM579.8 377.6 579.9 377.7 580 377.5ZM576.9 352 576.9 352.2 577.1 352.1ZM585.5 383.1 585.7 383.3 585.8 383.1 585.7 382.9ZM575 349.7 575 349.9 575.1 349.7ZM592.2 379.8 592.7 379.9 593 379.9 593 379.7 592.8 379.5 592.4 379.5ZM579 399.3 578.9 399.5 579.1 399.5ZM564.6 390.3 564.8 390.3 564.8 390.2ZM561.7 397 561.9 397 562.1 396.7 562 396.5 561.8 396.6ZM568 389.8 568.2 390 568.2 389.8ZM566.4 407.4 566.4 407.6 566.6 407.6 566.5 407.3ZM577.7 390.2 577.9 390.2 578.1 390 578 389.9 577.8 390ZM579.1 395.1 579.3 395.3 579.4 394.9 579.2 394.9ZM568.6 392.7 568.9 392.6 568.7 392.5ZM572.2 400.9 572.1 401.1 572.3 401ZM592.7 383.2 592.7 383.3 592.9 383.3 592.8 383.1ZM589.1 347.8 589.2 348.1 589.3 348 589.4 347.7 589.2 347.7ZM568.9 330.1 569.1 330.1 569.2 329.9 569.1 329.8 568.9 329.8 568.8 330ZM576.8 349.6 577 349.6 577.2 349.4 576.9 349.4ZM573.5 331.9 573.7 332 573.9 331.8 574 331.5 573.7 331.5 573.3 331.5 573.3 331.7ZM567 411.3 567.1 411.6 567.2 411.7 567.4 411.5 567.2 411.3ZM561.5 395.5 561.7 395.6 561.9 395.6 561.9 395.4 561.6 395.4ZM564.8 390 565 390.1 565.1 390ZM568.3 395.9 568.6 396 568.6 395.7ZM566.7 408.8 566.8 409 566.8 409.3 567 409.2 566.8 408.7ZM566.3 408.2 566.5 408.5 566.6 408.4 566.5 408.1 566.4 408.1ZM572.2 382.3 572.3 382.4 572.4 382.3ZM581.8 361.4 582 361.5 582.2 361.4 582.2 361.2 581.9 361.2ZM573.6 352.7 573.8 352.8 573.8 352.6ZM568.4 412 568.6 412 568.7 411.7 568.4 411.7ZM566.5 411.3 566.6 411.5 566.8 411.4 566.8 411.3ZM565.4 408.4 565.6 408.5 565.6 408.3ZM564.7 345.5 564.9 345.5 564.9 345.4 564.6 345.3ZM564.8 351.5 564.9 351.3 564.8 351.2 564.6 351.4ZM566.1 407.8 566.2 407.8 566.2 407.6ZM566.8 409.9 567 410 567.2 409.8 567.2 409.6 566.9 409.7ZM570.1 404.6 570.2 404.7 570.3 404.4ZM586.1 386.1 586.3 386.1 586.3 386ZM579.6 397.8 579.6 397.9 579.9 397.9 579.9 397.7ZM561 396.1 561.2 396.3 561.4 395.9 561.3 395.8ZM574.1 350.7 574.2 350.9 574.2 350.7ZM579.4 349.6 579.3 349.6 579.4 349.8ZM589.4 389 589.1 389.1 589.2 389.2 589.3 389.2ZM567 347.6 567.2 347.5 567.1 347.4ZM584 381.1 584.1 381.2 584.2 381.1ZM559.1 327.6 559.1 327.6ZM591.9 379.5 591.8 379.5 591.9 379.7ZM584.1 380.6 584.2 380.9 584.2 380.7ZM567.1 347.9 567.3 347.9 567.2 347.7ZM566.3 386.3 566.3 386.4 566.6 386.4 566.6 386.2ZM577.7 351.7 577.6 351.9 577.7 351.9ZM592.4 377.6 592.2 377.7 592.3 377.9 592.4 377.9ZM594.5 377.7 594.3 377.8 594.3 377.9 594.5 377.9ZM575.3 387.2 575.3 387.4 575.5 387.3 575.5 387.1ZM578.3 385.2 578.2 385.1 578.1 385.3 578.2 385.4ZM566.5 406.4 566.5 406.6 566.6 406.5ZM604.2 338.4 607.3 332.7 607.3 332.6 607.2 332.6 604.2 338.4 604.1 338.4ZM602.1 355.2 602.1 349.5 602 349.5 602 355.2 601.9 355.4 602 355.4 602.1 355.4ZM600 377 599.1 378.5 599.1 378.6 599.2 378.6 600 377 600.1 377 601 374.6 601.6 372.5 601.6 372.4 601.5 372.4 600.9 374.6ZM582.8 399.8 586.7 395.1 586.7 395 586.6 395 582.7 399.7 582.7 399.8ZM565.2 420.2 562.3 420.9 562.3 421 565.2 420.3 566.3 420 568.1 419.1 568.2 419.1 568.2 419 568.1 419 566.3 419.9ZM543.1 405.8 543.2 406.2 543.3 406.2 543.3 406.3 543.3 406.2 543.4 406.2 543.3 406.2 543.2 405.7 543.1 405 542.8 403.2 542.9 400.9 543 400.2 542.9 400.2 542.7 400.9 542.7 403.2 542.7 403.3 543 405ZM553.3 375.9 552.9 376.6 552.9 376.7 553 376.7 553.4 376 553.7 375.3 554 374.6 554.2 373.6 554.4 372.7 554.4 371.6 554.4 371 554.3 371 554.3 371.6 554.3 372.7 554.1 373.6 553.9 374.6 553.6 375.3ZM551.6 354.1 551.7 354.6 551.8 354.6 551.8 354.5 551.7 354.1 551.4 352.9 550.9 351.6 550.3 350.7 550 350.2 548.8 348.6 548.7 348.6 548.7 348.7 549.9 350.3 550.3 350.7 550.8 351.7 551.3 352.9Z","cities":{"重庆":[355.1,300.2,"CKG",500000],"北京":[436.7,176.6,"PEK",110000],"上海":[495.6,268.4,"SHA",310000],"杭州":[484.9,281.2,"HGH",330000],"深圳":[434.8,375.2,"SZX",440000],"广州":[426.0,369.4,"CAN",440000],"成都":[331.2,288.8,"CTU",510000]}};


/* flights.js */
/* Offline flight paths, provincial outlines and a paged graduate roster. */
(() => {
  'use strict';
  const board = document.getElementById('flight-board');
  if (!board) return;
  if (!graduates.length) {
    board.classList.add('ls-empty');
    board.textContent='毕业去向暂未发布。';
    $('#alumni .section-head p').hidden=true;
    return;
  }
  const find = selector => board.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const teamNames = new Map(teams.flatMap(t=>[t,...t.subteams]).map(t=>[t.id,t.name]));
  const group = person => teamNames.get(person.team) || person.team;
  const serial = n => String(n + 1).padStart(2,'0');
  const pageSize = 7;
  const pageCount = Math.ceil(graduates.length / pageSize);
  let pageIndex = -1;

  const {border,regions,islands,cities}=chinaMap;
  const origin=cities['重庆'];
  const routeCities=[...new Set(graduates.map(p=>p.city))].filter(city=>Object.prototype.hasOwnProperty.call(cities,city)&&city!=='重庆');
  const routePath=city=>{
    const [x,y]=cities[city],[u,v]=origin;
    const dx=x-u,dy=y-v;
    // Keep the short Chengdu arc tall enough to see the plane leave Chongqing.
    const crown=city==='成都'?47:Math.max(36,Math.abs(dx)*.48);
    const drift=city==='北京'?-44:city==='成都'?0:dy*.48;
    return 'M'+u+' '+v+' Q'+((x+u)/2+drift)+' '+((y+v)/2-crown)+' '+x+' '+y;
  };
  const planeShape='M24 0Q23 -3 16 -3L7 -3 -5 -20 -10 -20 -4 -3 -15 -2 -20 -8 -23 -8 -20 0 -23 8 -20 8 -15 2 -4 3 -10 20 -5 20 7 3 16 3Q23 3 24 0Z';
  const regionPaths=Object.entries(regions).map(([id,d])=>'<path id="fb-region-'+id+'" d="'+d+'"></path>').join('');
  const pins=routeCities.map(name=>{
    const [x,y]=cities[name];
    return '<path class="fb-link" d="'+routePath(name)+'"/><circle class="fb-stop" cx="'+x+'" cy="'+y+'" r="3.8"/>';
  }).join('');
  board.innerHTML = `
    <article class="fb-ticket" aria-label="毕业航线及名册">
      <div class="fb-cover">
        <header class="fb-air">
          <div><b>重庆</b><small>CKG</small></div>
          <i aria-hidden="true"><svg viewBox="-25 -22 50 44"><path d="${planeShape}"/></svg></i>
          <div><b id="arrival"></b><small id="arrival-code"></small></div>
          <span id="flight-no"></span>
        </header>
        <div class="fb-sky">
          <svg class="fb-flight" viewBox="0 0 640 450" role="img" aria-label="中国毕业去向航线示意图">
            <defs>
              <pattern id="fb-grid" width="34" height="34" patternUnits="userSpaceOnUse">
                <path d="M34 0H0V34" fill="none" stroke="#81bdff" stroke-opacity=".15" stroke-width=".7"/>
                <circle r="1" fill="#8acbff" opacity=".32"/>
              </pattern>
              <pattern id="fb-ink" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r=".81" fill="#7bd2ff" opacity=".38"/>
              </pattern>
              <linearGradient id="fb-land" x1=".14" y1="0" x2=".92" y2="1">
                <stop stop-color="#0f365b"/><stop offset=".4" stop-color="#0e2445"/><stop offset="1" stop-color="#12527c"/>
              </linearGradient>
              <linearGradient id="fb-edge" x1="0" y1="0" x2=".6" y2="1">
                <stop stop-color="#3a7cff"/><stop offset=".52" stop-color="#6ac3ff"/><stop offset="1" stop-color="#7ceaff"/>
              </linearGradient>
              <linearGradient id="fb-trace" gradientUnits="userSpaceOnUse">
                <stop stop-color="#93faff"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#ffbe5a"/>
              </linearGradient>
              <radialGradient id="fb-city"><stop stop-color="#ffe9b0" stop-opacity=".87"/><stop stop-color="#ffb545" offset=".34" stop-opacity=".38"/><stop stop-color="#ff8d22" offset="1" stop-opacity="0"/></radialGradient>
              <path id="fb-country" d="${border}"/>
            </defs>
            <rect width="640" height="450" fill="url(#fb-grid)"/>
            <g stroke-linecap="round" stroke-linejoin="round">
              <use href="#fb-country" transform="translate(0 4)" stroke="#1c65a7" stroke-width="2.6" fill="#0e3d7b" opacity=".72"/>
              <use href="#fb-country" fill="url(#fb-land)" stroke="#2f87ed" stroke-width="6" stroke-opacity=".2"/>
              <use href="#fb-country" fill="url(#fb-ink)"/>
              <g class="fb-regions">${regionPaths}</g>
              <use href="#fb-country" fill="none" stroke="url(#fb-edge)" stroke-width="1.64"/>
              <g class="fb-islands">
                <rect x="534" y="318" width="82" height="112" rx="3" stroke="#4983b5" stroke-width="1" fill="#0a1c35" fill-opacity=".55"/>
                <path d="${islands}" stroke="#72bbf7" stroke-width="1.28" fill="#19407b"/>
              </g>
              <g class="fb-destinations">${pins}</g>
              <path id="fb-route" stroke="#ffdb9d" fill="none" stroke-width="2.3" stroke-dasharray="4 5"/>
              <path class="fb-trail" stroke="url(#fb-trace)" fill="none" stroke-width="3.5"/>
              <g class="fb-origin" transform="translate(${origin[0]} ${origin[1]})">
                <circle r="16" fill="#11bed7" opacity=".18"/><circle r="10" fill="#1ea1bd" fill-opacity=".4" stroke="#9dffff" stroke-width="1.4"/>
                <circle r="4.6" fill="#e0ffff"/>
                <path d="M-8 8l-14 16h-28" stroke="#8bf3ff" fill="none" stroke-width="1.6"/>
                <g transform="translate(-58 25)"><rect x="-36" y="-17" width="72" height="34" rx="4" stroke="#6acdec" fill="#07192e"/><text class="fb-city-label" fill="#adf8ff">重庆</text></g>
              </g>
              <g id="fb-target">
                <circle r="34" fill="url(#fb-city)"/><circle class="fb-pulse" r="13" stroke="#ffc568" stroke-width="2" fill="none"/>
                <circle r="9" stroke="#ffcd7e" fill="#af6009" stroke-width="1.8"/><circle r="4.5" fill="#fff4cc"/>
                <path id="fb-leader" stroke="#ffe4a1" stroke-width="1.6" fill="none"/>
                <g id="fb-label"><rect x="-36" y="-17" width="72" height="34" rx="4" fill="#ffce7c"/><text class="fb-city-label" fill="#231a0c"></text></g>
              </g>
              <g class="fb-position"><g class="fb-plane" fill="white" stroke="#071d3d" stroke-width="1.7"><path d="${planeShape}"/></g></g>
            </g>
            <g class="fb-compass" transform="translate(46 48)" fill="#81aacf"><text y="-17" font-size="13" text-anchor="middle">N</text><path d="M0 -11L7 11 0 7 -7 11Z"/><path d="M0 -11V7L7 11Z" fill="#355d8f"/></g>
          </svg>
          <div class="fb-navigation">
            <div class="fb-status"><i></i><span></span><b></b></div>
            <div class="fb-scrub" role="slider" tabindex="0" aria-label="航程进度，可拖动或按方向键调整" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div><i></i></div></div>
          </div>
        </div>
      </div>
      <div class="fb-roster">
        <div class="fb-caption">
          <h3>毕业生名册</h3>
          <div class="fb-pager" role="group" aria-label="毕业生名册分页">
            <button class="fb-prev" type="button" aria-label="上一页" title="上一页" aria-controls="alumni-list">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg>
            </button>
            <span class="fb-pages" role="status" aria-atomic="true"><b></b> / ${serial(pageCount-1)}</span>
            <button class="fb-next" type="button" aria-label="下一页" title="下一页" aria-controls="alumni-list">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg>
            </button>
          </div>
        </div>
        <div class="fb-grid fb-columns" aria-hidden="true">
          <span>姓名</span><span>组别</span><span>城市</span><span>毕业去向</span><span>毕业时间</span>
        </div>
        <div id="alumni-list" role="group" aria-label="毕业生去向"></div>
      </div>
      <div class="fb-paper">
        <div id="traveller" aria-live="polite" aria-atomic="true">
          <div class="passenger"><small>成员</small><h3></h3><span></span></div>
          <div class="employer"><small>毕业去向</small><h3></h3><span></span></div>
          <div><small>毕业时间</small><h3 class="year"></h3><span></span></div>
        </div>
        <div class="fb-stub">
          <div class="fb-bars" aria-hidden="true"></div>
          <span>登机凭证</span>
          <span>${sampleRoster?'虚构示例':'蓝山工作室'}</span>
        </div>
      </div>
    </article>`;
  const ticket = find('.fb-ticket');
  const plane = find('.fb-position');
  const sky = find('.fb-sky');
  const scrub = find('.fb-scrub');
  const hint = find('.fb-status span');
  const path = find('#fb-route');
  const trace = find('.fb-trail');
  const list = find('#alumni-list');
  const prevPage = find('.fb-prev'), nextPage = find('.fb-next');
  const rows = graduates.map((person, i)=>{
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'fb-grid boarding-row';
    row.innerHTML = `<strong class="person-label" data-index="${serial(i)}"></strong>
      <span class="record-group"></span><span class="record-city"></span>
      <strong class="record-company"></strong><span class="record-year"></span>`;
    const values = [person.name, group(person), person.city, person.company, person.year+'年'];
    values.forEach((value,j)=>row.children[j].textContent=value);
    row.setAttribute('aria-label', values.join('，')+'毕业');
    row.addEventListener('click', ()=> {
      select(i);
      if (ticket.getBoundingClientRect().top < 62) {
        ticket.scrollIntoView({block:'start', behavior:motion.matches?'instant':'smooth'});
      }
    });
    return row;
  });
  function showPage(index){
    const page=Math.floor(index/pageSize);
    if(page===pageIndex)return;
    const start=page*pageSize;
    const active=document.activeElement;
    list.replaceChildren(...rows.slice(start,start+pageSize));
    find('.fb-pages b').textContent=serial(page);
    prevPage.disabled=page===0;
    nextPage.disabled=page===pageCount-1;
    // Keep keyboard focus in the pager when the activated control becomes disabled.
    if(active===prevPage && prevPage.disabled)nextPage.focus({preventScroll:true});
    if(active===nextPage && nextPage.disabled)prevPage.focus({preventScroll:true});
    if(pageIndex!==-1 && !motion.matches){
      list.getAnimations().forEach(anim=>anim.cancel());
      list.animate([
        {opacity:.3, transform:'translateX('+(page>pageIndex?16:-16)+'px)'},
        {opacity:1, transform:'translateX(0)'}
      ],{duration:280,easing:'ease-out'});
    }
    pageIndex=page;
  }
  prevPage.addEventListener('click',()=>select((pageIndex-1)*pageSize));
  nextPage.addEventListener('click',()=>select((pageIndex+1)*pageSize));

  function showRoute(city){
    const [x,y,code,province]=cities[city];
    const [u,v]=origin;
    const [tx,ty]=city==='成都'?[-57,-30]:city==='深圳'||city==='广州'?[58,27]:city==='北京'?[61,-28]:[61,-21];
    find('.fb-region-active')?.classList.remove('fb-region-active');
    find('#fb-region-'+province).classList.add('fb-region-active');
    find('#arrival-code').textContent=code;
    find('#fb-target').setAttribute('transform','translate('+x+' '+y+')');
    find('#fb-label').setAttribute('transform','translate('+tx+' '+ty+')');
    find('#fb-label text').textContent=city;
    find('#fb-leader').setAttribute('d','M'+Math.sign(tx)*7+' '+Math.sign(ty)*7+' L'+Math.sign(tx)*22+' '+ty+' H'+tx);
    find('.fb-flight').setAttribute('aria-label','中国毕业去向航线示意图，重庆至'+city);
    for(const [attr,val] of Object.entries({x1:u,y1:v,x2:x,y2:y}))find('#fb-trace').setAttribute(attr,val);
    const d=routePath(city);
    path.setAttribute('d',d);trace.setAttribute('d',d);
    length=path.getTotalLength();
  }
  let frame=0, queued=false, length=0, onStage=false, current=0;
  let pointer=null, lastIndex=-1, issuePending=false;
  const clamp = x => Math.max(0,Math.min(1,x));
  function state(next){

    sky.dataset.state=next;
    hint.textContent=({docked:'已抵达',flying:'飞行中',drag:'调整航程',idle:'准备起飞'})[next];
  }
  function place(progress){
    current=progress;
    const pos=path.getPointAtLength(progress*length);
    const a=path.getPointAtLength(Math.max(progress*length-2,0));
    const b=path.getPointAtLength(Math.min(progress*length+2,length));
    const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    const size=Math.min(1.03,length/95+.18);
    plane.setAttribute('transform','translate('+pos.x+' '+pos.y+') rotate('+angle+') scale('+size+')');
    trace.style.strokeDasharray=progress*length+' '+(length+1);
    const pct=Math.round(progress*100);
    scrub.setAttribute('aria-valuenow',String(pct));
    find('.fb-status b').textContent=pct+'%';
    scrub.style.setProperty('--percent',pct+'%');
  }
  function dock(){
    cancelAnimationFrame(frame);
    place(1);
    state('docked');

  }
  function fly(){
    queued=false;
    cancelAnimationFrame(frame);
    if(issuePending && !motion.matches){
      const paper=find('.fb-paper');
      paper.getAnimations().forEach(anim=>anim.cancel());
      paper.animate([
        {opacity:.25,transform:'perspective(480px) rotateX(-14deg) translateY(12px)',transformOrigin:'top'},
        {opacity:1,transform:'perspective(480px) rotateX(0deg) translateY(0)',transformOrigin:'top'}
      ],{duration:410,easing:'cubic-bezier(.18,.75,.22,1)'});
    }
    issuePending=false;
    if(motion.matches || current>=.996){dock();return}
    state('flying');
    const start=performance.now(), from=current, duration=2800*(1-from);
    function tick(now){
      const t=clamp((now-start)/duration);
      place(from+(1-from)*t*t*(3-2*t));
      if(t<1)frame=requestAnimationFrame(tick);
      else dock();
    }
    frame=requestAnimationFrame(tick);
  }

  function preview(clientX){
    const box=scrub.getBoundingClientRect();
    place(clamp((clientX-box.left)/box.width));
  }
  function hold(){
    cancelAnimationFrame(frame);
    queued=false;
    state('drag');
  }
  scrub.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || pointer)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:e.pointerType!=='touch'};
    scrub.setPointerCapture(e.pointerId);
    if(pointer.drag){hold();preview(e.clientX)}
  });
  scrub.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    if(!pointer.drag){
      const dx=Math.abs(e.clientX-pointer.x),dy=Math.abs(e.clientY-pointer.y);
      if(dx<5 || dx<dy)return;
      pointer.drag=true;
      hold();
    }
    preview(e.clientX);
  });
  function release(e){
    if(pointer?.id!==e.pointerId)return;
    const {drag,x,y}=pointer;
    pointer=null;
    if(e.type==='pointerup' && (drag || Math.hypot(e.clientX-x,e.clientY-y)<8)){
      hold();preview(e.clientX);fly();
    }else if(drag)fly();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(event=>scrub.addEventListener(event,release));
  scrub.addEventListener('keydown',e=>{
    const keys={Home:0, End:1, ArrowLeft:current-.05, ArrowRight:current+.05, ArrowUp:current+.05, ArrowDown:current-.05};
    if(pointer || !Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    hold();place(clamp(keys[e.key]));
  });
  const resume=()=>{if(!pointer && sky.dataset.state==='drag')fly()};
  scrub.addEventListener('keyup',resume);
  scrub.addEventListener('blur',resume);

  function select(index){
    showPage(index);
    const p=graduates[index];
    pointer=null;
    state('idle');
    issuePending=lastIndex>=0 && lastIndex!==index;
    lastIndex=index;
    rows.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===index)));
    find('#flight-no').textContent='LS '+String(p.year).slice(-2)+serial(index);
    find('#arrival').textContent=p.city;
    find('.passenger h3').textContent=p.name;
    find('.passenger span').textContent=group(p);
    find('.employer h3').textContent=p.company;
    find('.employer span').textContent=p.role;
    find('.year').textContent=p.year+'年';
    find('.year + span').textContent=p.city;
    cancelAnimationFrame(frame);
    queued=false;
    const mapped=routeCities.includes(p.city);
    sky.classList.toggle('ls-unmapped',!mapped);
    scrub.hidden=!mapped;
    if(!mapped){
      find('.fb-region-active')?.classList.remove('fb-region-active');
      find('#arrival-code').textContent=p.city==='重庆'?'CKG':'';
      find('.fb-flight').setAttribute('aria-label','毕业去向 · '+p.city);
      hint.textContent=p.city==='重庆'?'留在重庆':'该城市暂无航线';
      find('.fb-status b').textContent='';
      return;
    }
    showRoute(p.city);
    place(0);
    if(onStage)fly();
    else queued=true;
  }
  const onScreen=new IntersectionObserver(([entry])=>{
    onStage=entry.intersectionRatio>=.36;
    if(onStage && queued)fly();
  },{threshold:.36});
  onScreen.observe(sky);
  motion.addEventListener('change',()=>{
    if(motion.matches && sky.dataset.state==='flying')dock();
  });
  followGraduate = id=>{
    const index=graduates.findIndex(item=>item.team===id);
    if(index<0)return;
    select(index);
    location.hash='alumni';
    document.getElementById('alumni').scrollIntoView({block:'start'});
  };
  select(0);
})();


})();
