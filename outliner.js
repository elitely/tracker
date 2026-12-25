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
  if(d.subjects)for(const child of ordered(d.subjects))part(child,2);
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
function item(d,isTopic){
 const picked=isTopic?tid===d.id:sid===d.id;
 return `<div class="ol-item ${picked?'picked':''}">${button(isTopic?'topic':'subject','<span>'+esc(d.name)+'</span>'+(isTopic?'<small>'+Object.keys(d.subjects).length+'</small>':''),d.name,d.id,'ol-name')}${button(isTopic?'editTopic':'editSubject','⋯','Rename or delete '+d.name,d.id)}</div>`
}
function paint(){
 if(!visible)return;
 previous=state;
 if(!topic()){tid=ordered(topics())[0]?.id||'';sid=''}
 const t=topic();if(!t?.subjects[sid])sid='';
 const d=doc();
 nav.innerHTML='<div class="ol-head">Topics'+button('newTopic','＋','Add topic')+'</div>'+ordered(topics()).map(x=>item(x,true)).join('');
 const menu='<button class="plain mobile-menu" data-act="menu" aria-label="Topics and sections">☰</button><button class="plain desktop-collapse" data-act="collapse-sidebar" aria-label="Toggle sidebar">☰</button>';
 if(!t){page.innerHTML='<div class="ol-top">'+menu+'<h1>Outliner</h1></div><div class="ol-empty"><h2>Start with a topic</h2>'+button('newTopic','＋ New topic','Add topic','','primary')+'</div>';return}
 const subjects=ordered(t.subjects);
 page.innerHTML=`<div class="ol-layout ${drawer?'browsing':''}">
 <aside class="ol-sub"><div class="ol-head">Subjects ${button('newSubject','＋','Add subject')}${button('drawer','×','Close subjects','','ol-phone')}</div>
 ${button('overview','Topic outline','Open topic outline','','ol-overview '+(!sid?'picked':''))}
 ${subjects.map(x=>item(x,false)).join('')||button('newSubject','＋ New subject','Add subject')}</aside>
 <div class="ol-doc"><div class="ol-top">${menu}${button('drawer','Subjects','Show subjects','','ol-phone')}<span class="ol-spacer"></span><small id="ol-save">${saved?'Saved locally':'Save failed'}</small>${button('export','Export ↓','Export outlines')}</div>
 <div class="ol-paper">${sid?button('overview',esc(t.name)+' /','Open topic outline','','ol-crumb'):'<div class="ol-crumb">Topic outline</div>'}
 <div class="ol-title"><h1>${esc(d.name)}</h1>${button(sid?'editSubject':'editTopic','⋯','Rename or delete',d.id)}</div>
 <div class="ol-tools"><input type="search" id="ol-find" aria-label="Search this outline" placeholder="Find in outline" value="${esc(query)}">${button('expand','Expand all','Expand all branches')}${button('collapse','Fold all','Fold all branches')}</div>
 <div id="ol-rows"></div>${button('add','＋ Add bullet','Add a top-level bullet','','ol-add')}
 </div><div class="ol-bar" role="toolbar" aria-label="Bullet actions">${[['insert','＋','New bullet'],['outdent','⇤','Outdent'],['indent','⇥','Indent'],['up','↑','Move up'],['down','↓','Move down'],['done','✓','Toggle complete'],['note','✎','Edit note'],['delete','×','Delete branch']].map(a=>button(...a)).join('')}</div></div></div>`;
 draw()
}
function draw(){
 const rows=doc().rows,q=query.trim().toLowerCase(),matches=new Set(),parents=[];
 if(q)rows.forEach((r,i)=>{parents.length=r.depth;if((r.text+' '+r.note).toLowerCase().includes(q)){matches.add(i);parents.forEach(p=>matches.add(p))}parents.push(i)});
 let html='',hide=Infinity,first='',found=false;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],branch=rows[i+1]?.depth>r.depth;
  if(q?!matches.has(i):r.depth>hide)continue;
  hide=r.fold&&branch?r.depth:Infinity;first ||= r.id;if(r.id===active)found=true;
  html+=`<div class="ol-row ${r.done?'checked':''} ${active===r.id?'current':''}" data-node="${r.id}" style="--depth:${r.depth}">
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
function manage(op,id){
 const isTopic=op.endsWith('Topic'),kind=isTopic?'topic':'subject',map=isTopic?topics():topic().subjects,old=map[id];
 openDialog(dialog,head((old?'Edit ':'New ')+kind)+`<form class="modalbody" id="ol-form"><label for="ol-name">Name</label><input required maxlength="200" id="ol-name" value="${esc(old?.name||'')}"><div class="footer">${old?'<button type="button" class="danger" id="ol-remove">Delete</button>':''}<button class="primary">Save</button></div></form>`);
 const field=$('ol-name');field.focus();field.select();
 $('ol-form').onsubmit=e=>{e.preventDefault();let name=field.value.trim();if(!name)return;
  let d=old||makeDoc(name);d.name=name;if(isTopic&&!old)d.subjects=Object.create(null);map[d.id]=d;
  store();dialog.close();select(isTopic?d.id:tid,isTopic?'':d.id)
 };
 if(old)$('ol-remove').onclick=()=>{
  if(!confirm('Delete “'+old.name+'” and '+(isTopic?'all its subjects and outlines':'its entire outline')+'? This cannot be undone.'))return;
  delete map[id];store();dialog.close();select(tid===id?'':tid,sid===id?'':sid)
 }
}
function exportDialog(){
 openDialog(dialog,head('Export outlines')+`<form class="modalbody" id="ol-export"><label for="ol-scope">Include</label><select id="ol-scope">${sid?'<option value="subject">Current subject with topic name</option>':''}<option value="topic">This topic and all subjects</option><option value="all">All topics and subjects</option></select><label for="ol-format">Format</label><select id="ol-format"><option value="md">Markdown</option><option value="txt">Plain text</option><option value="opml">OPML</option></select><div class="footer"><button class="primary">Download</button></div></form>`);
 $('ol-export').onsubmit=e=>{e.preventDefault();let scope=$('ol-scope').value,fmt=$('ol-format').value;
  const list=scope==='all'?ordered(topics()):scope==='topic'?[topic()]:[{...topic(),rows:[],subjects:{[sid]:doc()}}];
  const name=(scope==='all'?'Outliner':scope==='topic'?topic().name:topic().name+' - '+doc().name).replace(/[\\/:*?"<>|]/g,'-').slice(0,120);
  download(name+'-'+today()+'.'+fmt,exportBody(list,fmt),fmt==='opml'?'text/x-opml;charset=utf-8':'text/plain;charset=utf-8');dialog.close()
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ol]');if(!b||!visible)return;let {ol:op,key:id}=b.dataset;
 if(op==='topic')select(id);
 else if(op==='subject')select(tid,id);
 else if(op==='overview')select(tid);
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
window.lifeOutline={show(on){
 nav.hidden=page.hidden=!on;$('mode-outline').classList.toggle('selected',on);
 let refresh=!visible||state!==previous;visible=on;
 if(on&&refresh){
  const el=document.activeElement,field=el?.dataset?.field,pos=field?el.selectionStart:0,id=active;
  paint();if(field&&id)focus(id,field,pos)
 }
}};
})();
