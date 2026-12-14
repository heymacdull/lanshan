'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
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
const skills=items=>`<div class="skills">${items.map(x=>`<span>${x}</span>`).join('')}</div>`;
function themeLabel(){
  const dark=root.dataset.mode==='night';
  setButtonName($('#mode'),dark?'切换日景':'切换夜景');
  $('meta[name="theme-color"]').content=dark?'#000932':'#afe7ff';
}
themeLabel();
$('#mode').onclick=()=>{
  root.dataset.mode=root.dataset.mode==='night'?'day':'night';
  try{localStorage.setItem('lanshan:mode',root.dataset.mode)}catch(e){}
  themeLabel();
};
function expandMenu(on){
  mast.classList.toggle('expanded',on);
  menu.setAttribute('aria-expanded',String(on));
  setButtonName(menu,on?'关闭导航':'打开导航');
}
menu.onclick=()=>expandMenu(!mast.classList.contains('expanded'));
document.addEventListener('click',e=>{
  if(!mast.contains(e.target)||e.target.closest('a'))expandMenu(false);
  if(!e.target.closest('#dialogue,.talk'))endTalk();
});
mast.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!mast.contains(event.relatedTarget))expandMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(mast.classList.contains('expanded')){expandMenu(false);menu.focus()}
    if(!$('#dialogue').hidden){endTalk();$('.talk').focus({preventScroll:true})}
  }
});
const sections=$$('main>section');
const links=$$('#navigation a');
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
addEventListener('resize',()=>{queueNav();if(innerWidth>960)expandMenu(false)});
updateNav();
if(!reduce.matches && window.IntersectionObserver){
  const reveal=new IntersectionObserver((entries,observer)=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('ready');observer.unobserve(e.target)}
  }),{rootMargin:'100px 0px'});
  $$('.reveal').forEach(el=>{el.classList.add('ready');reveal.observe(el)});
}
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Shanghai'});
function showTime(){
  const time=clock.format(new Date());
  $('time').setAttribute('datetime',time);
  $('time').setAttribute('aria-label','重庆时间 '+time);
  $('time').innerHTML=lettering(time);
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
// Conversations on the ridge
const lines=[
  ['想知道每天查课表用的 We 重邮是怎么做出来的？去项目图鉴翻翻看吧。','看看项目','#projects'],
  ['山脚下就是我们的工作室。有人画界面，有人写代码，还有人守着服务平稳运行。','认识团队','#departments'],
  ['不知道自己喜欢哪个方向？去营地试试三道小问题。','去营地','#join'],
  ['看见旁边的白猫了吗？摸摸它，说不定它会跟你打招呼。','认识蓝山','#about']
];
let line=0;
const dialogue=$('#dialogue'), talk=$('.talk');
function endTalk(){dialogue.hidden=true;talk.setAttribute('aria-expanded','false')}
function speak(){
  const [message,label,target]=lines[line++%lines.length];
  dialogue.hidden=false;
  talk.setAttribute('aria-expanded','true');
  $('#dialogue p').textContent=message;
  $('#dialogue a').textContent=label;
  $('#dialogue a').href=target;
  $('#nextLine').focus({preventScroll:true});
}
talk.onclick=speak;
$('#nextLine').onclick=speak;
$('#dialogue .close').onclick=()=>{endTalk();talk.focus({preventScroll:true})};
let pats=0;
$('.cat').onclick=()=>{
  const box=$('.cat').getBoundingClientRect();
  const heart=document.createElement('i');
  heart.innerHTML=icon('heart');
  heart.style.cssText=`position:fixed;z-index:5;pointer-events:none;font-size:25px;left:${box.left+box.width/2-12}px;top:${box.top-12}px`;
  document.body.append(heart);
  heart.animate([{opacity:1},{transform:reduce.matches?'none':'translateY(-75px)',opacity:0}],{duration:1150,easing:'ease-out'}).onfinish=()=>heart.remove();
  if(++pats%3===0)notify('喵！白猫记住你了');
};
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
  $$('.project-list button').forEach((button,n)=>pressed(button,n===i));
  $('.project-story').innerHTML=`
    <div class="edition"><span>${p.statusLabel}</span> ${p.year}</div>
    <h3>${p.name}</h3>
    <p>${p.summary}</p>
    <p class="project-tip">${hints[p.id]}</p>
    <button class="btn primary small-btn" aria-haspopup="dialog" id="read-case">${icon('book')}阅读项目档案</button>`;
  $('#read-case').onclick=()=>showProject(i);
  const demo=$('.screen');
  demo.setAttribute('aria-label',p.name+'互动演示');
  if(window.mountDemo)mountDemo(demo,p.id);
  if(!reduce.matches){
    demo.animate([{opacity:.35},{opacity:1}],{duration:260});
    $('.project-story').animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
}
function filterProjects(filter){
  $$('[data-filter]').forEach(el=>pressed(el,el.dataset.filter===filter));
  visibleProjects=projects.filter(p=>filter==='all'||p.status===filter);
  $('.project-list').innerHTML=visibleProjects.map((p,i)=>`<button data-project="${i}">${p.name}</button>`).join('');
  $$('.project-list button').forEach((el,i)=>el.onclick=()=>pickProject(i));
  pickProject(0);
}
$$('[data-filter]').forEach(el=>el.onclick=()=>filterProjects(el.dataset.filter));
filterProjects('all');
function sheet(markup){
  content.innerHTML=markup;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  const title=$('#modal-title');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
}
function showProject(i){
  const p=visibleProjects[i];
  sheet(`<div class="case-tab">${lettering("PROJECTS")}<span>项目档案</span></div>
    <div class="sheet">
      <h3 id="modal-title">${p.name}</h3>
      <p class="byline">${p.year} · ${p.owner}</p>
      <p>${p.description}</p>
      <h4>遇到的问题</h4><p>${p.caseStudy.background}</p>
      <h4>我们的做法</h4><p>${p.caseStudy.solution}</p>
      ${skills(p.tech)}
      <div class="sheet-bottom"><button id="back-to-list">返回图鉴</button>
      <button id="next-project" class="btn small-btn primary">下一个项目</button></div>
    </div>`);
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
modal.addEventListener('close',()=>{answers=[];content.replaceChildren()});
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
  sheet(`<div class="sheet quiz-result"><div class="quiz-branch">lanshan / <b>${t.id}</b></div>
    <div class="kicker">推荐你先了解</div><h3 id="modal-title">${t.name}</h3>
    <p>${reasons[selection]}</p>${skills(t.tech)}
    <div class="sheet-bottom"><button id="again">重新测试</button><button id="keep-card">保存探索卡</button><button class="btn small-btn primary" id="visit-team">查看部门</button></div>
  </div>`);
  $('#again').onclick=startQuiz;
  $('#keep-card').onclick=async event=>{
    const b=event.currentTarget;
    b.disabled=true;
    try{await souvenir(selection);b.textContent='再次保存'}
    catch(e){b.textContent='重试保存'}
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

// Locally rendered souvenir. It contains only the selected department and its skills.
async function souvenir(i){
  const t=teams[i];
  const paper=['#ffdf8f','#ffc7de','#93d4ff','#8ee6c0'][i];
  const ink='#102c54',white='#fffef9';
  const tagline=['听见需求，找到值得解决的问题','用色彩和交互，让复杂变简单','把一个好点子写成可以运行的代码','让每一次访问都更安心'][i];
  const canvas=document.createElement('canvas');
  canvas.width=1000;canvas.height=1250;
  const g=canvas.getContext('2d');
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const cut=(x,y,w,h,r,c)=>{
    block(x+r,y,w-2*r,h,c);block(x,y+r,w,h-2*r,c);
    block(x+r/2,y+r/2,w-r,h-r,c);
  };
  const label=(txt,x,y,size,weight,col)=>{
    g.textAlign='center';g.fillStyle=col;
    g.font=weight+' '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
    g.fillText(txt,x,y);
  };
  async function stamp(svg,x,y,w,h){
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" color="'+ink+'">'+svg+'</svg>');
    await image.decode();
    g.drawImage(image,x,y,w,h);
  }
  block(0,0,1000,1250,ink);
  cut(24,24,952,1202,34,white);
  cut(54,54,892,610,24,paper);
  for(let x=90;x<930;x+=40)for(let y=90;y<650;y+=40)block(x,y,4,4,'#ffffffb0');
  cut(240,98,520,74,14,white);
  await stamp(lettering('LANSHAN STUDIO'),312,122,376,26);
  cut(105,235,790,355,20,ink);
  for(let n=0;n<3;n++)block(148+n*32,265,16,16,['#ff8177','#ffcd61','#50daaa'][n]);
  label('const team = {',500,360,44,650,'#c7afff');
  label('name: "'+t.name+'",',500,430,41,650,'#a5e8b5');
  label('id: "'+t.id+'"',500,493,41,650,'#8fe6fb');
  label('}',500,553,44,650,'#c7afff');
  for(const [x,y,size] of [[119,125,72],[193,102,38],[808,118,66],[855,185,42]])await stamp(icon('star'),x,y,size,size);
  label('我在蓝山的探索方向',500,758,34,550,'#365577');
  label(t.name,500,882,92,850,ink);
  label(tagline,500,959,38,500,ink);
  for(let x=80;x<916;x+=32)block(x,1032,18,5,ink);
  await stamp(icon('heart'),135,1094,48,48);
  await stamp(icon('heart'),193,1094,48,48);
  await stamp(icon('heart'),251,1094,48,48);
  label('登峰造极，不止蓝山',655,1135,45,800,ink);
  const a=document.createElement('a');
  a.download='蓝山探索卡-'+t.name+'.png';
  a.href=canvas.toDataURL('image/png');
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
    (modal.open?modal:document.body).append(temp);
    temp.select();
    const copied=document.execCommand('copy');
    temp.remove();
    button.focus({preventScroll:true});
    if(!copied)done='请手动复制';
  }
  button.textContent=done;
  setTimeout(()=>{button.textContent=label;delete button.dataset.busy},1800);
}
const qqNumber=$('#qq-number').textContent;
$('#copy-qq').onclick=e=>copyText(qqNumber,e.currentTarget,'已复制');
$('#zoom-qr').onclick=()=>{
  sheet(`<div class="large-qr">
    <h3 id="modal-title">蓝山2026秋季交流群</h3>
    <p>用 QQ 扫一扫，或长按保存图片后识别</p>
    <div class="qr-frame">${$('#zoom-qr').innerHTML}</div>
    <div class="group-number"><span>QQ群号 <b>${qqNumber}</b></span><button>复制群号</button></div>
  </div>`);
  $('.large-qr button').onclick=e=>copyText(qqNumber,e.currentTarget,'已复制');
};

let sightTimer;
document.addEventListener('click',event=>{
  clearTimeout(sightTimer);
  const sight=event.target.closest('.sight');
  $$('.sight').forEach(el=>el.classList.toggle('named',el===sight));
  if(sight)sightTimer=setTimeout(()=>sight.classList.remove('named'),2400);
});
