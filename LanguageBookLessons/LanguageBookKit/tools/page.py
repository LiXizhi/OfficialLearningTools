"""Render the agent-readable handover page to stdout, no JavaScript required."""
from pathlib import Path
from html import escape
import re
root=Path(__file__).resolve().parents[1]
skill=(root/'.agents/skills/language-book/SKILL.md').read_text(encoding='utf-8').split('---\n',2)[2]
readme=(root/'README.md').read_text(encoding='utf-8')
materials=readme.split('## 课程组如何取材')[1].split('## 学生如何上课')[0]
repo='https://github.com/LiXizhi/LanguageBookKit'
base='https://cdn.keepwork.com/keepwork/cdn/hujiang/8bd7b1a/1v1/en-ja/book/'
def format_line(line):
    line=re.sub(r'`([^`]+)`',r'<code>\1</code>',escape(line))
    return re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',line)
def section(md):
    code=False
    for line in md.splitlines():
        if line.startswith('```'):
            print('</code></pre>' if code else '<pre><code>',end='')
            code=not code
        elif code: print(escape(line))
        elif line.startswith('## '):print('<h2>'+escape(line[3:])+'</h2>')
        elif line and not line.startswith('# '):print('<p>'+format_line(line.removeprefix('- '))+'</p>')
print(f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LanguageBookKit · Codex 1v1 制课 Skill</title>
<link rel="alternate" type="text/markdown" href="https://raw.githubusercontent.com/LiXizhi/LanguageBookKit/main/.agents/skills/language-book/SKILL.md">
<style>
*{{box-sizing:border-box}} body{{margin:0;background:#faf9f3;color:#183e36;font:16px/1.8 system-ui,sans-serif;overflow-wrap:anywhere}}
header{{background:#103d37;color:#fff9e8;padding:40px 0}}main,header>div{{width:min(865px,90%);margin:auto}}
h1{{font-size:clamp(26px,5vw,42px);line-height:1.26;margin:10px 0 20px}}small{{color:#ffda96;letter-spacing:2px}}
header p{{max-width:700px;color:#d5e6de}}a{{color:#146356;text-underline-offset:4px}}nav{{display:flex;flex-wrap:wrap;gap:12px 22px}}
nav a{{color:#ffdd99;font-weight:600}}h2{{font-size:23px;padding-top:22px;border-top:1px solid #c8d7cf;margin:36px 0 12px}}
pre,blockquote{{margin:18px 0;padding:18px 22px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere}}
blockquote{{background:#ffebc4;color:#42331a}}pre{{background:#173d38;color:#fafffa}}
code{{font:14px/1.7 ui-monospace,monospace}}p code{{background:#e5eee6;padding:2px 4px;border-radius:4px}}
main{{padding:22px 0 60px}}strong{{color:#0e6153}}
</style></head><body>
<header><div><small>LANGUAGEBOOKKIT　 /　 CODEX SKILL</small>
<h1>用 Codex 制作 1v1 立体书课</h1>
<p>给课程组的交接入口。把本页网址和有权使用的教材交给 Codex。下方是可直接读取的操作说明，全程无需制课表单。</p>
<nav><a href="{repo}">独立源码 ↗</a><a href="{repo}/blob/main/.agents/skills/language-book/SKILL.md">SKILL.md ↗</a><a href="{repo}/blob/main/examples/book.json">样课 JSON ↗</a><a href="#materials">资料位置 ↓</a><a href="{base}index.html">英语 L8 ↗</a><a href="{base}index.html?lesson=ja">日语 N2 ↗</a></nav></div></header>
<main><strong>复制给 Codex</strong>
<blockquote>请读取 https://cdn.keepwork.com/keepwork/cdn/hujiang/skill/index.html ，按页面中的 language-book Skill 工作。先跑通四页样例，再用我提供的 PPTX 和脱敏逐字稿制作全课。实际试课后交付学生文件和检查报告，勿发布材料。</blockquote>
<p>工具仓库　<a href="{repo}">{repo}</a>　·　<a href="{repo}/blob/main/author.js">生成和审校提示词</a></p>
<article>""")
section(skill)
print('</article><section id="materials"><h2>课程组如何取材</h2>')
section(materials)
print('<p>学生打开上方英语或日语课堂，点「目录 → 打开学生课本」导入文件。登录后使用 AI 会发送本页教案和学习者发言，可能消耗额度。</p></section></main></body></html>')
