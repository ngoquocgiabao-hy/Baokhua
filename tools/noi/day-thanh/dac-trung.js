/* Lấy véc-tơ âm và đường cao độ từng âm tiết của các câu do sinh.py tạo. node dac-trung.js <phần> <thư mục>. Xem README.md */
'use strict';
const fs=require('fs'),path=require('path'),{moMay,HOTEL}=require('../may.js'),C=require(path.join(HOTEL,'noi-core.js')),D=require(path.join(HOTEL,'noi-data.js')),part=+process.argv[2],DIR=process.argv[3];
(async()=>{const m=await moMay();
 const M=JSON.parse(fs.readFileSync(`${DIR}/m${part}.json`)),out=[],EB=[];
 for(const c of M){const b=fs.readFileSync(`${DIR}/${c.n}.f32`); const x8=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)); const rs=C.Resample(8000); const a=rs(x8),z=rs(new Float32Array(400)); const x=new Float32Array(a.length+z.length); x.set(a); x.set(z,a.length); let mx=0; for(const v of x) mx=Math.max(mx,Math.abs(v)); for(let i=0;i<x.length;i++) x[i]*=.5/(mx||1);
  {const s=.5*Math.pow(10,-(18+Math.random()*24)/20)*.3; for(let i=0;i<x.length;i++) x[i]+=(Math.random()*2-1)*s;} const l=m.luot(); l.day(x); const r=await l.xong(); const cau=c.am.map((a,i)=>{const t=a[2],py=D.doiThanh(a[1],t); let nhan=[t],noi=py; if(t===3&&c.am[i+1]&&c.am[i+1][2]===3){nhan=[2,3];noi=D.doiThanh(a[1],2)} return {zh:a[0],py,t,nhan,kh:D.tach(noi)}});
  let k; try{k=await m.cham(r.E,r.T,cau)}catch(e){console.log(e.message,c.zh);continue} const q=C.caoDo(x); for(const a of k.am) for(let d=-2;d<=3;d++){const t=Math.max(0,Math.min(r.T-1,a.khung+d)); EB.push(Buffer.from(r.E.slice(t*320,t*320+320).buffer));}
  out.push({n:c.n,zh:c.zh,spk:c.spk,goc:c.am.map(a=>a[2]),noi:c.am.map(a=>a[3]),k0:k.am.map(a=>a.khung0),k:k.am.map(a=>a.khung),pt:k.am.map(a=>a.pt),med:q.med,f:[...q.f].map(v=>+v.toFixed(1))}); }
 fs.writeFileSync(`${DIR}/e${part}.bin`,Buffer.concat(EB)); fs.writeFileSync(`${DIR}/f${part}.json`,JSON.stringify(out)); console.log(part,out.length);
})();
