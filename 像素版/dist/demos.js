/* Small, local product examples for the illustrated monitor. All data is illustrative. */
(() => {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
.ls-demo{width:100%;height:100%;container:ls-monitor / size;color:#f0f7ff;background:#0c203b;isolation:isolate;overflow:hidden}
.ls-demo .ld-frame{
  --cyan:#7dc9ff;--mint:#63e6c2;--gold:#ffcf6b;--dim:#b4cce8;--rule:#2b4969;--surface:#142e50;
  --mono:ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace;
  height:100%;width:100%;display:grid;grid-template-rows:17% 17% minmax(0,1fr);gap:3.5%;
  padding:1.8cqh 4cqw 4cqh;text-align:left;letter-spacing:0;line-height:1.16;
  font-size:min(3.55cqw,6.6cqh);font-weight:500;font-variant-numeric:tabular-nums;
  background:linear-gradient(120deg,#132f50 0%,#0c203b 62%);
}
.ls-demo :is(button,span,div){min-width:0;min-height:0;box-sizing:border-box}
.ls-demo button{cursor:pointer;color:inherit;border:0;font:inherit;letter-spacing:inherit;line-height:1.18;padding:0;background:transparent;border-radius:3px;touch-action:manipulation}
.ls-demo button:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
.ls-demo .ld-head,.ls-demo .ld-nav,.ls-demo .ld-head strong,.ls-demo .ld-nav button{display:flex;align-items:center}
.ls-demo .ld-head{gap:2.2cqw;border-bottom:1px solid var(--rule)}
.ls-demo .ld-head strong{font-size:1.09em;font-weight:800;gap:1.5cqw}
.ls-demo .ld-head strong:before{content:"";display:block;width:.47em;height:.86em;background:var(--cyan);box-shadow:inset 0 -.33em var(--mint)}
.ls-demo .ld-note{font-size:.88em;color:var(--dim);margin-left:auto;white-space:nowrap}
.ls-demo .ld-badge{color:var(--gold);font-size:.8em;border:1px solid #927649;padding:.1em .46em;white-space:nowrap;border-radius:2px}
.ls-demo .ld-nav{gap:1.5cqw}
.ls-demo .ld-nav button{height:100%;flex:1;justify-content:center;color:#d3e5fa;background:#203e60;font-size:.95em;font-weight:650;white-space:nowrap}
.ls-demo .ld-nav button[aria-pressed="true"]{background:var(--cyan);color:#0b2341;box-shadow:inset 0 -.25em #4494ed}
.ls-demo .ld-nav button:hover{filter:brightness(1.19)}
.ls-demo .ld-body{position:relative;display:grid;gap:1.5cqh;align-content:stretch}
.ls-demo .ld-class{display:grid;grid-template-columns:22% 1fr auto;align-items:center;padding:0 3cqw;border-left:.28em solid var(--mark);background:var(--surface)}
.ls-demo .ld-class time{font-family:var(--mono);font-weight:700;color:var(--mark)}
.ls-demo .ld-class b{font-size:1.02em;font-weight:650}
.ls-demo .ld-class span{color:var(--dim);font-size:.9em}
.ls-demo .ld-body.ld-floor{grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;column-gap:1.5cqw;row-gap:4.8cqh}
.ls-demo .ld-floor:before{content:"";position:absolute;inset:50% 0 auto;border-top:1px dashed #557798}
.ls-demo .ld-room{display:flex;justify-content:center;align-items:center;position:relative;gap:1.6cqw;background:#133f47;color:var(--mint);border:1px solid #3f958d}
.ls-demo .ld-room:before{content:"";position:absolute;background:#0c203b;width:25%;left:15%;height:2px;bottom:-1px}
.ls-demo .ld-room:nth-child(n+4):before{bottom:auto;top:-1px}
.ls-demo .ld-room b{color:#eefbff;font:700 1.1em var(--mono)}
.ls-demo .ld-room span{font-size:.88em}
.ls-demo .ld-room.ld-busy{background:#1d334d;border-color:#47617e;color:#c3d2e8}
.ls-demo .ld-body.ld-copy{grid-template-rows:1fr 1fr;gap:0;background:var(--surface);padding:0 3cqw}
.ls-demo .ld-copy>div{display:flex;align-items:center}
.ls-demo .ld-copy>div+div{border-top:1px dashed #355475}
.ls-demo .ld-copy mark{background:#5d3740;color:#ffb7a6;border-bottom:2px dotted #ff8773;padding:.1em .18em}
.ls-demo .ld-copy .ld-corrected{background:#174c4e;color:var(--mint);border-color:var(--mint)}
.ls-demo .ld-bars{display:flex;justify-content:space-between;height:100%;background:repeating-linear-gradient(0deg,transparent 0 calc(25% - 1px),var(--rule) calc(25% - 1px) 25%)}
.ls-demo .ld-bars>div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:.7cqh}
.ls-demo .ld-bars b{font:600 .87em var(--mono)}
.ls-demo .ld-bars i{width:57%;height:var(--height);background:linear-gradient(var(--cyan),#347dea);box-shadow:inset 0 .4cqh #e7f9ff}
.ls-demo .ld-bars .ld-peak{background:linear-gradient(#83f7ce,#28baa9)}
.ls-demo .ld-bars span{font-size:.83em;color:var(--dim);padding-bottom:.4cqh}
.ls-demo .ld-progress{display:flex;align-items:center;gap:3cqw}
.ls-demo .ld-progress b{color:var(--mint);font-size:.93em}
.ls-demo .ld-progress>span{flex:1;height:2.7cqh;background:#243e5d}
.ls-demo .ld-progress i{display:block;height:100%;background:var(--mint);transition:width .2s}
.ls-demo .ld-body.ld-todos{grid-template-columns:1fr 1fr;gap:2cqh 2cqw}
.ls-demo .ld-todos button{display:flex;align-items:center;gap:2cqw;padding-left:3cqw;font-size:.95em;background:var(--surface);border:1px solid var(--rule)}
.ls-demo .ld-todos button:before{content:"";height:1em;width:1em;border:.13em solid var(--dim);box-sizing:border-box}
.ls-demo .ld-todos button[aria-pressed="true"]{color:var(--mint);background:#113e49}
.ls-demo .ld-todos button[aria-pressed="true"]:before{background:var(--mint);border-color:var(--mint);box-shadow:inset 0 0 0 .15em #113e49}
.ls-demo .ld-todos button:hover{border-color:var(--cyan)}
.ls-demo .ld-body.ld-health{grid-template-columns:30% 1fr;gap:3cqw;align-items:center}
.ls-demo .ld-health div{display:grid;gap:1.5cqh}
.ls-demo .ld-health span{font-size:.9em;color:var(--dim)}
.ls-demo .ld-health b{font:700 1.7em var(--mono);color:var(--plot)}
.ls-demo .ld-health b small{font-size:.53em}
.ls-demo .ld-health svg{width:100%;height:90%;overflow:visible;background:linear-gradient(90deg,var(--rule) 1px,transparent 1px),linear-gradient(var(--rule) 1px,transparent 1px);background-size:16.6667% 25%;border-bottom:1px solid var(--rule)}
@container ls-monitor (width < 340px){
  .ls-demo .ld-frame{font-size:min(3.95cqw,7cqh)}
  .ls-demo .ld-room{gap:1.3cqw}
  .ls-demo .ld-room span{font-size:.81em}
  .ls-demo .ld-nav button{font-size:1em}
}
`;
  document.head.appendChild(css);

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

  window.mountDemo = (el,id)=>{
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
