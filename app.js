const $=id=>document.getElementById(id), fmt=n=>'Rs '+Math.round(n).toLocaleString('en-PK');
const lakh=n=>n>=10000000?'Rs '+(n/10000000).toFixed(2)+' crore':'Rs '+(n/100000).toFixed(1)+' lakh';
function calc(){const a=+$('area').value||0,r=+$('rate').value,k=+$('kind').value,eff=r*k;
$('rateOut').textContent=fmt(r);$('total').textContent=lakh(a*eff);
$('formula').textContent=a.toLocaleString()+' sq ft x '+fmt(eff)+' = '+fmt(a*eff);
$('five').textContent=lakh(1800*r);$('ten').textContent=lakh(3300*r);}
['area','rate','kind'].forEach(id=>$(id).addEventListener('input',calc));calc();

const videos=[
['Mistri Ko Advance Dene Se Pehle 5 Baatein','g3WHiWuTp3E','Contractor'],
['Balti Ke Paani Mein Current? Rod Safety','jt6Gdvj7JCI','Safety'],
['MCB Baar Baar Trip Ho Raha Hai?','gw92iOHa3U4','Bijli'],
['Lenter Dalne Se Pehle 5 Check','HP9FNcI5GXA','Structure'],
['Cement Ret Sariya Ke 3 Test','j2ISgz14J3o','Material'],
['Deewar Par Seepage? Paint Hal Nahi','AMCkizRiYyI','Renovation']];
$('videoGrid').innerHTML=videos.map(v=>`<div class="card video"><a target="_blank" rel="noopener" href="https://youtube.com/shorts/${v[1]}"><img loading="lazy" src="https://i.ytimg.com/vi/${v[1]}/hqdefault.jpg" alt=""><div class="vBody"><small>${v[2]}</small><h3>${v[0]}</h3><span>Video dekho →</span></div></a></div>`).join('');

const steps=[['Naqsha aur Covered Area','Pehle naap, phir rate, phir sign. Covered area ghalat to lakhon extra.','j2ISgz14J3o'],
['Material Check','Cement date, ret glass test, sariya wazan. Dhoka yahin pakra jata hai.','j2ISgz14J3o'],
['Mistri / Contractor Tay','Kaam, rate, waqt, payment stage-wise likh kar. Zabani wada bilkul nahi.','g3WHiWuTp3E'],
['Bunyad se Lenter','Sariya naqshe mutabiq, shuttering mazboot, bijli pipe pehle.','HP9FNcI5GXA'],
['Bijli Safety','MCB trip warning hai. Bypass ya bara MCB bilkul nahi.','gw92iOHa3U4'],
['Seepage aur Finishing','Paint hal nahi, pehle leak roko, deewar sukhao, phir primer paint.','AMCkizRiYyI']];
$('steps').innerHTML=steps.map((s,i)=>`<div class="card step"><span>${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p><a target="_blank" rel="noopener" href="https://youtube.com/shorts/${s[2]}">Video dekho ▶</a></div>`).join('');

let rates=[];
fetch('rates.json').then(r=>r.json()).then(d=>{rates=d.entries;drawRates();}).catch(()=>{rates=[];});
function nearest(date){let best=rates[0];for(const e of rates){if(e.date<=date)best=e;}return best;}
const labels={cement:['Cement','Rs/bori'],sariya:['Sariya','Rs/kg'],grey:['Grey Structure','Rs/sq ft'],mazdoori:['Mazdoori','Rs/sq ft'],eent1000:['Eent','Rs/1000']};
function drawRates(){if(!rates.length)return;const e=nearest($('datePick').value),o=nearest($('datePick2').value);
$('rateCards').innerHTML=Object.keys(labels).map(k=>`<div class="rateCard">${labels[k][0]}<b>${e[k]?fmt(e[k]):'—'}</b><small>${labels[k][1]}<br>${e.date}</small></div>`).join('');
$('compare').innerHTML=Object.keys(labels).filter(k=>e[k]&&o[k]).map(k=>{const d=(e[k]-o[k])/o[k]*100;
return `${labels[k][0]}: ${o.date} mein ${fmt(o[k])} → ${e.date} mein ${fmt(e[k])} <span class="${d>=0?'up':'down'}">(${d>=0?'+':''}${d.toFixed(0)}%)</span>`;}).join('<br>');
drawChart();}
function drawChart(){const c=$('chart'),m=$('metric').value,pts=rates.filter(e=>e[m]);if(pts.length<2)return;
const W=Math.max(280,c.clientWidth||1000),H=W<520?280:360,dpr=Math.min(2,devicePixelRatio||1);
c.width=W*dpr;c.height=H*dpr;c.style.height=H+'px';
const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
const small=W<520,L=small?34:70,R=W-(small?14:30),T=34,B=H-34;
const vals=pts.map(p=>p[m]),min=Math.min(...vals)*.85,max=Math.max(...vals)*1.1;
const px=i=>L+i*((R-L)/(pts.length-1)),py=v=>B-(v-min)/(max-min)*(B-T);
x.strokeStyle='#ffffff33';x.fillStyle='#bcd0f5';x.font=(small?11:15)+'px system-ui';
for(let i=0;i<5;i++){const y=T+i*((B-T)/4);x.beginPath();x.moveTo(L,y);x.lineTo(R,y);x.stroke();}
x.strokeStyle='#e9a820';x.lineWidth=small?3:4;x.beginPath();
pts.forEach((p,i)=>{i?x.lineTo(px(i),py(p[m])):x.moveTo(px(i),py(p[m]));});x.stroke();
const events=[['2021-12-01',small?'2021-23':'2021-23 jhatka','#ff7b7b'],['2024-07-01',small?'Jul 24':'Jul 2024 tax','#38bdf8'],['2026-03-01',small?'2026':'2026 izafa','#5eead4']];
events.forEach(ev=>{let bi=0,bd=1e18;pts.forEach((p,i)=>{const d=Math.abs(new Date(p.date)-new Date(ev[0]));if(d<bd){bd=d;bi=i;}});
x.strokeStyle=ev[2];x.setLineDash([6,6]);x.beginPath();x.moveTo(px(bi),T-6);x.lineTo(px(bi),B);x.stroke();x.setLineDash([]);
x.fillStyle=ev[2];x.font='bold '+(small?11:14)+'px system-ui';
x.fillText(ev[1],Math.max(2,Math.min(px(bi)-24,W-(small?52:110))),20);});
pts.forEach((p,i)=>{x.fillStyle='#e9a820';x.beginPath();x.arc(px(i),py(p[m]),small?4:6,0,7);x.fill();x.fillStyle='#fff';
x.font=(small?10:15)+'px system-ui';
if(!small||i%2===0||i===pts.length-1)x.fillText(p[m].toLocaleString(),Math.max(0,px(i)-16),py(p[m])-12);
x.fillText(p.date.slice(0,4),px(i)-13,H-8);});}
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(rates.length)drawChart();},180);});
['datePick','datePick2','metric'].forEach(id=>$(id).addEventListener('change',drawRates));

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('show')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
document.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count;let n=0;const t=setInterval(()=>{n+=Math.ceil(end/45);if(n>=end){n=end;clearInterval(t)}el.textContent=n.toLocaleString();},30);});

$('fontBtn').addEventListener('click',()=>{document.body.classList.toggle('bigFont');$('fontBtn').textContent=document.body.classList.contains('bigFont')?'Chhota Font':'Bara Font';});
$('signupForm').addEventListener('submit',e=>{e.preventDefault();$('signupMsg').textContent='Shukriya! Email sahulat jald shuru hogi, abhi aap ka email save nahi hua.';});

// Scroll progress (brochure page-number feel)
addEventListener('scroll',()=>{const h=document.documentElement;const p=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;$('progress').style.width=p+'%';},{passive:true});
