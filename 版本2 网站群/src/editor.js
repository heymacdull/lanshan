'use strict';
// The browser previews these fixed teaching examples using equivalent local data.
// No student code, interpreter or external API is needed.
(()=>{
  // The two presets and every editable value share one bounded schema.
  const number=(label,unit,min,max,first,second)=>({label,unit,min,max,presets:[first,second]});
  const pick=(label,choices)=>({label,choices,presets:choices.slice(0,2)});
  const palettes={
    '晴空':{fg:'#144bc0',bg:'#d9ebff'},
    '深海':{fg:'#a6ddff',bg:'#102c54'},
    '极光':{fg:'#48ffcb',bg:'#123a40'},
    '暮色':{fg:'#f4c6ff',bg:'#442254'}
  };
  const examples={
    product:{
      file:'research.yaml',lang:'YAML',tone:'#ff96bd',action:'换一组反馈',
      about:'和同学聊天，把模糊的抱怨变成明确的需求，决定哪件事值得先做。',
      fields:{rooms:number('空教室地图','票',0,100,24,9),alarm:number('课前提醒','票',0,100,16,27)},
      sample({rooms,alarm}){
        return [`# 产品策划部 · 需求排序
project: We 重邮
survey:
  question: "下次更新最想要什么？"
  options:
    - name: "空教室地图"
      votes: {{rooms}}
    - name: "课前提醒"
      votes: {{alarm}}

priority: "票数最高优先"`,rooms===alarm?'两项并列 · 各 '+rooms+' 票':
          `优先调研「${rooms>alarm?'空教室地图':'课前提醒'}」 · ${Math.max(rooms,alarm)} 票`];
      }
    },
    ui:{
      file:'theme.css',lang:'CSS',tone:'#c18aff',action:'切换主题',
      about:'从课表的配色到按钮按下的反馈，设计每一个能让人看懂、用得顺手的细节。',
      fields:{theme:pick('课表配色',Object.keys(palettes)),radius:number('圆角','px',0,20,4,12)},
      sample({theme,radius}){
        const {bg,fg}=palettes[theme];
        return [`/* UI 设计部 · 课表主题 */
.course {
  color: {{theme.fg}};
  background: {{theme.bg}};
  padding: 6px 12px;
  border-radius: {{radius}}px;
  font-weight: 600;
}

.course:hover {
  text-decoration: underline;
}`,'08:00  ·  数据结构',{color:fg,background:bg,borderRadius:radius+'px'}];
      }
    },
    frontend:{
      file:'schedule.ts',lang:'TypeScript',tone:'#69bcff',action:'切换上课时间',
      about:'把设计稿变成网页和小程序。课表怎么切换、页面加载有多快，都和前端有关。',
      fields:{hour:number('当前时间','点',0,23,8,11)},
      sample({hour}){
        return [`// 前端组 · 下一节课
const schedule = [
  { hour: 9, name: "数据结构" },
  { hour: 14, name: "计算机网络" }
];

function nextClass(now: number) {
  return schedule.find(c => c.hour >= now);
}

const lesson = nextClass({{hour}});
console.log(lesson?.name ?? "今天没课了");`,hour<=9?'数据结构':hour<=14?'计算机网络':'今天没课了'];
      }
    },
    'backend-java':{
      file:'Room.java',lang:'Java',tone:'#ffa36e',action:'换一间教室',
      about:'把选课、查课表、找教室这些校园业务写成可靠的接口，让不同设备能查到一致的结果。',
      fields:{seats:number('空余座位','个',0,120,36,0)},
      sample({seats}){
        return [`// 后端 Java 组 · 空教室查询
class Room {
  static String check(int seats) {
    return seats > 0
      ? "空余座位 " + seats
      : "暂时满座";
  }

  public static void main(String[] args) {
    System.out.println(check({{seats}}));
  }
}`,seats>0?'空余座位 '+seats:'暂时满座'];
      }
    },
    'backend-golang':{
      file:'service.go',lang:'Go',tone:'#54d4ea',action:'切换站点',
      about:'用 Go 构建轻量的服务，让很多同学同时查课表、看校园信息时，应用依然流畅。',
      fields:{stop:pick('校车站点',['图书馆','北门','二教','体育馆'])},
      sample({stop}){
        const times={'图书馆':3,'北门':7,'二教':5,'体育馆':10};
        return [`// 后端 Go 组 · 校车到站
package main

import "fmt"

func main() {
  stops := map[string]int{
    "图书馆": 3,
    "北门": 7,
    "二教": 5, "体育馆": 10,
  }
  fmt.Printf("%d 分钟后到站", stops["{{stop}}"])
}`,times[stop]+' 分钟后到站'];
      }
    },
    'backend-python':{
      file:'courses.py',lang:'Python',tone:'#ffda6e',action:'换一天',
      about:'用 Python 整理数据、开发接口，也把文本分析和人工智能用到校园服务里。',
      fields:{day:pick('上课日期',['周三','周五','周一','周二','周四'])},
      sample({day}){
        const totals={'周一':6,'周二':2,'周三':5,'周四':3,'周五':4};
        return [`# 后端 Python 组 · 课时统计
courses = {
    "周一": [2, 2, 2], "周二": [2],
    "周三": [2, 2, 1], "周四": [2, 1],
    "周五": [2, 2]
}

def total(day):
    return sum(courses[day])

day = "{{day}}"
print(f"{day} 共 {total(day)} 节课")`,day+' 共 '+totals[day]+' 节课'];
      }
    },
    operations:{
      file:'status.sh',lang:'Shell',tone:'#64d3af',action:'模拟访问高峰',
      about:'让新版本顺利上线，观察响应时间和错误日志，及时发现影响同学使用的问题。',
      fields:{ms:number('响应时间','ms',0,2000,78,480),limit:number('提醒阈值','ms',1,2000,200,200)},
      sample({ms,limit}){
        return [`#!/bin/sh
# 运维组 · 响应时间
latency={{ms}}
limit={{limit}}

if [ "$latency" -gt "$limit" ]; then
  echo "响应较慢 · $latency ms"
else
  echo "运行正常 · $latency ms"
fi`,(ms>limit?'响应较慢':'运行正常')+' · '+ms+' ms'];
      }
    },
    security:{
      file:'privacy.js',lang:'JavaScript',tone:'#fbe083',action:'更换示例数据',
      about:'检查产品里的数据使用和权限设置，帮助团队保护每位同学的隐私。',
      fields:{id:pick('示例学号',['20260017','20251123','20240836','20231288'])},
      sample({id}){
        return [`// 安全组 · 学号脱敏
function mask(id) {
  const year = id.slice(0, 4);
  const tail = id.slice(-2);
  return year + "**" + tail;
}

const student = "{{id}}";
console.log(mask(student));`,id.slice(0,4)+'**'+id.slice(-2)];
      }
    }
  };
  const panel=$('#team-panel'),buttons=$$('.department');
  const desktop=matchMedia('(min-width:980px)');
  const dock=$('#code-dock'),summary=$('.team-summary'),bar=$('.editor-bar'),workspace=$('.team-workspace');
  const gallery=$('#halo-view');
  let returnTo;
  function mountCard(inPanel){
    const side=desktop.matches&&!inPanel;
    if(side){
      $('#group-text').append(summary);
      dock.append(bar,workspace);
    }else{
      panel.append(bar,workspace);
      workspace.prepend(summary);
    }
    const inline=side&&!gallery.open;
    for(const button of buttons){
      button.setAttribute('aria-controls',inline?'code-dock':'team-panel');
      if(inline)button.removeAttribute('aria-haspopup');
      else button.setAttribute('aria-haspopup','dialog');
    }
  }
  function enlarge(){
    if(panel.open)return;
    returnTo=document.activeElement;
    mountCard(true);
    panel.showModal();
    panel.scrollTop=0;
  }
  $('#enlarge-code').onclick=enlarge;
  desktop.addEventListener('change',()=>{if(!panel.open)mountCard(false)});
  new MutationObserver(()=>{if(!panel.open)mountCard(false)}).observe(gallery,{attributes:true,attributeFilter:['open']});
  const files=new Map();
  let active,source='',alternate=false,values={};
  const changes=document.createElement('div');
  changes.className='parameter-tips';
  $('.terminal').append(changes);
  const popup=document.createElement('dialog');
  popup.id='param-editor';
  popup.setAttribute('aria-labelledby','param-title');
  document.body.append(popup);
  function unpin(){
    popup.classList.remove('pinned');
    popup.removeAttribute('style');
  }
  window.addEventListener('resize',unpin);
  popup.addEventListener('click',event=>{
    const r=popup.getBoundingClientRect();
    if(event.target===popup&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))popup.close();
  });
  const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const tokens=/(\/\/.*|\/\*.*?\*\/|#(?![\da-fA-F]{6}\b).*)|("(?:\\.|[^"\\])*")|(\b(?:const|let|function|return|int|string|class|static|public|void|if|else|fi|then|package|import|func|map|def|number|String|echo)\b)|(\b\d+\b|#[\da-fA-F]{6}\b)|([a-zA-Z_$][\w$]*(?=\s*\())|([\w-]+(?=:))/g;
  function highlight(line){
    let result='',end=0;
    for(const m of line.matchAll(tokens)){
      const kind=['comment','string','keyword','num','fn','prop'][m.slice(1).findIndex(x=>x!==undefined)];
      result+=esc(line.slice(end,m.index))+'<span class="tok-'+kind+'">'+esc(m[0])+'</span>';
      end=m.index+m[0].length;
    }
    return result+esc(line.slice(end));
  }
  teams.forEach(d=>{
    for(const t of d.subteams.length?d.subteams:[d]){
      const i=buttons.findIndex(button=>button.dataset.file===t.id);
      const spec=examples[t.id];
      files.set(t.id,{t,d,i,spec});
      buttons[i].onclick=()=>open(t.id);
      buttons[i].title='查看'+t.name+'代码';
    }
  });
  function change(id){
    active=files.get(id);
    buttons.forEach((b,j)=>pressed(b,j===active.i));
    document.querySelector('.light-field').dispatchEvent(new CustomEvent('department',{detail:active.i}));
  }
  function preset(){
    values=Object.fromEntries(Object.entries(active.spec.fields).map(([key,f])=>[key,f.presets[+alternate]]));
  }
  function outputTo(element,result,style){
    element.textContent=result;
    element.className=style?'course':'';
    element.removeAttribute('style');
    if(style)Object.assign(element.style,style);
  }

  // Changes are staged in a local form. Only integers in range or one of the
  // listed options can reach the plain-text source and its matching preview.
  function edit(trigger){
    const key=trigger.dataset.param;
    const {spec}=active;
    const {label,choices,min,max,unit}=spec.fields[key];
    const selected=values[key];
    const isMenu=!!choices;
    const inputs=isMenu?
      `<div class="parameter-options">${choices.map(value=>
        `<label><input type="radio" name="value" value="${value}" ${value===selected?'checked':''}>
          <span>${key==='theme'?'<i style="background:'+palettes[value].bg+';color:'+palettes[value].fg+'">Aa</i>':''}${value}</span></label>`
      ).join('')}</div>`:
      `<div class="parameter-number">
        <input type="range" min="${min}" max="${max}" value="${selected}" aria-label="拖动设置${label}">
        <input type="number" inputmode="numeric" min="${min}" max="${max}" name="value" value="${selected}" aria-label="${label}" required>
        <span>${unit}</span>
      </div>`;
    popup.innerHTML=`<form>
      <header><strong id="param-title">${label}</strong><button type="button" aria-label="取消修改">${icon('close')}</button></header>
      ${inputs}
      <div class="parameter-tail"><div aria-live="polite"><samp></samp></div><button type="submit">应用</button></div>
    </form>`;
    const form=popup.querySelector('form');
    const apply=form.querySelector('[type=submit]');
    const range=form.querySelector('[type=range]');
    const input=form.elements.namedItem('value');
    function preview(){
      const next=isMenu?input.value:input.valueAsNumber;
      const valid=isMenu?choices.includes(next):Number.isInteger(next)&&next>=min&&next<=max;
      apply.disabled=!valid;
      const text=form.querySelector('samp');
      if(!valid){
        outputTo(text,`请输入 ${min} 到 ${max} 的整数`);
        return;
      }
      if(range)range.value=next;
      const [,result,style]=spec.sample({...values,[key]:next});
      outputTo(text,result,style);
      return next;
    }
    form.oninput=event=>{
      if(event.target===range)input.value=range.value;
      preview();
    };
    form.querySelector('button').onclick=()=>popup.close();
    const triggers=$$('.source-area [data-param]');
    form.onsubmit=event=>{
      event.preventDefault();
      const next=preview();
      if(next===undefined)return;
      popup.close();
      values[key]=next;
      renderCode(true);
      $$('.source-area [data-param]')[triggers.indexOf(trigger)]?.focus({preventScroll:true});
    };
    preview();
    unpin();
    popup.showModal();
    // Anchor the inspector near its token when there is room. Phones retain
    // the native centered dialog to leave room for their on-screen keyboard.
    if(innerWidth>=720&&innerHeight>540){
      const box=trigger.getBoundingClientRect();
      const left=box.left+box.width/2-popup.offsetWidth/2;
      const top=box.bottom+10+popup.offsetHeight<innerHeight-12?box.bottom+10:box.top-popup.offsetHeight-10;
      popup.classList.add('pinned');
      popup.style.left=Math.max(12,Math.min(innerWidth-popup.offsetWidth-12,left))+'px';
      popup.style.top=Math.max(12,top)+'px';
    }
    (form.querySelector(':checked')||range).focus({preventScroll:true});
  }
  $('.source-area').addEventListener('click',event=>{
    const trigger=event.target.closest('[data-param]');
    if(trigger)edit(trigger);
  });
  const slots=/\{\{(\w+)(?:\.(\w+))?\}\}/g;
  function valueOfSlot(match,key,shade){
    return String(shade?palettes[values[key]][shade]:values[key]);
  }
  function renderCode(changed=false){
    const {spec}=active;
    const [snippet,output,style]=spec.sample(values);
    const previous=source.split('\n');
    source=snippet.replace(slots,valueOfSlot);
    const rows=source.split('\n');
    const token=(match,key,shade)=>{
      const text=valueOfSlot(match,key,shade);
      const label='修改'+spec.fields[key].label;
      return `<button type="button" class="code-input" data-param="${key}" aria-haspopup="dialog" aria-label="${label}，当前值 ${text}" title="${label}">${esc(text)}</button>`;
    };
    $('.source code').innerHTML=snippet.split('\n').map((line,i)=>
      `<span class="line${changed&&previous[i]!==rows[i]?' line-changed':''}">${highlight(line).replace(slots,token)||' '}</span>`
    ).join('');
    changes.innerHTML='<span>点击高亮值修改</span>'+Object.entries(spec.fields).map(([key,f])=>
      `<button type="button" data-param="${key}" aria-haspopup="dialog">${f.label} <b>${values[key]}${f.unit||''}</b></button>`
    ).join('');
    const log=$('#log');
    outputTo(log,output,style);
    $('#run-demo').innerHTML=icon('play')+(alternate?'还原示例':spec.action);
    if(!reduce.matches){
      log.animate([{opacity:.1,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],260);
      const result=$('.result-line');
      result.classList.remove('code-scanning');
      void result.offsetWidth;
      result.classList.add('code-scanning');
    }
  }
  function open(id,init=false){
    change(id);alternate=false;
    const {t,d,spec,i}=active;
    $('#team-counter').textContent=String(i+1).padStart(2,'0');
    panel.style.setProperty('--tone',spec.tone);
    summary.style.setProperty('--tone',spec.tone);
    dock.style.setProperty('--tone',spec.tone);
    $('.workspace-name').textContent='lanshan-studio / '+d.name;
    $('.workbench').style.setProperty('--tone',spec.tone);
    $('#filename').textContent=spec.file;
    $('#language').textContent=spec.lang;
    $('#code-path').textContent=d.name+' / '+spec.file;
    $('.team-readme').innerHTML=`<small>${encode(t.code)}</small><h3 id="team-title">${encode(t.name)}</h3>
      <p>${encode(t.about||spec.about)}</p>
      
      <div class="stack">${t.tech.map(x=>`<span>${encode(x)}</span>`).join('')}</div>
      ${graduates.some(p=>p.team===id)?'<button class="alumni-shortcut">查看本组毕业去向</button>':''}`;
    if($('.alumni-shortcut'))$('.alumni-shortcut').onclick=()=>{
      panel.close();
      if($('#halo-view').open)$('#close-halo').click();
      followGraduate(id);
    };
    if(!init&&(!desktop.matches||gallery.open))enlarge();
    panel.scrollTop=0;
    $('.source').scrollTop=$('.source').scrollLeft=0;
    preset();renderCode();
    if(!reduce.matches){
      $('.team-readme').animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],280);
      if(!init&&desktop.matches&&!panel.open){
        dock.animate([{opacity:.58,transform:'translateX(17px)'},{opacity:1,transform:'translateX(0)'}],{duration:320,easing:'cubic-bezier(.18,.72,.3,1)'});
      }
      $('.source code').animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],350);
    }
  }

  $('#copy-code').onclick=e=>copyText(source,e.currentTarget,'已复制');
  $('#run-demo').onclick=()=>{alternate=!alternate;preset();renderCode(true)};
  const step=dir=>open(buttons[(active.i+dir+buttons.length)%buttons.length].dataset.file);
  $('#prev-team').onclick=()=>step(-1);
  $('#next-team').onclick=()=>step(1);
  $('#close-team').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const b=panel.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
  });
  panel.addEventListener('close',()=>{
    if(panel.open)return;
    mountCard(false);
    if(location.hash!=='#alumni'){
      const back=returnTo===$('#enlarge-code')&&desktop.matches?returnTo:buttons[active.i];
      back.focus({preventScroll:true});
    }
  });
  showTeam=i=>open(teams[i].subteams[0]?.id||teams[i].id,true);
  focusTeam=()=>buttons[active.i].focus({preventScroll:true});
  mountCard(false);
  open('frontend',true);
})();
