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
