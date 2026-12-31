import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = name => new URL(name,import.meta.url);
const source = name => readFileSync(file(name),'utf8');
const archive = fileURLToPath(file('WhaleMail.zip'));
const extract = path => execFileSync('unzip',['-p',archive,path]);

test('the downloadable world starts on the pier and contains the lesson and no visit log',()=>{
    const files = execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n');
    assert.ok(files.every(f=>!f.startsWith('/')&&!f.includes('..')&&!f.includes('stats/')));
    assert.ok(extract('blockWorld/37_37.raw').length>1000);
    assert.match(extract('entity.xml').toString(),/bx="19190" by="119" bz="19316" class="EntityHomePoint"/);
    assert.equal(extract('SKILL.md').toString(),source('SKILL.md'));
    assert.equal(extract('preview.jpg').readUInt16BE(),0xffd8);
});
test('the powered in-world lesson uses the same source as the web session',()=>{
    const region = extract('blockWorld/37_37.region.xml').toString();
    assert.match(region,/class="EntityCode" displayName="WhaleMail" isPowered="true"/);
    const cmd=region.match(/<cmd>([\s\S]+?)<\/cmd>/)[1]
        .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
        .replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&');
    assert.equal(cmd.trim(),source('flight.lua').trim());
});
