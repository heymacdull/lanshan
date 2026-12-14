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
