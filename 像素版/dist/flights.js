'use strict';
(()=>{
  const panel=$('.flight-scene'), route=$('#route'), trail=$('.flown');
  const plane=$('.jet'), aircraft=$('.airspace'), card=$('.ticket'), photo=$('.skyline');
  const airports={'深圳':'SZX','杭州':'HGH','上海':'PVG','北京':'PEK','重庆':'CKG'};
  const destinations={'深圳':'sz','杭州':'hz','上海':'sh','北京':'bj','重庆':'cq'};
  const teamLabel=id=>teams.flatMap(t=>[t,...t.subteams]).find(t=>t.id===id)?.name||id;
  const colors=['#a9daff','#ffddaa','#b9eddf','#d8c2ff','#ffc9cc','#c2e6fa','#c5cdfc','#f7de87'];
  // Names and employers are text, even when the roster is updated later.
  function makeText(tag,name,txt){
    const el=document.createElement(tag);el.className=name;el.textContent=txt;return el;
  }
  function avatar(i){
    const node=document.createElement('span');
    node.className='passport-photo';
    node.style.background=colors[i%colors.length];
    node.innerHTML=portraitArt(i);
    return node;
  }
  const choices=graduates.map((person,i)=>{
    const btn=document.createElement('button');
    btn.className='boarding-row';
    const label=makeText('strong','person-label',person.name);
    label.prepend(avatar(i));
    const group=teamLabel(person.team);
    btn.append(label,makeText('span','record-group',group),makeText('span','record-city',person.city),makeText('strong','record-company',person.company),makeText('span','record-year',person.year+'年'));
    btn.setAttribute('aria-label',[person.name,group,person.city,person.company,person.year+'年毕业'].join('，'));
    btn.onclick=()=>select(i,true);
    $('#alumni-list').append(btn);
    return btn;
  });
  plane.innerHTML=jetArt();
  const len=route.getTotalLength();
  let index=0,animation=0,progress=0,scale=1,ready=false;
  function measure(){
    scale=3*aircraft.clientHeight/aircraft.clientWidth;
    position(progress);
  }
  function position(t){
    progress=t;
    const p=route.getPointAtLength(t*len),a=route.getPointAtLength(Math.max(0,t*len-2)),b=route.getPointAtLength(Math.min(len,t*len+2));
    const angle=Math.atan2((b.y-a.y)*scale,b.x-a.x)*180/Math.PI;
    plane.style.left=(p.x/6)+'%';plane.style.top=(p.y/2)+'%';
    const offset=56+27*Math.max(0,1-8*Math.min(t,1-t));
    plane.style.transform=`translate(-50%, -${offset}%) rotate(${angle*.61*Math.min(1,t*7,(1-t)*7)}deg)`;
    trail.style.strokeDasharray=`${len*t} ${len+1}`;
  }
  function land(){
    cancelAnimationFrame(animation);
    position(1);
    panel.classList.add('landed');
    panel.classList.remove('airborne');
  }
  function fly(){
    ready=true;
    cancelAnimationFrame(animation);
    if(reduce.matches){land();return}
    panel.classList.remove('landed');
    panel.classList.add('airborne');
    position(0);
    const start=performance.now();
    function tick(time){
      const phase=Math.max(0,Math.min(1,(time-start)/2750));
      if(phase>=1){land();return}
      position(phase*phase*(3-2*phase));
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  }
  function select(n,play){
    const item=graduates[n];index=n;
    const dest=destinations[item.city]||'other';
    photo.dataset.city=dest;
    $('#arrival').textContent=item.city;
    $('#arrival-code').textContent=airports[item.city]||item.city;
    $('#flight-no').textContent='LS'+String(item.year).slice(-2)+String(n+1).padStart(2,'0');
    choices.forEach((btn,i)=>pressed(btn,n===i));
    const student=document.createElement('div'),employer=document.createElement('div');
    student.className='passenger';employer.className='employer';
    student.append(makeText('small','caption','旅客 / NAME'),makeText('h3','',item.name),makeText('small','team-name',teamLabel(item.team)));
    employer.append(makeText('small','caption','企业 / COMPANY'),makeText('h3','',item.company),makeText('small','role',item.role));
    const year=makeText('div','ticket-year','');
    year.append(makeText('small','caption','毕业 / YEAR'),makeText('h3','year',item.year+'年'),makeText('small','company-place',item.city));
    $('#traveller').replaceChildren(student,employer,year);
    if(play){
      if(card.getBoundingClientRect().top<60)card.scrollIntoView({block:'start',behavior:'instant'});
      fly();
    }
  }
  select(0,false);measure();
  new ResizeObserver(measure).observe(aircraft);
  reduce.addEventListener('change',()=>{if(reduce.matches)land()});
  const onScreen=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){
      if(!ready)fly();
      onScreen.disconnect();
    }
  },{threshold:.45});
  onScreen.observe(panel);
  // A team profile can directly open the corresponding example on the boarding pass.
  window.followGraduate=team=>{
    const i=graduates.findIndex(p=>p.team===team);
    if(i<0)return;
    cancelAnimationFrame(animation);
    select(i,false);position(0);
    location.hash='alumni';
    const arrive=new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){observer.disconnect();if(index===i)fly()}
    },{threshold:.55});
    arrive.observe(panel);
  };
})();
