const rate=(a,b)=>b?a/b*100:0, exam=o=>rate(o.B-o.D,o.B), appr=o=>rate(o.E,o.B);
const M={E:['تمت الموافقة',o=>o.E],B:['إجمالي المتقدمين',o=>o.B],D:['الحالات المتبقية',o=>o.D],C:['المرفوض',o=>o.C],G:['تم التعاقد',o=>o.G],P:['نسبة الموافقة %',appr],O:['نسبة فحص الملفات %',exam]};
const $=id=>document.getElementById(id), f=v=>Math.round(v).toLocaleString('en');
let sel='all';
$('city').innerHTML='<option value="all">كل المدن</option>'+D.map(o=>`<option>${o.n}</option>`).join('');
$('met').innerHTML=Object.entries(M).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');

const esri='https://server.arcgisonline.com/ArcGIS/rest/services/';
const bases=[['طبوغرافية','World_Topo_Map'],['صور أقمار صناعية','World_Imagery'],['شوارع','World_Street_Map'],['رمادي فاتح','Canvas/World_Light_Gray_Base'],['رمادي داكن','Canvas/World_Dark_Gray_Base'],['ناشيونال جيوغرافيك','NatGeo_World_Map']];
$('base').innerHTML=bases.map(b=>`<option value="${esri+b[1]}/MapServer">${b[0]}</option>`).join('');
let tiles=$('base').value,z,cx,cy,pts=[];
const px=(lat,lng,z)=>{const n=256*2**z,r=lat*Math.PI/180;return[(lng+180)/360*n,(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n]};
function goHome(){const w=$('map').clientWidth,h=$('map').clientHeight;for(z=10;z>5;z--){const a=px(29.592,32.715,z),b=px(27.916,34.896,z);if(b[0]-a[0]<w-110&&b[1]-a[1]<h-90)break}[cx,cy]=px(28.754,33.805,z)}
function zoomBy(d){const n=Math.max(5,Math.min(13,z+d)),k=2**(n-z);cx*=k;cy*=k;z=n;render()}
function render(){
 const w=$('map').clientWidth,h=$('map').clientHeight,x0=cx-w/2,y0=cy-h/2;let o='';
 for(let x=Math.floor(x0/256);x*256<x0+w;x++)for(let y=Math.floor(y0/256);y*256<y0+h;y++)o+=`<image href="${tiles}/tile/${z}/${y}/${x}" x="${x*256-x0}" y="${y*256-y0}" width="256.5" height="256.5"/>`;
 const used=[];let labels='';
 [...pts].sort((a,b)=>b.r-a.r).forEach(c=>{const[a,b]=px(c.ll[0],c.ll[1],z),x=a-x0,y=b-y0,t=c.n+': '+c.v,tw=t.length*7.5;
  o+=`<circle data-c="${c.n}" cx="${x}" cy="${y}" r="${c.r}" fill="${c.n===sel?'#e67e22':'#1668a8'}" fill-opacity=".82" stroke="#fff" stroke-width="2" style="cursor:pointer"/>`;
  const opts=[[x,y-c.r-6],[x,y+c.r+15],[x+c.r+tw/2+4,y+4],[x-c.r-tw/2-4,y+4],[x,y-c.r-24]];
  const q=opts.find(([u,v])=>!used.some(([m,n,mw])=>Math.abs(u-m)<(tw+mw)/2&&Math.abs(v-n)<17))||opts[4];used.push([q[0],q[1],tw]);
  labels+=`<text data-c="${c.n}" x="${q[0]}" y="${q[1]}" text-anchor="middle" direction="rtl" font-size="13" font-weight="800" fill="#0b2e63" stroke="#fff" stroke-width="4" paint-order="stroke" style="cursor:pointer">${t}</text>`});
 o+=labels;
 $('svg').innerHTML=o;
 const c=D.find(c=>c.n===sel);
 $('info').innerHTML=c?`<b>${c.n}</b><br>المتقدمين: ${f(c.B)}<br>الموافقات: ${f(c.E)}<br>تم التعاقد: ${f(c.G)}<br>المتبقي: ${f(c.D)}<br>آخر لجنة بت: ${c.date}`:'';
}
let drag;
$('svg').onpointerdown=e=>drag={x:e.clientX,y:e.clientY,cx,cy,t:e.target,m:false};
onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.m=true;if(drag.m){cx=drag.cx-dx;cy=drag.cy-dy;render()}};
onpointerup=()=>{if(drag&&!drag.m){const g=drag.t.closest('[data-c]');if(g)pick(g.dataset.c)}drag=null};
onpointercancel=()=>drag=null;
$('zi').onclick=()=>zoomBy(1);$('zo').onclick=()=>zoomBy(-1);$('hm').onclick=()=>{goHome();render()};
$('base').onchange=e=>{tiles=e.target.value;render()};
$('url').onchange=e=>{const u=e.target.value.trim().replace(/\/+$/,'');if(u){tiles=u;render()}};
$('svg').onwheel=e=>{e.preventDefault();zoomBy(e.deltaY<0?1:-1)};
$('svg').onmousemove=e=>{const g=e.target.closest('[data-c]'),t=$('tip');if(!g||drag){t.style.display='none';return}const c=D.find(c=>c.n===g.dataset.c),r=$('map').getBoundingClientRect();
 t.innerHTML=`<b>${c.n}</b><br>المتقدمين: ${f(c.B)}<br>الموافقات: ${f(c.E)} (${appr(c).toFixed(0)}%)<br>المتبقي: ${f(c.D)}`;t.style.display='block';t.style.left=Math.min(e.clientX-r.left+14,r.width-170)+'px';t.style.top=Math.min(e.clientY-r.top+14,r.height-100)+'px'};
$('svg').onmouseleave=()=>$('tip').style.display='none';
$('theme').onchange=e=>{const d=e.target.value==='dark';document.documentElement.setAttribute('data-t',e.target.value);tiles=$('base').value=esri+(d?'Canvas/World_Dark_Gray_Base':'World_Topo_Map')+'/MapServer';render()};
onresize=()=>{goHome();render()};

function pick(n){sel=sel===n?'all':n;$('city').value=sel;draw(true)}
function draw(zoom){
 const k=$('met').value,[label,val]=M[k],b=$('band').value;
 const list=D.filter(o=>b==='all'||(b==='low'?exam(o)<90:exam(o)>=90)).sort((x,y)=>val(y)-val(x));
 if(sel!=='all'&&!list.some(o=>o.n===sel)){sel='all';$('city').value=sel}
 const cur=sel==='all'?list:list.filter(o=>o.n===sel), S={};
 'BCDEFGHIJKLMN'.split('').forEach(c=>S[c]=cur.reduce((s,o)=>s+o[c],0));
 const pct=['P','O'].includes(k), show=v=>f(v)+(pct?'%':''), max=Math.max(1,...list.map(val));
 $('lgd').textContent='حجم الدائرة: '+label;
 const T={};'BCDEG'.split('').forEach(c=>T[c]=D.reduce((a,o)=>a+o[c],0));
 $('kpis').innerHTML=[['B','#1668a8'],['E','#23915a'],['G','#0f8f8a'],['C','#c0392b'],['D','#c98a00'],['O','#6b56b8'],['P','#d9661f']].map(([c,col])=>{const r=c==='O'||c==='P';
  const v=r?M[c][1](S).toFixed(1)+'%':f(S[c]);
  const sub=r?'المحافظة: '+M[c][1]({...T}).toFixed(1)+'%':sel!=='all'?rate(S[c],T[c]).toFixed(1)+'% من المحافظة':c==='B'?cur.length+' مدن':rate(S[c],S.B).toFixed(1)+'% من المتقدمين';
  return `<div class="p k ${c===k?'on':''}" data-k="${c}" style="--c:${col}" tabindex="0">${M[c][0]}<b>${v}</b><small>${sub}</small></div>`}).join('');
 document.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{$('met').value=e.dataset.k;draw()});
 $('rank').innerHTML=list.map((o,i)=>`<div class="r ${o.n===sel?'on':''}" data-n="${o.n}"><span>${i+1}. ${o.n}</span><div><i style="width:${val(o)/max*100}%"></i></div><span>${show(val(o))}</span></div>`).join('');
 const parts=[['مرفوض',S.C,'#c0392b'],['تمت الموافقة',S.E,'#2e8b57'],['اتفاق مباشر',S.F,'#e67e22'],['متبقي',S.D,'#f2c94c']];
 let a=0;$('d').style.background=`conic-gradient(${parts.map(p=>{const s=a;a+=rate(p[1],S.B);return `${p[2]} ${s}% ${a}%`})})`;
 $('d').setAttribute('data-n-total',f(S.B));
 $('dl').innerHTML=parts.map(p=>`<div><span style="background:${p[2]}"></span>${p[0]}: ${f(p[1])} (${rate(p[1],S.B).toFixed(1)}%)</div>`).join('');
 const st=[['تم التعاقد',S.G],['جاري التعاقد',S.H],['عقود بالجهاز',S.I],['رفض الجهاز',S.K],['جاري استيفاء',S.L],['لدى الجهاز',S.M]],m=Math.max(1,...st.map(x=>x[1]));
 $('stg').innerHTML=st.map(x=>`<div class="r" style="cursor:default"><span>${x[0]}</span><div><i style="width:${x[1]/m*100}%"></i></div><span>${f(x[1])}</span></div>`).join('');
 document.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>pick(e.dataset.n));
 pts=list.map(o=>({n:o.n,ll:o.ll,r:6+Math.sqrt(val(o)/max)*20,v:show(val(o))}));
 if(z===undefined)goHome();
 if(zoom){const o=D.find(x=>x.n===sel);if(o){z=10;[cx,cy]=px(o.ll[0],o.ll[1],z)}else goHome()}
 render();
}
$('city').onchange=e=>{sel=e.target.value;if(sel!=='all')$('band').value='all';draw(true)};
$('met').onchange=$('band').onchange=()=>draw();
$('reset').onclick=()=>{sel='all';$('city').value=sel;$('band').value='all';draw(true)};
document.addEventListener('fullscreenchange',()=>setTimeout(()=>{goHome();render()},200));
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
draw();
