const $=s=>document.querySelector(s);
let problems=new Set(['追不上目标']),browseAll=false,resultLimit=6,comboLimit=6,updateTimer;
let currentRows=[],currentCombos=[];
const budgetValue=()=>Math.min(Number($('#budget').value)||4,4);
const hits=x=>[...problems].filter(p=>x.use.includes(p));
const toast=message=>{const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1800)};

// Enumerate unordered sets without duplicate items. Budget never exceeds the game cap.
function enumerateCombos(pool,budget=4,size=0){
 const cap=Math.min(budget||4,4),out=[];
 function visit(start,items,total){
  if(items.length>=2&&(!size||items.length===size))out.push({items:[...items],total});
  if(items.length===3||size&&items.length===size)return;
  for(let i=start;i<pool.length;i++)if(total+pool[i].cost<=cap)visit(i+1,[...items,pool[i]],total+pool[i].cost);
 }
 visit(0,[],0);return out;
}
function sortRows(rows){return rows.sort((a,b)=>hits(b).length-hits(a).length||a.cost-b.cost||a.name.localeCompare(b.name,'zh-CN'))}
function render(){
 resultLimit=6;comboLimit=6;
 const budget=budgetValue(),query=$('#catalogSearch').value.trim().toLowerCase();
 currentRows=sortRows(data.filter(x=>x.cost<=budget&&(browseAll||hits(x).length)&&(!browseAll||!query||[x.name,x.effect,x.position,...x.use].join(' ').toLowerCase().includes(query))));
 $('#catalogSearch').classList.toggle('hidden',!browseAll);
 $('#browseAll').textContent=browseAll?'返回按问题挑选':'查看全部身外身';
 $('#catalogMeta').textContent=`官网名单 ${data.length} 项 · 按问题挑选`;
 $('#resultNote').textContent=browseAll?`全部身外身 · ${currentRows.length} 项符合预算${query?'与搜索':''}`:`✓ 找到 ${currentRows.length} 项匹配`;
 const top=currentRows[0];
 $('#loadoutMeta').textContent=top?`若带 ${top.name}：占 ${top.cost} 点 / 预算 ${budget} 点，还剩 ${budget-top.cost} 点、2个位置`:'试试增加预算，或换个问题、关键词。';
 drawResults();
 currentCombos=enumerateCombos(data,budget,Number($('#comboSize').value)).map(c=>{
  const match=[...problems].filter(p=>c.items.some(x=>x.use.includes(p)));
  const purposes=new Set(c.items.flatMap(x=>x.use));
  // Prefer covering the selected problems, then adding a distinct purpose.
  const redundant=c.items.reduce((n,x)=>n+(x.use.every(p=>c.items.some(y=>y!==x&&y.use.includes(p)))?1:0),0);
  return {...c,match,diversity:purposes.size,redundant};
 }).filter(c=>browseAll?(!query||c.items.some(x=>currentRows.some(row=>row.id===x.id))):c.match.length).sort((a,b)=>(browseAll?0:b.match.length-a.match.length)||a.redundant-b.redundant||a.total-b.total||b.diversity-a.diversity||a.items.map(x=>x.id).join().localeCompare(b.items.map(x=>x.id).join()));
 drawCombos();updateSummary();showUpdated();
}
function updateSummary(){
 $('#selectionCount').textContent=`${browseAll?'全部身外身':problems.size+'个问题'} · ${budgetValue()}点预算`;
 $('#selectionSummary').innerHTML=browseAll?'<span class="selection-chip">查看全部身外身</span>':[...problems].map(p=>`<span class="selection-chip">${p}</span>`).join('');
 document.querySelectorAll('#problems .chip').forEach(x=>{const active=!browseAll&&problems.has(x.dataset.v);x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active))});
 const count=[...document.querySelectorAll('.more-filters .chip')].filter(x=>!browseAll&&problems.has(x.dataset.v)).length;
 $('#moreSelection').textContent=count?`· 已选 ${count} 项`:'';
}
function showUpdated(){clearTimeout(updateTimer);$('#updateBadge').classList.add('show');updateTimer=setTimeout(()=>$('#updateBadge').classList.remove('show'),1500)}
function card(x){
 const matched=hits(x);
 return `<article class="rec"><div class="rec-top"><div class="seal"><img class="body-icon" src="./assets/${x.id}.png" alt="${x.name}图标" loading="lazy"></div><div><h3>${x.name}</h3><div class="rec-sub">${browseAll?x.use.join(' · '):matched.join(' · ')}</div></div><span class="fit">${browseAll?x.cost+'点':'匹配 '+matched.length+'/'+problems.size}</span></div><div class="decision"><div class="decision-line main"><b>能干什么</b>${x.position}</div><div class="decision-line caution"><b>别这么用</b>${x.avoid}</div><div class="decision-line risk"><b>要小心</b>${x.counter}</div></div><div class="meta-strip"><span class="meta-pill">装配 ${x.cost}点</span>${x.kind==='辅助'?'':`<span class="meta-pill">${x.kind}</span>`}<span class="meta-pill">冷却资料值 ${x.cooldownValue}</span><span class="meta-pill">${x.duration}</span></div><details class="card-details"><summary>效果、用法与来源</summary><p class="rowline"><b>效果：</b>${x.effect}</p><p class="rowline"><b>怎么用：</b>${x.trigger}</p><p class="rowline">冷却沿用官网资料原值；具体时间和效果请看游戏内最新说明。</p><p class="rowline"><a href="${x.sourceUrl}" target="_blank" rel="noopener">官网 · ${x.name}</a> · 资料日期 ${x.sourceUpdated} · 核对 ${x.date}</p></details><div class="card-actions"><button class="copy-btn" type="button" onclick="copyAdvice('${x.id}')">复制配装理由</button><button class="copy-btn secondary" type="button" onclick="selectCompare('${x.id}')">加入对照</button></div></article>`;
}
function drawResults(){
 $('#results').innerHTML=currentRows.length?currentRows.slice(0,resultLimit).map(card).join(''):'<div class="empty">没有找到匹配项。试试增加预算、换个问题，或点“查看全部身外身”自己挑。</div>';
 $('#moreResults').classList.toggle('hidden',resultLimit>=currentRows.length);
 $('#moreResults').textContent=`再看 ${Math.min(6,currentRows.length-resultLimit)} 项（已显示 ${Math.min(resultLimit,currentRows.length)} / ${currentRows.length}）`;
}
function comboText(c){return c.items.map(x=>x.name).join(' + ')}
function drawCombos(){
 const pairs=currentCombos.filter(c=>c.items.length===2).length,triples=currentCombos.filter(c=>c.items.length===3).length;
 $('#comboNote').textContent=`${budgetValue()}点内共 ${currentCombos.length} 组：两项 ${pairs} 组、三项 ${triples} 组。${browseAll?($('#catalogSearch').value.trim()?'每组至少含一项搜索结果。':'按点数列出，选你已解锁的身外身。'):'优先覆盖你选的问题，再补走位、控制等其它用途。'}身外身有公共冷却，组合不代表能连续释放。`;
 $('#combos').innerHTML=currentCombos.length?currentCombos.slice(0,comboLimit).map((c,index)=>{
  const missing=[...problems].filter(p=>!c.match.includes(p));
  return `<article class="combo-card"><div class="combo-top"><span>${c.items.length}项搭配</span><span class="combo-total">总计 ${c.total} 点 / 预算 ${budgetValue()} 点</span></div><p class="combo-status">${browseAll?'按点数组合':`覆盖 ${c.match.length} / ${problems.size} 个问题`}${c.total<budgetValue()?` · 剩 ${budgetValue()-c.total} 点`:''} · 还可装 ${3-c.items.length} 个</p>${c.items.map(x=>{const match=hits(x);return `<div class="combo-item"><img src="./assets/${x.id}.png" alt="" loading="lazy"><b>${x.name}</b> · ${x.cost}点<br>${!browseAll&&match.length?'负责：'+match.join('、'):'补充：'+x.use.join('、')}<br>${x.position}</div>`}).join('')}${!browseAll&&missing.length?`<p class="combo-note combo-missing">这组未覆盖：${missing.join('、')}</p>`:''}<button class="copy-btn show-more" type="button" onclick="copyCombo(${index})">复制这组搭配</button></article>`;
 }).join(''):`<div class="empty">${budgetValue()===1?'1点只能装一项，想搭两项可把预算调到2点以上。':Number($('#comboSize').value)===3?'这组条件凑不出三项，试试增加预算，或改看两项搭配。':'还没找到这组条件的组合，试试增加预算或换个问题。'}</div>`;
 $('#moreCombos').classList.toggle('hidden',comboLimit>=currentCombos.length);
 $('#moreCombos').textContent=`再看 ${Math.min(6,currentCombos.length-comboLimit)} 组（已显示 ${Math.min(comboLimit,currentCombos.length)} / ${currentCombos.length}）`;
}
function copyText(text){if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast('已复制，可以发给朋友了')).catch(()=>toast('复制失败，请长按选择文字'));else toast('请长按选择文字复制')}
function copyAdvice(id){const x=data.find(x=>x.id===id);copyText(`${hits(x).join('、')||x.use.join('、')} → ${x.name}（${x.cost}点）：${x.position} 注意：${x.avoid} 身外身有开局与公共冷却，具体时间看游戏内倒计时。来源：${x.sourceUrl}`)}
function copyCombo(index){const c=currentCombos[index];copyText(`${comboText(c)}｜共${c.total}点、${c.items.length}项。${c.items.map(x=>`${x.name}：${x.position}`).join(' ')} 注意公共冷却，不能连续召请。按自己的背包已解锁项目选择。`)}
function fill(){const options=data.map(x=>`<option value="${x.id}">${x.name} · ${x.cost}点</option>`).join('');$('#a').innerHTML=options;$('#b').innerHTML=options;$('#b').selectedIndex=1}
function selectCompare(id){if($('#a').value!==id&&$('#b').value!==id)$('#b').value=id;compare();document.querySelector('.compare').scrollIntoView({behavior:'smooth',block:'center'});toast('已加入对照')}
function compare(){
 const a=data.find(x=>x.id===$('#a').value),b=data.find(x=>x.id===$('#b').value);
 if(a.id===b.id){toast('请选择两个不同的身外身');return}
 $('#compareBox').classList.remove('hidden');
 const row=(label,key)=>`<tr><th>${label}</th><td>${a[key]}</td><td>${b[key]}</td></tr>`;
 $('#compareBox').innerHTML=`<table class="compare-table">${row('项目','name')}${row('装配点数','cost')}<tr><th>适用问题</th><td>${a.use.join('、')}</td><td>${b.use.join('、')}</td></tr>${row('怎么用','trigger')}${row('效果','effect')}${row('冷却资料值','cooldownValue')}${row('别这么用','avoid')}<tr><th>来源</th><td><a href="${a.sourceUrl}" target="_blank" rel="noopener">${a.name}资料</a></td><td><a href="${b.sourceUrl}" target="_blank" rel="noopener">${b.name}资料</a></td></tr></table>`;
}
document.querySelectorAll('#problems .chip').forEach(x=>x.onclick=()=>{browseAll=false;if(problems.has(x.dataset.v)){if(problems.size>1)problems.delete(x.dataset.v)}else problems.add(x.dataset.v);render()});
$('#browseAll').onclick=()=>{browseAll=!browseAll;render()};
$('#budget').onchange=render;$('#comboSize').onchange=render;
$('#catalogSearch').oninput=render;
$('#moreResults').onclick=()=>{resultLimit+=6;drawResults()};
$('#moreCombos').onclick=()=>{comboLimit+=6;drawCombos()};
$('#reset').onclick=()=>{problems=new Set(['追不上目标']);browseAll=false;$('#budget').value='0';$('#comboSize').value='0';$('#catalogSearch').value='';$('.more-filters').open=true;render();toast('已重置筛选')};
$('#go').onclick=()=>$('#resultHeading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
$('#compareBtn').onclick=compare;
fill();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
