'use strict';
(()=>{
const nav=$('outline-nav'),page=$('outline-page'),dialog=$('editor');
let tid='',sid='',active='',drawer=false,visible=false,previous=null,query='',noteId='',saved=true;
const topics=()=>state.outlines,topic=()=>topics()[tid],doc=()=>topic()?.subjects[sid]||topic();
const ordered=m=>Object.values(m).sort((a,b)=>a.created.localeCompare(b.created)||a.id.localeCompare(b.id));
const row=(depth=0,text='')=>({id:uid(),depth,text,note:'',done:false,fold:false});
const makeDoc=name=>({id:uid(),name,created:new Date().toISOString(),rows:[]});
const button=(act,label,title,id='',cls='')=>`<button type="button" class="plain ${cls}" data-ol="${act}" data-key="${esc(id)}" title="${esc(title)}" aria-label="${esc(title)}">${label}</button>`;
function end(rows,i){let j=i+1;while(j<rows.length&&rows[j].depth>rows[i].depth)j++;return j}
function sibling(rows,i){let j=i-1;while(j>=0&&rows[j].depth>rows[i].depth)j--;return j>=0&&rows[j].depth===rows[i].depth?j:-1}
function shiftBranch(rows,i,op){
 const j=end(rows,i),p=sibling(rows,i),depth=rows[i].depth;
 if(op==='indent'&&p>=0){rows[p].fold=false;for(let k=i;k<j;k++)rows[k].depth++}
 else if(op==='outdent'&&depth){
  let last=j;while(last<rows.length&&rows[last].depth>=depth)last++;
  const part=rows.splice(i,j-i);part.forEach(r=>r.depth--);rows.splice(last-part.length,0,...part)
 }else if(op==='up'&&p>=0)rows.splice(p,0,...rows.splice(i,j-i));
 else if(op==='down'&&rows[j]?.depth===depth){let last=end(rows,j);rows.splice(i,0,...rows.splice(j,last-j))}
 else return false;
 return true
}
function exportBody(list,format){
 const xml=format==='opml',md=format==='md',lines=[];
 const attr=v=>esc(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/\n/g,'&#10;').replace(/\r/g,'&#13;').replace(/\t/g,'&#9;');
 function part(d,level){
  if(xml)lines.push('<outline text="'+attr(d.name)+'">');
  else lines.push((md?'#'.repeat(level)+' ':level===1?'Topic — ':'Subject — ')+d.name,'');
  let depth=0;
  for(const r of d.rows){
   if(xml){
    while(depth>r.depth){lines.push('</outline>');depth--}
    lines.push('<outline text="'+attr(r.text)+'"'+(r.note?' _note="'+attr(r.note)+'"':'')+(r.done?' _status="checked"':'')+'>');depth++
   }else{
    const pad='    '.repeat(r.depth);
    lines.push(pad+'- '+(r.done?'[x] ':'[ ] ')+r.text.replace(/\n/g,'\n'+pad+'    '));
    if(r.note)lines.push(...r.note.split('\n').map(n=>pad+'    '+(md?'> ':'Note — ')+n))
   }
  }
  while(depth>0){lines.push('</outline>');depth--}
  if(!xml)lines.push('');
  if(d.subjects)for(const child of subjectList(d))part(child,2);
  if(xml)lines.push('</outline>')
 }
 if(xml)lines.push('<?xml version="1.0" encoding="UTF-8"?>','<opml version="2.0"><head><title>Life Tracker Outliner</title></head><body>');
 for(const t of list)part(t,1);
 if(xml)lines.push('</body></opml>');
 return lines.join('\n')
}
function store(){
 saved=persist();const el=$('ol-save');if(el)el.textContent=saved?'Saved locally':'Save failed';
 return saved
}
function select(t,s=''){tid=t;sid=s;active=noteId=query='';drawer=false;$('sidebar').classList.remove('open');paint();page.scrollIntoView({block:'start'})}
// BEGIN TOPIC REORDER
function topicList(){
 const map=state.outlines,ids=normalizeTaskListOrder(state.topicOrder,map),seen=new Set(ids);
 return [...ids.map(id=>map[id]),...ordered(map).filter(t=>!seen.has(t.id))]
}
function reorderTopic(id,position){
 const ids=topicList().map(l=>l.id),index=ids.indexOf(id);
 if(index<0||!Number.isInteger(position))return false;
 const to=Math.max(0,Math.min(ids.length-1,position));
 if(index===to)return false;
 const previous=state.topicOrder;
 ids.splice(index,1);ids.splice(to,0,id);
 state.topicOrder=ids;
 if(!persist()){state.topicOrder=previous;return false}
 const scroll=$('outline-nav')?.closest('.side-scroll'),top=scroll?.scrollTop||0;
 paintTopics();
 if(scroll)scroll.scrollTop=top;
 const row=[...($('ol-topics-order')?.children||[])].find(r=>r.dataset.topicId===id);
 const handle=row?.querySelector('.ol-topic-grip');
 handle?.focus({preventScroll:true});
 handle?.scrollIntoView({block:'nearest',inline:'nearest'});
 const live=$('ol-topic-order-announcement');
 if(live)live.textContent='Topic moved to position '+(to+1)+' of '+ids.length+'.';
 return true;
}
let topicDrag=null;
function validTopicDrag(d){
 return d&&d.list.isConnected&&d.row.parentElement===d.list&&$('ol-topics-order')===d.list&&
   topicList().map(l=>l.id).join('\u0000')===d.order;
}
function clearTopicMarker(d){
 if(d.marker)d.marker.classList.remove('ol-topic-before','ol-topic-after');
 d.marker=null;
}
function markTopicDrop(d){
 if(!validTopicDrag(d))return;
 const rows=[...d.list.children],others=rows.filter(r=>r!==d.row);
 let position=others.findIndex(r=>{const box=r.getBoundingClientRect();return d.y<box.top+box.height/2});
 if(position<0)position=others.length;
 if(position===d.position&&d.marker?.isConnected)return;
 clearTopicMarker(d);d.position=position;
 if(position===rows.indexOf(d.row))return;
 d.marker=others[position]||others.at(-1);
 if(d.marker)d.marker.classList.add(position<others.length?'ol-topic-before':'ol-topic-after');
}
function insideTopicDrop(d){
 const box=d.list.getBoundingClientRect(),clip=d.scroll.getBoundingClientRect();
 return d.x>=box.left&&d.x<=box.right&&d.y>=Math.max(0,box.top-8,clip.top)&&d.y<=Math.min(window.innerHeight,box.bottom+8,clip.bottom);
}
function stepTopicScroll(){
 const d=topicDrag;if(!d||!d.active)return;
 if(!validTopicDrag(d)){finishTopicDrag(false);return}
 const box=d.scroll.getBoundingClientRect(),top=Math.max(0,box.top),bottom=Math.min(window.innerHeight,box.bottom),edge=Math.min(56,(bottom-top)/4);
 let delta=0;
 if(d.x>=box.left-12&&d.x<=box.right+12&&d.y>=top-12&&d.y<=bottom+12){
  if(d.y<top+edge)delta=-Math.min(16,Math.max(0,(top+edge-d.y)/3));
  else if(d.y>bottom-edge)delta=Math.min(16,Math.max(0,(d.y-bottom+edge)/3));
 }
 if(delta){const before=d.scroll.scrollTop;d.scroll.scrollTop+=delta;if(d.scroll.scrollTop!==before)markTopicDrop(d)}
 d.frame=requestAnimationFrame(stepTopicScroll);
}
function finishTopicDrag(commit){
 const d=topicDrag;if(!d)return;
 topicDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 clearTopicMarker(d);d.row.classList.remove('ol-topic-dragging');
 try{if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer)}catch{}
 if(commit&&d.active&&validTopicDrag(d)&&insideTopicDrop(d))reorderTopic(d.row.dataset.topicId,d.position);
}
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('.ol-topic-grip');
 if(!handle||handle.disabled||e.button!==0||e.isPrimary===false||topicDrag)return;
 const row=handle.closest('.ol-topic-row'),list=$('ol-topics-order'),scroll=list?.closest('.side-scroll');
 if(!row||!list||!scroll||row.parentElement!==list||list.children.length<2)return;
 e.preventDefault();handle.focus({preventScroll:true});
 const index=[...list.children].indexOf(row);
 topicDrag={handle,row,list,scroll,pointer:e.pointerId,startY:e.clientY,x:e.clientX,y:e.clientY,position:index,order:topicList().map(l=>l.id).join('\u0000'),active:false,frame:0,marker:null};
 try{handle.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const d=topicDrag;if(!d||e.pointerId!==d.pointer)return;
 if(!validTopicDrag(d)){finishTopicDrag(false);return}
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.abs(d.y-d.startY)<5)return;
  d.active=true;d.row.classList.add('ol-topic-dragging');d.frame=requestAnimationFrame(stepTopicScroll);
 }
 e.preventDefault();markTopicDrop(d);
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=topicDrag;if(!d||e.pointerId!==d.pointer)return;
 d.x=e.clientX;d.y=e.clientY;
 if(d.active){e.preventDefault();markTopicDrop(d)}
 finishTopicDrag(true);
});
for(const event of ['pointercancel','lostpointercapture']){
 document.addEventListener(event,e=>{if(topicDrag&&e.pointerId===topicDrag.pointer)finishTopicDrag(false)});
}
document.addEventListener('keydown',e=>{
 if(topicDrag&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finishTopicDrag(false);return}
 const handle=e.target.closest('.ol-topic-grip');
 if(!handle||handle.disabled||topicDrag||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const row=handle.closest('.ol-topic-row'),list=$('ol-topics-order');
 if(!list||row?.parentElement!==list)return;
 e.preventDefault();
 const index=[...list.children].indexOf(row);
 const position=e.key==='Home'?0:e.key==='End'?list.children.length-1:index+(e.key==='ArrowUp'?-1:1);
 reorderTopic(row.dataset.topicId,position);
});
window.addEventListener('blur',()=>finishTopicDrag(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishTopicDrag(false)});
// END TOPIC REORDER
// BEGIN SUBJECT REORDER
function subjectList(owner=topic()){
 const map=owner.subjects,ids=normalizeTaskListOrder(owner.subjectOrder,map),seen=new Set(ids);
 return [...ids.map(id=>map[id]),...ordered(map).filter(t=>!seen.has(t.id))]
}
function reorderSubject(id,position){
 const ids=subjectList().map(l=>l.id),index=ids.indexOf(id);
 if(index<0||!Number.isInteger(position))return false;
 const to=Math.max(0,Math.min(ids.length-1,position));
 if(index===to)return false;
 const previous=topic().subjectOrder;
 ids.splice(index,1);ids.splice(to,0,id);
 topic().subjectOrder=ids;
 if(!persist()){topic().subjectOrder=previous;return false}
 const scroll=$('ol-sub-panel')?.closest('.ol-sub'),top=scroll?.scrollTop||0;
 paintSubjects();
 if(scroll)scroll.scrollTop=top;
 const row=[...($('ol-subjects-order')?.children||[])].find(r=>r.dataset.subjectId===id);
 const handle=row?.querySelector('.ol-subject-grip');
 handle?.focus({preventScroll:true});
 handle?.scrollIntoView({block:'nearest',inline:'nearest'});
 const live=$('ol-subject-order-announcement');
 if(live)live.textContent='Subject moved to position '+(to+1)+' of '+ids.length+'.';
 return true;
}
let subjectDrag=null;
function validSubjectDrag(d){
 return d&&d.list.isConnected&&d.row.parentElement===d.list&&$('ol-subjects-order')===d.list&&
   subjectList().map(l=>l.id).join('\u0000')===d.order;
}
function clearSubjectMarker(d){
 if(d.marker)d.marker.classList.remove('ol-subject-before','ol-subject-after');
 d.marker=null;
}
function markSubjectDrop(d){
 if(!validSubjectDrag(d))return;
 const rows=[...d.list.children],others=rows.filter(r=>r!==d.row);
 let position=others.findIndex(r=>{const box=r.getBoundingClientRect();return d.y<box.top+box.height/2});
 if(position<0)position=others.length;
 if(position===d.position&&d.marker?.isConnected)return;
 clearSubjectMarker(d);d.position=position;
 if(position===rows.indexOf(d.row))return;
 d.marker=others[position]||others.at(-1);
 if(d.marker)d.marker.classList.add(position<others.length?'ol-subject-before':'ol-subject-after');
}
function insideSubjectDrop(d){
 const box=d.list.getBoundingClientRect(),clip=d.scroll.getBoundingClientRect();
 return d.x>=box.left&&d.x<=box.right&&d.y>=Math.max(0,box.top-8,clip.top)&&d.y<=Math.min(window.innerHeight,box.bottom+8,clip.bottom);
}
function stepSubjectScroll(){
 const d=subjectDrag;if(!d||!d.active)return;
 if(!validSubjectDrag(d)){finishSubjectDrag(false);return}
 const box=d.scroll.getBoundingClientRect(),top=Math.max(0,box.top),bottom=Math.min(window.innerHeight,box.bottom),edge=Math.min(56,(bottom-top)/4);
 let delta=0;
 if(d.x>=box.left-12&&d.x<=box.right+12&&d.y>=top-12&&d.y<=bottom+12){
  if(d.y<top+edge)delta=-Math.min(16,Math.max(0,(top+edge-d.y)/3));
  else if(d.y>bottom-edge)delta=Math.min(16,Math.max(0,(d.y-bottom+edge)/3));
 }
 if(delta){const before=d.scroll.scrollTop;d.scroll.scrollTop+=delta;if(d.scroll.scrollTop!==before)markSubjectDrop(d)}
 d.frame=requestAnimationFrame(stepSubjectScroll);
}
function finishSubjectDrag(commit){
 const d=subjectDrag;if(!d)return;
 subjectDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 clearSubjectMarker(d);d.row.classList.remove('ol-subject-dragging');
 try{if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer)}catch{}
 if(commit&&d.active&&validSubjectDrag(d)&&insideSubjectDrop(d))reorderSubject(d.row.dataset.subjectId,d.position);
}
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('.ol-subject-grip');
 if(!handle||handle.disabled||e.button!==0||e.isPrimary===false||subjectDrag)return;
 const row=handle.closest('.ol-subject-row'),list=$('ol-subjects-order'),scroll=list?.closest('.ol-sub');
 if(!row||!list||!scroll||row.parentElement!==list||list.children.length<2)return;
 e.preventDefault();handle.focus({preventScroll:true});
 const index=[...list.children].indexOf(row);
 subjectDrag={handle,row,list,scroll,pointer:e.pointerId,startY:e.clientY,x:e.clientX,y:e.clientY,position:index,order:subjectList().map(l=>l.id).join('\u0000'),active:false,frame:0,marker:null};
 try{handle.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const d=subjectDrag;if(!d||e.pointerId!==d.pointer)return;
 if(!validSubjectDrag(d)){finishSubjectDrag(false);return}
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.abs(d.y-d.startY)<5)return;
  d.active=true;d.row.classList.add('ol-subject-dragging');d.frame=requestAnimationFrame(stepSubjectScroll);
 }
 e.preventDefault();markSubjectDrop(d);
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=subjectDrag;if(!d||e.pointerId!==d.pointer)return;
 d.x=e.clientX;d.y=e.clientY;
 if(d.active){e.preventDefault();markSubjectDrop(d)}
 finishSubjectDrag(true);
});
for(const event of ['pointercancel','lostpointercapture']){
 document.addEventListener(event,e=>{if(subjectDrag&&e.pointerId===subjectDrag.pointer)finishSubjectDrag(false)});
}
document.addEventListener('keydown',e=>{
 if(subjectDrag&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finishSubjectDrag(false);return}
 const handle=e.target.closest('.ol-subject-grip');
 if(!handle||handle.disabled||subjectDrag||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const row=handle.closest('.ol-subject-row'),list=$('ol-subjects-order');
 if(!list||row?.parentElement!==list)return;
 e.preventDefault();
 const index=[...list.children].indexOf(row);
 const position=e.key==='Home'?0:e.key==='End'?list.children.length-1:index+(e.key==='ArrowUp'?-1:1);
 reorderSubject(row.dataset.subjectId,position);
});
window.addEventListener('blur',()=>finishSubjectDrag(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishSubjectDrag(false)});
// END SUBJECT REORDER
function subjectMarkup(t){
 const items=subjectList(t);
 return items.map(x=>item(x,false,items.length<2)).join('')
}
function paintSubjects(){
 $('ol-subjects-order').innerHTML=subjectMarkup(topic())
}
const palette=['#2563b8','#12816b','#8650b1','#bf5826','#b1396b','#087a97','#687d23','#5659ba','#aa7520','#a83b3b'];
function topicColors(){
 const colors=new Map(),used=new Set();
 for(const t of ordered(topics()))if(validTaskTagColor(t.color)){colors.set(t.id,t.color);used.add(t.color.toLowerCase())}
 for(const t of ordered(topics()))if(!colors.has(t.id)){
  const color=palette.find(c=>!used.has(c))||palette[colors.size%palette.length];
  colors.set(t.id,color);used.add(color)
 }
 return colors
}
function item(d,isTopic,only=false,color=''){
 const picked=isTopic?tid===d.id:sid===d.id;
 const kind=isTopic?'topic':'subject';
 const grip=`<button type="button" class="plain ol-${kind}-grip" title="Drag to reorder or use ↑ / ↓" aria-label="Reorder ${esc(d.name)}" ${only?'disabled':''}>⠿</button>`;
 return `<div class="ol-item ${picked?'picked':''} ol-${kind}-row" data-${kind}-id="${esc(d.id)}"${isTopic?' style="--topic-color:'+color+'"':''}>${grip}${button(isTopic?'topic':'subject','<span>'+esc(d.name)+'</span>'+(isTopic?'<small>'+Object.keys(d.subjects).length+'</small>':''),d.name,d.id,'ol-name')}${button(isTopic?'editTopic':'editSubject','⋯','Edit '+d.name,d.id)}</div>`
}
function paintTopics(){
 finishTopicDrag(false);
 const items=topicList(),colors=topicColors();
 nav.innerHTML='<div class="ol-head">Topics'+button('newTopic','＋','Add topic')+'</div><div id="ol-topics-order">'+items.map(x=>item(x,true,items.length<2,colors.get(x.id))).join('')+'</div><div class="tracker-order-announcement" id="ol-topic-order-announcement" role="status"></div>';
}
let branchDrag=null;
function cancelBranch(){
 const d=branchDrag;if(!d)return;
 branchDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 d.source.classList.remove('ol-moving');
 d.target?.classList.remove('ol-drop-parent');
 if(d.grip.hasPointerCapture(d.pointer))d.grip.releasePointerCapture(d.pointer)
}
function aimBranch(d){
 const hit=document.elementFromPoint(d.x,d.y)?.closest('.ol-row');
 const target=hit&&page.contains(hit)&&!d.blocked.has(hit.dataset.node)?hit:null;
 if(target===d.target)return;
 d.target?.classList.remove('ol-drop-parent');
 d.target=target;target?.classList.add('ol-drop-parent')
}
function scrollBranch(){
 const d=branchDrag;if(!d)return;
 d.frame=0;
 const step=d.y<48?-10:d.y>window.innerHeight-48?10:0;
 if(!step)return;
 const before=window.scrollY;
 window.scrollBy(0,step);
 if(before!==window.scrollY){aimBranch(d);d.frame=requestAnimationFrame(scrollBranch)}
}
page.addEventListener('pointerdown',e=>{
 const grip=e.target.closest('.ol-branch-grip');
 if(!grip||branchDrag||query.trim()||e.button!==0||e.isPrimary===false)return;
 const source=grip.closest('.ol-row'),rows=doc().rows;
 const i=rows.findIndex(r=>r.id===source.dataset.node);
 if(i<0)return;
 e.preventDefault();
 grip.setPointerCapture(e.pointerId);
 branchDrag={source,grip,rows,pointer:e.pointerId,x:e.clientX,y:e.clientY,
  blocked:new Set(rows.slice(i,end(rows,i)).map(r=>r.id))}
});
document.addEventListener('pointermove',e=>{
 const d=branchDrag;if(!d||d.pointer!==e.pointerId)return;
 if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
 d.moving=true;d.source.classList.add('ol-moving');
 d.x=e.clientX;d.y=e.clientY;aimBranch(d);
 if(!d.frame)d.frame=requestAnimationFrame(scrollBranch)
});
document.addEventListener('pointerup',e=>{
 const d=branchDrag;if(!d||d.pointer!==e.pointerId)return;
 d.x=e.clientX;d.y=e.clientY;aimBranch(d);cancelBranch();
 const owner=doc(),rows=d.rows;
 if(!d.moving||!d.target||owner?.rows!==rows||query.trim())return;
 const id=d.source.dataset.node,parent=d.target.dataset.node;
 const i=rows.findIndex(r=>r.id===id),k=rows.findIndex(r=>r.id===parent);
 if(i<0||k<0)return;
 const j=end(rows,i);
 if(k>=i&&k<j)return;
 const delta=rows[k].depth+1-rows[i].depth;
 const moved=rows.slice(i,j).map(r=>({...r,depth:r.depth+delta}));
 const rest=rows.slice();rest.splice(i,j-i);
 const p=rest.findIndex(r=>r.id===parent);
 rest[p]={...rest[p],fold:false};
 const pos=end(rest,p);
 owner.rows=rest.slice(0,pos).concat(moved,rest.slice(pos));
 if(!store()){owner.rows=rows;return}
 active=id;draw();
 page.querySelector('.ol-row.current')?.scrollIntoView({block:'nearest'})
});
for(const event of ['pointercancel','lostpointercapture']){
 document.addEventListener(event,e=>{if(branchDrag?.pointer===e.pointerId)cancelBranch()})
}
window.addEventListener('blur',cancelBranch);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBranch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelBranch()});
function paint(){
 cancelBranch();
 if(!visible)return;
 finishSubjectDrag(false);previous=state;
 if(!topic()){tid=topicList()[0]?.id||'';sid=''}
 const t=topic();if(!t?.subjects[sid])sid=t?subjectList(t)[0]?.id||'':'';
 const d=doc();
 paintTopics();
 const menu='<button class="plain mobile-menu" data-act="menu" aria-label="Topics and sections">☰</button><button class="plain desktop-collapse" data-act="collapse-sidebar" aria-label="Toggle sidebar">☰</button>'+cloudBadgeMarkup();
 if(!t){page.innerHTML='<div class="ol-top">'+menu+'<h1>Outliner</h1></div><div class="ol-empty"><h2>Start with a topic</h2>'+button('newTopic','＋ New topic','Add topic','','primary')+'</div>';return}

 page.innerHTML=`<div class="ol-layout ${drawer?'browsing':''}">
 <aside class="ol-sub" id="ol-sub-panel"><div class="ol-head">Subjects ${button('newSubject','＋','Add subject')}${button('drawer','×','Close subjects','','ol-phone')}</div>
 <div id="ol-subjects-order">${subjectMarkup(t)}</div><div id="ol-subject-order-announcement" class="tracker-order-announcement" role="status"></div></aside>
 <div class="ol-doc"><div class="ol-top">${menu}${button('drawer','Subjects','Show subjects','','ol-phone')}${button('search','Search all','Search all outlines','','ol-global')}<span class="ol-spacer"></span><small id="ol-save">${saved?'Saved locally':'Save failed'}</small>${button('export','Export ↓','Export outlines')}</div>
 <div class="ol-paper"><div class="ol-crumb">${esc(t.name)}</div>
 ${!sid?'<div class="ol-empty">'+button('newSubject','＋ New subject','Add subject','','primary')+'</div></div>':`
 <div class="ol-title"><h1>${esc(d.name)}</h1>${button(sid?'editSubject':'editTopic','⋯','Edit subject',d.id)}</div>
 <div class="ol-tools"><input type="search" id="ol-find" aria-label="Search this outline" placeholder="Find in outline" value="${esc(query)}">${button('expand','Expand all','Expand all branches')}${button('collapse','Fold all','Fold all branches')}</div>
 <div id="ol-rows"></div>${button('add','＋ Add bullet','Add a top-level bullet','','ol-add')}
 </div><div class="ol-bar" role="toolbar" aria-label="Bullet actions">${[['insert','＋','New bullet'],['outdent','⇤','Outdent'],['indent','⇥','Indent'],['up','↑','Move up'],['down','↓','Move down'],['done','✓','Toggle complete'],['note','✎','Edit note'],['delete','×','Delete branch']].map(a=>button(...a)).join('')}</div>`}</div></div>`;
 if(sid)draw()
}
function draw(){
 cancelBranch();
 const rows=doc().rows,q=query.trim().toLowerCase(),matches=new Set(),parents=[];
 if(q)rows.forEach((r,i)=>{parents.length=r.depth;if((r.text+' '+r.note).toLowerCase().includes(q)){matches.add(i);parents.forEach(p=>matches.add(p))}parents.push(i)});
 let html='',hide=Infinity,first='',found=false;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],branch=rows[i+1]?.depth>r.depth;
  if(q?!matches.has(i):r.depth>hide)continue;
  hide=r.fold&&branch?r.depth:Infinity;first ||= r.id;if(r.id===active)found=true;
  html+=`<div class="ol-row ${r.done?'checked':''} ${active===r.id?'current':''}" data-node="${r.id}" style="--depth:${r.depth}">
  <button type="button" class="plain ol-branch-grip" title="${q?'Clear search to move bullets':'Drag onto another bullet to nest this branch'}" aria-label="Drag branch to nest under another bullet" ${q?'disabled':''}>⠿</button>
  ${branch?button('fold',r.fold&&!q?'▸':'▾',r.fold?'Expand':'Collapse',r.id,'ol-fold'):'<span></span>'}
  ${button('done',r.done?'✓':'●',r.done?'Mark unfinished':'Mark complete',r.id,'ol-dot')}
  <div><textarea rows="1" aria-label="Bullet ${i+1}" data-field="text" placeholder="Write an idea…">${esc(r.text)}</textarea>
  ${r.note||noteId===r.id?'<textarea rows="1" aria-label="Bullet note" data-field="note" placeholder="Add a note…">'+esc(r.note)+'</textarea>':''}</div></div>`
 }
 $('ol-rows').innerHTML=html||(q?'<p class="muted">No matching bullets</p>':'');
 resize();if(!found)active=first;highlight()
}
function fit(el){el.style.height='auto';el.style.height=el.scrollHeight+2+'px'}
function resize(){page.querySelectorAll('textarea[data-field]').forEach(fit)}
function highlight(){
 const rows=doc()?.rows||[],i=rows.findIndex(r=>r.id===active);
 page.querySelectorAll('.ol-row').forEach(el=>el.classList.toggle('current',el.dataset.node===active));
 page.querySelectorAll('.ol-bar button').forEach(b=>{
  const op=b.dataset.ol;b.disabled=!!query.trim()||i<0&&op!=='insert'||i>=0&&((op==='indent'||op==='up')&&sibling(rows,i)<0||op==='outdent'&&!rows[i].depth||op==='down'&&rows[end(rows,i)]?.depth!==rows[i].depth)
 })
}
function focus(id,field='text',pos){
 const el=page.querySelector('[data-node="'+id+'"] [data-field="'+field+'"]');if(!el)return;
 el.focus({preventScroll:true});let at=pos??el.value.length;el.setSelectionRange(at,at);el.scrollIntoView({block:'nearest'})
}
function change(op,id=active,split){
 const rows=doc().rows,i=rows.findIndex(r=>r.id===id),r=rows[i];
 if(op==='add'||(!r&&op==='insert')){
  query='';$('ol-find').value='';let n=row();rows.push(n);active=n.id
 }else if(!r)return;
 else{
  active=id;
  if(op==='fold'){if(query.trim()){query='';$('ol-find').value='';r.fold=true}else r.fold=!r.fold}
  else if(op==='done')r.done=!r.done;
  else if(op==='note'){noteId=id;draw();focus(id,'note');return}
  else if(op==='delete'){
   let j=end(rows,i);if((r.text||r.note||j>i+1)&&!confirm('Delete this bullet and its nested items?'))return;
   rows.splice(i,j-i);active=(rows[i-1]||rows[i])?.id||''
  }else if(op==='insert'){
   let child=rows[i+1]?.depth>r.depth&&!r.fold;
   let n=row(r.depth+(child?1:0),split?r.text.slice(split[1]):'');
   if(split)r.text=r.text.slice(0,split[0]);
   rows.splice(child?i+1:end(rows,i),0,n);active=n.id
  }else if(!shiftBranch(rows,i,op))return
 }
 store();draw();if(op!=='fold'&&op!=='done')focus(active,'text',split?0:undefined)
}
function moveSubjectDialog(sourceId,id){
 const source=topics()[sourceId],subject=source?.subjects[id];
 const destinations=topicList().filter(t=>t.id!==sourceId);
 if(!subject||!destinations.length)return;
 openDialog(dialog,head('Move to Topic')+`<form class="modalbody" id="ol-move-form"><p class="fieldhelp" style="margin:0 0 14px">Move <b>${esc(subject.name)}</b> from ${esc(source.name)}. All bullets, nested items, notes and completion marks will move with it.</p><label for="ol-move-destination">Destination topic</label><select id="ol-move-destination" required><option value="">Choose a topic…</option>${destinations.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select><div class="footer"><button type="button" id="ol-move-back">Back</button><button type="submit" class="primary">Move subject</button></div></form>`);
 $('ol-move-destination').focus();
 $('ol-move-back').onclick=()=>manage('editSubject',id);
 $('ol-move-form').onsubmit=e=>{
  e.preventDefault();
  const destinationId=$('ol-move-destination').value,destination=topics()[destinationId];
  if(!destination||destination===source||topics()[sourceId]!==source||source.subjects[id]!==subject)return;
  if(Object.hasOwn(destination.subjects,id)){notify('This topic already contains a subject with the same ID. Nothing moved.',true);return}
  const sourceOrder=source.subjectOrder,destinationOrder=destination.subjectOrder;
  const nextSource=subjectList(source).map(x=>x.id).filter(x=>x!==id);
  const nextDestination=subjectList(destination).map(x=>x.id).concat(id);
  delete source.subjects[id];destination.subjects[id]=subject;
  source.subjectOrder=nextSource;destination.subjectOrder=nextDestination;
  if(!store()){
   delete destination.subjects[id];source.subjects[id]=subject;
   if(sourceOrder===undefined)delete source.subjectOrder;else source.subjectOrder=sourceOrder;
   if(destinationOrder===undefined)delete destination.subjectOrder;else destination.subjectOrder=destinationOrder;
   return;
  }
  dialog.close();select(destinationId,id);notify('Subject moved to '+destination.name+'.');
 };
}
function manage(op,id){
 const isTopic=op.endsWith('Topic'),kind=isTopic?'topic':'subject',map=isTopic?topics():topic().subjects,old=map[id];
 const colors=isTopic?topicColors():new Map();
 const color=colors.get(id)||palette.find(c=>![...colors.values()].includes(c))||palette[colors.size%palette.length];
 openDialog(dialog,head((old?'Edit ':'New ')+kind)+`<form class="modalbody" id="ol-form"><label for="ol-name">Name</label><input required maxlength="200" id="ol-name" value="${esc(old?.name||'')}">${isTopic?`<label for="ol-color" style="margin-top:14px">Topic color</label><input id="ol-color" type="color" style="height:42px;padding:4px" value="${color}">`:''}<div class="footer">${old&&!isTopic&&topicList().length>1?'<button type="button" id="ol-move">Move to Topic…</button>':''}${old?'<button type="button" class="danger" id="ol-remove">Delete</button>':''}<button class="primary">Save</button></div></form>`);
 const field=$('ol-name');field.focus();field.select();
 if(old&&!isTopic&&topicList().length>1)$('ol-move').onclick=()=>moveSubjectDialog(tid,id);
 $('ol-form').onsubmit=e=>{e.preventDefault();let name=field.value.trim();if(!name)return;
  if(isTopic)for(const [k,c] of colors)map[k].color=c;
  let d=old||makeDoc(name);d.name=name;
  if(isTopic)d.color=validTaskTagColor($('ol-color').value)?$('ol-color').value:color;
  if(isTopic&&!old)d.subjects=Object.create(null);map[d.id]=d;
  store();dialog.close();select(isTopic?d.id:tid,isTopic?(d.id===tid?sid:''):d.id)
 };
 if(old)$('ol-remove').onclick=()=>{
  if(!confirm('Delete “'+old.name+'” and '+(isTopic?'all its subjects and outlines':'its entire outline')+'? This cannot be undone.'))return;
  if(isTopic)for(const [k,c] of colors)map[k].color=c;
  delete map[id];if(!isTopic&&topic().subjectOrder)topic().subjectOrder=topic().subjectOrder.filter(k=>k!==id);if(isTopic)state.topicOrder=(state.topicOrder||[]).filter(x=>x!==id);store();dialog.close();select(tid===id?'':tid,sid===id?'':sid)
 }
}
function searchDialog(){
 openDialog(dialog,head('Search all outlines')+`<div class="modalbody"><input id="ol-search" type="search" placeholder="Topics, subjects, bullets and notes" aria-label="Search all outlines"><div id="ol-count" class="muted tiny" role="status"></div><div id="ol-hits"></div></div>`);
 const input=$('ol-search'),box=$('ol-hits');
 let hits=[];
 function search(){
  const q=input.value.trim().toLowerCase();hits=[];
  const has=v=>v.toLowerCase().includes(q);
  if(q)for(const t of topicList()){
   if(has(t.name))hits.push({t,path:'Topic',text:t.name});
   for(const d of subjectList(t)){
    if(has(d.name))hits.push({t,d,path:t.name,text:d.name});
    for(const r of d.rows){
     const note=!has(r.text)&&has(r.note);
     if(note||has(r.text))hits.push({t,d,r,note,path:t.name+' / '+d.name+(note?' / Note':''),text:note?r.note:r.text})
    }
   }
  }
  $('ol-count').textContent=q?(hits.length?hits.length+' result'+(hits.length===1?'':'s'):'No matches'):'';
  box.innerHTML=hits.map((h,i)=>{
   const at=h.text.toLowerCase().indexOf(q),start=Math.max(0,at-45),last=at+q.length;
   return `<button class="plain ol-hit" data-hit="${i}"><small>${esc(h.path)}</small><span>${start?'…':''}${esc(h.text.slice(start,at))}<mark>${esc(h.text.slice(at,last))}</mark>${esc(h.text.slice(last,last+85))}${h.text.length>last+85?'…':''}</span></button>`
  }).join('');
  box.scrollTop=0
 }
 function openHit(h){
  if(!h)return;
  dialog.close();select(h.t.id,h.d?.id||'');
  if(!h.r)return;
  const rows=doc().rows;let level=h.r.depth,changed=false;
  for(let i=rows.indexOf(h.r)-1;i>=0&&level;i--)if(rows[i].depth<level){changed ||= rows[i].fold;rows[i].fold=false;level=rows[i].depth}
  if(changed)store();active=h.r.id;draw();focus(active,h.note?'note':'text',0)
 }
 input.oninput=search;
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();openHit(hits[0])}};
 box.onclick=e=>{const b=e.target.closest('[data-hit]');if(b)openHit(hits[Number(b.dataset.hit)])};
 input.focus()
}
function exportDialog(){
 openDialog(dialog,head('Export outlines')+`<form class="modalbody" id="ol-export"><label for="ol-scope">Include</label><select id="ol-scope">${sid?'<option value="subject">Current subject with topic name</option>':''}<option value="topic">This topic and all subjects</option><option value="all">All topics and subjects</option></select><label for="ol-format">Format</label><select id="ol-format"><option value="md">Markdown</option><option value="txt">Plain text</option><option value="opml">OPML</option></select><div class="footer"><button class="primary">Download</button></div></form>`);
 $('ol-export').onsubmit=e=>{e.preventDefault();let scope=$('ol-scope').value,fmt=$('ol-format').value;
  const list=scope==='all'?topicList():scope==='topic'?[topic()]:[{...topic(),rows:[],subjects:{[sid]:doc()}}];
  const name=(scope==='all'?'Outliner':scope==='topic'?topic().name:topic().name+' - '+doc().name).replace(/[\\/:*?"<>|]/g,'-').slice(0,120);
  download(name+'-'+today()+'.'+fmt,exportBody(list,fmt),fmt==='opml'?'text/x-opml;charset=utf-8':'text/plain;charset=utf-8');dialog.close()
 }
}
document.addEventListener('keydown',e=>{
 if(visible&&!dialog.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchDialog()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ol]');if(!b||!visible)return;let {ol:op,key:id}=b.dataset;
 if(op==='topic')select(id);
 else if(op==='subject')select(tid,id);
 else if(op==='search')searchDialog();
 else if(op==='drawer'){drawer=!drawer;page.querySelector('.ol-layout').classList.toggle('browsing',drawer);resize();page.scrollIntoView({block:'start'})}
 else if(['newTopic','editTopic','newSubject','editSubject'].includes(op))manage(op,id);
 else if(op==='export')exportDialog();
 else if(op==='expand'||op==='collapse'){doc().rows.forEach(r=>r.fold=op==='collapse');store();draw()}
 else change(op,id||active)
});
page.addEventListener('focusin',e=>{if(e.target.dataset.field){active=e.target.closest('.ol-row').dataset.node;highlight()}});
page.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='ol-find'){query=el.value;draw();return}
 if(!el.dataset.field)return;
 const r=doc().rows.find(x=>x.id===el.closest('.ol-row').dataset.node);r[el.dataset.field]=el.value;fit(el);store()
});
page.addEventListener('keydown',e=>{
 const el=e.target;if(!el.dataset.field||e.isComposing||query.trim())return;
 const rows=doc().rows,i=rows.findIndex(r=>r.id===active),r=rows[i];if(!r)return;
 let op='';
 if(e.key==='Tab')op=e.shiftKey?'outdent':'indent';
 else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))op='done';
 else if(e.altKey&&e.key==='ArrowUp')op='up';
 else if(e.altKey&&e.key==='ArrowDown')op='down';
 else if(el.dataset.field==='text'&&e.key==='Enter'&&!e.shiftKey)op='insert';
 else if(el.dataset.field==='text'&&e.key==='Backspace'&&!r.text&&!r.note&&end(rows,i)===i+1)op=r.depth?'outdent':'delete';
 if(op){e.preventDefault();let pos=el.selectionStart;change(op,active,op==='insert'?[pos,el.selectionEnd]:null);if(op==='done')focus(active,el.dataset.field,pos)}
});
window.addEventListener('resize',()=>{if(visible)resize()});
let lastWidth=0;
if(window.ResizeObserver)new ResizeObserver(entries=>{
 const w=entries[0].contentRect.width;
 if(visible&&lastWidth!==w){lastWidth=w;resize()}
}).observe(page);
window.lifeOutline={
 capture:()=>({tid,sid,active,query,noteId,drawer}),
 restore(o){
  if(!o||!Object.hasOwn(topics(),o.tid))return;
  tid=o.tid;sid=Object.hasOwn(topic().subjects,o.sid)?o.sid:'';
  if(sid){
   active=doc().rows.some(r=>r.id===o.active)?o.active:'';
   query=typeof o.query==='string'?o.query:'';
   noteId=doc().rows.some(r=>r.id===o.noteId)?o.noteId:''
  }
  drawer=!!o.drawer
 },
 show(on){
 if(!on){cancelBranch();finishTopicDrag(false);finishSubjectDrag(false)}nav.hidden=page.hidden=!on;$('mode-outline').classList.toggle('selected',on);
 let refresh=!visible||state!==previous;visible=on;
 if(on&&refresh){
  const el=document.activeElement,field=el?.dataset?.field,pos=field?el.selectionStart:0,id=active;
  paint();if(field&&id)focus(id,field,pos)
 }
}};
})();
