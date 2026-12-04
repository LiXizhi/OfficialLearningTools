// Authoring exporter: generates *-design.md, *-design.docx, and *.pptx from chinese.js / math.js / english.js.
// Usage: PYTHON="uv run --with python-docx --with python-pptx python3" node examples/export-slides.mjs examples examples
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

const [source = '.', second, legacyOutput] = process.argv.slice(2);
const output = legacyOutput ?? second ?? source;
const helpers = await fs.readFile(path.join(source, 'lesson-content.js'), 'utf8');
await fs.mkdir(output, { recursive: true });

const pyCmd = process.env.PYTHON || 'python3';

for (const id of ['chinese', 'math', 'english']) {
  const data = await fs.readFile(path.join(source, id + '.js'), 'utf8');
  const { lesson, sections, markdown } = vm.runInNewContext(
    [helpers, data, '({lesson:course,sections:designSections(course),markdown:designMarkdown(course)})'].join('\n')
  );
  await fs.writeFile(path.join(output, id + '-design.md'), markdown, 'utf8');

  const scriptPath = JSON.stringify(path.join(source, 'export-design.py'));
  const docxPath = JSON.stringify(path.join(output, id + '-design.docx'));
  const pptxPath = JSON.stringify(path.join(output, id + '.pptx'));
  const srcDir = JSON.stringify(source);

  execSync(`${pyCmd} ${scriptPath} ${docxPath} ${pptxPath} ${srcDir}`, {
    input: JSON.stringify({ lesson, sections }),
    stdio: ['pipe', 'inherit', 'inherit']
  });
  console.log(`Exported ${id}: ${id}-design.md, ${id}-design.docx, ${id}.pptx`);
}
