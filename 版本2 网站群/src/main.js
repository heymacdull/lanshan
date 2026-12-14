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
