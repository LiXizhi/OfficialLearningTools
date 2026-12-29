# 沪江 1v1 漫游课堂 · AI 迭代指南

**从 [index.html](index.html) 开始。** 这是独立网页，里面嵌入 AIChat 和 WebParacraft。每节课用一个 AIChat 会话，老师和 NPC 共用同一个 [1v1 外语私教技能](../../../skills/one-to-one-language-tutor/SKILL.md)。学生以第一人称探索，通过点击、说话或打字完成任务。

## 在 Chrome 看效果

本目录和同级的 [H5 课件](../LanguageTutorLessons/README.md) 都属于 OfficialLearningTools。改课前在该仓库检查 `git status` 并运行 `git pull --ff-only`，保留本地修改。以下步骤假设仓库位于 `AIChat/tools/OfficialLearningTools/`。单独运行时可预览场景和课件。

1. 在 VS Code 的 apps 工作区启动 `Live Preview: Start Server`。只运行网页，无需 Rust 或 Vite。
2. 在 NPLRuntimeUnified 工作区运行任务 `Web: Serve (Local Disk)`，用本地 ParaWorld 脚本。打开[写实课堂](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html?engine=local&realworld=on)，确认显示「本地 · 8088」且「写实模式」已开启。没有本地引擎时可用[在线引擎](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html?engine=online)。
3. 登录后点「开始上课」才有真实 AI 回复。用「AIChat → 目录」切换白板页，点「回到场景」继续。底部「课件」可放大当前页。

## 改哪里

| 要改的内容 | 先看这里 |
| --- | --- |
| 课次路线、任务、角色、道具 | [lessons.js](lessons.js) 定义 `route` 和 `actions`。[app.js](app.js) 的 `observe` 处理选择，`say` 决定本轮谁说话。英语第 10 页会用两次，不能把活动序号当页码。 |
| 英语自练与回顾 | [english.js](english.js) 按活动提供问题、分级线索和换场景练习。[english_view.js](english_view.js) 管理查词、听写草稿和两套临时回顾。[english.css](english.css) 只改英语场景。自练文本不发送给 AI，点「开始上课」才使用原有私教流程。 |
| 英语带路 | `?lesson=en` 直接进街区。`app.js` 的 `guide` 只请求镜头移动。`district.lua` 的 `shots` 用空地坐标和道具坐标构图。只有场景确认的选择可以触发提问。隐藏标签页时停止轮询，超时后不重发选择。 |
| 场景、写实市民、镜头 | [district.lua](district.lua) 创建只读游戏世界并绑定点击。让课堂角色的 `CanHighlight()` 返回 `false`，避免黄色轮廓导致人物半透明。[engine.js](engine.js) 选择引擎并接收场景事件。 |
| 教师提示、NPC 追问、语音打断 | [tutor.js](tutor.js) 对接 [tutor_world.js](../../../js/teaching/tutor_world.js) 的 `activityCue` 和 [tutor_world_voice.js](../../../js/teaching/tutor_world_voice.js)。只有学生发言算作答。 |
| 白板与原始课件 | AIChat 的 [whiteboard_controls.js](../../../skills/school-teacher/tools/whiteboard_controls.js) 控制演示和目录。默认收起左栏，切换模式保留当前练习。原课件见 [课程目录](../LanguageTutorLessons/catalog.json)。 |

**新增道具时**，可搜索咖啡机的键 `coffee`，对照修改 `lessons.js` 的动作和名称、`district.lua` 的 `prop` 和 `zones`、`engine.js` 的 `picks`、`app.js` 的 `observe` 和 `tutor_world.js` 的 `names`。等场景确认选择后再交给 AI。两个 iframe 的[通信协议](../../../docs/external-html-tools.md#optional-first-person-classroom)各自独立。

## 改完走一遍

- **商务英语 L8**（`be-l8-workplace`）向 Alex 描述工位。白板第 6 页去街角咖啡馆，点咖啡机和 Jenna 对话。第 8 页点「去看 B」并选择 B，检查 Jessica 是否追问 40 分钟通勤。
- **日语 N2**（`ja-n2-grammar-01`）第 2 页到摄影展，悬停并点击葵，确认人物不透明且能对话。选庭园照片练「として」，第 3 页换照片练「にとって」。

在 AIChat 根目录运行 `node --test tests/unit/language_tutor.test.mjs`。浏览器回归和本地服务器参数见 [README](README.md)。改动语音时，用 Chrome 真麦克风验证学生能打断角色、回答只发送一次、暂停后停止监听。

**验证记录**（2026-12-24）两课均通过本地写实场景悬停和点击测试。英语实录使用真实 AI 回复，学生打字，声音为后期配音。真实麦克风打断和两节完整的 25 分钟课程仍待实测。

本机可回看 `~/Movies/AIChat-3D-Class-20261224/Business-English-L8.mp4`。同目录的 `Live-class-screen.mp4` 保留真实等待时间。录屏仅存本机。
