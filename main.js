// ── State ──────────────────────────────────────────────────────────────
let array=[], steps=[], stepIndex=-1, playing=false, playTimer=null;
let currentCat='search', currentAlgo='binary';

// ── Boot ───────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded',()=>{
  selectCategory('search');
});

// ── Navigation ─────────────────────────────────────────────────────────
function selectCategory(cat){
  currentCat=cat;
  ['sort','search','charts'].forEach(c=>{
    document.getElementById('cat-'+c).classList.toggle('active',c===cat);
  });
  const isCharts=cat==='charts';
  document.getElementById('controls-bar').style.display=isCharts?'none':'';
  document.getElementById('viz-section').style.display=isCharts?'none':'';
  document.getElementById('info-grid').style.display=isCharts?'none':'';
  document.getElementById('charts-view').style.display=isCharts?'flex':'none';
  const tabsEl=document.getElementById('algo-tabs');
  tabsEl.innerHTML='';
  if(isCharts){ drawCharts(); buildCompareTable(); return; }
  const algos=CATEGORIES[cat].algos;
  algos.forEach(name=>{
    const a=ALGOS[name];
    const btn=document.createElement('button');
    btn.className='algo-btn'; btn.id='tab-'+name;
    btn.innerHTML=`${a.title}<span class="cx">${a.avg}</span>`;
    btn.onclick=()=>selectAlgo(name);
    tabsEl.appendChild(btn);
  });
  selectAlgo(algos[0]);
}

function selectAlgo(name){
  currentAlgo=name;
  document.querySelectorAll('.algo-btn').forEach(b=>b.classList.remove('active'));
  const btn=document.getElementById('tab-'+name);
  if(btn) btn.classList.add('active');
  const a=ALGOS[name];
  document.getElementById('algo-title').textContent=a.title;
  document.getElementById('algo-desc').innerHTML=a.desc;
  document.getElementById('algo-when').innerHTML=a.when;
  document.getElementById('c-best').textContent=a.best;
  document.getElementById('c-avg').textContent=a.avg;
  document.getElementById('c-worst').textContent=a.worst;
  document.getElementById('c-space').textContent=a.space;
  document.getElementById('pseudocode').textContent=a.pseudo;
  const rowEx=document.getElementById('row-extra');
  if(a.extraLabel){ rowEx.style.display='';
    document.getElementById('extra-label').textContent=a.extraLabel;
    document.getElementById('c-extra').textContent=a.extra; }
  else rowEx.style.display='none';
  const tc=document.getElementById('target-ctrl');
  tc.style.display=name==='bubble'?'none':'';
  buildLegend(a.legend);
  generateArray();
}

function buildLegend(items){
  const el=document.getElementById('legend');
  el.innerHTML=items.map(([cls,lbl])=>`<div class="leg-item"><span class="ld ${cls}"></span>${lbl}</div>`).join('');
}

// ── Array generation ───────────────────────────────────────────────────
function generateArray(){
  const size=parseInt(document.getElementById('inp-size').value);
  if(currentAlgo==='bubble'){
    const a=Array.from({length:size},()=>Math.floor(Math.random()*180)+5);
    array=[...a];
  } else {
    const set=new Set();
    while(set.size<size) set.add(Math.floor(Math.random()*190)+5);
    array=[...set].sort((a,b)=>a-b);
  }
  resetViz();
}

function onSizeChange(val){
  document.getElementById('lbl-size').textContent=val;
  generateArray();
}

function pickRandomTarget(){
  const idx=Math.floor(Math.random()*array.length);
  document.getElementById('inp-target').value=array[idx];
  resetViz();
}

// ── DOM build ──────────────────────────────────────────────────────────
function buildArrayDOM(){
  const wrap=document.getElementById('array-wrap');
  const ptrs=document.getElementById('ptr-labels');
  const idxs=document.getElementById('idx-labels');
  wrap.innerHTML=''; ptrs.innerHTML=''; idxs.innerHTML='';
  const isBubble=currentAlgo==='bubble';
  wrap.className='array-wrap'+(isBubble?' bar-mode':'');
  ptrs.style.display=isBubble?'none':'flex';
  idxs.style.display=isBubble?'none':'flex';

  if(isBubble){
    const maxV=Math.max(...array);
    array.forEach((val)=>{
      const bar=document.createElement('div');
      bar.className='bar';
      bar.style.height=`${Math.max((val/maxV)*100,6)}%`;
      bar.innerHTML=`<span class="bv">${val}</span>`;
      wrap.appendChild(bar);
    });
  } else {
    array.forEach((val,i)=>{
      const cell=document.createElement('div');
      cell.className='cell'; cell.textContent=val;
      wrap.appendChild(cell);
      const p=document.createElement('div'); p.className='ptr-cell'; p.id=`ptr-${i}`; ptrs.appendChild(p);
      const ix=document.createElement('div'); ix.className='idx-cell'; ix.textContent=i; idxs.appendChild(ix);
    });
  }
}

// ── Render step ────────────────────────────────────────────────────────
function renderStep(idx){
  if(!steps.length) return;
  const s=steps[idx];
  if(currentAlgo==='bubble'){
    const bars=document.getElementById('array-wrap').children;
    const maxV=Math.max(...s.values);
    [...bars].forEach((bar,i)=>{
      bar.className='bar '+(s.states[i]||'default');
      bar.style.height=`${Math.max((s.values[i]/maxV)*100,6)}%`;
      bar.querySelector('.bv').textContent=s.values[i];
    });
  } else {
    const cells=[...document.getElementById('array-wrap').children];
    cells.forEach((cell,i)=>{ cell.className='cell '+(s.states[i]||'default'); });
    const ptrKey=currentAlgo==='interpolation'?'pos':currentAlgo==='exponential'?'pos':'mid';
    document.querySelectorAll('.ptr-cell').forEach((el,i)=>{
      let lbl='';
      if(s.L!==undefined&&i===s.L) lbl+='L ';
      if(s.H!==undefined&&i===s.H) lbl+='P ';
      if(s[ptrKey]!=null&&i===s[ptrKey]) lbl+=(currentAlgo==='interpolation'?'Pos':'Śr');
      el.textContent=lbl.trim();
    });
  }
  document.getElementById('msg-box').innerHTML=s.msg;
  document.getElementById('cur-step').textContent=idx+1;
  document.getElementById('tot-steps').textContent=steps.length;
}

// ── Playback ───────────────────────────────────────────────────────────
function getDelay(){ return [1100,750,480,270,130][parseInt(document.getElementById('inp-speed').value)-1]; }

function resetViz(){
  stopPlay(); stepIndex=-1; steps=[];
  buildArrayDOM();
  document.getElementById('msg-box').innerHTML='Naciśnij ▶ aby rozpocząć wizualizację.';
  document.getElementById('cur-step').textContent='—';
  document.getElementById('tot-steps').textContent='—';
  document.querySelectorAll('.ptr-cell').forEach(el=>el.textContent='');
}

function prepareSteps(){
  if(steps.length) return;
  const target=parseInt(document.getElementById('inp-target').value)||42;
  const map={bubble:makeBubbleSteps,linear:makeLinearSteps,jump:makeJumpSteps,
    binary:makeBinarySteps,exponential:makeExponentialSteps,
    interpolation:makeInterpolationSteps,fibonacci:makeFibonacciSteps};
  steps=currentAlgo==='bubble'?map[currentAlgo](array):map[currentAlgo](array,target);
  stepIndex=-1;
}

function stepForward(){ prepareSteps(); if(stepIndex<steps.length-1){stepIndex++;renderStep(stepIndex);} else stopPlay(); }
function stepBack(){ prepareSteps(); if(stepIndex>0){stepIndex--;renderStep(stepIndex);} }

function togglePlay(){
  if(playing){stopPlay();return;}
  prepareSteps(); playing=true;
  const btn=document.getElementById('btn-play');
  btn.textContent='⏸'; btn.classList.add('paused');
  const tick=()=>{
    if(stepIndex>=steps.length-1){stopPlay();return;}
    stepIndex++; renderStep(stepIndex);
    if(stepIndex<steps.length-1) playTimer=setTimeout(tick,getDelay()); else stopPlay();
  }; tick();
}

function stopPlay(){
  playing=false; clearTimeout(playTimer);
  const btn=document.getElementById('btn-play');
  btn.textContent='▶'; btn.classList.remove('paused');
}

// ── Charts (animowane w czasie rzeczywistym) ───────────────────────────
let chartAnimId=null;

function drawCharts(){
  if(chartAnimId) cancelAnimationFrame(chartAnimId);

  const canvas=document.getElementById('chart-complexity');
  const ctx=canvas.getContext('2d');
  const W=canvas.width, H=canvas.height;
  const pad={top:30,right:30,bottom:50,left:60};
  const cW=W-pad.left-pad.right, cH=H-pad.top-pad.bottom;

  const curves=[
    {label:'O(1)',         color:'#10b981', fn:()=>1},
    {label:'O(log log n)', color:'#06d6f5', fn:n=>Math.log2(Math.log2(n+2)+1)},
    {label:'O(log n)',     color:'#a855f7', fn:n=>Math.log2(n+1)},
    {label:'O(√n)',        color:'#fbbf24', fn:n=>Math.sqrt(n)},
    {label:'O(n)',         color:'#f97316', fn:n=>n},
    {label:'O(n log n)',   color:'#f05252', fn:n=>n*Math.log2(n+1)},
  ];

  const nMax=100;
  const allVals=curves.flatMap(c=>Array.from({length:nMax},(_,i)=>c.fn(i+1)));
  const vMax=Math.min(Math.max(...allVals),nMax*Math.log2(nMax+1));
  const xScale=n=>(n/nMax)*cW+pad.left;
  const yScale=v=>H-pad.bottom-(Math.min(v,vMax)/vMax)*cH;

  // Build chart legend immediately
  const legEl=document.getElementById('chart-legend');
  legEl.innerHTML=curves.map(c=>`<div class="cl-item"><div class="cl-dot" style="background:${c.color}"></div>${c.label}</div>`).join('');

  function drawStatic(){
    ctx.clearRect(0,0,W,H);
    // Grid
    ctx.lineWidth=1;
    for(let i=0;i<=5;i++){
      ctx.strokeStyle='rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.moveTo(pad.left,H-pad.bottom-(i/5)*cH); ctx.lineTo(W-pad.right,H-pad.bottom-(i/5)*cH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.left+(i/5)*cW,pad.top); ctx.lineTo(pad.left+(i/5)*cW,H-pad.bottom); ctx.stroke();
    }
    // Axes
    ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(pad.left,pad.top); ctx.lineTo(pad.left,H-pad.bottom); ctx.lineTo(W-pad.right,H-pad.bottom); ctx.stroke();
    // Axis labels
    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.font='12px Inter,sans-serif'; ctx.textAlign='center';
    ctx.fillText('n (rozmiar danych)',W/2,H-8);
    ctx.save(); ctx.translate(14,H/2); ctx.rotate(-Math.PI/2); ctx.fillText('operacje',0,0); ctx.restore();
    for(let i=0;i<=5;i++){
      ctx.fillStyle='rgba(255,255,255,0.28)'; ctx.textAlign='center';
      ctx.fillText(Math.round(i/5*nMax),pad.left+(i/5)*cW,H-pad.bottom+16);
    }
  }

  // Animation state: draw all curves simultaneously, progress 0→1
  const DURATION=1600; // ms
  const startTime=performance.now();

  function frame(now){
    const t=Math.min((now-startTime)/DURATION,1);
    // ease out cubic
    const ease=1-(1-t)*(1-t)*(1-t);
    const nDraw=Math.max(1,Math.round(ease*nMax));

    drawStatic();

    curves.forEach((c,ci)=>{
      // stagger: curve ci starts at t = ci/(curves.length*1.5)
      const delay=ci/(curves.length*1.6);
      const localT=Math.max(0,Math.min(1,(t-delay)/(1-delay)));
      const eLocal=1-(1-localT)*(1-localT)*(1-localT);
      const nCurve=Math.max(1,Math.round(eLocal*nMax));

      // Glow shadow
      ctx.save();
      ctx.shadowColor=c.color;
      ctx.shadowBlur=8;
      ctx.beginPath(); ctx.strokeStyle=c.color; ctx.lineWidth=2.5;
      let first=true;
      for(let n=1;n<=nCurve;n++){
        const v=c.fn(n); if(v>vMax) break;
        const x=xScale(n), y=yScale(v);
        if(first){ctx.moveTo(x,y);first=false;} else ctx.lineTo(x,y);
      }
      ctx.stroke();
      ctx.restore();

      // Dot at current tip
      const tipN=nCurve; const tipV=c.fn(tipN);
      if(tipV<=vMax && eLocal>0 && eLocal<1){
        ctx.beginPath();
        ctx.arc(xScale(tipN),yScale(tipV),4,0,Math.PI*2);
        ctx.fillStyle=c.color; ctx.fill();
      }

      // Label when fully drawn
      if(eLocal>=0.99){
        let labelN=nMax;
        for(let n=nMax;n>=1;n--){ if(c.fn(n)<=vMax){labelN=n;break;} }
        const lv=c.fn(labelN);
        if(lv<=vMax){
          ctx.fillStyle=c.color;
          ctx.font='bold 11px JetBrains Mono,monospace';
          ctx.textAlign='left';
          ctx.fillText(c.label,xScale(labelN)+4,yScale(lv)-4);
        }
      }
    });

    if(t<1) chartAnimId=requestAnimationFrame(frame);
  }

  chartAnimId=requestAnimationFrame(frame);
}

function buildCompareTable(){
  const headers=['Algorytm','Kategoria','Najlepszy','Średni','Najgorszy','Pamięć','Uwaga'];
  const tbl=document.getElementById('compare-table');
  const catName={sort:'Sortowanie',search:'Wyszukiwanie'};
  tbl.innerHTML=`<thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${Object.values(ALGOS).map(a=>`<tr>
    <td>${a.title}</td>
    <td>${catName[a.cat]||a.cat}</td>
    <td><span class="badge green">${a.best}</span></td>
    <td><span class="badge cyan">${a.avg}</span></td>
    <td><span class="badge red">${a.worst}</span></td>
    <td><span class="badge purple">${a.space}</span></td>
    <td><span class="badge yellow">${a.extraLabel}: ${a.extra}</span></td>
  </tr>`).join('')}</tbody>`;
}
