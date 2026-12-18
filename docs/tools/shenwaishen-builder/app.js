const $=s=>document.querySelector(s);
let problems=new Set(['chase']),browseAll=false,resultLimit=6,comboLimit=6,updateTimer;
let currentRows=[],currentCombos=[],preparationRows=[],comparePicks=[];
let owned=new Set(data.map(x=>x.id));
try{const saved=JSON.parse(localStorage.getItem('yiren-owned-bodies'));if(Array.isArray(saved))owned=new Set(saved.filter(id=>data.some(x=>x.id===id)));}catch{}
const budgetValue=()=>Math.min(Number($('#budget').value)||4,4);
const hits=x=>[...problems].filter(id=>x.use.includes(id)&&planPhase(id,x.id)==='current');
const futureHits=x=>[...problems].filter(id=>x.use.includes(id)&&planPhase(id,x.id)==='prepare');
const labels=ids=>ids.map(sceneLabel).join('、');
const toast=message=>{const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1800)};
const planFor=(x,id)=>{const [window,play,warning,priority]=scenes[id].plans[x.id];return {id,window,play,warning,priority,phase:planPhase(id,x.id)};};
function activePlans(x,prepareOnly=false){return (browseAll?x.use:prepareOnly?futureHits(x):hits(x)).map(id=>planFor(x,id)).sort((a,b)=>Number(a.phase==='prepare')-Number(b.phase==='prepare')||b.priority-a.priority);}
const matchScore=x=>hits(x).reduce((sum,id)=>sum+scenes[id].plans[x.id][3],0);

// Unordered, distinct two/three-item loadouts within the game's four-point cap.
function enumerateCombos(pool,budget=4,size=0){
 const cap=Math.min(budget||4,4),out=[];
 function visit(start,items,total){
  if(items.length>=2&&(!size||items.length===size))out.push({items:[...items],total});
  if(items.length===3||size&&items.length===size)return;
  for(let i=start;i<pool.length;i++)if(total+pool[i].cost<=cap)visit(i+1,[...items,pool[i]],total+pool[i].cost);
 }
 visit(0,[],0);return out;
}
function sortRows(rows){return rows.sort((a,b)=>browseAll?a.cost-b.cost||a.name.localeCompare(b.name,'zh-CN'):hits(b).length-hits(a).length||matchScore(b)-matchScore(a)||a.cost-b.cost||a.name.localeCompare(b.name,'zh-CN'));}
function render(){
 resultLimit=6;comboLimit=6;
 const budget=budgetValue(),query=$('#catalogSearch').value.trim().toLowerCase();
 const eligible=data.filter(x=>owned.has(x.id)&&x.cost<=budget);
 const pool=eligible.filter(x=>browseAll||hits(x).length);
 preparationRows=browseAll?[]:eligible.filter(x=>!hits(x).length&&futureHits(x).length);
 currentRows=sortRows(pool.filter(x=>{
  const text=[x.name,x.effect,x.position,x.trigger,...x.features,labels(x.use)].join(' ').toLowerCase();
  return !browseAll||!query||query.split(/\s+/).every(term=>text.includes(term));
 }));
 $('#catalogSearch').classList.toggle('hidden',!browseAll);
 $('#browseAll').textContent=browseAll?'返回按场景挑选':'查看全部身外身';
 $('#catalogMeta').textContent=`官网收录 ${data.length} 项 · 按实战场景挑选`;
 $('#resultNote').textContent=browseAll?`全部身外身 · ${currentRows.length} 项符合预算${query?'与搜索':''}`:`✓ ${problems.size} 个场景 · ${currentRows.length} 项可选打法`;
 const top=currentRows[0];
 $('#loadoutMeta').textContent=top?`若带 ${top.name}：占 ${top.cost} 点 / 预算 ${budget} 点 · ${remainingText([top],budget)}`:!owned.size?'先在“按我的背包筛选”里选出你能用的身外身。':'试试增加预算，或换个场景、关键词。';
 drawGuide();drawResults();
 // Scene mode requires an actual selected-scene plan for every item, without filler.
 currentCombos=enumerateCombos(pool,budget,Number($('#comboSize').value)).map(c=>{
  const match=[...problems].filter(id=>c.items.some(x=>hits(x).includes(id)));
  const score=match.reduce((sum,id)=>sum+Math.max(...c.items.map(x=>hits(x).includes(id)?scenes[id].plans[x.id][3]:0)),0);
  return {...c,match,score,info:loadoutInfo(c)};
 }).filter(c=>!browseAll||!query||c.items.some(x=>currentRows.some(row=>row.id===x.id)))
 .sort((a,b)=>(browseAll?0:b.match.length-a.match.length||b.score-a.score)||Number(a.info.overlap)-Number(b.info.overlap)||a.items.length-b.items.length||b.info.diversity-a.info.diversity||a.total-b.total||a.items.map(x=>x.id).join().localeCompare(b.items.map(x=>x.id).join()));
 drawCombos();updateSummary();updateOwned();showUpdated();
 if(!$('#compareBox').classList.contains('hidden')){
  if($('#a').value!==$('#b').value)compare();else $('#compareBox').classList.add('hidden');
 }
 try{history.replaceState(null,'',shareUrl());}catch{}
}
function remainingText(items,budget=budgetValue()){
 const left=budget-items.reduce((sum,x)=>sum+x.cost,0),slots=3-items.length;
 const pool=data.filter(x=>owned.has(x.id)&&!items.some(y=>y.id===x.id)).map(x=>x.cost).sort((a,b)=>a-b);
 let n=0,total=0;for(const cost of pool){if(n===slots||total+cost>left)break;total+=cost;n++;}
 return `剩 ${left} 点 · 空 ${slots} 位${!slots?'':!left?'（点数已满）':`（还能选最多${n}项）`}`;
}
function updateSummary(){
 $('#selectionCount').textContent=`${browseAll?'全部身外身':problems.size+'个场景'} · ${budgetValue()}点预算`;
 $('#selectionSummary').innerHTML=browseAll?'<span class="selection-chip">查看全部身外身</span>':[...problems].map(id=>`<span class="selection-chip">${sceneLabel(id)}</span>`).join('');
 document.querySelectorAll('#problems .chip').forEach(x=>{const active=!browseAll&&problems.has(x.dataset.v);x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));});
 const selectedMore=new Set([...document.querySelectorAll('.more-filters .chip')].filter(x=>!browseAll&&problems.has(x.dataset.v)).map(x=>x.dataset.v));
 $('#moreSelection').textContent=selectedMore.size?`· 已选 ${selectedMore.size} 个场景`:'';
}
function showUpdated(){clearTimeout(updateTimer);$('#updateBadge').classList.add('show');updateTimer=setTimeout(()=>$('#updateBadge').classList.remove('show'),1500);}
function drawGuide(){
 $('#sceneGuide').innerHTML=browseAll?'':[...problems].map(id=>`<article class="scene-brief"><h3><span class="scene-kind">${scenes[id].intent}</span>${sceneLabel(id)}</h3><p>${scenes[id].lead}</p><details><summary>先看什么，再怎么选？</summary><p>${scenes[id].check}</p><p class="practice"><b>练一手：</b>${scenePractice[id]}</p></details></article>`).join('');
}
const escapeHtml=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function tacticHtml(t){
 return `<section class="tactic">${t.phase==='prepare'?'<span class="phase-badge">下一轮提前布置</span>':''}<h4 class="tactic-title">${sceneLabel(t.id)}</h4><div class="decision-line main"><b>什么时候交</b>${t.window}</div><div class="decision-line"><b>怎么打</b>${t.play}</div><div class="decision-line caution"><b>要小心</b>${t.warning}</div></section>`;
}
function card(x,prepareOnly=false){
 const matched=prepareOnly?futureHits(x):hits(x),plans=activePlans(x,prepareOnly),[first,...rest]=plans;
 const later=!browseAll&&!prepareOnly?activePlans(x,true):[];
 return `<article class="rec" data-body="${x.id}"><div class="rec-top"><div class="seal"><img class="body-icon" src="./assets/${x.id}.png" alt="${x.name}图标" loading="lazy"></div><div><h3>${x.name}</h3><div class="rec-sub">${browseAll?x.position:labels(matched)}</div></div><span class="fit">${prepareOnly?'提前预判':browseAll?x.cost+'点':'匹配 '+matched.length+'/'+problems.size}</span></div><div class="decision">${tacticHtml(first)}${rest.length?`<details class="extra-tactics"><summary>再看${rest.length}个场景的打法</summary>${rest.map(tacticHtml).join('')}</details>`:''}${later.length?`<details class="extra-tactics"><summary>下一轮还能怎么用</summary>${later.map(tacticHtml).join('')}</details>`:''}</div><div class="meta-strip"><span class="meta-pill">装配 ${x.cost}点</span>${x.features.map(f=>`<span class="meta-pill">${f}</span>`).join('')}</div><details class="card-details"><summary>效果、操作与来源</summary><p class="rowline"><b>能干什么：</b>${x.position}</p><p class="rowline"><b>效果：</b>${x.effect}</p><p class="rowline"><b>操作：</b>${x.trigger}</p><p class="rowline"><b>还要留意：</b>${x.avoid} ${x.counter}</p><p class="rowline">能否接上连段，要看角色、距离和对手应对。冷却请看局内倒计时。</p><details class="source-entry"><summary>查看来源与资料日期</summary><p>官网冷却原值：${x.cooldownValue}，原文未标时间单位。</p><p><a href="${x.sourceUrl}" target="_blank" rel="noopener">官网原文</a> · 官网资料日期 ${x.sourceUpdated} · 本页核对 ${x.date}</p></details></details><div class="card-actions"><button class="copy-btn" type="button" onclick="copyAdvice('${x.id}',${prepareOnly})">复制这套打法</button><button class="copy-btn secondary${comparePicks.includes(x.id)?' selected':''}" aria-pressed="${comparePicks.includes(x.id)}" type="button" onclick="selectCompare('${x.id}')">${comparePicks.includes(x.id)?'✓ 已选对照':'加入对照'}</button></div></article>`;
}
function drawResults(){
 $('#results').innerHTML=currentRows.length?currentRows.slice(0,resultLimit).map(x=>card(x)).join(''):`<div class="empty">${!owned.size?'可用名单是空的。先在“按我的背包筛选”里选几项，或点“全部可选”。':'这组场景和预算下没找到当前可用打法。试试增加预算、换个场景，或点“查看全部身外身”自己挑。'}</div>`;
 $('#preparation').classList.toggle('hidden',!preparationRows.length);
 $('#preparationCount').textContent=`· ${preparationRows.length}项`;
 $('#preparationResults').innerHTML=preparationRows.map(x=>card(x,true)).join('');
 $('#moreResults').classList.toggle('hidden',resultLimit>=currentRows.length);
 $('#moreResults').textContent=`再看 ${Math.min(6,currentRows.length-resultLimit)} 项（已显示 ${Math.min(resultLimit,currentRows.length)} / ${currentRows.length}）`;
}
function comboText(c){return c.items.map(x=>x.name).join(' + ');}
function chooseComboPlans(c){
 // Explain different jobs when several items can serve the same selected scenes.
 let best=[],bestDistinct=-1,bestPriority=-1;
 function visit(index,chosen){
  if(index===c.items.length){
   const distinct=new Set(chosen.map(t=>t.id)).size,priority=chosen.reduce((sum,t)=>sum+t.priority,0);
   if(distinct>bestDistinct||distinct===bestDistinct&&priority>bestPriority){best=[...chosen];bestDistinct=distinct;bestPriority=priority;}
   return;
  }
  for(const t of activePlans(c.items[index]))visit(index+1,[...chosen,t]);
 }
 visit(0,[]);return best;
}
function comboItemHtml(x,t){
 return `<div class="combo-item"><img src="./assets/${x.id}.png" alt="" loading="lazy"><b>${x.name}</b> · ${x.cost}点${t.phase==='prepare'?'<span class="phase-badge">提前布置</span>':''}<p>${browseAll?'例如：':'这一项负责：'}${sceneLabel(t.id)}</p>${!browseAll&&hits(x).length>1?`<p>其它可选时机：${labels(hits(x).filter(id=>id!==t.id))}</p>`:''}<p><b>交招窗口：</b>${t.window}</p><p><b>怎么打：</b>${t.play}</p><p class="combo-warning"><b>要小心：</b>${t.warning}</p></div>`;
}
function drawCombos(){
 const pairs=currentCombos.filter(c=>c.items.length===2).length,triples=currentCombos.filter(c=>c.items.length===3).length;
 $('#comboNote').textContent=`${budgetValue()}点内共 ${currentCombos.length} 组：两项 ${pairs} 组、三项 ${triples} 组。${browseAll?($('#catalogSearch').value.trim()?'每组至少含一项搜索结果。':'按可用名单列出，展开看分工和取舍。'):'先看场景是否覆盖，再比较分工、重复功能与点数。'}`;
 $('#combos').innerHTML=currentCombos.length?currentCombos.slice(0,comboLimit).map((c,index)=>{
  const missing=[...problems].filter(id=>!c.match.includes(id)),plans=chooseComboPlans(c),info=c.info;
  return `<article class="combo-card"><div class="combo-top"><span>${c.items.length}项搭配</span><span class="combo-total">总计 ${c.total} 点 / 预算 ${budgetValue()} 点</span></div><p class="combo-status">${browseAll?'按点数组合':`覆盖 ${c.match.length} / ${problems.size} 个场景`} · ${remainingText(c.items)}</p><div class="loadout-choice"><h3>${c.items.length===3?'三项各留一个使用窗口':info.title}${info.overlap?' · 有重复功能':''}</h3>${c.items.length===2?`<p>${info.plan}</p>`:''}<p class="tradeoff"><b>取舍：</b>${info.tradeoff}</p>${info.timing.map(t=>`<p class="tradeoff">${t}</p>`).join('')}</div><p class="combo-note combo-timing">这一轮按窗口选一个；其它项留到公共与独立冷却都好，再看下一次机会。</p>${c.items.map((x,i)=>comboItemHtml(x,plans[i])).join('')}${!browseAll&&missing.length?`<p class="combo-note combo-missing">这组还没对应打法：${labels(missing)}</p>`:''}<button class="copy-btn show-more" type="button" onclick="copyCombo(${index})">复制这组搭配</button></article>`;
 }).join(''):`<div class="empty">${!owned.size?'先选出背包里能用的身外身，再看组合。':budgetValue()===1?'1点只能装一项，想搭两项可把预算调到2点以上。':Number($('#comboSize').value)===3?'这些场景下凑不出三项，试试增加预算，或改看两项搭配。':'当前场景下的选择凑不出两项。可以再选一个常遇到的情境，或查看全部身外身。'}</div>`;
 $('#moreCombos').classList.toggle('hidden',comboLimit>=currentCombos.length);
 $('#moreCombos').textContent=`再看 ${Math.min(6,currentCombos.length-comboLimit)} 组（已显示 ${Math.min(comboLimit,currentCombos.length)} / ${currentCombos.length}）`;
}
function manualCopy(text){
 const field=$('#copyFallback'),dialog=$('#copyDialog');field.value=text;
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 field.focus();field.select();field.setSelectionRange(0,field.value.length);
}
async function copyText(text){
 try{if(!navigator.clipboard)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(text);toast('已复制，可以发给朋友了');}catch{manualCopy(text);}
}
const tacticText=t=>`${t.phase==='prepare'?'【下一轮提前布置】':''}${sceneLabel(t.id)}\n什么时候交：${t.window}\n怎么打：${t.play}\n要小心：${t.warning}`;
function shareUrl(){
 const url=new URL(location.href),version=url.searchParams.get('v');url.search='';url.hash='';
 if(version)url.searchParams.set('v',version);
 url.searchParams.set('scenes',[...problems].join(','));url.searchParams.set('budget',$('#budget').value);url.searchParams.set('size',$('#comboSize').value);
 if(browseAll)url.searchParams.set('all','1');if($('#catalogSearch').value)url.searchParams.set('q',$('#catalogSearch').value);
 if(owned.size!==data.length)url.searchParams.set('items',[...owned].join(','));return url.href;
}
function copyAdvice(id,prepareOnly=false){const x=data.find(x=>x.id===id),plans=activePlans(x,prepareOnly);copyText(`${x.name}（${x.cost}点）\n${(browseAll?plans.slice(0,1):plans).map(tacticText).join('\n\n')}\n身外身有开局与公共冷却，不能连交；时间看游戏内倒计时。\n${shareUrl()}\n效果来源：${x.sourceUrl}`);}
function copyCombo(index){const c=currentCombos[index],plans=chooseComboPlans(c);copyText(`${comboText(c)}｜共${c.total}点、${c.items.length}项。\n${c.items.map((x,i)=>`${x.name}：${tacticText(plans[i])}`).join('\n\n')}\n取舍：${c.info.tradeoff}\n${c.info.timing.join(' ')}\n公共与独立冷却都好后再找下一次机会，不能连交互保。\n${shareUrl()}`);}
function fill(){const options=data.map(x=>`<option value="${x.id}">${x.name} · ${x.cost}点</option>`).join('');$('#a').innerHTML=options;$('#b').innerHTML=options;$('#b').selectedIndex=1;}
function syncCompareButtons(){
 document.querySelectorAll('.rec[data-body]').forEach(card=>{const selected=comparePicks.includes(card.dataset.body),button=card.querySelector('.secondary');button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));button.textContent=selected?'✓ 已选对照':'加入对照';});
}
function selectCompare(id){
 if(comparePicks.includes(id))comparePicks=comparePicks.filter(x=>x!==id);else {if(comparePicks.length===2)comparePicks.shift();comparePicks.push(id);}
 syncCompareButtons();
 if(comparePicks.length<2){$('#compareBox').classList.add('hidden');toast(comparePicks.length?'已选1项，再选另一张卡片对照':'已取消对照');return;}
 $('#a').value=comparePicks[0];$('#b').value=comparePicks[1];compare();
 $('#compareHeading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});toast('已选2项，正在并排对照');
}
function compare(){
 const a=data.find(x=>x.id===$('#a').value),b=data.find(x=>x.id===$('#b').value);
 if(a.id===b.id){comparePicks=[a.id];syncCompareButtons();$('#compareBox').classList.add('hidden');toast('请选择两个不同的身外身');return;}
 comparePicks=[a.id,b.id];syncCompareButtons();$('#compareBox').classList.remove('hidden');
 const row=(label,key)=>`<tr><th scope="row">${label}</th><td>${a[key]}</td><td>${b[key]}</td></tr>`;
 const tactical=(label,key)=>`<tr><th scope="row">${label}</th>${[a,b].map(x=>{let plans=activePlans(x);let other=false;if(!plans.length){plans=activePlans(x,true);if(!plans.length){plans=x.use.map(id=>planFor(x,id)).slice(0,1);other=true;}}return `<td>${(browseAll?plans.slice(0,1):plans).map(t=>`<p>${other?'其它用法 · ':t.phase==='prepare'?'下一轮提前布置 · ':''}${plans.length>1?sceneLabel(t.id)+'：':''}${t[key]}</p>`).join('')}</td>`;}).join('')}</tr>`;
 $('#compareBox').innerHTML=`<table class="compare-table"><thead><tr><th scope="col">对照项目</th><th scope="col">${a.name}</th><th scope="col">${b.name}</th></tr></thead><tbody>${row('装配点数','cost')}<tr><th scope="row">背包筛选</th><td>${owned.has(a.id)?'当前可选':'未选入可用名单'}</td><td>${owned.has(b.id)?'当前可选':'未选入可用名单'}</td></tr><tr><th scope="row">这次匹配</th>${[a,b].map(x=>`<td>${browseAll?'查看全部':hits(x).length?labels(hits(x)):futureHits(x).length?'下轮预判：'+labels(futureHits(x)):'当前场景无直接用法'}</td>`).join('')}</tr><tr><th scope="row">特点</th><td>${a.features.join('、')}</td><td>${b.features.join('、')}</td></tr>${tactical('什么时候交','window')}${tactical('怎么打','play')}${tactical('要小心','warning')}${row('实际效果','effect')}<tr><th scope="row">其它场景</th>${[a,b].map(x=>`<td><details><summary>看${x.use.length}种用法</summary>${labels(x.use)}</details></td>`).join('')}</tr><tr><th scope="row">冷却</th><td colspan="2">各自冷却与公共冷却分开看，以局内倒计时为准。</td></tr><tr><th scope="row">来源</th><td><a href="${a.sourceUrl}" target="_blank" rel="noopener">官网资料</a><br>资料 ${a.sourceUpdated}</td><td><a href="${b.sourceUrl}" target="_blank" rel="noopener">官网资料</a><br>资料 ${b.sourceUpdated}</td></tr></tbody></table>`;
}
function updateOwned(){
 $('#ownedCount').textContent=`· ${owned.size}/${data.length}项可选`;
 document.querySelectorAll('#ownedOptions button').forEach(button=>{const selected=owned.has(button.dataset.id);button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
}
function saveOwned(){try{localStorage.setItem('yiren-owned-bodies',JSON.stringify([...owned]));}catch{}}
function mountOwned(){
 $('#ownedOptions').innerHTML=data.map(x=>`<button class="chip" type="button" data-id="${x.id}" aria-pressed="true">${x.name} · ${x.cost}点</button>`).join('');
 document.querySelectorAll('#ownedOptions button').forEach(button=>button.onclick=()=>{const id=button.dataset.id;owned.has(id)?owned.delete(id):owned.add(id);saveOwned();render();});
 $('#ownedAll').onclick=()=>{owned=new Set(data.map(x=>x.id));saveOwned();render();};
 $('#ownedNone').onclick=()=>{owned.clear();saveOwned();render();};
}
function mountSources(){
 $('#sourceEntries').innerHTML=data.map(x=>`<details class="source-entry"><summary>${x.name} · ${x.cost}点</summary><p>${escapeHtml(x.effect)}</p><p>官网资料日期 ${x.sourceUpdated} · 核对 ${x.date} · <a href="${x.sourceUrl}" target="_blank" rel="noopener">官网原文</a></p></details>`).join('');
}
function restoreLink(){
 const params=new URL(location.href).searchParams,ids=(params.get('scenes')||'').split(',').filter(id=>scenes[id]);if(ids.length)problems=new Set(ids);
 if(['0','1','2','3','4'].includes(params.get('budget')))$('#budget').value=params.get('budget');
 if(['0','2','3'].includes(params.get('size')))$('#comboSize').value=params.get('size');
 browseAll=params.get('all')==='1';$('#catalogSearch').value=(params.get('q')||'').slice(0,100);
 if(params.has('items')){const selected=params.get('items').split(',').filter(id=>data.some(x=>x.id===id));if(selected.length||params.get('items')==='')owned=new Set(selected);}
}
function updateConnection(){const online=navigator.onLine;$('#offlineNote').classList.toggle('hidden',online);}
function mountScenes(){
 const chip=(id,label,primary=false)=>`<button class="chip" type="button" data-v="${id}" aria-pressed="false">${label}${primary?`<small>${scenes[id].intent}</small>`:''}</button>`;
 $('#primaryScenes').innerHTML=primaryScenes.map(id=>chip(id,sceneLabel(id),true)).join('');
 $('#sceneGroups').innerHTML=sceneGroups.map(g=>`<section class="field"><h3 class="field-heading">${g.title}</h3><div class="chips">${g.items.map(([id,label])=>chip(id,label)).join('')}</div></section>`).join('');
 document.querySelectorAll('#problems .chip').forEach(x=>x.onclick=()=>{
  browseAll=false;
  if(problems.has(x.dataset.v)){if(problems.size>1)problems.delete(x.dataset.v);}else problems.add(x.dataset.v);
  render();
 });
}
$('#browseAll').onclick=()=>{browseAll=!browseAll;render();};
$('#budget').onchange=render;$('#comboSize').onchange=render;$('#catalogSearch').oninput=render;
$('#moreResults').onclick=()=>{resultLimit+=6;drawResults();};
$('#moreCombos').onclick=()=>{comboLimit+=6;drawCombos();};
$('#reset').onclick=()=>{problems=new Set(['chase']);browseAll=false;$('#budget').value='0';$('#comboSize').value='0';$('#catalogSearch').value='';$('.more-filters').open=true;render();toast('已重置筛选');};
$('#go').onclick=()=>$('#resultHeading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
$('#compareBtn').onclick=compare;$('#a').onchange=compare;$('#b').onchange=compare;
$('#shareFilters').onclick=()=>copyText(`我的身外身筛选：${labels([...problems])}，最多${budgetValue()}点。\n${shareUrl()}`);
$('#closeCopy').onclick=()=>{const dialog=$('#copyDialog');if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');};
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
mountScenes();mountOwned();mountSources();fill();restoreLink();render();updateConnection();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
