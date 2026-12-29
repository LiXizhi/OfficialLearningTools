# 沪江 1v1 漫游课堂

本目录包含商务英语 L8 和日语 N2 的两个 3D 场景，共用同级 [LanguageTutorLessons](../LanguageTutorLessons/README.md) 的 H5 课件。修改课程前先看 [AI 迭代指南](AGENTS.md)。

单独检出 OfficialLearningTools 时，用 VS Code Live Preview 从仓库根目录打开 [LanguageWorldLessons/index.html](index.html)，可预览场景和课件。要使用私教、白板和语音，请将本仓库放在 `AIChat/tools/OfficialLearningTools/` 下，从 apps 工作区提供同源页面。

在 apps 工作区启动 VS Code Live Preview，用 Chrome 打开[本地入口](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html)。页面直接加载源码和同源 AIChat。登录和模型服务需要网络。

## 用本地 WebParacraft 体验写实市民

1. 在 NPLRuntimeUnified 工作区启动 VS Code 任务 `Web: Serve (Local Disk)`。需要已编译的 Web 引擎和 Paracraft 资源。若要明确指定本地 ParaWorld 脚本目录，可在该仓库执行以下等效命令。

   ```sh
   SEARCHROOT="$HOME/lxzsrc/ParaEngine/paraworld" HOST=127.0.0.1 PORT=8088 ./scripts/dev_web.sh serve
   ```

2. 打开[本地写实课堂](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html?engine=local&realworld=on)。右上角显示「本地 · 8088」。两节课均使用 `local.html?searchpath=script%2F`，在创建市民前调用 `/realworld auto`。开关根据引擎实际返回的模式和自动模型状态显示，切换时保留当前世界与课堂。点击「近看」可走到本站角色面前。「回到老师身边」恢复街道视角。
3. 默认仅在本机入口探测 8088。自动模式找不到本地服务时会加载在线引擎。显式选择「本地」时会保留报错和重试按钮。用 `?engine=online` 跳过本地探测，或用 `?realworld=off` 从标准画面开始。旧引擎缺少写实能力时仍可探索标准场景。写实模式需要支持高级光影的引擎与显卡。

## 体验方式

可以直接进入[商务英语 L8](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html?lesson=en&engine=local&realworld=on)或[日语 N2](http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageWorldLessons/index.html?lesson=ja&engine=local&realworld=on)。只指定 `?lesson=en` 或 `?lesson=ja` 时自动选择引擎。直达链接只选课，不会开始计时或开麦。

### 英语自练

等街区加载时就可以说出第一句。点「语音输入」，说完检查文字，改好后点「练一下」。Chrome 可能使用在线语音识别。也可以直接打字。自练用本地题卡和文字规则给出线索或变换情境，不调用大模型，不评判发音或给分。点虚线词组看词义，点「回顾」复习自己的回答和查过的词。回顾仅在当前网页保留，每种模式最多显示最近 60 次练习。

「自动带路」把视角转到当前同事或道具。切到「自由探索」后可自己走动，点击物品才会选中。第 4 项按顺序选三种设施，第 9 项可以来回看两间办公室。看房与选房是两个动作。第 11 项换成新团队，先独立完成推介。

### AI 私教

点「开始上课」从第一项开始正式课堂。自练的回答、草稿和选择不会交给老师。上课时点「开麦」进行连续对话，通话中可点「再听一次」重听上一句。需要帮助时先看线索，或点「问老师」。提示后的回答按辅助练习处理。自练和正式课分别回顾。

1. 选择商务英语 L8 或日语 N2。首次进入需要下载 WebParacraft。课件预览可先打开本地 OfficialLearningTools 的 H5 幻灯片，缺少本地文件时尝试课程 CDN。
2. 两个临时世界完成布置后都会锁定为只读游戏模式。点击场景获取焦点，用 WASD 行走、拖动转向。跟老师走，或点场景上方的按钮前往目的地。可直接点击市民和道具，也可使用到达该区后出现的选择按钮。场景确认后才会显示「已选」。
3. 「登录上课」打开 AIChat 登录提示。登录后回到场景，点「开始上课」。真实课堂从封面开始，预览时的翻页和选择不计为作答。打开「AIChat」可查看原白板、对话、模型和登录状态。
   私教白板默认以演示模式显示。点「目录」选页，或用页码两边的箭头翻页。点「退出演示」恢复侧栏和编辑工具，点「演示」可再次收起。只切换显示模式时，当前互动页保持原样。
4. 可输入文字，或选择英语、日语或中文识别后点「开麦」。Chrome 会请求麦克风权限，语音识别可能使用浏览器的在线服务。建议戴耳机。切换识别语种时重新开始监听。没有语音权限也可以打字。当前授课模型只收到文字，不能评估发音。
5. 说出求助请求或点「问老师」，下一次发言回到原角色。长时间离开路线或无互动时暂停，手动点「继续上课」恢复。切课时先暂停，回到同一标签中的课程可继续原课次。关麦、隐藏标签、暂停或离开时停止监听。
6. 每课按原私教的有效课时计时。翻到最后一页不会直接记为学完。满 25 分钟后通过原技能总结，学习记录归属原对话的工作空间。刷新整个入口会重建场景和会话映射，先前的对话请从 AIChat 历史记录打开。

## 两次短体验

- 英语第 4 页按偏好选三项设施。第 5、6 页跟 Jenna 聊天。第 10 页先自由讨论，再进入第 7–9 页租房场景。第 8 页在街角咖啡馆选 A，再点「去看 B」比较通勤。Jessica 会追问选择的代价。最后回第 10 页独立表达。
- 日语第 2、3 页前往摄影展，先选庭园照片谈身份，再选星空照片谈意义。第 4 页打开课件可切换假名和作答。接下来从家长和策展人的角度练习不同说法。第 10–12 页做对照、逐题练习和独立造句。

## 实现与验证范围

- [AIChat 宿主协议](../../../docs/external-html-tools.md#optional-first-person-classroom)通过现有 1v1 外语私教技能备课。每节课一个会话，老师和市民共享上下文。只有学习者发言作为作答，场景选择和教学控制单独标记。
- 每次进入创建独立的临时世界。浏览器版使用 SimCity 人物和道具配方、EntityNPC 和 SocialNPC 人物档案。角色对话由同一个私教生成。原 H5 页面在场景上方打开，AIChat 白板确认当前页。场景选项和课件内的按钮各自处理点击，课件内选项不会自动作为学生发言提交。
- Chrome 实测了两座街区、课件交互和登录后的片段。英语中介分别追问空间和通勤，教师给了中文提示。日语学生根据两张照片提出不同问题。测试中曾把角色名当作听众称呼，后续提示明确要求用「あなた」。
- 自动化用例用隔离的浏览器识别、合成、模型和游戏回执测试打断、重复事件、权限拒绝、课次切换、白板翻页和旧版预览。尚未用真实麦克风、扬声器或耳机完成打断测试，也未连续跑完两节 25 分钟的实课。

在 AIChat 目录运行以下检查。若本机 8088 已提供写实引擎和脚本，可在浏览器测试命令前加 `TEST_REALWORLD=1`，实测两节课的市民模型与第一人称视角。该用例不启动 AIChat 登录或麦克风。

```sh
node --test tests/unit/{language_tutor,iframe_bridge,embed_boot}.test.mjs
TEST_BASE_URL=http://127.0.0.1:3000/official/apps/tools/AIChat TEST_BROWSER_CHANNEL=chrome node --test --test-concurrency=1 tests/e2e/language_tutor.test.mjs tests/e2e/embedded_tool_progress.test.mjs
node scripts/inventory_packages.mjs
git diff --check
```
