'use strict';
// The browser previews these fixed teaching examples using equivalent local data.
// No student code, interpreter or external API is needed.
(()=>{
  const examples={
    product:{
      file:'research.yaml',lang:'YAML',tone:'#ff96bd',action:'换一组反馈',
      about:'和同学聊天，把模糊的抱怨变成明确的需求，决定哪件事值得先做。',
      sample(alt){
        const a=alt?9:24,b=alt?27:16;
        return [`# 产品策划部 · 需求排序
project: We 重邮
survey:
  question: "下次更新最想要什么？"
  options:
    - name: "空教室地图"
      votes: ${a}
    - name: "课前提醒"
      votes: ${b}

priority: "票数最高优先"`,`优先调研「${a>b?'空教室地图':'课前提醒'}」 · ${Math.max(a,b)} 票`];
      }
    },
    ui:{
      file:'theme.css',lang:'CSS',tone:'#c18aff',action:'切换主题',
      about:'从课表的配色到按钮按下的反馈，设计每一个能让人看懂、用得顺手的细节。',
      sample(alt){
        const bg=alt?'#102c54':'#d9ebff',fg=alt?'#a6ddff':'#144bc0';
        return [`/* UI 设计部 · 课表主题 */
.course {
  color: ${fg};
  background: ${bg};
  padding: 6px 12px;
  border-radius: 4px;
  font-weight: 600;
}

.course:hover {
  text-decoration: underline;
}`,'08:00  ·  数据结构',{color:fg,background:bg}];
      }
    },
    frontend:{
      file:'schedule.ts',lang:'TypeScript',tone:'#69bcff',action:'切换上课时间',
      about:'把设计稿变成网页和小程序。课表怎么切换、页面加载有多快，都和前端有关。',
      sample(alt){
        const hour=alt?11:8;
        return [`// 前端组 · 下一节课
const schedule = [
  { hour: 9, name: "数据结构" },
  { hour: 14, name: "计算机网络" }
];

function nextClass(now: number) {
  return schedule.find(c => c.hour >= now);
}

const lesson = nextClass(${hour});
console.log(lesson?.name);`,hour<=9?'数据结构':'计算机网络'];
      }
    },
    'backend-java':{
      file:'Room.java',lang:'Java',tone:'#ffa36e',action:'换一间教室',
      about:'把选课、查课表、找教室这些校园业务写成可靠的接口，让不同设备能查到一致的结果。',
      sample(alt){
        const seats=alt?0:36;
        return [`// 后端 Java 组 · 空教室查询
class Room {
  static String check(int seats) {
    return seats > 0
      ? "空余座位 " + seats
      : "暂时满座";
  }

  public static void main(String[] args) {
    System.out.println(check(${seats}));
  }
}`,seats>0?'空余座位 '+seats:'暂时满座'];
      }
    },
    'backend-golang':{
      file:'service.go',lang:'Go',tone:'#54d4ea',action:'切换站点',
      about:'用 Go 构建轻量的服务，让很多同学同时查课表、看校园信息时，应用依然流畅。',
      sample(alt){
        const stop=alt?'北门':'图书馆';
        return [`// 后端 Go 组 · 校车到站
package main

import "fmt"

func main() {
  stops := map[string]int{
    "图书馆": 3,
    "北门": 7,
  }
  fmt.Printf("%d 分钟后到站", stops["${stop}"])
}`,(alt?7:3)+' 分钟后到站'];
      }
    },
    'backend-python':{
      file:'courses.py',lang:'Python',tone:'#ffda6e',action:'换一天',
      about:'用 Python 整理数据、开发接口，也把文本分析和人工智能用到校园服务里。',
      sample(alt){
        const day=alt?'周五':'周三';
        return [`# 后端 Python 组 · 课时统计
courses = {
    "周三": [2, 2, 1],
    "周五": [2, 2],
}

def total(day):
    return sum(courses[day])

day = "${day}"
print(f"{day} 共 {total(day)} 节课")`,day+' 共 '+(alt?4:5)+' 节课'];
      }
    },
    operations:{
      file:'status.sh',lang:'Shell',tone:'#64d3af',action:'模拟访问高峰',
      about:'让新版本顺利上线，观察响应时间和错误日志，及时发现影响同学使用的问题。',
      sample(alt){
        const ms=alt?480:78;
        return [`#!/bin/sh
# 运维组 · 响应时间
latency=${ms}
limit=200

if [ "$latency" -gt "$limit" ]; then
  echo "响应较慢 · $latency ms"
else
  echo "运行正常 · $latency ms"
fi`,(alt?'响应较慢':'运行正常')+' · '+ms+' ms'];
      }
    },
    security:{
      file:'privacy.js',lang:'JavaScript',tone:'#fbe083',action:'更换示例数据',
      about:'检查产品里的数据使用和权限设置，帮助团队保护每位同学的隐私。',
      sample(alt){
        const id=alt?'20260017':'20251123';
        return [`// 安全组 · 学号脱敏
function mask(id) {
  const year = id.slice(0, 4);
  const tail = id.slice(-2);
  return year + "**" + tail;
}

const student = "${id}";
console.log(mask(student));`,id.slice(0,4)+'**'+id.slice(-2)];
      }
    }
  };
  const tree=$('.tree'), compact=$('#file-select');
  const files=new Map();
  let active,source='',alternate=false;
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
  teams.forEach((d,i)=>{
    const folder=document.createElement('details');
    folder.open=true;
    const heading=document.createElement('summary');
    heading.textContent=d.name;
    folder.append(heading);
    const group=document.createElement('optgroup');group.label=d.name;
    (d.subteams.length?d.subteams:[d]).forEach(t=>{
      const spec=examples[t.id],file=document.createElement('button');
      const ext=spec.file.split('.').pop();
      const title=({ui:'界面设计',product:'需求调研'})[t.id]||t.name;
      file.dataset.file=t.id;
      file.innerHTML=`<span style="--tone:${spec.tone}">.${ext}</span>${title}`;
      file.onclick=()=>open(t.id);
      file.setAttribute('aria-label',t.name+' '+spec.file);
      folder.append(file);
      group.append(new Option(t.name,t.id));
      files.set(t.id,{t,d,i,spec,file,folder});
    });
    tree.append(folder);compact.append(group);
  });
  function renderCode(){
    const {spec}=active;
    const [snippet,output,style]=spec.sample(alternate);
    source=snippet;
    $('.source code').innerHTML=source.split('\n').map(line=>`<span class="line">${highlight(line)||' '}</span>`).join('');
    const log=$('#log');
    log.textContent=output;
    log.className=style?'course':'';
    log.removeAttribute('style');
    if(style)Object.assign(log.style,style);
    $('#run-demo').innerHTML=icon('play')+(alternate?'还原示例':spec.action);
    if(!reduce.matches)log.animate([{opacity:.1,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],260);
  }
  function open(id){
    active=files.get(id);alternate=false;
    const {t,d,spec,folder}=active;
    folder.open=true;
    compact.value=id;
    files.forEach(x=>pressed(x.file,x===active));
    $('.workbench').style.setProperty('--tone',spec.tone);
    $('#filename').textContent=spec.file;
    $('#language').textContent=spec.lang;
    $('#code-path').textContent=d.name+' / '+spec.file;
    $('.team-readme').innerHTML=`<span class="readme-label">README.md</span>
      <h3>${t.name}</h3>
      <p>${spec.about}</p>
      <h4>常用工具与技能</h4>
      <div class="stack">${t.tech.map(x=>`<span>${x}</span>`).join('')}</div>
      ${graduates.some(p=>p.team===id)?'<button class="alumni-shortcut">查看本组毕业去向</button>':''}`;
    if($('.alumni-shortcut'))$('.alumni-shortcut').onclick=()=>window.followGraduate(id);
    $('.source').scrollTop=0;
    renderCode();
  }
  compact.onchange=()=>open(compact.value);
  $('#copy-code').onclick=e=>copyText(source,e.currentTarget,'已复制');
  $('#run-demo').onclick=()=>{alternate=!alternate;renderCode()};
  window.showTeam=i=>open(teams[i].subteams[0]?.id||teams[i].id);
  window.focusTeam=()=>($('.compact-tree').offsetWidth?compact:active.file).focus({preventScroll:true});
  open('frontend');
})();
