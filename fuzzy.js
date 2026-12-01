// FUZZY: fungsi keanggotaan, inferensi Mamdani, dan defuzzifikasi centroid
const trap=(x,a,b,c,d)=>{if(x<a||x>d)return 0;if(x>=b&&x<=c)return 1;return x<b?(x-a)/(b-a):(d-x)/(d-c)};
const tri=(x,a,b,c)=>trap(x,a,b,b,c);
function fuzzy(ra,rj){
 ra=Math.min(ra,3);rj=Math.min(rj,1.5);
 const ma=RA.map(s=>s[1](ra)),mj=RJ.map(s=>s[1](rj));
 const act=RULE.map((r,i)=>({i:i+1,w:Math.min(ma[r[0]],mj[r[1]]),o:r[2]})).filter(r=>r.w>0);
 let n=0,d=0;
 for(let x=0;x<=100;x+=.5){let m=0;for(const r of act)m=Math.max(m,Math.min(r.w,OUT[r.o](x)));n+=x*m;d+=m}
 const am=ma.indexOf(Math.max(...ma)),jm=mj.indexOf(Math.max(...mj));
 return{score:d?n/d:0,ma,mj,act,ra,rj,la:RA[am][0],lj:RJ[jm][0]};
}
const cat=s=>s>=67?["Sangat cocok","var(--ok)"]:s>=34?["Cukup cocok","var(--mid)"]:["Kurang cocok","var(--bad)"];
