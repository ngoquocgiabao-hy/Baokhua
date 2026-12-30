// Kiểm phần pinyin của lop/index.html (gõ số → dấu, tách âm tiết, câu thanh điệu). Chạy: node tools/test/lop-py.js
const fs=require('fs');
const src=fs.readFileSync(process.argv[2] || require('path').join(__dirname, '../../lop/index.html'),'utf8');
const a=src.indexOf('const PY = (() => {'), b=src.indexOf('})();',a)+5;
const HAN=/\p{Script=Han}/u;
function shuffle(x){for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}
function h(){return {}}
eval(src.slice(a,b).replace('const PY','globalThis.PY'));
const cases=[['ni3 hao3','nǐ hǎo'],['Qing3wen4 nin2 ji3 wei4?','Qǐngwèn nín jǐ wèi?'],['lv4','lǜ'],['nu:3','nǚ'],['xie4xie5','xièxie'],['tui4fang2','tuìfáng'],['Liu2','Liú'],['gui4','guì'],['dou1','dōu'],['shi2\'er4','shí\'èr'],['Ai4','Ài'],['er4','èr']];
let bad=0;for(const [i,o] of cases){const r=PY.fromNumbers(i);if(r!==o){bad++;console.log('FAIL',i,r,'!=',o)}}
const segs=s=>PY.syllables(s).map(y=>y.base+y.tone).join(' ');
const sc=[['Qǐngwèn nín jǐ wèi?','qing3 wen4 nin2 ji3 wei4'],['hùzhào','hu4 zhao4'],['fángjiān','fang2 jian1'],['huānyíng','huan1 ying2'],['xièxie','xie4 xie5'],['Tuìfáng shíjiān shì zhōngwǔ shí\'èr diǎn.','tui4 fang2 shi2 jian1 shi4 zhong1 wu3 shi2 er4 dian3'],['zǎocān','zao3 can1'],['diàntī','dian4 ti1'],['Wǒ xiǎng bànlǐ rùzhù.','wo3 xiang3 ban4 li3 ru4 zhu4'],['jǐ wèi','ji3 wei4'],['nǎr','nar3'],['yìdiǎnr','yi4 dianr3'],['wánr','wanr2'],['yíhuìr','yi2 huir4'],['zhèr','zher4'],['nǚ\'ér','nü3 er2'],['érzi','er2 zi5'],['nǚrén','nü3 ren2'],['shí\'èr','shi2 er4']];
for(const [i,o] of sc){const r=segs(i).replace(/^Q/,'q').replace(/T/,'t').replace(/W/,'w');if(r.toLowerCase()!==o){bad++;console.log('SEGFAIL',i,'→',r,'!=',o)}}
for(const p of ['nǎr','yìdiǎnr','hùzhào','jǐ wèi','xièxie','rùzhù','huānyíng']){for(let k=0;k<200;k++){const g=PY.toneOptions(p);if(g.opts.length!==4||new Set(g.opts).size!==4||g.opts[g.dung]!==p){bad++;console.log('TONEFAIL',p,g);break;}}}
console.log('ví dụ:',JSON.stringify(PY.toneOptions('hùzhào')));
console.log(bad?('LỖI '+bad):'PY OK');
