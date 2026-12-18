const $=s=>document.querySelector(s);
let problems=new Set(['chase']),browseAll=false,resultLimit=6,comboLimit=6,updateTimer;
let currentRows=[],currentCombos=[];
const budgetValue=()=>Math.min(Number($('#budget').value)||4,4);
const hits=x=>[...problems].filter(id=>x.use.includes(id));
const labels=ids=>ids.map(sceneLabel).join('、');
const toast=message=>{const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1800)};
const planFor=(x,id)=>{const [window,play,warning,priority]=scenes[id].plans[x.id];return {id,window,play,warning,priority};};
function activePlans(x){return (browseAll?x.use:hits(x)).map(id=>planFor(x,id)).sort((a,b)=>b.priority-a.priority);}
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
 const pool=data.filter(x=>x.cost<=budget&&(browseAll||hits(x).length));
 currentRows=sortRows(pool.filter(x=>!browseAll||!query||[x.name,x.effect,x.position,labels(x.use)].join(' ').toLowerCase().includes(query)));
 $('#catalogSearch').classList.toggle('hidden',!browseAll);
 $('#browseAll').textContent=browseAll?'返回按场景挑选':'查看全部身外身';
 $('#catalogMeta').textContent=`官网名单 ${data.length} 项 · 按实战场景挑选`;
 $('#resultNote').textContent=browseAll?`全部身外身 · ${currentRows.length} 项符合预算${query?'与搜索':''}`:`✓ ${problems.size} 个场景 · ${currentRows.length} 项可选打法`;
 const top=currentRows[0];
 $('#loadoutMeta').textContent=top?`若带 ${top.name}：占 ${top.cost} 点 / 预算 ${budget} 点，还剩 ${budget-top.cost} 点、2个位置`:'试试增加预算，或换个场景、关键词。';
 drawGuide();drawResults();
 // Scene mode requires an actual selected-scene plan for every item, without filler.
 currentCombos=enumerateCombos(pool,budget,Number($('#comboSize').value)).map(c=>{
  const match=[...problems].filter(id=>c.items.some(x=>x.use.includes(id)));
  const score=match.reduce((sum,id)=>sum+Math.max(...c.items.map(x=>scenes[id].plans[x.id]?.[3]||0)),0);
  return {...c,match,score};
 }).filter(c=>!browseAll||!query||c.items.some(x=>currentRows.some(row=>row.id===x.id)))
 .sort((a,b)=>(browseAll?0:b.match.length-a.match.length||b.score-a.score)||a.total-b.total||a.items.length-b.items.length||a.items.map(x=>x.id).join().localeCompare(b.items.map(x=>x.id).join()));
 drawCombos();updateSummary();showUpdated();
 if(!$('#compareBox').classList.contains('hidden')){
  if($('#a').value!==$('#b').value)compare();else $('#compareBox').classList.add('hidden');
 }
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
 $('#sceneGuide').innerHTML=browseAll?'':[...problems].map(id=>`<article class="scene-brief"><h3><span class="scene-kind">${scenes[id].intent}</span>${sceneLabel(id)}</h3><p>${scenes[id].lead}</p><details><summary>先看什么，再怎么选？</summary><p>${scenes[id].check}</p></details></article>`).join('');
}
function tacticHtml(t){
 return `<section class="tactic"><h4 class="tactic-title">${sceneLabel(t.id)}</h4><div class="decision-line main"><b>什么时候交</b>${t.window}</div><div class="decision-line"><b>怎么博弈</b>${t.play}</div><div class="decision-line caution"><b>别这么交</b>${t.warning}</div></section>`;
}
function card(x){
 const matched=hits(x),plans=activePlans(x),[first,...rest]=plans;
 return `<article class="rec" data-body="${x.id}"><div class="rec-top"><div class="seal"><img class="body-icon" src="./assets/${x.id}.png" alt="${x.name}图标" loading="lazy"></div><div><h3>${x.name}</h3><div class="rec-sub">${browseAll?x.position:labels(matched)}</div></div><span class="fit">${browseAll?x.cost+'点':'匹配 '+matched.length+'/'+problems.size}</span></div><div class="decision">${tacticHtml(first)}${rest.length?`<details class="extra-tactics"><summary>再看${rest.length}个场景的打法</summary>${rest.map(tacticHtml).join('')}</details>`:''}</div><div class="meta-strip"><span class="meta-pill">装配 ${x.cost}点</span>${x.kind==='辅助'?'':`<span class="meta-pill">${x.kind}</span>`}<span class="meta-pill">冷却资料值 ${x.cooldownValue}</span><span class="meta-pill">${x.duration}</span></div><details class="card-details"><summary>效果、用法与来源</summary><p class="rowline"><b>能干什么：</b>${x.position}</p><p class="rowline"><b>效果：</b>${x.effect}</p><p class="rowline"><b>操作：</b>${x.trigger}</p><p class="rowline"><b>还要留意：</b>${x.avoid} ${x.counter}</p><p class="rowline">按这些效果选择使用时机；能否接上连段，还要看角色、距离和对手应对。冷却沿用官网资料原值，具体时间和效果请看游戏内最新说明。</p><p class="rowline"><a href="${x.sourceUrl}" target="_blank" rel="noopener">官网 · ${x.name}</a> · 资料日期 ${x.sourceUpdated} · 核对 ${x.date}</p></details><div class="card-actions"><button class="copy-btn" type="button" onclick="copyAdvice('${x.id}')">复制这套打法</button><button class="copy-btn secondary" type="button" onclick="selectCompare('${x.id}')">加入对照</button></div></article>`;
}
function drawResults(){
 $('#results').innerHTML=currentRows.length?currentRows.slice(0,resultLimit).map(card).join(''):'<div class="empty">这组场景和预算下没找到可选打法。试试增加预算、换个场景，或点“查看全部身外身”自己挑。</div>';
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
 return `<div class="combo-item"><img src="./assets/${x.id}.png" alt="" loading="lazy"><b>${x.name}</b> · ${x.cost}点<p>${browseAll?'例如：':'这一项先看：'}${sceneLabel(t.id)}</p>${!browseAll&&hits(x).length>1?`<p>其它可选时机：${labels(hits(x).filter(id=>id!==t.id))}</p>`:''}<p><b>交招窗口：</b>${t.window}</p><p><b>这一手：</b>${t.play}</p><p class="combo-warning"><b>别赌：</b>${t.warning}</p></div>`;
}
function drawCombos(){
 const pairs=currentCombos.filter(c=>c.items.length===2).length,triples=currentCombos.filter(c=>c.items.length===3).length;
 $('#comboNote').textContent=`${budgetValue()}点内共 ${currentCombos.length} 组：两项 ${pairs} 组、三项 ${triples} 组。${browseAll?($('#catalogSearch').value.trim()?'每组至少含一项搜索结果。':'按点数列出，选你已解锁的身外身。'):'每项都有你所选场景的打法，优先列出覆盖更多场景的组合。'}`;
 $('#combos').innerHTML=currentCombos.length?currentCombos.slice(0,comboLimit).map((c,index)=>{
  const missing=[...problems].filter(id=>!c.match.includes(id)),plans=chooseComboPlans(c);
  return `<article class="combo-card"><div class="combo-top"><span>${c.items.length}项搭配</span><span class="combo-total">总计 ${c.total} 点 / 预算 ${budgetValue()} 点</span></div><p class="combo-status">${browseAll?'按点数组合':`覆盖 ${c.match.length} / ${problems.size} 个场景`}${c.total<budgetValue()?` · 剩 ${budgetValue()-c.total} 点`:''} · 还可装 ${3-c.items.length} 个</p><p class="combo-note combo-timing">这一轮按窗口选一个；其它项留作后续选择。公共和独立冷却都好后再看下一次机会，不能连交互保。</p>${c.items.map((x,i)=>comboItemHtml(x,plans[i])).join('')}${!browseAll&&missing.length?`<p class="combo-note combo-missing">这组还没对应打法：${labels(missing)}</p>`:''}<button class="copy-btn show-more" type="button" onclick="copyCombo(${index})">复制这组搭配</button></article>`;
 }).join(''):`<div class="empty">${budgetValue()===1?'1点只能装一项，想搭两项可把预算调到2点以上。':Number($('#comboSize').value)===3?'这些场景下凑不出三项，试试增加预算，或改看两项搭配。':'当前场景下的选择凑不出两项。可以再选一个自己常遇到的情境，或查看全部身外身。'}</div>`;
 $('#moreCombos').classList.toggle('hidden',comboLimit>=currentCombos.length);
 $('#moreCombos').textContent=`再看 ${Math.min(6,currentCombos.length-comboLimit)} 组（已显示 ${Math.min(comboLimit,currentCombos.length)} / ${currentCombos.length}）`;
}
function copyText(text){if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast('已复制，可以发给朋友了')).catch(()=>toast('复制失败，请长按选择文字'));else toast('请长按选择文字复制');}
const tacticText=t=>`${sceneLabel(t.id)}：时机—${t.window} 打法—${t.play} 别这么交—${t.warning}`;
function copyAdvice(id){const x=data.find(x=>x.id===id);const plans=activePlans(x);copyText(`${x.name}（${x.cost}点）\n${(browseAll?plans.slice(0,1):plans).map(tacticText).join('\n')}\n身外身有开局与公共冷却，不能连交；时间看游戏内倒计时。\n${location.origin}${location.pathname}\n效果来源：${x.sourceUrl}`);}
function copyCombo(index){const c=currentCombos[index],plans=chooseComboPlans(c);copyText(`${comboText(c)}｜共${c.total}点、${c.items.length}项。\n${c.items.map((x,i)=>`${x.name}：${tacticText(plans[i])}`).join('\n')}\n同一轮按窗口择一；公共与独立冷却都好后再找下一次机会，不能连交互保。\n${location.origin}${location.pathname}`);}
function fill(){const options=data.map(x=>`<option value="${x.id}">${x.name} · ${x.cost}点</option>`).join('');$('#a').innerHTML=options;$('#b').innerHTML=options;$('#b').selectedIndex=1;}
function selectCompare(id){if($('#a').value!==id&&$('#b').value!==id)$('#b').value=id;compare();document.querySelector('.compare').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});toast('已加入对照');}
function compare(){
 const a=data.find(x=>x.id===$('#a').value),b=data.find(x=>x.id===$('#b').value);
 if(a.id===b.id){$('#compareBox').classList.add('hidden');toast('请选择两个不同的身外身');return;}
 $('#compareBox').classList.remove('hidden');
 const row=(label,key)=>`<tr><th>${label}</th><td>${a[key]}</td><td>${b[key]}</td></tr>`;
 const tactical=(label,key)=>`<tr><th>${label}</th>${[a,b].map(x=>{const plans=activePlans(x);return `<td>${plans.length?(browseAll?plans.slice(0,1):plans).map(t=>`<p>${sceneLabel(t.id)}：${t[key]}</p>`).join(''):'当前所选场景暂无对应打法，可查看全部身外身中的用法。'}</td>`;}).join('')}</tr>`;
 $('#compareBox').innerHTML=`<table class="compare-table">${row('项目','name')}${row('装配点数','cost')}<tr><th>实战场景</th><td>${labels(a.use)}</td><td>${labels(b.use)}</td></tr>${tactical('使用窗口','window')}${tactical('怎么博弈','play')}${tactical('误用提醒','warning')}${row('实际效果','effect')}${row('冷却资料值','cooldownValue')}<tr><th>来源</th><td><a href="${a.sourceUrl}" target="_blank" rel="noopener">${a.name}资料</a></td><td><a href="${b.sourceUrl}" target="_blank" rel="noopener">${b.name}资料</a></td></tr></table>`;
}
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
$('#compareBtn').onclick=compare;
mountScenes();fill();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
