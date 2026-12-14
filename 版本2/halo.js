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
   const audio=paused?null:window.lanshanSoundLevel?.();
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
