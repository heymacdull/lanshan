# 蓝山工作室 · 像素山谷

## 使用

直接打开 dist/index.html，或把 dist 目录里的全部文件放到静态网站根目录。页面不需要 npm、外部字体、第三方 CDN 或后端。

需要单文件时，在项目里执行 `python3 export.py ../index.htm`。默认路径也是上一级的 index.htm。导出时同名文件会被替换，请先确认路径。

## 维护

- dist/data.js 保存 4 个部门、6 个组别、6 个项目和 8 条虚构校友资料。graduates 数组中 name 为姓名，team 对应部门或组别的 id，city 为城市，company 为公司，year 为四位数毕业年份，role 为岗位。替换为获准公开的资料后再调整 dist/index.html 中的示例声明。项目进度沿用旧原型，公开前请核对。
- dist/editor.js 为每个方向准备了两种本地示例输入和等效输出预览。界面不会执行任意脚本，也不依赖外部编译服务。复制按钮会复制当前示例的源码。
- dist/flights.js 负责毕业名册、登机牌和航线动画。dist/flight-art.js 绘制客机和 8 个虚构人物头像。登机牌上的航班号及条形码为装饰。深圳、杭州、上海、北京沿用原有城市画面。添加新城市时可在 destinations 和对应样式中配置城市背景。
- dist/index.html 的 join 区域放置了蓝山2026秋季交流群信息。dist/assets/qq.svg 由截图中的原始 QQ 入群链接在本机重新编码，四周保留四格留白。星光、流云和缆车在码区外运动，码点只变色，位置始终固定。更换群聊时请同步更新群号与 SVG，并重新扫码验证。
- dist/headline.js 与 icons.js 绘制像素标题与控件。dist/demos.js 包含 6 个项目的可操作演示，数据来自浏览器内置样例，不连接真实校园服务。
- dist/assets 中的 river-day.webp 和 river-night.webp 为首页重庆江岸日夜图。来福士与朝天门码头在左岸，人物与白猫在右岸。更换插画时，需同步校准 dist/style.css 中的 .sight、.talk 和 .cat 点击区域。desk.webp 为项目演示工作台。原 day.webp 和 night.webp 仍用于招新区背景。生成提示词见《画面提示词.md》。
- dist/main.js 包含方向推荐、探索卡导出和复制群号等逻辑。小测答案仅在当前页面内处理。日夜偏好保存在本机。
- dist/atmosphere.js 负责粒子、飞鸟和原创循环配乐。默认静音，点击 BGM 播放，切到后台后暂停。访客开启减少动态效果时，装饰动画停用。
