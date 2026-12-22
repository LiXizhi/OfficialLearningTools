# 小布米 Bumi · 具身智能进校园整体方案

[方案首页](index.html) 面向校长、教研组和渠道伙伴。可直接打开，也支持 KeepWork AIChat 课程库内嵌预览。

## 页面与素材（2026-12-17）

- [WebParacraft 机器人课堂](index.html#world-5380789) 收录 [bumi-classroom · 5380789](https://webparacraft.keepwork.com/?pid=5380789) 的 4 段实操录屏。选择录屏可从头播放，进入世界后点「开始学习」，用左右键或拖动画面切换教室。下方课程包继续使用原配套世界 5316902。
- [三科示范课](index.html#examples) 提供 3 段带字幕的静音课件录屏，分别进入《太阳》第 7 页、数学第 9 页、英语第 10 页。保留整课放映、教案和下载入口。
- [主科活动](index.html#core-subjects) 用 6 幅教学示意图介绍准备、互动和追问，另有时间安排示例和 24 个活动构想。
- [网页 3D 教室](index.html#sim-3d) 只控制网页中的虚拟角色。[沙盒短片](index.html#sandbox) 展示桌面版仿真组件，使用全景、跟拍和主视角观察小黄鸭的位置变化。
- [课堂与真机](index.html#videos) 保留 2026-12-09 线上版的两段课堂录像及 14 秒走位实拍，旧链接 `#real-bumi-player` 继续定位到走位片。另有 2 段帕拉卡录屏和 7 段厂商动作参考片。
- [课程包](index.html#ai-courses) 对照 [16 课目录](../BumiLessons/index.html) 和 [12 课目录](../BumiLessons-H5-Codes/README.md)。[进校配置](index.html#solution) 区分浏览器试课、桌面端伴讲和真机排练。

## 内容依据

- 2026-12-17 录制 WebParacraft 世界 5380789 第 12 版（2026-12-13，世界提交 `ee6c16beb85a4f1e12a9f87175132e7e8b3a3424`）。`assets/classroom-5380789-{joystick,policy,npl,assembly}` 是从实际运行画布录下的静音画面，分别演示从讲堂进入实验室操纵摇杆、观察实时推理数据、运行虚拟 NPL 示例、在客厅改变配色并观察组装。每段都有 MP4、WebM 与 JPG，未调用真机。
- AIChat 的备课、试讲、当前页互动及课后复盘依据 apps 仓库 `bec82d0651`、`72fcd293f9` 和 `skills/classroom-interaction-assistant/SKILL.md`。
- 桌面端依据 keepworkExtension 仓库 `cab9a8a`、`3fd3514`，见 `docs/bumi-classroom-simulator.md` 和 `apps/aichat-rust/docs/remote-control-keys.md`。网页圆心挥手和实体 RC003 的 OK 键行为不同。
- `assets/classroom-{chinese,math,english,sandbox}` 各含一组 MP4、WebM 与 JPG。录制来源为本目录下的 `examples/lesson-demos.js` 和桌面端 `public/bumi-classroom-scene.js`、`public/bumi-sandbox.js`，录制时聚焦互动区域并加提示字幕。四段均为软件演示，未连接真机。页面优先使用 MP4，缺少 H.264 解码时选用 WebM。8 段录屏的 MP4 存放在 `https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/346c67d/`，文件名与本地 WebM 仅扩展名不同。仓库保留 WebM 与 JPG，两段课堂实拍和走位视频的 CDN 地址见 `data.js`。

## 五年级语数外教师示范课（H5 交互动画 ＋ 走位排练沙盘 ＋ 全套详案）

总览首屏下方的「教师示范课」直达三节 40 分钟完整进班课例：
- **[语文《太阳》](examples/chinese.html)**（统编版五上第 15 课 · 13 页）：含极紫外太阳动态观测台、1.5 亿千米星际旅程竞速、130 万地球体积参照与错稿红笔校对台、0℃–5500℃ 钢铁汽化熔炉、水循环与粮食因果链动画，以及小布米「科学展小编辑审错稿 ＋ 94cm 实测身高写第一人称展签并当场读回」两次互动。
- **[数学《观察简单组合体》](examples/math.html)**（人教版五上第一单元第 1 课时 · 12 页）：含可拖拽 3D 正交平滑旋转积木观察台、遮挡半透明 X-Ray 透视、双色 2×2 左视图预测与订正画板、A/B 双展品同步取证器与 6 块新模型 C 闯关台，帮助学生检验左视图的方向和单一视图的局限。
- **[英语《My feelings》](examples/english.html)**（人教 PEP 五上 Unit 2 Part A · 13 页）：含微表情线索雷达、Let’s talk 分角色静音配音剧场、抱书帮倒忙反例动画、94cm 小布米针对害羞（SHY）学生的「指卡 → 同桌合问 → 独立开口」三级破冰阶梯，以及同一句 `I’m worried about our poster` 的双暗卡翻牌交际台。

每节课均提供「📋 教师备课与详案」和「🖥️ 课堂互动放映」双模式（左右键翻页，`F` 全屏，`Esc` 返回详案），小布米出场页均配有模拟小米蓝牙遥控器走位沙盘、三分支师生机应对微剧本、Web Speech 语音点读与 KeepWork AIChat `AI课程互动助手` 一键备课指令。

更新 `chinese.js`、`math.js` 或 `english.js` 后，运行：
```bash
PYTHON="uv run --with python-docx --with python-pptx python3" node BumiClassroomLessons/examples/export-slides.mjs BumiClassroomLessons/examples BumiClassroomLessons/examples
```
即可从同一套课时数据源同步重新生成每科的 `*-design.md`（含 AIChat 第二大脑 YAML 元数据）、`*-design.docx`（含可复印任务单与方格表）和 16:9 宽屏可编辑课件 `*.pptx`（含完整演讲者备注与说课分镜）。
