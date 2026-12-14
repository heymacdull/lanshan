'use strict';
// Low resolution canvas. The valley moves a few pixels with the pointer.
(()=>{
  const canvas=$('#air'),ctx=canvas.getContext('2d'),home=$('#home'),ridge=$('#landscape');
  const specks=Array.from({length:68},()=>({
    x:Math.random(),y:Math.random(),p:Math.random()*Math.PI*2,v:.45+Math.random()*.8
  }));
  const glints=[];
  let w=0,h=0,px=0,py=0,dx=0,dy=0,frame=0,running=true,last=0,lastPoint=0;
  const small=matchMedia('(max-aspect-ratio:11/10),(max-width:760px)');
  function size(){
    w=canvas.width=Math.round(home.clientWidth/2);
    h=canvas.height=Math.round(home.clientHeight/2);
  }
  size();addEventListener('resize',size);
  function sparkle(x,y,z,color){
    x=Math.round(x);y=Math.round(y);
    ctx.fillStyle=color;
    ctx.fillRect(x-z,y,z*2+1,1);ctx.fillRect(x,y-z,1,z*2+1);
  }
  function bird(x,y,t,s){
    const phase=[-2,-1,-.65,1,.65,-1][Math.floor(t*7)%6];
    for(let k=-4;k<=4;k++){
      const wing=Math.round(Math.abs(k)*phase*.42);
      ctx.fillRect(Math.round(x+k*s),Math.round(y+wing*s),s,s);
    }
  }
  function draw(ms){
    if(!running||document.hidden||reduce.matches){frame=0;ctx.clearRect(0,0,w,h);return}
    frame=requestAnimationFrame(draw);
    if(ms-last<32)return;
    last=ms;
    const t=ms*.001,dark=root.dataset.mode==='night';
    ctx.clearRect(0,0,w,h);
    dx+=(px-dx)*.08;dy+=(py-dy)*.08;
    if(Math.abs(px-dx)>.003||Math.abs(py-dy)>.003){
      ridge.style.setProperty('--dx',(dx*5).toFixed(2)+'px');
      ridge.style.setProperty('--dy',(dy*3).toFixed(2)+'px');
    }
    for(const dot of specks){
      const glow=.5+.5*Math.sin(t*dot.v*1.6+dot.p);
      const x=(dot.x*w+Math.cos(dot.p+t*.45)*7+t*dot.v*3)%w;
      const y=h*dot.y+Math.sin(dot.p+t*.7)*7;
      if(x<w*.46 && y<h*.76)continue;
      if(!dark && y<h*.40)continue;
      ctx.globalAlpha=(dark?.95:.75)*glow;
      sparkle(x,y,glow>.93?1:0,dark&&y>h*.72?'#ffdc61':'#fff');
    }
    if(!dark){
      const mobile=small.matches;
      const f=(t*.009+.18)%1;
      const x=w*((mobile?.8:.69)-f*(mobile?.84:.35)),y=h*((mobile?.597:.257)-f*(mobile?.046:.085))+5*Math.sin(t*.54);
      ctx.fillStyle='#153d71';
      ctx.globalAlpha=Math.min(1,f*8,(1-f)*8)*.87;
      const size=mobile?.62:Math.min(w/680,1.55);
      [[0,0,1],[12,-8,.72],[22,1,.83],[31,-5,.66],[45,3,.52]].forEach(([a,b,z],i)=>{
        bird(x+a*size,y+(b+Math.sin(t+i*3)*2)*size,t+i*1.2,Math.max(.8,size*z));
      });
    }else{
      const trail=t%8;
      if(trail<1.6){
        for(let i=0;i<22;i++){
          ctx.globalAlpha=Math.sin(trail*1.96)*(1-i/22);
          const x=w*.75-trail*90+i*2,y=h*.13+trail*45-i;
          sparkle(x,y,i===0?1:0,'#d2f4ff');
        }
      }
    }
    for(let i=glints.length-1;i>=0;i--){
      const g=glints[i],u=(ms-g.ms)/720;
      if(u>1){glints.splice(i,1);continue}
      ctx.globalAlpha=1-u;
      sparkle(g.x+u*g.v,g.y-u*g.l+u*u*10,Math.round(1.7*(1-u)),g.color);
    }
    ctx.globalAlpha=1;
  }
  function wake(){
    if(running&&!document.hidden&&!reduce.matches&&!frame)frame=requestAnimationFrame(draw);
  }
  new IntersectionObserver(entries=>{running=entries[0].isIntersecting;wake()}).observe(home);
  document.addEventListener('visibilitychange',wake);
  reduce.addEventListener('change',wake);
  home.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    px=1-e.clientX/w;py=1-e.clientY/h;
    const now=performance.now();
    if(now-lastPoint<85||e.clientX<w*.93||e.target.closest('a,button,aside'))return;
    lastPoint=now;
    glints.push({x:e.clientX/2,y:(e.clientY-home.getBoundingClientRect().top)/2,ms:now,v:2,l:12,color:'#fff'});
  });
  home.addEventListener('pointerleave',()=>{px=0;py=0});
  home.addEventListener('pointerdown',e=>{
    if(reduce.matches||e.target.closest('a,button,aside'))return;
    const now=performance.now();
    for(let i=0;i<10;i++)glints.push({x:e.clientX/2,y:(e.clientY-home.getBoundingClientRect().top)/2,ms:now,v:Math.random()*48-24,l:Math.random()*39,color:i%2?'#ffe065':'white'});
  });
})();

// A short original score. All sound is synthesized after an explicit play.
(()=>{
  const sound=$('#sound');
  const progression=[
    [48,55,60,64],[43,50,59,62],[45,52,60,64],[41,48,57,60],
    [48,55,60,64],[40,47,55,59],[41,48,57,60],[43,50,59,62]
  ];
  const tune=[
    [76,0,79,81,0,79,76,0],[74,0,0,71,74,0,0,0],
    [72,76,0,79,0,76,72,71],[69,0,0,0,0,72,74,0],
    [76,0,79,0,84,0,83,79],[76,0,0,0,74,0,71,0],
    [72,0,76,79,0,77,76,72],[74,0,0,79,0,0,0,0]
  ];
  let audio,master,step=0,at=0,timer,on=false;
  function play(pitch,t,length,volume,type='sine'){
    const wave=audio.createOscillator(),amp=audio.createGain();
    wave.frequency.value=440*2**((pitch-69)/12);
    wave.type=type;
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(volume,t+.025);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    wave.connect(amp).connect(master);
    wave.start(t);wave.stop(t+length+.02);
  }
  function queue(){
    if(!on||document.hidden)return;
    if(at<audio.currentTime)at=audio.currentTime+.015;
    while(at<audio.currentTime+.26){
      const b=Math.floor(step/8)%8,k=step%8,chord=progression[b],p=tune[b][k];
      if(p){play(p,at,1.35,.105,'triangle');play(p+12,at+.012,.44,.022);play(p,at+.47,.88,.026)}
      if(!k)play(chord[0]-12,at,2.25,.12);
      play(chord[[0,1,2,3,1,2,3,2][k]],at,.85,.058);
      at+=.305;step++;
    }
  }
  function display(){
    pressed(sound,on);
    setButtonName(sound,on?'关闭背景音乐':'播放背景音乐');
    $('#sound b').innerHTML=lettering(on?'BGM ON':'BGM OFF');
    $('#sound b').setAttribute('aria-label',on?'BGM ON':'BGM OFF');
  }
  sound.onclick=async()=>{
    try{
      if(!audio){
        audio=new (window.AudioContext||window.webkitAudioContext)();
        master=audio.createGain();master.gain.value=.55;master.connect(audio.destination);
      }
      if(on){on=false;clearInterval(timer);await audio.suspend()}
      else{await audio.resume();on=true;queue();timer=setInterval(queue,90)}
      display();
    }catch(e){notify('当前浏览器无法播放音乐')}
  };
  document.addEventListener('visibilitychange',()=>{
    if(!audio||!on)return;
    if(document.hidden)audio.suspend();else audio.resume();
  });
})();
