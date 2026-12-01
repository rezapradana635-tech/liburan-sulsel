// APLIKASI: tampilan, peta, grafik, dan pengujian
// ---- Geo ----
const rad=x=>x*Math.PI/180;
function hav(a,b,c,d){const R=6371,dl=rad(c-a),dn=rad(d-b),h=Math.sin(dl/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
const rp=n=>"Rp"+Math.round(n).toLocaleString("id-ID");
const $=id=>document.getElementById(id);
let state={org:ORG[0],res:[],sel:0,bud:0,max:0};

document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{if(c.dataset.a)$("ang").value=c.dataset.a;else $("jar").value=c.dataset.j;run()});
$("org").innerHTML=ORG.map((o,i)=>`<option value="${i}">${o[0]}</option>`).join("")+'<option value="c">Koordinat sendiri…</option><option value="g">Lokasi saya (GPS)</option>';
let geo=null;
$("org").onchange=()=>{const v=$("org").value;$("cw").style.display=v==="c"?"block":"none";
 if(v==="g"){if(!navigator.geolocation){$("err").textContent="Browser tidak mendukung GPS.";return}
  $("err").textContent="Mengambil lokasi…";
  navigator.geolocation.getCurrentPosition(p=>{geo=["Lokasi saya",p.coords.latitude,p.coords.longitude];$("err").textContent="";run()},()=>{$("err").textContent="Lokasi tidak bisa diambil (izin ditolak atau GPS mati). Pilih titik lain atau isi koordinat sendiri.";$("org").value="0"},{timeout:10000});return}
 run()};
$("cl").addEventListener("keydown",e=>{if(e.key==="Enter")run()});
function origin(){const v=$("org").value;
 if(v==="g")return geo;
 if(v==="c"){const m=$("cl").value.split(/[,;\s]+/).filter(Boolean).map(Number);if(m.length!==2||m.some(n=>!isFinite(n))||Math.abs(m[0])>90||Math.abs(m[1])>180)return"Koordinat tidak valid. Contoh: -5.1477, 119.4327";return["Titik saya",m[0],m[1]]}
 return ORG[+v]}
$("go").onclick=run;$("dur").onchange=run;
["ang","jar"].forEach(i=>$(i).addEventListener("keydown",e=>{if(e.key==="Enter")run()}));

function validate(a,j){a=String(a).trim();j=String(j).trim();if(!a||!j)return"Anggaran dan jarak maksimal harus diisi.";const A=Number(a),J=Number(j);if(!isFinite(A)||!isFinite(J))return"Masukan harus berupa angka.";if(A<=0||J<=0)return"Anggaran dan jarak harus lebih dari 0.";if(A>MAX_ANGGARAN)return"Anggaran maksimal "+rp(MAX_ANGGARAN)+" per orang.";if(J>MAX_JARAK)return"Jarak maksimal "+MAX_JARAK+" km, sesuai cakupan wisata di Sulawesi Selatan.";return""}
function rank(A,J,o=ORG[0],h=1){const D=DURASI[h];return P.map((p,i)=>{const km=hav(o[1],o[2],p[3],p[4])*p[6],cost=p[5]+(h-1)*D.harian;return{p,i,km,f:fuzzy(A/cost,km/(J*D.jarak)),cost}}).sort((x,y)=>Math.round(y.f.score)-Math.round(x.f.score)||y.cost-x.cost)}
function run(){
 const a=$("ang").value,j=$("jar").value,m=validate(a,j);
 $("err").textContent=m;if(m)return;
 const o=origin();if(!o||typeof o==="string"){$("err").textContent=o||"Titik awal belum tersedia.";return}
 const A=Number(a),J=Number(j),dur=+$("dur").value,all=rank(A,J,o,dur);
 state={dur,org:o,res:all.slice(0,5),all,sel:0,bud:A,max:J};
 render();
}
function render(){
 const{res,all}=state,best=res[0].f.score;let h="";
 if(best<34)h+=`<div class="warn">Tidak ada tempat dengan skor yang layak (semua di bawah 34). Coba naikkan anggaran atau jarak maksimal. Tempat terdekat dengan skor tertinggi tetap ditampilkan sebagai gambaran.</div>`;
 h+=res.map((r,k)=>{const c=cat(r.f.score),t=r.km<30?r.km/30:r.km/45;const isl=r.p[6]===1;
 return`<div class="res ${k===state.sel?"on":""}" onclick="pick(${k})"><div class="rank">${k+1}</div><div style="min-width:0;flex:1">
 <h3>${r.p[0]}</h3><div class="meta">${r.p[2]} · ${r.p[1]}</div>
 <div class="stats"><span>📍 ${r.km.toFixed(0)} km</span><span>💰 ${rp(r.cost)}</span><span>⏱ ±${t<1?Math.round(t*60)+" mnt":t.toFixed(1)+" jam"}${isl?" (kapal)":""}</span>${state.dur==1&&r.km>150&&!isl?"<span>⚠ jauh, pertimbangkan menginap</span>":""}</div>
 <div class="bar"><i style="width:${r.f.score}%;background:${c[1]}"></i></div></div>
 <div class="score"><b style="color:${c[1]}">${r.f.score.toFixed(0)}</b><span class="tag" style="background:${c[1]}">${c[0]}</span></div></div>`}).join("");
 $("list").innerHTML=h+`<button class="chip" style="width:100%;padding:10px" onclick="more()">${res.length<all.length?"Tampilkan semua "+all.length+" tempat":"Kembali ke 5 teratas"}</button>`;$("rt").textContent=res.length+" rekomendasi"+(res.length<all.length?" teratas":" (semua tempat)");
 detail();map();viz();
}
function more(){state.res=state.res.length<state.all.length?state.all:state.all.slice(0,5);state.sel=0;render()}
function pick(k){state.sel=k;render();if(innerWidth<860)$("map").scrollIntoView({behavior:"smooth",block:"center"})}
function detail(){
 const r=state.res[state.sel],f=r.f,c=cat(f.score),o=state.org,p=r.p;
 const gm=`https://www.google.com/maps/dir/?api=1&origin=${o[1]},${o[2]}&destination=${p[3]},${p[4]}&travelmode=driving`;
 const over=r.cost>state.bud;
 $("det").innerHTML=`<h3 style="margin:0 0 2px">${p[0]}</h3><div class="meta">${p[7]}</div>
 <div class="kv"><div><small>Jarak dari titik awal</small><b>${r.km.toFixed(0)} km</b><span class="meta" style="font-size:11px">garis lurus ${(r.km/p[6]).toFixed(1)} km</span></div><div><small>Biaya perkiraan</small><b>${rp(r.cost)}</b></div><div><small>Skor fuzzy</small><b style="color:${c[1]}">${f.score.toFixed(1)}</b></div><div><small>Sisa/kurang anggaran</small><b style="color:${over?"var(--bad)":"var(--ok)"}">${over?"−":"+"}${rp(Math.abs(state.bud-r.cost))}</b></div></div>
 <p style="margin:6px 0"><b>Alasan (${state.dur} hari):</b> anggaran tergolong <b>${f.la}</b> (Ra = ${f.ra.toFixed(2)}) dan jarak tergolong <b>${f.lj}</b> (Rj = ${f.rj.toFixed(2)}, ${r.km.toFixed(0)} dari ${Math.round(state.max*DURASI[state.dur].jarak)} km batas efektif).</p>
 <table><tr><th>Aturan aktif</th><th>Kekuatan</th><th>Hasil</th></tr>${f.act.map(a=>`<tr><td>R${a.i}: anggaran ${RA[RULE[a.i-1][0]][0]} &amp; jarak ${RJ[RULE[a.i-1][1]][0]}</td><td>${a.w.toFixed(2)}</td><td>${["Rendah","Sedang","Tinggi"][a.o]}</td></tr>`).join("")}</table>
 <p style="margin:12px 0 0"><a href="${gm}" target="_blank" rel="noopener">Buka rute di Google Maps ↗</a></p>`;
}
function niceKm(v){for(const n of [1,2,5,10,20,50,100,200]) if(n>=v)return n;return 200}
function map(){
 const{res,org,all,sel}=state,W=560,H=440;
 const pts=[[org[1],org[2]],...res.map(r=>[r.p[3],r.p[4]])];
 const la=pts.map(x=>x[0]),lo=pts.map(x=>x[1]);
 const cy=(Math.min(...la)+Math.max(...la))/2,cx=(Math.min(...lo)+Math.max(...lo))/2,kx=Math.cos(rad(cy));
 const sx=Math.max((Math.max(...lo)-Math.min(...lo))*kx,.25),sy=Math.max(Math.max(...la)-Math.min(...la),.25);
 const s=Math.min((W-110)/sx,(H-90)/sy);
 const X=l=>W/2+(l-cx)*kx*s,Y=a=>H/2-(a-cy)*s;
 const step=[.05,.1,.25,.5,1].find(t=>t*s>70)||1;
 let g="";
 for(let v=Math.ceil((cy-H/2/s)/step)*step;v<cy+H/2/s;v+=step)g+=`<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)" stroke-width=".7"/><text x="6" y="${Y(v)-3}" font-size="10" fill="var(--mut)">${Math.abs(v).toFixed(2)}°S</text>`;
 for(let v=Math.ceil((cx-W/2/(kx*s))/step)*step;v<cx+W/2/(kx*s);v+=step)g+=`<line y1="0" y2="${H}" x1="${X(v)}" x2="${X(v)}" stroke="var(--grid)" stroke-width=".7"/><text y="${H-6}" x="${X(v)+3}" font-size="10" fill="var(--mut)">${v.toFixed(2)}°E</text>`;
 const ox=X(org[2]),oy=Y(org[1]);
 let bg="",ln="",mk="";
 all.forEach(r=>{if(res.includes(r))return;const x=X(r.p[4]),y=Y(r.p[3]);if(x>8&&x<W-8&&y>8&&y<H-14)bg+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--mut)" opacity=".45"/><text x="${x+7}" y="${y+3}" font-size="9.5" fill="var(--mut)" opacity=".8">${r.p[0]}</text>`});
 res.forEach((r,k)=>{const x=X(r.p[4]),y=Y(r.p[3]),on=k===sel;
  ln+=`<line x1="${ox}" y1="${oy}" x2="${x}" y2="${y}" stroke="${on?"var(--acc)":"var(--pri)"}" stroke-width="${on?3:1.6}" ${on?"":'stroke-dasharray="6 5" opacity=".6"'}/>`;
  if(on){const mx=(ox+x)/2,my=(oy+y)/2,t=r.km.toFixed(0)+" km";ln+=`<rect x="${mx-30}" y="${my-12}" width="60" height="22" rx="11" fill="var(--acc)"/><text x="${mx}" y="${my+3.5}" font-size="12" font-weight="800" text-anchor="middle" fill="#1a1200">${t}</text>`}
  mk+=`<g onclick="pick(${k})" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${on?15:12}" fill="${on?"var(--acc)":"var(--pri)"}" stroke="#fff" stroke-width="2.5"/><text x="${x}" y="${y+4.5}" font-size="12.5" font-weight="800" text-anchor="middle" fill="${on?"#1a1200":"#fff"}">${k+1}</text><text x="${x+(x>W-150?-19:19)}" y="${y+4}" font-size="12" font-weight="${on?800:600}" text-anchor="${x>W-150?"end":"start"}" fill="var(--ink)" stroke="var(--sea2)" stroke-width="3" paint-order="stroke">${r.p[0]}</text></g>`});
 const kmpx=111.2*kx/ (kx*1)/s; // km per px (lat axis)
 const nk=niceKm(kmpx*110),bw=nk/kmpx;
 const sc=`<g transform="translate(${W-bw-20},${H-26})"><rect x="0" y="0" width="${bw}" height="6" fill="var(--ink)"/><text x="${bw/2}" y="-4" font-size="11" text-anchor="middle" fill="var(--ink)" font-weight="700">${nk} km</text></g><g transform="translate(${W-34},34)"><path d="M0 -18 L7 6 L0 1 L-7 6Z" fill="var(--ink)"/><text y="-22" font-size="11" text-anchor="middle" fill="var(--ink)" font-weight="800">U</text></g>`;
 const og=`<g><circle cx="${ox}" cy="${oy}" r="9" fill="var(--ink)" stroke="#fff" stroke-width="2.5"/><circle cx="${ox}" cy="${oy}" r="3" fill="#fff"/><text x="${ox}" y="${oy+25}" font-size="12" font-weight="800" text-anchor="middle" fill="var(--ink)" stroke="var(--sea2)" stroke-width="3" paint-order="stroke">Mulai: ${org[0]}</text></g>`;
 $("map").innerHTML=g+bg+ln+mk+og+sc;
}
function chart(t,sets,max,C,extra){
 const sx=v=>(10+v/max*280).toFixed(1),sy=m=>(125-m*101).toFixed(1);
 let s=`<svg viewBox="0 0 300 155" style="width:100%;background:var(--bg);border-radius:12px"><text x="10" y="13" font-size="11.5" font-weight="800" fill="var(--ink)">${t}</text><line x1="10" x2="290" y1="125" y2="125" stroke="var(--mut)"/>`;
 sets.forEach((st,i)=>{let d="";for(let k=0;k<=150;k++){const v=max*k/150;d+=(k?"L":"M")+sx(v)+" "+sy(st[1](v))}
  s+=`<path d="${d}" fill="none" stroke="${C[i]}" stroke-width="2"/><text x="${14+i*90}" y="147" font-size="11" font-weight="700" fill="${C[i]}">● ${st[0]}</text>`});
 return s+extra(sx,sy)+"</svg>"}
function viz(){
 const f=state.res[state.sel].f,C=["#0e7c86","#d98a00","#d1453b"];
 const mk=(x,ms)=>(sx,sy)=>`<line x1="${sx(x)}" x2="${sx(x)}" y1="24" y2="125" stroke="var(--acc)" stroke-dasharray="4 3" stroke-width="2"/>`+ms.map(m=>`<circle cx="${sx(x)}" cy="${sy(m)}" r="3.5" fill="var(--acc)"/>`).join("");
 const ag=(sx,sy)=>{let d="M"+sx(0)+" "+sy(0);for(let v=0;v<=100;v++){let m=0;for(const a of f.act)m=Math.max(m,Math.min(a.w,OUT[a.o](v)));d+="L"+sx(v)+" "+sy(m)}return `<path d="${d}L${sx(100)} ${sy(0)}Z" fill="var(--acc)" opacity=".45"/><line x1="${sx(f.score)}" x2="${sx(f.score)}" y1="24" y2="125" stroke="var(--ink)" stroke-width="2"/><text x="${+sx(f.score)+(f.score>70?-4:4)}" y="22" font-size="11" font-weight="800" text-anchor="${f.score>70?"end":"start"}" fill="var(--ink)">centroid ${f.score.toFixed(1)}</text>`};
 $("vizc").innerHTML=chart(`Rasio anggaran Ra = ${f.ra.toFixed(2)}`,RA,3,C,mk(f.ra,f.ma))+chart(`Rasio jarak Rj = ${f.rj.toFixed(2)}`,RJ,1.5,C,mk(f.rj,f.mj))+chart("Agregasi & defuzzifikasi",[["rendah",OUT[0]],["sedang",OUT[1]],["tinggi",OUT[2]]],100,C,ag);
 const on=new Set(f.act.map(a=>a.i));
 $("rl").innerHTML="<table><tr><th>Aturan</th><th>IF anggaran</th><th>DAN jarak</th><th>THEN skor</th><th>Kekuatan</th></tr>"+RULE.map((u,i)=>`<tr class="${on.has(i+1)?"hl":""}"><td>R${i+1}</td><td>${RA[u[0]][0]}</td><td>${RJ[u[1]][0]}</td><td>${["rendah","sedang","tinggi"][u[2]]}</td><td>${on.has(i+1)?f.act.find(a=>a.i==i+1).w.toFixed(2):"–"}</td></tr>`).join("")+"</table>";
}
const TS=[["Umum: anggaran cukup, jarak sedang",1.25,.6,"Cukup cocok"],["Umum: anggaran besar, jarak dekat",2.5,.2,"Sangat cocok"],["Umum: anggaran kecil, jarak jauh",.5,1.2,"Kurang cocok"],["Batas: Ra 0,8 dan Rj 0,3",.8,.3,"Kurang cocok"],["Batas: Ra 1,0 dan Rj 0,6",1,.6,"Cukup cocok"],["Batas: Ra 1,3 dan Rj 0,9",1.3,.9,"Kurang cocok"],["Batas: melewati semesta",5,2,"Cukup cocok"],["Dua himpunan tumpang tindih",1.55,.45,"Cukup cocok"],["Anggaran sedikit kurang, jarak jauh",.9,1,"Kurang cocok"],["Anggaran longgar, jarak dekat",1.5,.1,"Sangat cocok"]];
(function(){
 const R=TS.map(t=>{const f=fuzzy(t[1],t[2]),c=cat(f.score)[0];return[t[0],`Ra ${t[1]}; Rj ${t[2]}`,t[3],`${c} (${f.score.toFixed(1)})`,c===t[3]]});
 [["Tidak valid: kosong","","100"],["Tidak valid: bukan angka","abc","100"],["Tidak valid: nol","0","100"],["Tidak valid: negatif","300000","-5"],["Tidak valid: anggaran terlalu besar","10000000","100"],["Tidak valid: jarak terlalu jauh","300000","1000"]].forEach(([n,a,j])=>{const m=validate(a,j);R.push([n,`"${a}" ; "${j}"`,"Pesan galat",m||"diterima",!!m])});
 const b=rank(10000,5)[0].f.score;R.push(["Khusus: tidak ada tempat layak","Rp10.000 ; 5 km","Skor terbaik di bawah 34",`skor terbaik ${b.toFixed(1)}`,b<34]);
 const l1=fuzzy(1,200/150).lj,l3=fuzzy(1,200/(150*DURASI[3].jarak)).lj;R.push(["Durasi 3 hari melonggarkan jarak","200 km; batas 150 km","1 hari: jauh; 3 hari: sedang",`1 hari: ${l1}; 3 hari: ${l3}`,l1==="jauh"&&l3==="sedang"]);
 $("tt").innerHTML="<tr><th>Skenario</th><th>Masukan</th><th>Diharapkan</th><th>Hasil program</th><th>Status</th></tr>"+R.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="${r[4]?"ok":"no"}">${r[4]?"Sesuai":"Beda"}</td></tr>`).join("");
 $("tsum").textContent=`· ${R.filter(r=>r[4]).length} dari ${R.length} sesuai`;
})();
run();
