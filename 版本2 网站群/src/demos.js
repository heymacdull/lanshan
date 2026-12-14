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
