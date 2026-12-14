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
