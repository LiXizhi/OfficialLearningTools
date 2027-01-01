# LanguageBookKit · 1v1 立体书制课

把这个仓库交给 Codex。它负责读取教材、设计每页互动、试答和修订。脚本负责提取、校验、导出与本机预览。无需制课后台，教研只需准备有权使用的材料，检查重点页。

**[Skill 全文](.agents/skills/language-book/SKILL.md) · [四页完整样例](examples/book.json) · [课堂源码](https://github.com/LiXizhi/OfficialLearningTools/tree/main/LanguageBookLessons)**

## 可以直接交给 Codex 的第一句话

> 请按 $language-book 工作。先用 examples 里的自编课跑通检查、导出和预览；再读取我放在 private/ 下的课件与对应逐字稿，一页一页对齐制作。请实际运行试课，给我学生版、预览地址、首轮通过率、修订页码和待核对问题。不要发布原始材料。

若还没克隆，把本仓库 URL 与上面这段话一起给 Codex。准备 Python 3.9+、Node.js 20+ 和支持 WebGL 2 的浏览器。仓库自带 .agents/skills/language-book，直接在仓库根目录工作。脚本只用标准库。首次联网下载播放器，在线私教与语音需自行登录并可能使用模型额度。课程生成使用当前 Codex 会话。

## 课程组如何取材

- **PPT**　向课程资料负责人按课号取可编辑 PPTX。历史资料包名为「英语讲义+回顾视频12.17」「日语讲义+课程回顾12.17」。英语 L4 在 L4 Addressing People 下，对应 Hitalk-DE-L4-U1-4.pptx；L8 在 L8 Describing Your Place of Work 下，对应 Hitalk-Costalk-BE-L8-U2-1.pptx。日语示例取 N2语法／第一回。公开仓库的 slides/ 是预览图，取不到原件时请资料负责人提供，不把图片当作原 PPTX。
- **逐字稿**　课程组成员可在获授权的飞书课程研究群中搜索 2026-12-23 20:12 的「报告链接」「全部逐字稿」。按课名、讲师和时间码核对。优先用精校分角色稿，不全时回看原始 ASR 和授权回放。旧分析资料目录为 lesson-analysis-12.17/transcripts/，按语言和课名分文件夹。新课没有现成稿时请资料负责人提供脱敏稿，或在获授权环境内转写回放。这里不提供内部链接。
- **兼容样课**　英语 L8 和日语 N2 已在下方课堂上线。L4 是制作试验，可向交接人领取 Addressing-People-L4.json。它不在公开仓库中。没有内部材料时用 examples/source.txt 与 examples/lines.txt，全部为自编内容。

## 学生如何上课

打开 [英语 L8](https://cdn.keepwork.com/keepwork/cdn/hujiang/8bd7b1a/1v1/en-ja/book/index.html) 或 [日语 N2](https://cdn.keepwork.com/keepwork/cdn/hujiang/8bd7b1a/1v1/en-ja/book/index.html?lesson=ja)，选择「目录 → 打开学生课本」，导入 student.json。无需把新教材上传到公共服务器。登录后主动发起 AI 对话时，本页教案和学生发言会发送给 AI 服务。自练不验证真实语音或实时评分。历史版本中的制课台不再是接手入口。

## 维护与研究

| 需要改变什么 | 从哪里开始 |
|---|---|
| 对齐逐字稿、生成与审校 | author.js 的 alignmentPrompt、promptForPage、editorPrompt |
| 互动结构、字段和目标校验 | author.js 的 inspect、compile、studentEdition 和 tools/book.mjs |
| 教学模型的提问与收尾 | 课程总仓库 LanguageBookLessons 的 teacher.js、tutor.js、dialogue.js |
| 场景物件与翻页 | 同目录 stage.js、furniture.js、reader.js |
| 本机播放器 | tools/player.json 固定已验收的 CDN 文件摘要。升级时同时做学生格式兼容测试，校验失败请查明版本差异。 |

比较提示词时固定同一套教材和脱敏片段，记录首次结构通过页数、原题遗漏数、重复追问次数、人工修订页数。L4 尝试暴露过封面逐字复述、姓名漏项、中英文标题反序、过早道别等问题。原题可追溯性和学生能否自然完成比单纯通过 JSON 检查更重要。

公开维护时从课程总仓库 LanguageBookLessons/LanguageBookKit 同步这个子树，勿把整个课程总仓库混入独立仓库。教材、截图、课堂录音、逐字稿和登录凭证留在受控目录。MIT 授权适用于本仓库代码、文档和自编样例，不授予他人课件、品牌、播放器资源或模型服务的使用权。
