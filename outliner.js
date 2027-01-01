'use strict';
(()=>{
const nav=$('outline-nav'),page=$('outline-page'),dialog=$('editor');
let tid='',sid='',active='',drawer=false,visible=false,previous=null,query='',noteId='',saved=true,subjectView='outline',mapZoom=100,mapStyle='boxed';
let branchClipboard=null; // In-app clipboard, survives switching subjects; never deletes until a successful paste.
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
 cancelBranch();stopMapPan();disconnectMapObserver();
 if(!visible)return;
 finishSubjectDrag(false);previous=state;
 if(!topic()){tid=topicList()[0]?.id||'';sid=''}
 const t=topic();if(!t?.subjects[sid])sid=t?subjectList(t)[0]?.id||'':'';
 const d=doc();
 paintTopics();
 const menu='<button class="plain mobile-menu" data-act="menu" aria-label="Topics and sections">☰</button><button class="plain desktop-collapse" data-act="collapse-sidebar" aria-label="Toggle sidebar">☰</button>'+cloudBadgeMarkup();
 if(!t){page.innerHTML='<div class="ol-top">'+menu+'<h1>Outliner</h1></div><div class="ol-empty"><h2>Start with a topic</h2>'+button('newTopic','＋ New topic','Add topic','','primary')+' '+button('importMarkdown','Import Markdown','Import an XMind Markdown outline','','primary')+'</div>';return}

 page.innerHTML=`<div class="ol-layout ${drawer?'browsing':''} ${subjectView==='map'&&sid?'ol-map-layout':''}">
 <aside class="ol-sub" id="ol-sub-panel"><div class="ol-head">Subjects ${button('newSubject','＋','Add subject')}${button('drawer','×','Close subjects','','ol-phone')}</div>
 <div id="ol-subjects-order">${subjectMarkup(t)}</div><div id="ol-subject-order-announcement" class="tracker-order-announcement" role="status"></div></aside>
 <div class="ol-doc"><div class="ol-top">${menu}${button('drawer','Subjects','Show subjects','','ol-phone')}${button('search','Search all','Search all outlines','','ol-global')}<span class="ol-spacer"></span><small id="ol-save">${saved?'Saved locally':'Save failed'}</small>${button('importMarkdown','Import ↑','Import XMind Markdown outline')}${button('export','Export ↓','Export outlines')}</div>
 <div class="ol-paper ${subjectView==='map'&&sid?'ol-map-paper':''}">
 ${!sid?'<div class="ol-crumb">'+esc(t.name)+'</div><div class="ol-empty">'+button('newSubject','＋ New subject','Add subject','','primary')+'</div></div>':`
 <div class="ol-title"><h1 class="ol-subject-heading"><span class="ol-topic-name">${esc(t.name)}</span><span class="ol-path-separator" aria-hidden="true"> › </span><span class="ol-subject-name">${esc(d.name)}</span></h1>${button(sid?'editSubject':'editTopic','⋯','Edit subject',d.id)}</div>
 <div class="ol-tools ol-compact-toolbar">
 <div class="ol-control-left"><div class="ol-view-switch" role="group" aria-label="Subject view"><button type="button" data-ol="viewOutline" aria-pressed="${subjectView==='outline'}">Outline</button><button type="button" data-ol="viewMap" aria-pressed="${subjectView==='map'}">Mind Map</button></div>
 ${subjectView==='map'?`<div class="mm-toolbar" role="toolbar" aria-label="Mind map tools"><div class="mm-zoom-group">${button('mmZoomOut','−','Zoom out')}${button('mmReset','<span id="mm-percent">'+mapZoom+'%</span>','Reset zoom to 100%')}${button('mmZoomIn','+','Zoom in')}${button('mmFit','Fit','Fit map to view')}</div><div class="ol-view-switch mm-style-switch" role="group" aria-label="Mind map style"><button type="button" data-ol="mmBoxed" aria-pressed="${mapStyle==='boxed'}">Boxed</button><button type="button" data-ol="mmLined" aria-pressed="${mapStyle==='lined'}">Lined</button></div>${button('mmCenter','Center','Center on subject')}${button('mmAdd','＋ Node','Add a top-level node','','mm-add')}${branchClipboard?button('mmPasteRoot','Paste at root','Paste the clipboard branch as a top-level node'):''}${branchClipboard?button('mmClearClipboard','×','Clear branch clipboard','','mm-clipboard-clear'):''}</div>`:''}</div>
 <div class="ol-control-right"><input type="search" id="ol-find" aria-label="Search this outline" placeholder="${subjectView==='map'?'Find in mind map':'Find in outline'}" value="${esc(query)}">${button('expand','Expand all','Expand all branches')}${button('collapse','Fold all','Fold all branches')}</div></div>
 ${subjectView==='map'?`<div id="mm-viewport" tabindex="0" aria-label="Mind map. Hold the right mouse button and drag to pan, or scroll to explore." title="Hold the right mouse button and drag to move the mind map"><div id="mm-pan-stage"><div id="mm-canvas"></div></div></div>`:`<div id="ol-rows"></div>${button('add','＋ Add bullet','Add a top-level bullet','','ol-add')}`}
 </div>${subjectView==='outline'?`<div class="ol-bar" role="toolbar" aria-label="Bullet actions">${[['insert','＋','New bullet'],['outdent','⇤','Outdent'],['indent','⇥','Indent'],['up','↑','Move up'],['down','↓','Move down'],['done','✓','Toggle complete'],['note','✎','Edit note'],['delete','×','Delete branch']].map(a=>button(...a)).join('')}</div>`:''}`}</div></div>`;
 if(sid){
  draw();
  if(subjectView==='map')centerMapRoot()
 }
}
// BEGIN MIND MAP: one lightweight view of the existing outline rows.
function mapRows(rows,q){
 const result=[],matches=new Set(),parents=[];
 if(q)rows.forEach((r,i)=>{parents.length=r.depth;if((r.text+' '+r.note).toLowerCase().includes(q)){matches.add(i);parents.forEach(p=>matches.add(p))}parents.push(i)});
 let hide=Infinity;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],branch=rows[i+1]?.depth>r.depth;
  if(q?!matches.has(i):r.depth>hide)continue;
  hide=r.fold&&branch?r.depth:Infinity;
  result.push({r,branch,hit:!!q&&(r.text+' '+r.note).toLowerCase().includes(q)})
 }
 return result
}
// Website addresses are a presentation feature, not a new stored node type.
function websiteLinks(text){
 const value=String(text||''),pattern=/(?:https?:\/\/|www\.)[^\s<>"'`]+/gi,links=[];
 for(const match of value.matchAll(pattern)){
  const start=match.index;
  if(start>0&&/[\w@]/.test(value[start-1]))continue;
  let raw=match[0];
  // Remove prose punctuation and unmatched closing brackets, but preserve
  // balanced parentheses (e.g. Wikipedia articles) and all URL query data.
  let previous;
  do{
   previous=raw;raw=raw.replace(/[.,;:!?]+$/,'');
   for(const [open,close] of [['(',')'],['[',']'],['{','}']]){
    if(raw.endsWith(close)&&raw.split(close).length>raw.split(open).length)raw=raw.slice(0,-1)
   }
  }while(raw!==previous);
  try{
   const url=new URL(/^www\./i.test(raw)?'https://'+raw:raw);
   if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)continue;
   links.push({start,end:start+raw.length,raw,href:url.href,host:url.hostname})
  }catch{}
 }
 return links
}
function websiteAnchor(link,content,cls='ol-website-link'){
 return `<a class="${cls}" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer" title="${esc('Open '+link.raw+' in a new tab')}" aria-label="${esc('Open '+link.raw+' in a new tab')}">${content}<span class="ol-link-icon" aria-hidden="true">↗</span></a>`
}
function websiteChips(links){
 return links.map(link=>websiteAnchor(link,esc(link.raw),'ol-website-link ol-web-chip')).join('')
}
function outlineWebsiteLinks(r){
 const links=[...websiteLinks(r.text),...websiteLinks(r.note)],seen=new Set();
 return websiteChips(links.filter(l=>!seen.has(l.href)&&(seen.add(l.href),true)))
}
function mapLabel(r){
 const links=websiteLinks(r.text),notes=websiteLinks(r.note).filter(link=>!links.some(l=>l.href===link.href));
 const note=r.note?'<small class="mm-note">✎ Note</small>':'';
 if(!links.length&&!notes.length)return `<button type="button" class="plain mm-label" data-ol="mmEdit" data-key="${esc(r.id)}" title="Edit node and note"><span>${esc(r.text||'Untitled node')}</span>${note}</button>`;
 let label='';
 if(links.length===1)label=websiteAnchor(links[0],esc(r.text||links[0].raw),'ol-website-link mm-web-primary');
 else if(links.length>1){
  let at=0;
  for(const link of links){label+=esc(r.text.slice(at,link.start))+websiteAnchor(link,esc(link.raw));at=link.end}
  label+=esc(r.text.slice(at))
 }else label=esc(r.text||'Untitled node');
 return `<div class="mm-label mm-link-label">${label}${note}${notes.length?'<div class="ol-web-links mm-note-links">'+websiteChips(notes)+'</div>':''}</div>${button('mmEdit','✎','Edit linked node and note',r.id,'mm-edit-link')}`
}
function mapNode({r,branch,hit,count=0},q,side='',parent=''){
 const folded=r.fold&&!q;
 return `<div class="mm-node ${r.done?'mm-checked':''} ${hit?'mm-hit':''} ${r.id===active?'mm-active':''}" data-node="${esc(r.id)}"${side?' data-mm-side="'+side+'" data-mm-parent="'+esc(parent)+'"':''}>
 <button type="button" class="plain mm-check" data-ol="mmDone" data-key="${esc(r.id)}" aria-label="${r.done?'Mark incomplete':'Mark complete'}" aria-pressed="${r.done}">${r.done?'✓':'○'}</button>
 ${mapLabel(r)}
 ${branch?`<button type="button" class="plain mm-fold" data-ol="mmFold" data-key="${esc(r.id)}" aria-label="${folded?'Expand branch':'Fold branch'}" aria-expanded="${!folded}" ${q?'disabled title="Clear search to fold branches"':''}>${folded?(side?count:'+'):'−'}</button>`:''}</div>`
}
function mapMarkup(d,q){
 const entries=mapRows(d.rows,q),colors=palette;
 let html='<div class="mm-tree"><div class="mm-root">'+esc(d.name)+'</div>';
 if(!entries.length)return html+'<div class="mm-empty">'+(q?'No matching nodes':'Add a node to start your mind map.')+'</div></div>';
 html+='<ul class="mm-children mm-first">';let branchIndex=0;
 // Preorder traversal; close nested lists when the next visible row ascends.
 for(let i=0;i<entries.length;i++){
  const entry=entries[i],depth=entry.r.depth,next=entries[i+1]?.r.depth??-1;
  html+='<li class="mm-branch"'+(depth===0?' style="--branch-color:'+colors[branchIndex++%colors.length]+'"':'')+'>'+mapNode(entry,q);
  if(next>depth)html+='<ul class="mm-children">';
  else{html+='</li>';for(let j=depth;j>Math.max(next,0);j--)html+='</ul></li>'}
 }
 return html+'</ul></div>'
}
// Lined style: a two-sided tree retaining the same row IDs and controls.
function linedMarkup(d,q){
 const entries=mapRows(d.rows,q);
 if(!entries.length)return '<div class="mm-tree mm-lined-tree"><div class="mm-root">'+esc(d.name)+'</div><div class="mm-empty">'+(q?'No matching nodes':'Add a node to start your mind map.')+'</div></div>';
 const roots=d.rows.filter(r=>r.depth===0),rightRoots=new Set(roots.slice(0,Math.ceil(roots.length/2)).map(r=>r.id));
 const counts=new Map(),stack=[];
 for(let i=0;i<=d.rows.length;i++){
  while(stack.length&&(i===d.rows.length||d.rows[stack.at(-1)].depth>=d.rows[i].depth)){
   const j=stack.pop();counts.set(d.rows[j].id,i-j-1)
  }
  if(i<d.rows.length)stack.push(i)
 }
 const groups={left:[],right:[]};let side='right',parents=[];
 for(const entry of entries){
  const depth=entry.r.depth;
  if(!depth)side=rightRoots.has(entry.r.id)?'right':'left';
  const parent=depth?parents[depth-1]:'';
  parents.length=depth;parents.push(entry.r.id);
  groups[side].push({...entry,count:counts.get(entry.r.id)||0,parent})
 }
 function sideMarkup(side){
  const list=groups[side];if(!list.length)return '';
  let html='<ul class="mm-children mm-side mm-'+side+'">';
  for(let i=0;i<list.length;i++){
   const e=list[i],depth=e.r.depth,next=list[i+1]?.r.depth??-1;
   html+='<li class="mm-branch" data-depth="'+depth+'">'+mapNode(e,q,side,e.parent);
   if(next>depth)html+='<ul class="mm-children">';
   else{html+='</li>';for(let j=depth;j>Math.max(next,0);j--)html+='</ul></li>'}
  }
  return html+'</ul>'
 }
 return '<div class="mm-tree mm-lined-tree"><svg class="mm-links" aria-hidden="true" focusable="false"></svg>'+sideMarkup('left')+'<div class="mm-root">'+esc(d.name)+'</div>'+sideMarkup('right')+'</div>'
}
let mapObserver=null;
function disconnectMapObserver(){mapObserver?.disconnect();mapObserver=null}
function drawLinedConnectors(){
 if(subjectView!=='map'||mapStyle!=='lined')return;
 const tree=page.querySelector('.mm-lined-tree'),svg=tree?.querySelector('.mm-links'),root=tree?.querySelector('.mm-root');
 if(!svg||!root)return;
 const rect=tree.getBoundingClientRect(),w=tree.offsetWidth,h=tree.offsetHeight;
 if(!rect.width||!rect.height||!w||!h)return;
 const sx=rect.width/w,sy=rect.height/h,point=(x,y)=>[(x-rect.left)/sx,(y-rect.top)/sy];
 const nodes=[...tree.querySelectorAll('.mm-node[data-mm-side]')],lookup=new Map(nodes.map(n=>[n.dataset.node,n]));
 const paths=[];
 for(const node of nodes){
  const parent=node.dataset.mmParent?lookup.get(node.dataset.mmParent):root;
  if(!parent)continue;
  const left=node.dataset.mmSide==='left',p=parent.getBoundingClientRect(),n=node.getBoundingClientRect(),isRoot=parent===root;
  const [x1,y1]=point(left?p.left:p.right,isRoot?p.top+p.height/2:p.bottom-1);
  const [x2,y2]=point(left?n.right:n.left,n.bottom-1);
  const middle=x1+(x2-x1)*.5;
  paths.push('<path d="M '+x1+' '+y1+' C '+middle+' '+y1+' '+middle+' '+y2+' '+x2+' '+y2+'" stroke-width="'+(isRoot?4:1.7)+'"/>')
 }
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.innerHTML=paths.join('')
}
function centerMapOn(element){
 const viewport=$('mm-viewport');
 if(!element?.getBoundingClientRect||!viewport?.getBoundingClientRect)return;
 const r=element.getBoundingClientRect(),v=viewport.getBoundingClientRect();
 viewport.scrollLeft+=(r.left+r.width/2)-(v.left+v.width/2);
 viewport.scrollTop+=(r.top+r.height/2)-(v.top+v.height/2)
}
function centerMapRoot(){centerMapOn(page.querySelector('.mm-root'))}
function setMapStyle(style){
 if(style===mapStyle)return;
 mapStyle=style;stopMapPan();drawMap();centerMapRoot();
 for(const b of page.querySelectorAll('.mm-style-switch button'))b.setAttribute('aria-pressed',String(b.dataset.ol===(style==='lined'?'mmLined':'mmBoxed')))
}
// Right mouse button drags the scroll surface. Native wheel/touch/keyboard scrolling stays available.
let mapPan=null;
function stopMapPan(){
 const p=mapPan;if(!p)return;
 mapPan=null;p.viewport.classList.remove('mm-panning');
 try{if(p.viewport.hasPointerCapture?.(p.pointer))p.viewport.releasePointerCapture(p.pointer)}catch{}
}
document.addEventListener('pointerdown',e=>{
 const viewport=e.target?.closest?.('#mm-viewport');
 if(!visible||subjectView!=='map'||!viewport||e.button!==2||e.pointerType&&e.pointerType!=='mouse')return;
 stopMapPan();e.preventDefault();
 mapPan={viewport,pointer:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
 viewport.classList.add('mm-panning');
 try{viewport.setPointerCapture?.(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const p=mapPan;if(!p||p.pointer!==e.pointerId)return;
 if(e.buttons!==undefined&&(e.buttons&2)===0||p.viewport.isConnected===false){stopMapPan();return}
 e.preventDefault();p.viewport.scrollLeft=p.left+p.x-e.clientX;p.viewport.scrollTop=p.top+p.y-e.clientY
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,e=>{if(mapPan?.pointer===e.pointerId)stopMapPan()});
page.addEventListener('contextmenu',e=>{if(e.target.closest?.('#mm-viewport'))e.preventDefault()});
window.addEventListener('blur',stopMapPan);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMapPan()});
function setMapZoom(value){
 mapZoom=Math.max(35,Math.min(150,Math.round(value)));
 const canvas=$('mm-canvas');if(canvas)canvas.style.zoom=mapZoom/100;
 const percent=$('mm-percent');if(percent)percent.textContent=mapZoom+'%';
 const out=page.querySelector('[data-ol="mmZoomOut"]'),inside=page.querySelector('[data-ol="mmZoomIn"]');
 if(out)out.disabled=mapZoom<=35;if(inside)inside.disabled=mapZoom>=150;drawLinedConnectors()
}
function fitMap(){
 const viewport=$('mm-viewport'),canvas=$('mm-canvas');if(!viewport||!canvas)return;
 canvas.style.zoom=1;
 const w=canvas.offsetWidth,h=canvas.offsetHeight;
 if(w&&h&&viewport.clientWidth&&viewport.clientHeight)setMapZoom(Math.min(100,(viewport.clientWidth-4)/w*100,(viewport.clientHeight-4)/h*100));
 else setMapZoom(100);
 centerMapOn(canvas)
}
function drawMap(){
 const canvas=$('mm-canvas');if(!canvas||!doc())return;
 const viewport=$('mm-viewport'),left=viewport?.scrollLeft||0,top=viewport?.scrollTop||0;
 disconnectMapObserver();stopMapPan();
 const q=query.trim().toLowerCase();
 canvas.innerHTML=mapStyle==='lined'?linedMarkup(doc(),q):mapMarkup(doc(),q);
 viewport?.classList.toggle('mm-lined',mapStyle==='lined');setMapZoom(mapZoom);
 if(viewport){viewport.scrollLeft=left;viewport.scrollTop=top}
 const tree=page.querySelector('.mm-lined-tree');
 if(tree&&window.ResizeObserver){mapObserver=new ResizeObserver(drawLinedConnectors);mapObserver.observe(tree)}
}
function changeSubjectView(mode,focusId=''){
 if(subjectView===mode)return;
 subjectView=mode;paint();
 if(focusId&&mode==='outline'){active=focusId;draw();focus(focusId)}
}
function mapToggle(op,id){
 const r=doc()?.rows.find(x=>x.id===id);if(!r||op==='mmFold'&&query.trim())return;
 const selector='[data-ol="'+op+'"][data-key="'+id+'"]',oldButton=page.querySelector(selector),oldRect=oldButton?.getBoundingClientRect();
 const field=op==='mmFold'?'fold':'done',before=r[field];active=id;r[field]=!r[field];
 if(!store())r[field]=before;
 drawMap();const next=page.querySelector(selector),rect=next?.getBoundingClientRect(),viewport=$('mm-viewport');
 if(oldRect&&rect&&viewport){viewport.scrollLeft+=rect.left-oldRect.left;viewport.scrollTop+=rect.top-oldRect.top}
 next?.focus({preventScroll:true})
}
function copyBranch(id,cut){
 const rows=doc()?.rows,i=rows?.findIndex(r=>r.id===id)??-1;
 if(!sid||i<0)return false;
 const part=rows.slice(i,end(rows,i)).map(r=>({...r}));
 branchClipboard={cut,tid,sid,id,part};
 notify((cut?'Ready to move':'Copied')+' '+part.length+' node'+(part.length===1?'':'s')+'. Open another node and choose Paste as child.');
 return true
}
function sameBranch(a,b){
 return a.length===b.length&&a.every((r,i)=>['id','depth','text','note','done','fold'].every(k=>r[k]===b[i][k]))
}
function pasteBranch(parentId=''){
 const clip=branchClipboard,target=doc();
 if(!clip||!sid||!target)return false;
 const targetRows=target.rows,parent=parentId?targetRows.find(r=>r.id===parentId):null;
 if(parentId&&!parent)return false;
 let source=null,sourceRows=null,start=-1,part=clip.part;
 if(clip.cut){
  source=topics()[clip.tid]?.subjects[clip.sid];
  sourceRows=source?.rows;start=sourceRows?.findIndex(r=>r.id===clip.id)??-1;
  if(start<0||!sameBranch(sourceRows.slice(start,end(sourceRows,start)),clip.part)){
   notify('The cut branch has changed or is missing. Cut it again before moving it.',true);return false
  }
  if(source===target&&part.some(r=>r.id===parentId)){notify('Cannot move a branch inside itself.',true);return false}
 }
 const base=part[0].depth,depth=parent?parent.depth+1:0;
 const oldTarget=target.rows,oldSource=source?.rows;
 const remainder=source===target?targetRows.filter((r,i)=>i<start||i>=start+part.length):targetRows;
 const next=remainder.map(r=>({...r}));
 const used=new Set(next.map(r=>r.id));
 if(clip.cut&&part.some(r=>used.has(r.id))){notify('The destination already contains one of these node IDs. Nothing moved.',true);return false}
 const inserted=part.map(r=>({...r,id:clip.cut?r.id:uid(),depth:r.depth-base+depth}));
 const i=parent?next.findIndex(r=>r.id===parentId):-1;
 if(parent&&i<0)return false;
 if(parent){
  next[i].fold=false;
  let level=next[i].depth;
  for(let j=i-1;j>=0&&level;j--)if(next[j].depth<level){next[j].fold=false;level=next[j].depth}
 }
 next.splice(parent?end(next,i):next.length,0,...inserted);
 target.rows=next;
 if(source&&source!==target)source.rows=sourceRows.filter((r,i)=>i<start||i>=start+part.length);
 if(!store()){
  target.rows=oldTarget;if(source&&source!==target)source.rows=oldSource;
  return false
 }
 if(clip.cut)branchClipboard=null;
 active=inserted[0].id;query='';
 notify((clip.cut?'Moved ':'Pasted ')+inserted.length+' node'+(inserted.length===1?'':'s')+'.');
 return true
}
function mapEdit(id='',parentId=''){
 const owner=doc(),rows=owner.rows,existing=rows.find(r=>r.id===id),parent=rows.find(r=>r.id===parentId);
 if(id&&!existing||parentId&&!parent)return;
 openDialog(dialog,head(existing?'Edit node':parent?'Add child node':'Add node')+`<form class="modalbody" id="mm-edit-form"><label for="mm-text">Node text</label><textarea id="mm-text" rows="4" placeholder="Write an idea…">${esc(existing?.text||'')}</textarea><div class="note-tools" style="margin-top:12px"><label for="mm-note">Note</label><button type="button" id="mm-date">Insert today’s date</button></div><textarea id="mm-note" rows="4" placeholder="Optional note">${esc(existing?.note||'')}</textarea><label style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="mm-done" ${existing?.done?'checked':''}> Completed</label>${existing?'<div class="mm-transfer-actions"><button type="button" id="mm-copy">Copy branch</button><button type="button" id="mm-cut">Cut branch</button>'+(branchClipboard?'<button type="button" id="mm-paste">Paste as child</button>':'')+'</div>':''}<div class="footer">${existing?'<button type="button" id="mm-open-outline">Open in Outline</button><button type="button" id="mm-child">Add child</button>':''}<button class="primary">Save</button></div></form>`);
 noteAtTop($('mm-note'),!!existing);if(!existing)$('mm-text').focus();
 $('mm-date').onclick=()=>insertNoteDate($('mm-note'));
 if(existing){
  const unchanged=()=>{if(doc()!==owner||owner.rows!==rows||!rows.includes(existing)){notify('The node changed. Reopen it before transferring.',true);return false}if($('mm-text').value!==existing.text||$('mm-note').value!==existing.note||$('mm-done').checked!==existing.done){notify('Save your node changes before transferring a branch.');return false}return true};
  $('mm-copy').onclick=()=>{if(unchanged()&&copyBranch(existing.id,false)){dialog.close();paint()}};
  $('mm-cut').onclick=()=>{if(unchanged()&&copyBranch(existing.id,true)){dialog.close();paint()}};
  if(branchClipboard)$('mm-paste').onclick=()=>{if(unchanged()&&pasteBranch(existing.id)){dialog.close();paint();centerMapOn(page.querySelector('.mm-node[data-node="'+active+'"]'))}};
  $('mm-open-outline').onclick=()=>{
   let level=existing.depth,changed=false;
   for(let i=rows.indexOf(existing)-1;i>=0&&level;i--)if(rows[i].depth<level){changed ||= rows[i].fold;rows[i].fold=false;level=rows[i].depth}
   if(changed)store();dialog.close();query='';changeSubjectView('outline',existing.id)
  };
  $('mm-child').onclick=()=>{if($('mm-text').value!==existing.text||$('mm-note').value!==existing.note||$('mm-done').checked!==existing.done){notify('Save your node changes before adding a child.');return}mapEdit('',existing.id)};
 }
 $('mm-edit-form').onsubmit=e=>{
  e.preventDefault();if(doc()!==owner||owner.rows!==rows||existing&&!rows.includes(existing)||parent&&!rows.includes(parent))return;
  const before=existing?{...existing}:null,oldFold=parent?.fold,n=existing||row(parent?parent.depth+1:0);
  n.text=$('mm-text').value;n.note=$('mm-note').value;n.done=!!$('mm-done').checked;
  if(!existing){if(parent){parent.fold=false;rows.splice(end(rows,rows.indexOf(parent)),0,n)}else rows.push(n)}
  if(!store()){if(existing)Object.assign(existing,before);else{rows.splice(rows.indexOf(n),1);if(parent)parent.fold=oldFold}return}
  active=n.id;if(!existing){query='';$('ol-find').value=''}
  dialog.close();drawMap();page.querySelector('.mm-node[data-node="'+n.id+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
// END MIND MAP
function draw(){
 cancelBranch();
 if(subjectView==='map'){drawMap();return}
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
  ${r.note||noteId===r.id?button('outlineNoteDate','Insert today’s date','Insert local date in this bullet note',r.id,'ol-note-date')+'<textarea rows="1" aria-label="Bullet note" data-field="note" placeholder="Add a note…">'+esc(r.note)+'</textarea>':''}<div class="ol-web-links">${outlineWebsiteLinks(r)}</div></div></div>`
 }
 $('ol-rows').innerHTML=html||(q?'<p class="muted">No matching bullets</p>':'');
 resize();page.querySelectorAll('textarea[data-field="note"]').forEach(el=>noteAtTop(el,false));if(!found)active=first;highlight()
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
 el.focus({preventScroll:true});let at=pos??(field==='note'?0:el.value.length);if(field==='note'&&at===0)el.scrollTop=0;el.setSelectionRange(at,at);el.scrollIntoView({block:'nearest'})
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
  if(changed)store();active=h.r.id;draw();if(subjectView==='map')page.querySelector('.mm-node[data-node="'+active+'"]')?.scrollIntoView({block:'center',inline:'center'});else focus(active,h.note?'note':'text',0)
 }
 input.oninput=search;
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();openHit(hits[0])}};
 box.onclick=e=>{const b=e.target.closest('[data-hit]');if(b)openHit(hits[Number(b.dataset.hit)])};
 input.focus()
}
// BEGIN MARKDOWN IMPORT — XMind exports use headings and nested Markdown lists.
const MD_MAX_BYTES=2*1024*1024,MD_MAX_NODES=5000;
function parseMarkdownOutline(source,fallbackName='Imported outline'){
 const lines=String(source||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
 let name=fallbackName.trim()||'Imported outline',rootSeen=false,started=false,fence=null;
 const rows=[],headings=[],lists=[];
 const last=()=>rows[rows.length-1];
 const add=(depth,text,done=false)=>{
  if(rows.length>=MD_MAX_NODES)throw Error('This outline exceeds the 5,000-node import limit. Split the Markdown file into smaller sections.');
  const r={depth,text,note:'',done,fold:false};rows.push(r);return r
 };
 const append=(r,field,value)=>{r[field]+=(r[field]?'\n':'')+value};
 const indentation=raw=>{let n=0;for(const c of raw)n+=c==='\t'?4-n%4:1;return n};
 for(const raw of lines){
  const trimmed=raw.trim();
  if(fence){
   append(fence.node,'note',raw);
   const closing=trimmed.match(/^(`{3,}|~{3,})\s*$/);
   if(closing&&closing[1][0]===fence.mark[0]&&closing[1].length>=fence.mark.length)fence=null;
   continue
  }
  if(!trimmed)continue;
  const opening=trimmed.match(/^(`{3,}|~{3,})/);
  if(opening){
   const node=last()||add(0,'Code block');append(node,'note',raw);fence={node,mark:opening[1]};started=true;continue
  }
  const heading=raw.match(/^ {0,3}(#{1,6})[ \t]+(.+?)\s*$/);
  if(heading){
   const level=heading[1].length,text=heading[2].replace(/[ \t]+#+[ \t]*$/,'').trim();
   if(!started&&level===1&&text){name=text;rootSeen=true;started=true;continue}
   started=true;lists.length=0;
   while(headings.length&&headings.at(-1).level>=level)headings.pop();
   const depth=headings.length?headings.at(-1).depth+1:0;
   add(depth,text);headings.push({level,depth});continue
  }
  const bullet=raw.match(/^([ \t]*)(?:[-+*]|\d+[.)])[ \t]+(.*)$/);
  if(bullet){
   started=true;const indent=indentation(bullet[1]);
   while(lists.length&&lists.at(-1).indent>=indent)lists.pop();
   const depth=lists.length?lists.at(-1).depth+1:headings.length?headings.at(-1).depth+1:0;
   let text=bullet[2].trim(),done=false;
   const check=text.match(/^\[([ xX])\](?:[ \t]+|$)(.*)$/);
   if(check){done=check[1].toLowerCase()==='x';text=check[2]}
   add(depth,text,done);lists.push({indent,depth});continue
  }
  // Preserve non-outline text instead of silently dropping it. XMind notes
  // written as blockquotes become notes; other text is a continuation.
  started=true;
  if(/^>/.test(trimmed)){
   const value=trimmed.replace(/^>[ \t]?/,'');append(last()||add(0,'Note'),'note',value)
  }else if(last())append(last(),'text',trimmed);
  else add(0,trimmed)
 }
 if(!rows.length)throw Error(rootSeen?'The file has a title but no outline nodes.':'No outline nodes were found in the Markdown.');
 return {name,rows,branches:rows.filter(r=>r.depth===0).length,maxDepth:rows.reduce((m,r)=>Math.max(m,r.depth+1),0)}
}
function importMarkdownDialog(){
 const options=topicList();
 openDialog(dialog,head('Import XMind Markdown')+`<form class="modalbody" id="ol-import-form"><p class="fieldhelp" style="margin:0 0 12px">Import a Markdown outline as a new subject. Existing subjects are not replaced.</p><label for="ol-import-file">Markdown file</label><input id="ol-import-file" type="file" accept=".md,.markdown,.txt,text/markdown,text/plain"><label for="ol-import-source" style="margin-top:12px">Or paste Markdown</label><textarea id="ol-import-source" rows="5" placeholder="# Mind map title&#10;## Main branch&#10;### Child branch&#10;- Nested item"></textarea><div class="row" style="margin-top:8px"><button type="button" id="ol-import-preview">Preview</button><span id="ol-import-status" class="fieldhelp" role="status"></span></div><div id="ol-import-tree" class="ol-import-tree" aria-label="Preview of imported outline"></div><label for="ol-import-topic" style="margin-top:12px">Destination topic</label><select id="ol-import-topic">${options.map(t=>`<option value="${esc(t.id)}" ${t.id===tid?'selected':''}>${esc(t.name)}</option>`).join('')}<option value="" ${!options.length?'selected':''}>＋ Create new topic</option></select><div id="ol-import-new-wrap" class="${options.length?'hidden':''}" style="margin-top:8px"><label for="ol-import-new-topic">New topic name</label><input id="ol-import-new-topic" maxlength="200" placeholder="Topic name"></div><label for="ol-import-name" style="margin-top:12px">Subject name</label><input id="ol-import-name" required placeholder="From Markdown title"><label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="ol-import-fold" checked> Fold deeper branches initially</label><div class="footer"><button type="submit" class="primary" id="ol-import-confirm" disabled>Import as new subject</button></div></form>`);
 const form=$('ol-import-form'),file=$('ol-import-file'),source=$('ol-import-source'),status=$('ol-import-status'),tree=$('ol-import-tree'),destination=$('ol-import-topic'),name=$('ol-import-name'),confirmButton=$('ol-import-confirm');
 let parsed=null,filename='Imported outline',readToken=0;
 const invalidate=(message='')=>{parsed=null;confirmButton.disabled=true;tree.innerHTML='';status.textContent=message};
 function preview(){
  invalidate();
  try{
   if(new Blob([source.value]).size>MD_MAX_BYTES)throw Error('The Markdown is larger than 2 MB. Split it into smaller files.');
   parsed=parseMarkdownOutline(source.value,filename);name.value=parsed.name;
   status.textContent=parsed.rows.length+' nodes · '+parsed.branches+' main branches · '+parsed.maxDepth+' levels';
   tree.innerHTML=parsed.rows.slice(0,16).map(r=>`<div class="ol-import-preview-row" style="--import-depth:${Math.min(r.depth,8)}">${r.done?'✓':'•'} ${esc(r.text)}</div>`).join('')+(parsed.rows.length>16?'<div class="muted tiny">… '+(parsed.rows.length-16)+' more nodes</div>':'');
   confirmButton.disabled=false
  }catch(e){invalidate(e.message||'Could not parse Markdown.')}
 }
 source.oninput=()=>{readToken++;invalidate('Click Preview to parse updated Markdown.')};
 $('ol-import-preview').onclick=()=>{readToken++;preview()};
 file.onchange=async()=>{
  const selected=file.files?.[0],token=++readToken;if(!selected)return;
  invalidate('Reading Markdown…');source.value='';name.value='';
  if(selected.size>MD_MAX_BYTES){invalidate('The file is larger than 2 MB. Split it into smaller files.');return}
  try{
   const content=await selected.text();
   if(token!==readToken||$('ol-import-form')!==form)return;
   filename=selected.name.replace(/\.(md|markdown|txt)$/i,'')||'Imported outline';source.value=content;preview()
  }catch(e){if(token===readToken&&$('ol-import-form')===form)invalidate('Could not read the Markdown file.')}
 };
 destination.onchange=()=>$('ol-import-new-wrap').classList.toggle('hidden',!!destination.value);
 form.onsubmit=e=>{
  e.preventDefault();if(!parsed)return;
  const title=name.value.trim(),chosen=destination.value,newName=$('ol-import-new-topic').value.trim();
  if(!title){status.textContent='Enter a subject name.';return}
  if(!chosen&&!newName){status.textContent='Enter a name for the new topic.';return}
  let target=chosen?topics()[chosen]:null;
  if(chosen&&!target){status.textContent='That topic no longer exists. Reopen the importer.';return}
  const oldTopicOrder=state.topicOrder,priorTopics=topicList().map(t=>t.id),createdTopic=!target;
  if(createdTopic){target=makeDoc(newName);target.subjects=Object.create(null)}
  const subject=makeDoc(title),fold=$('ol-import-fold').checked;
  subject.rows=parsed.rows.map((r,i)=>({...r,id:uid(),fold:!!(fold&&r.depth>=1&&parsed.rows[i+1]?.depth>r.depth)}));
  const oldOrder=target.subjectOrder,nextOrder=subjectList(target).map(s=>s.id).concat(subject.id);
  target.subjects[subject.id]=subject;target.subjectOrder=nextOrder;
  if(createdTopic){topics()[target.id]=target;state.topicOrder=priorTopics.concat(target.id)}
  if(!store()){
   if(createdTopic){delete topics()[target.id];state.topicOrder=oldTopicOrder}
   else{delete target.subjects[subject.id];if(oldOrder===undefined)delete target.subjectOrder;else target.subjectOrder=oldOrder}
   status.textContent='Save failed. Nothing was imported; please free up local storage and retry.';return
  }
  dialog.close();select(target.id,subject.id);notify('Imported '+subject.rows.length+' nodes into '+target.name+'.');
 };
}
// END MARKDOWN IMPORT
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
 else if(op==='viewOutline'||op==='viewMap')changeSubjectView(op==='viewMap'?'map':'outline');
 else if(op==='mmFold'||op==='mmDone')mapToggle(op,id);
 else if(op==='mmEdit'||op==='mmAdd')mapEdit(op==='mmEdit'?id:'');
 else if(op==='mmPasteRoot'){if(pasteBranch()){paint();centerMapOn(page.querySelector('.mm-node[data-node="'+active+'"]'))}}
 else if(op==='mmClearClipboard'){branchClipboard=null;paint();notify('Branch clipboard cleared.')}
 else if(op==='outlineNoteDate'){
  const el=page.querySelector('[data-node="'+id+'"] [data-field="note"]');
  if(insertNoteDate(el)){
   const r=doc().rows.find(r=>r.id===id);if(r){r.note=el.value;fit(el);const links=el.closest('.ol-row')?.querySelector('.ol-web-links');if(links)links.innerHTML=outlineWebsiteLinks(r);store()}
  }
 }
 else if(op==='mmFit')fitMap();
 else if(op==='mmCenter')centerMapRoot();
 else if(op==='mmBoxed'||op==='mmLined')setMapStyle(op==='mmLined'?'lined':'boxed');
 else if(op==='mmZoomIn'||op==='mmZoomOut'||op==='mmReset')setMapZoom(op==='mmReset'?100:mapZoom+(op==='mmZoomIn'?15:-15));
 else if(op==='drawer'){drawer=!drawer;page.querySelector('.ol-layout').classList.toggle('browsing',drawer);resize();page.scrollIntoView({block:'start'})}
 else if(['newTopic','editTopic','newSubject','editSubject'].includes(op))manage(op,id);
 else if(op==='importMarkdown')importMarkdownDialog();
 else if(op==='export')exportDialog();
 else if(op==='expand'||op==='collapse'){doc().rows.forEach(r=>r.fold=op==='collapse');store();draw()}
 else change(op,id||active)
});
page.addEventListener('focusin',e=>{if(e.target.dataset.field){active=e.target.closest('.ol-row').dataset.node;highlight()}});
page.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='ol-find'){query=el.value;draw();return}
 if(!el.dataset.field)return;
 const rowEl=el.closest('.ol-row'),r=doc().rows.find(x=>x.id===rowEl.dataset.node);if(!r)return;
 r[el.dataset.field]=el.value;fit(el);const links=rowEl.querySelector?.('.ol-web-links');if(links)links.innerHTML=outlineWebsiteLinks(r);store()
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
window.addEventListener('resize',()=>{if(visible){resize();drawLinedConnectors()}});
let lastWidth=0;
if(window.ResizeObserver)new ResizeObserver(entries=>{
 const w=entries[0].contentRect.width;
 if(visible&&lastWidth!==w){lastWidth=w;resize()}
}).observe(page);
window.lifeOutline={
 capture:()=>({tid,sid,active,query,noteId,drawer,subjectView,mapZoom,mapStyle}),
 restore(o){
  if(!o||!Object.hasOwn(topics(),o.tid))return;
  tid=o.tid;sid=Object.hasOwn(topic().subjects,o.sid)?o.sid:'';
  if(sid){
   active=doc().rows.some(r=>r.id===o.active)?o.active:'';
   query=typeof o.query==='string'?o.query:'';
   noteId=doc().rows.some(r=>r.id===o.noteId)?o.noteId:''
  }
  drawer=!!o.drawer;subjectView=o.subjectView==='map'?'map':'outline';mapZoom=Number.isFinite(o.mapZoom)?Math.min(150,Math.max(35,Math.round(o.mapZoom))):100;mapStyle=o.mapStyle==='lined'?'lined':'boxed'
 },
 show(on){
 if(!on){cancelBranch();finishTopicDrag(false);finishSubjectDrag(false);stopMapPan();disconnectMapObserver()}nav.hidden=page.hidden=!on;$('mode-outline').classList.toggle('selected',on);
 let refresh=!visible||state!==previous;visible=on;
 if(on&&refresh){
  const el=document.activeElement,field=el?.dataset?.field,pos=field?el.selectionStart:0,id=active;
  paint();if(field&&id)focus(id,field,pos)
 }
}};
})();
