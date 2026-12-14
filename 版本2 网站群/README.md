# 蓝山工作室 · 博达 VSB 文件模板

先打开 [接入指南](接入指南.html)。可以预览三张页面，展开每个组件查看字段、定位容器并复制 FreeMarker 样式。原「版本2」独立保留。

## 选用交付文件

- `lanshan-vsb.zip` 仅包含 3 张 HTML 模板、2 份样式、1 份脚本和 14 张本地图片。解压后逐页建立文件模板，请勿在「站点恢复」中使用。
- `lanshan-vsb-source.zip` 包含上述页面、全部开发源码、组件样式、接入指南和录入参考。解压后可以直接预览，执行 `python3 -B build.py` 可以重新生成两个压缩包。
- 两个包都以 HTML 文件所在的目录为根。只将发布所需的页面和资源放入站点。开发脚本、录入参考、接入指南和 ZIP 保留在维护端。

## 在校内后台接入

1. 在测试站点打开「网站管理 → 网站建设 → 文件模板管理」，按本地 HTML 方式逐一新建 [首页](index.html)、[列表页](list.html) 和 [正文页](content.html)。建议模板名为 `index`、`list`、`content`。上传时保留 `css/`、`js/`、`images/` 的目录结构。若编辑器只上传了 HTML，请在资源管理中补传资源，并用站内地址更新引用。
2. 在模板属性中核对页面类型和静态发布设置。把首页设为站点首页，给项目栏目指定列表模板和文章内容模板。实际文件名、扩展名和发布目录使用学校站点配置。可参照[博达模板属性说明](https://www.chinawebber.com/info/1302/2758.htm)和[高校建站操作示例](https://xxglzx.zua.edu.cn/info/1205/2377.htm)。
3. 为首页配置轮播、工作室介绍、部门与技术组、项目图鉴、毕业去向和招新资料源。若学校已有资料源，可沿用并映射字段。项目图鉴的首页内容、列表与正文共用同一资料源。先录入少量测试资料，核对标题图、摘要和扩展字段是否已在组件中启用。
4. 在模板设计中按下表定位容器，保留容器及其 ID，只替换内部示例，插入对应的博达组件。将 `components/` 里的代码粘贴到该组件的自定义样式中。不要把模板代码贴入文章正文。站点、栏目和组件实例的 ID 由后台生成。
5. 将二级页品牌、导航、加入我们和页脚中的首页链接改为实际发布地址，保留 `#home`、`#about`、`#departments`、`#projects`、`#alumni`、`#join`。正文有独立目录时使用站点发布地址或导航组件。清理本地预览用的 `list.html` 和 `content.html`，用组件生成的链接替换。调整页面标题和描述，避免沿用示例项目名称。最后逐级预览并在测试目录发布。

## 容器对照

| 页面 | 保留的容器 | 组件样式 | 资料源与输出 |
| --- | --- | --- | --- |
| 首页 | `#ls-scenes` | scenes.ftl | 图片列表，3 张。蓝山之巅、山城夜航、地球轨道 |
| 首页 | `#ls-about` | about.ftl | 单篇正文，工作室介绍 1 篇 |
| 首页 | `#ls-teams` | teams.ftl | 标题列表，8 条组别资料 |
| 首页 | `#ls-projects` | projects.ftl | 标题列表，建议 6 个重点项目 |
| 首页 | `#ls-more` | more.ftl | 同一栏目更多链接，也可直接填写项目栏目地址 |
| 首页 | `#ls-graduates` | graduates.ftl | 标题列表，输出全部获准展示的记录，前端每页 7 人 |
| 首页 | `#ls-join` | join.ftl | 标题列表，最新 1 条招新信息 |
| 列表页 | `#ls-catalog` | catalog.ftl | 静态翻页标题列表，含平台分页 |
| 正文页 | `#ls-content` | content.ftl | 文章内容，含标题、正文分页和返回栏目 |
| 两张二级页 | `#ls-navigation` | navigation.ftl | 网站导航，使用锚点导航时可以保留静态链接 |
| 两张二级页 | `#ls-position` | position.ftl | 当前位置 |
| 两张二级页 | `#ls-column h1` 或 `#ls-column p` | column.ftl | 栏目名称，只替换文字 |

### 字段与内容

`导入参考/` 内的 CSV 使用 UTF-8 BOM，另附工作室介绍纯文本。表中的本地路径用于查找素材，请在后台上传为图片或标题图。若要批量导入，按本校资料源导出的表头和字段类型转换后再用。字段表与 HTML 中的样例相互独立，改动 CSV 不会自动修改页面。

- **UI 与功能演示**　六张应用界面为原型图，演示使用本地样例，项目进度仅供参考。用正式资料替换后同步调整 `#ls-project-note` 和正文示例说明。项目 `lskey` 与内置演示一一对应，使用 `wecqupt`、`ai-review`、`empty-room`、`open-data`、`newcomer-kit`、`lab-monitor`。新增项目使用新的唯一标识，默认可看截图和项目档案。组别标识见 `组别.csv`。
- **毕业资料**　20 条记录均为虚构，供测试 7、7、6 的分页。请勿作为真实就业资料发布。测试导入时保留文本字段 `lsdemo` 为 `1` 和页面上的虚构说明。上线时替换整个 `#ls-graduates` 内部的样例，使用允许公开的名单，清空对应的 `lsdemo` 和 `#ls-alumni-note` 提示文字。暂无真实资料时让栏目为空。姓名、组别、城市、去向和四位毕业年份都要填，岗位可选。
- **航线与招新**　航线从重庆飞往北京、上海、杭州、广州、深圳和成都。未配置的城市只显示去向，新增航点时在 `src/china-map.js` 中补充对应投影坐标、机场代码和区划。地图用于示意，发布前请核实地图素材及使用条件。请使用 QQ 核验「蓝山2026秋季交流群」和群号 1065475643 的有效性。

### 校内版本差异

组件样式以 [标题列表](https://cqunews.github.io/boda-component-docs/components/013)、[静态翻页列表](https://cqunews.github.io/boda-component-docs/components/014)和[文章内容](https://cqunews.github.io/boda-component-docs/components/020)等公开参数示例为参考。实际界面、字段名和可用组件以学校授权版本为准。后台若使用其他变量名，请在自定义样式中映射 `list_news`、`entry.fields`、`picUrl`、`cssPageBar` 等。保留输出的标签、类名与 `data-*` 属性。

样式对纯文本使用 `?html`。若编辑器启用自动 HTML 转义，请按其规则处理，避免重复转义。文章富文本和平台分页仅接收已审核的 HTML。若无法编辑自定义组件，可先用三个静态样板检查页面和资源，再由有相应权限的维护人员配置组件。

## 维护和验收

- 首页直接修改 `index.html`。首页交互与样式在 `src/` 分文件维护，`build.py` 生成 `js/lanshan.js` 和 `css/lanshan.css`。二级页直接修改 `list.html`、`content.html`、`css/lsinside.css`。调整 `components/*.ftl` 后重新构建可同步更新指南。不要直接编辑自动生成的文件。
- Python 3 仅用于开发打包。预览可双击 `index.html`，也可在解压后的模板目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 [本机预览](http://127.0.0.1:8000/)。发布后页面无需 Python 或 Node 服务。浏览器无法把本地或跨域图片导出到画布时，任务卡使用内置线稿背景。
- 导入后检查首页保留 `body.ls-home.ls-static`，脚本在首页末尾加载一次。确认模板编辑器没有移除 `canvas`、`dialog`、`data-*` 或关键容器。检查样式及资源地址在首页、分页和正文目录中都能访问。无脚本时展示静态内容。
- 已在本地用 FreeMarker 渲染三种测试数据，并模拟子目录发布。已检查移动端、桌面、2K 布局及核心交互。没有连接重邮的管理后台，仍需在校内验证组件字段、菜单、发布路径、实际触控板手势和发布权限。

沿用原版的[蓝山标志](http://algo.lanshan.cqupt.edu.cn/assets/lanshan-header-white-CK58r691.svg)和本地素材。部门星环的视觉参考为 [HALOFLUX](https://github.com/Ryder191/haloflux)，使用本地 Canvas 绘制。地图线稿源数据见[阿里云 DataV 省级区划](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json)和[全国轮廓](https://geo.datav.aliyun.com/areas_v3/bound/100000.json)。
