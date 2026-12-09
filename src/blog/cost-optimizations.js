// Live figures for /blog/cost-optimizations/. Data comes from arXiv 2611.12122 unless a figure says it is illustrative.
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const pillGroup=(root,attr,on)=>{const bs=$$('button',root);bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset[attr])}))};
const pct=v=>Math.round((1-v)*100);

/* Figure 1: heatmap (paper Fig. 9) and run length (Fig. 11 left) */
const cols=[['SWE-bench','Coding'],['SWE Pro','Coding'],['TB 2','Coding'],['Flat · plain','OfficeQA Pro'],['Tree · plain','OfficeQA Pro'],['Flat · UUID','OfficeQA Pro'],['Tree · UUID','OfficeQA Pro']];
const colLong=['SWE-bench','SWE-bench Pro','Terminal-Bench 2','OfficeQA Pro, flat directory, plaintext names','OfficeQA Pro, 10-level tree, plaintext names','OfficeQA Pro, flat directory, UUID names','OfficeQA Pro, 10-level tree, UUID names'];
const hm=[['GPT-6-Luna',[.80,.82,.96,.94,.84,.63,.51]],['GPT-6.1-Sol',[.86,.86,.94,.81,.81,.59,.66]],['Sonnet 5.5',[.89,.94,.90,.96,.82,.72,.55]],['Opus 5.5',[.92,.95,.90,.94,.77,.77,.58]]];
const shade=v=>Math.max(0,Math.min(100,(1-v)/.5*100));
$('#hm').innerHTML=`<thead><tr><th></th><th class="g" colspan="3">Coding</th><th class="g" colspan="4">OfficeQA Pro</th></tr><tr><th></th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${hm.map(([m,vs],i)=>`<tr><th class="rl">${m}</th>${vs.map((v,j)=>{const s=shade(v);return `<td tabindex="0" data-i="${i}" data-j="${j}" style="background:color-mix(in srgb,var(--heat) ${s.toFixed(0)}%,var(--surface2));color:var(--text)">${v.toFixed(2)}</td>`}).join('')}</tr>`).join('')}</tbody>`;
const tip=$('#hmtip');
const showTip=td=>{const i=+td.dataset.i,j=+td.dataset.j,v=hm[i][1][j];tip.textContent=`${hm[i][0]} on ${colLong[j]}: ${v.toFixed(2)}× baseline cost, ${pct(v)}% cheaper.`};
$$('#hm td').forEach(td=>{td.addEventListener('mouseenter',()=>showTip(td));td.addEventListener('focus',()=>showTip(td));td.addEventListener('click',()=>showTip(td))});
const barSet=(el,title,rows)=>{el.innerHTML=`<p class="ftitle" style="font-size:13.5px">${title}</p>`+rows.map(([l,v])=>`<div class="row"><span>${l}</span><div class="track"><div class="fill" style="width:${v*100}%">${v.toFixed(2)}</div><div class="one" style="left:100%"></div></div></div>`).join('')+`<p class="blab">dashed line = baseline (1.00)</p>`};
barSet($('#lenCalls'),'Baseline tool calls per task',[['≤ 4',.94],['5–15',.76],['≥ 16',.72]]);
barSet($('#lenTok'),'Baseline tokens per task',[['< 100K',.93],['100K–1M',.76],['> 1M',.67]]);
pillGroup($('#f1 .pills'),'v',v=>{$('#f1-task').hidden=v!=='task';$('#f1-len').hidden=v!=='len'});

/* Figure 2: cost breakdown (paper Fig. 2) */
const bins=['< 32K','32–64K','64–128K','128–256K','> 256K'];
const brk={bench:[[13,59,28],[31,37,32],[48,26,26],[53,31,16],null],pub:[[30,47,24],[46,33,21],[60,25,14],[70,20,10],[73,23,4]]};
const drawStk=k=>{$('#stk').innerHTML=bins.map((b,i)=>{const r=brk[k][i];return `<div class="row"><span>${b}</span>${r?`<div class="seg">${r.map((v,j)=>`<span style="flex-grow:${v};background:var(${['--read','--write','--out'][j]})">${v>=9?v+'%':''}</span>`).join('')}</div>`:'<div class="nodata">no benchmark traces this long</div>'}</div>`}).join('')};
drawStk('bench');pillGroup($('#f2 .pills'),'s',drawStk);

/* Figure 3: Equation 2 calculator */
const prices={luna:[0.011,0.1375],sonnet:[0.11,2.75],opus:[0.22,5.5]};
let model='sonnet';
const cX=$('#cX'),cD=$('#cD'),cL=$('#cL'),cN=$('#cN'),cE=$('#cE'),G=$('#cG');
const money=v=>{if(Math.abs(v)<1e-12)return '0¢';const a=Math.abs(v)*100;const s=a<1?a.toFixed(3):a<10?a.toFixed(2):a.toFixed(1);return (v<0?'−':'')+s+'¢'};
const calc=(X,D,L,N,E)=>{const[pr,pw]=prices[model];const save=pr*N*D*1e3/1e6,rew=pw*L*1e3/1e6,ext=E*(pr*(X-D)*1e3+pw*2000)/1e6;return{save,rew,ext,S:save-rew-ext,be:(rew+ext)/(pr*D*1e3/1e6)}};
const upd=()=>{
 const X=+cX.value;cD.max=Math.floor(X/2);if(+cD.value>+cD.max)cD.value=cD.max;const D=+cD.value;
 cL.max=X-D;if(+cL.value>+cL.max)cL.value=cL.max;const L=+cL.value,N=+cN.value,E=+cE.value;
 $('#oX').textContent=X+'K tokens';$('#oD').textContent=D+'K';$('#oL').textContent=L+'K';$('#oN').textContent=N;$('#oE').textContent=E;
 const r=calc(X,D,L,N,E);
 const S=$('#cS');S.textContent=(r.S>=0?'+':'')+money(r.S);S.className='big '+(r.S>=0?'pos':'neg');
 const be=Math.ceil(r.be);
 $('#cV').textContent=r.be<=1?`Net saving per compaction. It pays off from the very next turn.`:r.S>=0?`Net saving per compaction. It broke even after ${be} turns.`:be>500?`Net loss: the extra turns cost more than the cut can ever save.`:`Net loss: this cut needs at least ${be} more turns to pay for itself.`;
 const B=X-D-L;$('#sB').style.flexGrow=B;$('#sD').style.flexGrow=D;$('#sL').style.flexGrow=L;
 const mx=Math.max(r.save,r.rew,r.ext,1e-9);[['tS',r.save,'vS'],['tW',r.rew,'vW'],['tE',r.ext,'vE']].forEach(([t,v,o])=>{$('#'+t).style.width=(v/mx*100)+'%';$('#'+o).textContent=(v<1e-12?'':t==='tS'?'+':'−')+money(v).replace('−','')});
 drawG(X,D,L,N,E);
};
const drawG=(X,D,L,N,E)=>{
 const W=G.clientWidth,H=G.clientHeight;if(!W)return;const ml=W<420?6:46,mr=10,mt=10,mb=22;
 const pts=[];for(let n=0;n<=80;n++)pts.push([n,calc(X,D,L,n,E).S]);
 const ys=pts.map(p=>p[1]);let lo=Math.min(0,...ys),hi=Math.max(0,...ys);if(hi-lo<1e-9)hi=lo+1e-6;
 const x=n=>ml+(W-ml-mr)*n/80,y=v=>mt+(H-mt-mb)*(hi-v)/(hi-lo);
 const path=pts.map((p,i)=>(i?'L':'M')+x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join('');
 const cur=calc(X,D,L,N,E).S;const be=calc(X,D,L,0,E);const bn=be.be;
 let s=`<line x1="${ml}" x2="${W-mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--edge)"/>`;
 if(W>=420)s+=`<text x="${ml-6}" y="${y(0)+4}" text-anchor="end" font-size="11" fill="var(--faint)">0¢</text><text x="${ml-6}" y="${y(hi)+4}" text-anchor="end" font-size="11" fill="var(--faint)">${money(hi)}</text>`;
 s+=`<text x="${W-mr}" y="${H-4}" text-anchor="end" font-size="11" fill="var(--faint)">turns still to come, N → 80</text><text x="${ml}" y="${H-4}" font-size="11" fill="var(--faint)">0</text>`;
 s+=`<path d="${path}" fill="none" stroke="var(--text)" stroke-width="2"/>`;
 if(bn>0&&bn<80)s+=`<line x1="${x(bn)}" x2="${x(bn)}" y1="${mt}" y2="${H-mb}" stroke="var(--write)" stroke-dasharray="3 3"/><text x="${x(bn)+5}" y="${mt+10}" font-size="11" fill="var(--write)">break-even</text>`;
 s+=`<circle cx="${x(N)}" cy="${y(cur)}" r="5" fill="${cur>=0?'var(--read)':'var(--write)'}" stroke="var(--surface)" stroke-width="2"/>`;
 G.innerHTML=s;
};
[cX,cD,cL,cN,cE].forEach(i=>i.addEventListener('input',upd));
$$('#f3 .presets .btn').forEach(b=>b.addEventListener('click',()=>{cL.value=Math.round(+b.dataset.p*(+cX.value-+cD.value));upd()}));
pillGroup($('#f3 .pills'),'m',m=>{model=m;upd()});
const roG=new ResizeObserver(upd);roG.observe(G);upd();

/* Figure 4: architecture hooks */
const hookMap={all:['start','tool','egress','host'],toc:['tool'],gc:['egress'],ssm:['egress'],meta:['start','host','egress'],batch:['egress']};
const archTxt={all:'Tool output compaction works on each tool result; context GC, the stack machine and batching patch the outgoing request; metadata search builds its index at engine start and answers through a host tool.',
toc:'Tool output: rewrites each tool result before the model first sees it, so nothing cached is invalidated.',
gc:'LLM egress: scores the lines since the last compaction and patches out the ones unlikely to be reused, when Equation 2 says it pays.',
ssm:'LLM egress: once six segments have closed, patches the finished turns into one rule-written summary block.',
meta:'Engine start builds the SQLite index; a host tool, query_code_index, answers SELECT queries; LLM egress adds the table description to the task prompt. It re-indexes changed files after every tool call.',
batch:'LLM egress: patches a short block of calling rules onto the first user message, so the prefix stays identical on later calls.'};
const setArch=t=>{$$('.hook').forEach(h=>h.classList.toggle('on',hookMap[t].includes(h.dataset.h)));$('#archNote').textContent=archTxt[t]};
pillGroup($('#archPills'),'t',setArch);setArch('all');

/* Figure 5: cache map */
const PR=0.11,PW=2.75;let cmode='patch';const cC=$('#cC');
const sim=(mode,calls)=>{let prev=null,R=0,Wt=0;const rows=[];
 for(let k=1;k<=calls;k++){let bl=[['sys',4],['task',1]];for(let i=1;i<k;i++)bl.push(['o'+i,i===1?12:2]);
  const pat=mode!=='none'&&k>=5;if(pat)bl=bl.map(([n,s])=>n==='o1'?[n+(mode==='patch'?'p':'p'+k),.5]:[n,s]);
  let i=0;if(prev)while(i<bl.length&&i<prev.length&&bl[i][0]===prev[i][0]&&bl[i][1]===prev[i][1])i++;
  const r=bl.map(([n,s],j)=>({s,w:j>=i,p:pat&&(n==='o1p'||n.startsWith('o1p'))}));
  r.forEach(b=>b.w?Wt+=b.s:R+=b.s);rows.push(r);prev=bl}
 return{rows,R,W:Wt,cost:(R*PR+Wt*PW)/1e3}};
const drawMap=()=>{const n=+cC.value;$('#oC').textContent=n;const res=sim(cmode,n);
 const mx=Math.max(...sim('none',n).rows.map(r=>r.reduce((a,b)=>a+b.s,0)));
 $('#cmap').innerHTML=res.rows.map((r,k)=>`<div class="crow"><span>call ${k+1}</span><div class="cbar">${r.map(b=>`<span class="${b.w?'w':'r'}${b.p?' p':''}" style="width:${(b.s/mx*100).toFixed(2)}%"></span>`).join('')}</div></div>`).join('');
 $('#tot').innerHTML=[['none','No compaction'],['patch','Agency patch'],['rewrite','Re-summarize']].map(([m,l])=>{const t=sim(m,n);return `<div class="${m===cmode?'cur':''}"><b>$${t.cost.toFixed(3)}</b>${l} · ${t.W.toFixed(0)}K written, ${t.R.toFixed(0)}K read</div>`}).join('')};
cC.addEventListener('input',drawMap);pillGroup($('#f5 .pills'),'c',m=>{cmode=m;drawMap()});drawMap();

/* Figure 6: technique tabs */
const tabs=$$('#tabs button');
const selTab=b=>{tabs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=$('#'+x.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('on',on)})};
tabs.forEach((b,i)=>{b.addEventListener('click',()=>selTab(b));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];selTab(n);n.focus();n.scrollIntoView({block:'nearest',inline:'nearest'})}})});
selTab(tabs[0]);
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const rawOut=`$ pytest tests/test_net.py -q


============================= test session starts ==============================
platform linux -- Python 3.12.4, pytest-8.3.2, pluggy-1.5.0
rootdir: /workspace
configfile: pyproject.toml
collected 12 items

tests/test_net.py::test_connect PASSED                                    [  8%]
tests/test_net.py::test_timeout_default PASSED                            [ 16%]
tests/test_net.py::test_timeout_override PASSED                           [ 25%]
tests/test_net.py::test_headers PASSED                                    [ 33%]
tests/test_net.py::test_proxy PASSED                                      [ 41%]
tests/test_net.py::test_tls PASSED                                        [ 50%]
tests/test_net.py::test_redirects PASSED                                  [ 58%]
tests/test_net.py::test_cookies PASSED                                    [ 66%]
tests/test_net.py::test_stream PASSED                                     [ 75%]
tests/test_net.py::test_chunked PASSED                                    [ 83%]
tests/test_net.py::test_pool PASSED                                       [ 91%]
tests/test_net.py::test_retry PASSED                                      [100%]

============================== 12 passed in 0.84s ==============================`;
const cmpOut=`$ pytest tests/test_net.py -q
platform linux -- Python 3.12.4, pytest-8.3.2, pluggy-1.5.0
collected 12 items
<span class="ptr">[same 11 lines as output #3, lines 9-19]</span>
tests/test_net.py::test_retry PASSED [100%]
12 passed in 0.84s`;
const setToc=v=>{$('#tocOut').innerHTML=v==='raw'?esc(rawOut):cmpOut};
pillGroup($('#p-toc .pills'),'o',setToc);setToc('cmp');

const gcLines=[['src/config.py:41  def load_config(path: str) -> Config:',.92,40],['README.md (lines 1-120): project overview, install, badges…',.06,900],['Installing collected packages: idna, urllib3, certifi, requests…',.03,260],['grep -rn "timeout" src/ → 37 matches',.21,520],['src/net/client.py:88  timeout = cfg.get("timeout", 30)',.81,40],['ls src/ → cli.py config.py net/ util/',.34,30],['warning: deprecated API in util/compat.py:12',.27,60],['FAILED tests/test_net.py::test_retry - AssertionError: 3 != 5',.88,180],['Edited src/net/client.py (+3 −1)',.64,50],['tests/test_io.py::test_roundtrip PASSED',.12,30]];
const cT=$('#cT');
const drawGc=()=>{const t=+cT.value;$('#oT').textContent=t.toFixed(2);let rm=0,tot=0,n=0;
 $('#gcList').innerHTML=gcLines.map(([s,p,k])=>{const cut=p<t;tot+=k;if(cut){rm+=k;n++}return `<div class="gcl${cut?' cut':''}"><span class="tx">${esc(s)}</span><span class="pv">${p.toFixed(2)}</span></div>`}).join('');
 $('#gcSum').innerHTML=`Removes <b>${n} of ${gcLines.length}</b> lines, <b>${Math.round(rm/tot*100)}%</b> of this window's tokens. Raise τ and lines the agent will need start to go, which costs extra turns later.`};
cT.addEventListener('input',drawGc);drawGc();

const phases={setup:['Setup','#8b97aa'],search:['Search','#6ea8fe'],read:['Read','#4fc1a6'],edit:['Edit','#f5a524'],test:['Test','#c38cf5'],exec:['Execute','#e88a6f']};
const seq=[['setup',900],['search',1400],['search',1100],['read',4200],['read',3600],['edit',300],['test',2600],['search',900],['read',3800],['edit',250],['test',2400],['edit',200],['test',2300]];
let popped=false;
const drawSsm=()=>{const segs=[];seq.forEach(([p,k])=>{const l=segs[segs.length-1];if(l&&l.p===p)l.t.push(k);else segs.push({p,t:[k]})});
 const T=6,closed=segs.slice(0,T),rest=segs.slice(T);const tok=a=>a.reduce((x,s)=>x+s.t.reduce((y,z)=>y+z,0),0);const before=tok(closed);const after=Math.round(before*0.09);
 const chip=s=>s.t.map(()=>`<span class="tchip" style="background:${phases[s.p][1]}">${phases[s.p][0]}</span>`).join('');
 $('#ssmTurns').innerHTML=(popped?`<span class="summ">Summary of ${closed.reduce((a,s)=>a+s.t.length,0)} turns · ~${(after/1000).toFixed(1)}K tokens</span>`:closed.map(chip).join('<span class="sep"></span>'))+'<span class="sep"></span>'+rest.map(chip).join('<span class="sep"></span>');
 $('#ssmSum').textContent=popped?`First 6 segments: ${(before/1000).toFixed(1)}K → ~${(after/1000).toFixed(1)}K tokens.`:`${segs.length} segments; the first 6 have closed.`;
 $('#ssmGo').textContent=popped?'Reset':'Pop the finished subtask'};
$('#ssmGo').addEventListener('click',()=>{popped=!popped;drawSsm()});drawSsm();
$('#ssmLeg').innerHTML=Object.values(phases).map(([l,c])=>`<span><i style="background:${c}"></i>${l}</span>`).join('');

const shellCalls=[['turn 1','ls'],['turn 2','ls src/'],['turn 3','find . -name "*.py" | grep -i config'],['turn 4','grep -rn "def load_config" src/'],['turn 5','ls src/core/'],['turn 6','grep -rn "class ConfigLoader" src/core/']];
const sqlCalls=[['turn 1','query_code_index:\nSELECT d.path, d.name, d.kind, d.line_start, d.line_end\nFROM definitions d JOIN files f ON f.path = d.path\nWHERE d.name IN (\'load_config\', \'ConfigLoader\');']];
const setMeta=v=>{$('#metaCalls').innerHTML=(v==='sql'?sqlCalls:shellCalls).map(([a,b])=>`<div><span>${a}</span><span style="white-space:pre-wrap">${esc(b)}</span></div>`).join('')+`<div><span></span><span style="font-family:inherit;color:var(--muted)">${v==='sql'?'1 turn, 1 context re-read.':'6 turns, 6 full context re-reads.'}</span></div>`};
pillGroup($('#p-meta .pills'),'q',setMeta);setMeta('sql');

const setBat=v=>{const seqc=[['turn 1','read src/net/client.py'],['turn 2','read tests/test_net.py'],['turn 3','grep -rn "retry" src/']];
 $('#batCalls').innerHTML=(v==='bat'?[['turn 1','read src/net/client.py\nread tests/test_net.py\ngrep -rn "retry" src/']]:seqc).map(([a,b])=>`<div><span>${a}</span><span style="white-space:pre-wrap">${esc(b)}</span></div>`).join('')+`<div><span></span><span style="font-family:inherit;color:var(--muted)">${v==='bat'?'Three independent calls, one context re-read.':'Three turns, three full context re-reads.'}</span></div>`};
pillGroup($('#p-batch .pills'),'b',setBat);setBat('bat');

/* Figure 7: Table 4 */
const t4=[['Tool output compaction','Code',[860,806],[34,30],[32.0,32.4],.95],['Context GC','Code',[860,667],[34,34],[32.0,32.5],.88],['Subtask stack machine','Code',[860,644],[34,42],[32.0,32.6],.94],['Metadata search','OfficeQA',[567,330],[48,35],[16.7,13.5],.68],['Tool call batching','Code',[860,816],[34,40],[32.0,26.0],1.02]];
const drawAbl=k=>{const el=$('#abl');
 if(k==='ratio'){el.innerHTML=t4.map(r=>`<div class="row" style="grid-template-columns:11em minmax(0,1fr)"><span>${r[0]}</span><div class="track"><div class="fill" style="width:${r[5]/1.1*100}%;background:${r[5]>1?'var(--write)':'var(--read)'}">${r[5].toFixed(2)}</div><div class="one" style="left:${1/1.1*100}%"></div></div></div>`).join('');$('#ablLeg').innerHTML='<span>Dashed line = baseline (1.00). Below it is cheaper.</span>';return}
 const idx={cr:2,ni:3,st:4}[k],unit={cr:'K',ni:'K',st:''}[k];const mx=Math.max(...t4.map(r=>r[idx][0]),...t4.map(r=>r[idx][1]));
 el.innerHTML=t4.map(r=>{const[b,n]=r[idx];const d=Math.round((n-b)/b*100);return `<div class="row" style="grid-template-columns:11em minmax(0,1fr)"><span>${r[0]}<br><span style="color:var(--faint);font-size:12px">${d>0?'+':d<0?'−':''}${Math.abs(d)}%</span></span><div style="display:grid;gap:3px"><div class="track" style="height:14px"><div class="fill" style="width:${b/mx*100}%;background:var(--out);font-size:11px">${b}${unit}</div></div><div class="track" style="height:14px"><div class="fill" style="width:${n/mx*100}%;background:${n>b?'var(--write)':'var(--read)'};font-size:11px">${n}${unit}</div></div></div></div>`}).join('');
 $('#ablLeg').innerHTML='<span><i class="sw-o"></i>Baseline</span><span><i class="sw-r"></i>With the technique (lower)</span><span><i class="sw-w"></i>With the technique (higher)</span>'};
drawAbl('ratio');pillGroup($('#f7 .pills'),'k',drawAbl);

/* copy buttons */
$$('.copy').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#'+b.dataset.copy).innerText);b.textContent='Copied'}catch(e){b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy',1600)}));
