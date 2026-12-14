"""Generate the offline handoff guide directly from the tested FTL files."""
from html import escape

# filename, target, page label, component type, field guidance
SLOTS = [
 ('scenes', '#ls-scenes', '首页轮播', '图片列表',
  '取前 3 张。图片标题用于替代文字，顺序为蓝山之巅、山城夜航、地球轨道。若沿用模板图片，可保持原样。更换构图时同步调整 src/scenes.js 内的全景标记。'),
 ('about', '#ls-about', '关于蓝山', '单篇正文',
  '从工作室介绍栏目取 1 篇已发布文章，输出经编辑审核的正文。保留两段短文，避免粘贴带固定字号和宽度的排版。'),
 ('teams', '#ls-teams', '部门与技术组', '标题列表',
  '取 8 条。标题为组名，摘要为简介。lskey 填组别标识，lstech 为技术栈，多个值用空格、斜杠、空格分隔。星环和代码示例按 lskey 匹配。8 个标识为 product、ui、frontend、backend-java、backend-golang、backend-python、operations、security。'),
 ('projects', '#ls-projects', '项目图鉴', '标题列表',
  '首页建议取 6 条。标题为项目名，摘要为短介绍，标题图建议为 1440 × 900 的应用截图，正文在详情页展示。lskey 为唯一标识，lsstate 填 live 或 done，lslabel 为中文状态，lsyear 为时间段，lsowner 为负责组，lstech 为技术栈。lsdesc、lsissue、lssolution 分别为详细简介、问题和做法。保留项目表的标识可启用相应演示，新标识只显示自身资料。'),
 ('more', '#ls-more', '查看项目列表', '标题列表',
  '资料源和项目图鉴一致。设置更多链接指向项目栏目，组件只输出 moreUrl。若当前组件不提供这个值，保留原链接并改为栏目的发布地址。'),
 ('graduates', '#ls-graduates', '毕业去向', '标题列表',
  '取全部获准展示的记录，按毕业年份倒序排列，页面每 7 人翻页。标题为姓名，lsteam 为组别标识，lscity 为城市，lsdest 为毕业去向，lsyear 为四位毕业年份，lsrole 为可选岗位。测试资料 lsdemo 填 1，真实资料留空。替换包括 .ls-samples 在内的全部内部内容，切勿将虚构样例混进正式名单。'),
 ('join', '#ls-join', '加入我们', '标题列表',
  '取最新 1 条。标题为群名，摘要为入群提示，标题图为正方形二维码，lsqq 为群号。二维码请保留四周留白，检查放大后的识别效果。'),
 ('catalog', '#ls-catalog', '项目栏目', '静态翻页标题列表',
  '使用和首页相同的项目资料源。设置每页条数和分页样式，保留行 ID、行显示方式及 cssPageBar。整体替换列表和分页。不要在页面中再放第二个同名分页容器。'),
 ('content', '#ls-content', '项目正文', '文章内容',
  '读取当前文章。标题、发布时间和正文由平台输出，状态、时间段、负责组与项目列表共用。保留 vsb_contentid、正文分页和栏目返回链接。只使用经审核的富文本。'),
 ('navigation', '#ls-navigation', '顶部导航', '网站导航',
  '若网站群中有相应导航栏目，按顺序输出。导航指向首页分屏时，可直接沿用原有导航，将 index.html 改为首页的发布地址，并保留 #home、#about、#departments、#projects、#alumni。另行检查右侧 #join 和页脚。'),
 ('position', '#ls-position', '当前位置', '当前位置',
  '按栏目层级输出面包屑路径。前项链接到对应栏目，末项为当前位置。检查实际发布地址能否从多层目录返回栏目和首页。'),
 ('column', '#ls-column h1 / #ls-column p', '栏目名称', '栏目名称',
  '列表页替换 h1 中的文字，正文页替换 p 中的文字。保留外层标题或段落。栏目固定时也可以直接使用“项目图鉴”。')
]


def build_guide(root):
    parts = []
    for i, (name, target, title, kind, note) in enumerate(SLOTS):
        page = '首页' if i < 7 else '列表页' if i == 7 else '正文页' if i == 8 else '列表页和正文页'
        if i in (0, 7):
            parts.append('<h2 id="%s">%s</h2>' % (('home', '首页组件') if not i else ('inner', '列表页与正文页组件')))
        code = (root / 'components' / (name + '.ftl')).read_text(encoding='utf-8')
        parts.append(f"""<details id="{name}"><summary>
          <span class="num">{i+1:02}</span><span><b>{title}</b> <small>{page} · {kind}</small></span>
          <code>{target}</code></summary>
          <div class="body"><p>{note}</p>
          <div class="bar"><span>components/{name}.ftl</span><button type="button" aria-label="复制{title}组件代码">复制代码</button></div>
          <pre tabindex="0">{escape(code)}</pre></div></details>""")
    (root / '接入指南.html').write_text(HTML.replace('<!-- slots -->', '\n'.join(parts)), encoding='utf-8')


HTML = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>博达 VSB 接入指南 · 蓝山工作室</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#14243b;background:#f3f6fa;font:16px/1.76 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;overflow-wrap:anywhere}
header{background:radial-gradient(ellipse at 86% 130%,#195695,transparent 60%),#08182d;color:white}
.wrap,main{width:min(92%,1040px);margin:auto}header .wrap{padding:34px 0}
.top,nav,.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.top{color:#95d7ff;font:600 12px/1.5 monospace;letter-spacing:2px}.top img{width:164px;height:auto}
h1{font-size:clamp(32px,5vw,46px);line-height:1.2;margin:36px 0 12px}h2{font-size:25px;line-height:1.4;margin:40px 0 16px}
p{margin:0 0 16px}header p{color:#c7daee}header a{color:#fff;text-decoration:none;border-bottom:1px solid #8aceff}
nav{justify-content:flex-start;gap:10px 24px;margin-top:24px;font-size:15px}
a{color:#175eb7;text-underline-offset:4px}a:hover{color:#3289f5}header a:hover{color:#9ef1ff}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.steps section,details{border:1px solid #d7e0ea;background:#fff;border-radius:12px}
.steps section{padding:20px;font-size:15px;color:#405570}
section b{display:block;font-size:17px;color:#12284a;margin-bottom:8px}
section strong{font:600 15px monospace;color:#2261bd;margin-right:9px}
aside{border-left:3px solid #de892c;padding:12px 18px;margin:18px 0;background:#fff7eb;color:#79430a;font-size:15px}
details{margin:10px 0;overflow:hidden}details[open]{border-color:#69a3e4}
summary{list-style:none;display:grid;align-items:center;gap:14px;grid-template-columns:32px 1fr auto 18px;padding:17px 20px;cursor:pointer}
summary::-webkit-details-marker{display:none}summary:hover{background:#f8fbff}summary:after{content:"+";font:22px monospace;color:#2566bb}details[open] summary:after{content:"−"}
summary small{font-size:14px;color:#57708d;margin-left:10px}.num{font:600 16px monospace;color:#2a72ce}
code{font:14px/1.5 ui-monospace,monospace;color:#215593;background:#eaf3ff;padding:2px 7px;border-radius:5px}
.body{padding:2px 24px 22px}.body p{color:#344b66}
.bar{background:#142f4b;color:#d6e7fb;font:14px monospace;border-radius:8px 8px 0 0;padding:10px 14px}
button{border:1px solid #76bcf7;background:#1e466c;color:white;border-radius:6px;padding:7px 14px;font:inherit;cursor:pointer}
button:hover{background:#2564a1}pre{margin:0;padding:20px;background:#0b1929;color:#c6e7fd;overflow:auto;font:14px/1.65 ui-monospace,monospace;max-height:430px;border-radius:0 0 8px 8px}
label{display:flex;align-items:baseline;gap:12px;padding:8px 0}input{width:16px;height:16px;flex:none}
footer{font-size:14px;color:#576b81;padding:20px 0 56px;margin-top:28px;border-top:1px solid #cbd9e6}#status{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0e2a48;color:white;border-radius:8px;padding:9px 20px}#status:empty{display:none}
@media(max-width:720px){.steps{grid-template-columns:1fr;gap:10px}.top img{width:138px}summary{grid-template-columns:24px minmax(0,1fr) 16px;gap:6px 10px;padding:15px}summary code{grid-row:2;grid-column:2;justify-self:start}summary:after{grid-row:1;grid-column:3}summary small{display:block;margin:0}.body{padding:0 14px 16px}.bar{gap:8px;font-size:12px;padding:10px}.wrap,main{width:91%}pre{padding:12px}}
</style></head>
<body id="top"><header><div class="wrap"><div class="top"><img src="images/lslogo.png" alt="蓝山工作室"><span>VSB / 02</span></div>
<h1>博达网站群接入指南</h1><p>3 张文件模板 · 12 份组件样式 · 重庆邮电大学蓝山工作室</p>
<nav><a href="index.html">预览首页 ↗</a><a href="list.html">预览列表页 ↗</a><a href="content.html">预览正文页 ↗</a><a href="#home">首页组件</a><a href="#inner">二级页组件</a><a href="#release">发布检查</a></nav></div></header>
<main>
<h2>先在测试栏目建立模板</h2>
<div class="steps">
<section><b><strong>01</strong>导入三个页面</b>解压 lanshan-vsb.zip，保留目录结构。在「网站建设 → 文件模板管理」中逐个新建本地 HTML 模板，选用 index.html、list.html 和 content.html。确认图片、CSS 和 JS 已随模板上传。</section>
<section><b><strong>02</strong>配置栏目与资料源</b>指定首页模板，把列表页和正文页绑定到项目栏目。按「导入参考」中的字段建立或映射扩展字段。CSV 用于核对和录入内容，请先匹配校内系统的导入格式。</section>
<section><b><strong>03</strong>在模板中插入组件</b>展开下方对应项，按选择器找到容器。保留容器，清空其中的样例并插入组件。在组件的自定义样式中粘贴代码，选好资料源、输出数量和顺序，再预览页面。</section>
</div>
<aside>这份 ZIP 用于逐页建模，请勿用「站点恢复」导入。组件使用通用 FreeMarker 写法，学校安装版本的组件名称、可用变量和转义设置以后台样式编辑器为准。</aside>
<p>下方的 <code>#ls-…</code> 代表 HTML 容器的 ID。使用原有字段时，把组件中的字段名改成后台对应的英文标识。不要把 FreeMarker 代码直接放进静态 HTML 或文章正文。</p>
<!-- slots -->
<h2 id="release">发布前逐项检查</h2>
<label><input type="checkbox">预览一篇已发布的测试文章，确认栏目标题、面包屑、翻页和返回链接都指向本站。设置动态页面标题和描述，移除示例文章的标题。</label>
<label><input type="checkbox">检查模板属性和实际发布后缀。检查页眉、页脚、招新和品牌链接，尤其是多层目录中的首页地址。验证三张页面中的本地资源均能加载。</label>
<label><input type="checkbox">核实项目截图与进度、群二维码及地图素材。20 条毕业样例全为虚构，正式发布前换成可公开名单，或让栏目保持空白。同步更新样例说明。</label>
<label><input type="checkbox">用手机和桌面检查轮播、滚动、代码卡片、项目预览、名单翻页和招新弹窗。请在同源 HTTP 或 HTTPS 下测试任务卡导出。</label>
<footer>可参照<a href="https://www.chinawebber.com/info/1302/2758.htm">博达模板属性说明</a>核对发布设置。组件变量示例见<a href="https://cqunews.github.io/boda-component-docs/components/013">标题列表</a>、<a href="https://cqunews.github.io/boda-component-docs/components/014">静态翻页列表</a>和<a href="https://cqunews.github.io/boda-component-docs/components/020">文章内容</a>。<a href="#top">回到顶部 ↑</a></footer>
</main><div id="status" role="status"></div>
<script>
const statusArea=document.getElementById('status');
let timer;
document.querySelectorAll('button').forEach(button=>button.addEventListener('click',async()=>{
  const pre=button.closest('details').querySelector('pre');
  let copied=false;
  try{await navigator.clipboard.writeText(pre.textContent);copied=true}
  catch(error){
    const range=document.createRange(), selection=window.getSelection();
    range.selectNodeContents(pre);selection.removeAllRanges();selection.addRange(range);
    try{copied=document.execCommand('copy')}catch(ignored){}
    if(copied)selection.removeAllRanges();
  }
  statusArea.textContent=copied?'已复制组件代码':'已选中代码，请按 ⌘C 或 Ctrl+C 复制';
  clearTimeout(timer);timer=setTimeout(()=>statusArea.textContent='',3000);
}));
</script></body></html>
"""
