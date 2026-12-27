'use strict';
(()=>{
let mode='tasks',filter='today',layout='list',query='',sort='due',priority='all',draggedView=null,tagsOpen=true,viewsOpen=true,projectsOpen=true;
const layoutKey='life-tracker-section-layouts-v1',layouts=Object.create(null);
try{
 const stored=JSON.parse(localStorage.getItem(layoutKey)||'{}');
 for(const [key,value] of Object.entries(stored||{}))if(['list','board'].includes(value))layouts[key]=value
}catch{}
function saveLayout(value){
 layout=layouts[filter]=value;
 try{localStorage.setItem(layoutKey,JSON.stringify(layouts))}catch{notify('Could not save this layout on this device.',true)}
}
const TASK_SECTIONS_KEY='life-tracker-task-sections-v1';
try{
 const saved=JSON.parse(localStorage.getItem(TASK_SECTIONS_KEY));
 if(saved&&typeof saved==='object'){
  if(typeof saved.views==='boolean')viewsOpen=saved.views;
  if(typeof saved.projects==='boolean')projectsOpen=saved.projects;
  if(typeof saved.tags==='boolean')tagsOpen=saved.tags;
 }
}catch{}
function rememberTaskSections(){
 try{localStorage.setItem(TASK_SECTIONS_KEY,JSON.stringify({views:viewsOpen,projects:projectsOpen,tags:tagsOpen}))}
 catch{notify('Sidebar preferences could not be saved on this device.',true)}
}
const TASK_ZOOM_KEY='life-tracker-task-zoom-v1';
let taskZoom=100;
try{taskZoom=normalizeZoom(localStorage.getItem(TASK_ZOOM_KEY))}catch{}
function applyTaskZoom(){let page=$('task-page');if(!page)return;page.style.setProperty('--task-scale',taskZoom/100);let value=$('task-zoom-value'),out=$('task-zoom-out'),inside=$('task-zoom-in');if(value)value.textContent=taskZoom+'%';if(out)out.disabled=taskZoom<=60;if(inside)inside.disabled=taskZoom>=150}
function changeTaskZoom(delta){taskZoom=normalizeZoom(delta===0?100:taskZoom+delta);applyTaskZoom();try{localStorage.setItem(TASK_ZOOM_KEY,String(taskZoom))}catch{notify('Zoom applies for this session only.',true)}}
const statuses=['todo','doing','done'], statusName={todo:'To do',doing:'In progress',done:'Completed'}, priorities=['none','low','medium','high','urgent'];
const ts=()=>Object.values(state.tasks||{}), ls=()=>orderedTaskLists(), task=id=>state.tasks[id], listName=id=>state.taskLists[id]?.name||viewLabel('inbox');
// Calendar dates are stored as local YYYY-MM-DD strings. The sidebar count and
// visible results use the same predicates so they cannot disagree.
function isCompletedToday(t,day=today()){return t.status==='done'&&t.completed===day}
function isArchivedTask(t,day=today()){return t.status==='done'&&!isCompletedToday(t,day)}
function isTodayTask(t,day=today()){
 if(t.status==='done')return isCompletedToday(t,day);
 const due=validDate(t.due)?t.due:'',start=validDate(t.start)?t.start:'';
 if(due&&due<=day)return true; // includes overdue deadlines
 if(start&&start<=day)return true; // scheduled work that can be started
 return false; // creation date is metadata, not a scheduled task date
}
// Rolling calendar-month boundaries, clamped at month-end (Jan 31 → Apr 30).
function calendarMonthLimit(day,months){let d=dateObj(day),n=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+months);d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return localDate(d)}
// The earliest future start/due date determines a task's single upcoming period.
// An already-started task can still appear here if its deadline is in the future.
function upcomingDate(t,day=today()){return t.status==='done'?'':[t.start,t.due].filter(d=>validDate(d)&&d>day).sort()[0]||''}
function isUpcomingTask(t,day=today(),limit=calendarMonthLimit(day,12)){let d=upcomingDate(t,day);return !!d&&d<=limit}
function upcomingPeriods(day){
 const first=day.slice(0,7)+'-01',next=calendarMonthLimit(first,1),later=calendarMonthLimit(first,3);
 return [{label:'This Month',from:shift(day,1),to:shift(next,-1)},{label:'Next Two Months',from:next,to:shift(later,-1)},{label:'In One year',from:later,to:calendarMonthLimit(day,12)}]
}
const todayTasks=()=>ts().filter(t=>isTodayTask(t));
let lastTaskDay=today();
function save(){processRecurring();state.taskTags=normalizeTaskTags(state.taskTags,state.tasks);persist();renderTasks()}
function changeMode(m){mode=m;$('sidebar').classList.remove('open');renderTasks()}
function nav(f,label,count,icon=''){return `<button class="navitem ${filter===f?'active':''}" data-task="filter" data-id="${esc(f)}">${icon}<span class="name">${esc(label)}</span><span class="count">${count}</span></button>`}
function matches(t,day=today()){if(isTagFilter(filter))return t.status!=='done'&&hasTag(t,filter);if(filter==='done')return isArchivedTask(t,day);if(filter==='today')return isTodayTask(t,day);if(t.status==='done')return false;if(filter==='all')return true;if(filter==='inbox')return !t.list;if(filter==='upcoming')return isUpcomingTask(t,day);return t.list===filter}
function viewLabel(id){if(isTagFilter(id))return state.taskTags[id]?.name||'Tags';return state.taskViews?.labels?.[id]||taskViewDefaults[id]||state.taskLists[id]?.name||taskViewDefaults.inbox}
function viewCount(id,open,done){if(id==='all')return open.length;if(id==='inbox')return open.filter(t=>!t.list).length;if(id==='today')return todayTasks().length;if(id==='upcoming')return open.filter(t=>isUpcomingTask(t)).length;if(id==='done')return done.filter(t=>isArchivedTask(t)).length;return 0}
function viewRow(id,open,done){let label=viewLabel(id);return `<div class="task-core-row" data-task-view="${esc(id)}"><button class="plain task-view-grip" data-task="view-settings" data-id="${esc(id)}" draggable="true" aria-label="Reorder ${esc(label)}" title="Drag to reorder or tap to edit position">⠿</button>${nav(id,label,viewCount(id,open,done))}<button class="plain task-view-edit" data-task="view-settings" data-id="${esc(id)}" aria-label="Edit ${esc(label)}" title="Rename or move">⋯</button></div>`}
function viewSettings(id){if(!Object.hasOwn(taskViewDefaults,id))return;let conf=normalizeTaskViews(state.taskViews),pos=conf.order.indexOf(id);openDialog($('editor'),head('Edit task category')+`<div class="modalbody"><label for="task-view-label">Display name</label><input id="task-view-label" maxlength="60" value="${esc(conf.labels[id])}"><label for="task-view-position" style="margin-top:14px">Position</label><select id="task-view-position">${conf.order.map((_,i)=>`<option value="${i}" ${i===pos?'selected':''}>${i+1}</option>`).join('')}</select><p class="fieldhelp">Renaming or moving a category changes its display only. Its task filter stays the same.</p><div class="footer"><button data-task="view-reset" data-id="${esc(id)}">Reset name</button><button class="primary" data-task="view-save" data-id="${esc(id)}">Save category</button></div></div>`);$('task-view-label').focus()}
function repositionView(id,position,conf=normalizeTaskViews(state.taskViews)){let i=conf.order.indexOf(id);if(i<0)return conf;conf.order.splice(i,1);conf.order.splice(Math.max(0,Math.min(conf.order.length,position)),0,id);return conf}
function saveView(id){if(!Object.hasOwn(taskViewDefaults,id))return;let label=$('task-view-label').value.trim();if(!label)throw Error('Enter a display name.');let conf=repositionView(id,Number($('task-view-position').value));conf.labels[id]=label;state.taskViews=conf;$('editor').close();save();notify('Category saved')}
function tags(){return Object.values(state.taskTags||{}).sort((a,b)=>a.position-b.position||a.name.localeCompare(b.name)||a.id.localeCompare(b.id))}
function isTagFilter(id){return typeof id==='string'&&id.startsWith('tag:')}
function hasTag(t,id){return splitTaskTags(t.tags).some(name=>taskTagKey(name)===id)}
function tagIcon(t){return `<span class="task-tag-icon" style="--tag-color:${esc(t.color)}" aria-hidden="true"></span>`}
function projectColor(l){return validTaskTagColor(l?.color)?l.color:taskTagColor('project:'+String(l?.id||'collect'))}
function projectIcon(l){return `<span class="task-project-icon" style="--project-color:${esc(projectColor(l))}" aria-hidden="true"></span>`}
function sectionHeading(label,action,expanded,add,addLabel){return `<div class="sectionhead task-section-heading"><button class="plain task-section-toggle" data-task="${action}" aria-expanded="${expanded}"><span class="task-chevron" aria-hidden="true">${expanded?'⌄':'›'}</span>${label}</button>${add?`<button class="plain task-section-add" data-task="${add}" aria-label="${addLabel}" title="${addLabel}">+</button>`:''}</div>`}
function tagSection(open){let all=tags();return `${sectionHeading('Tags','tags-toggle',tagsOpen,'tag-new','Add tag')}${tagsOpen?all.map(t=>`<div class="task-tag-row"><button class="navitem ${filter===t.id?'active':''}" data-task="filter" data-id="${esc(t.id)}">${tagIcon(t)}<span class="name">${esc(t.name)}</span><span class="count">${open.filter(task=>hasTag(task,t.id)).length}</span></button><button class="plain task-tag-edit" data-task="tag-edit" data-id="${esc(t.id)}" aria-label="Edit tag ${esc(t.name)}" title="Edit tag">⋯</button></div>`).join('')||'<p class="task-tags-empty">Add a tag to organize tasks.</p>':''}`}
function tagDialog(id){let t=id?state.taskTags[id]:null;if(id&&!t)return;let all=tags(),position=t?all.findIndex(x=>x.id===id):all.length;openDialog($('editor'),head(t?'Edit tag':'New tag')+`<div class="modalbody"><label for="task-tag-name">Tag name</label><input id="task-tag-name" maxlength="80" value="${esc(t?.name||'')}" placeholder="e.g. Work"><div class="formgrid" style="margin-top:14px"><div><label for="task-tag-color">Color</label><input class="task-tag-color-field" id="task-tag-color" type="color" value="${esc(t?.color||taskTagPalette[all.length%taskTagPalette.length])}"></div><div><label for="task-tag-position">Position</label><select id="task-tag-position">${Array.from({length:all.length+(t?0:1)},(_,i)=>`<option value="${i}" ${i===position?'selected':''}>${i+1}</option>`).join('')}</select></div></div><div class="footer">${t?`<button class="danger" data-task="tag-delete" data-id="${esc(id)}">Delete tag</button>`:''}<button class="primary" data-task="tag-save" data-id="${esc(id||'')}">Save tag</button></div></div>`);$('task-tag-name').focus()}
function saveTag(id){let name=$('task-tag-name').value.trim(),color=$('task-tag-color').value,position=Number($('task-tag-position').value);if(!name||name.includes(','))throw Error('Enter a tag name without commas.');let newId=taskTagKey(name);if(newId!==id&&Object.hasOwn(state.taskTags,newId))throw Error('A tag with that name already exists.');let all=tags().filter(t=>t.id!==id);if(id){for(let t of ts())if(hasTag(t,id))t.tags=splitTaskTags(t.tags).map(n=>taskTagKey(n)===id?name:n).join(', ');for(let rec of Object.values(state.taskRecurrences||{}))if(rec.template)rec.template.tags=splitTaskTags(rec.template.tags).map(n=>taskTagKey(n)===id?name:n).join(', ');delete state.taskTags[id]}let tag={id:newId,name,color:validTaskTagColor(color)?color:taskTagColor(newId),position:0};all.splice(Math.max(0,Math.min(all.length,Number.isFinite(position)?position:all.length)),0,tag);for(let [i,t] of all.entries())state.taskTags[t.id]={...t,position:i};if(id&&newId!==id&&Object.hasOwn(layouts,id)){const prior=filter;filter=newId;const v=layouts[id];delete layouts[id];saveLayout(v);filter=prior}if(filter===id)filter=newId;tagsOpen=true;rememberTaskSections();$('editor').close();save();notify('Tag saved')}
function deleteTag(id){let t=state.taskTags[id];if(!t||!confirm('Delete tag "'+t.name+'"? It will be removed from associated tasks, but no tasks will be deleted.'))return;for(let task of ts())if(hasTag(task,id))task.tags=splitTaskTags(task.tags).filter(n=>taskTagKey(n)!==id).join(', ');for(let rec of Object.values(state.taskRecurrences||{}))if(rec.template)rec.template.tags=splitTaskTags(rec.template.tags).filter(n=>taskTagKey(n)!==id).join(', ');delete state.taskTags[id];if(filter===id)filter='inbox';$('editor').close();save();notify('Tag deleted')}
function tagChips(value){let selected=new Set(splitTaskTags(value).map(taskTagKey));return tags().map(t=>`<button class="task-tag-chip" data-task="tag-pick" data-id="${esc(t.id)}" aria-pressed="${selected.has(t.id)}">${tagIcon(t)}${esc(t.name)}</button>`).join('')}
function refreshTagChips(){let field=$('task-tags'),box=$('task-tag-choices');if(field&&box)box.innerHTML=tagChips(field.value)}
function pickTag(id){let tag=state.taskTags[id],field=$('task-tags');if(!tag||!field)return;let names=splitTaskTags(field.value);field.value=(names.some(n=>taskTagKey(n)===id)?names.filter(n=>taskTagKey(n)!==id):[...names,tag.name]).join(', ');field.focus();refreshTagChips()}
function cardTags(value){return splitTaskTags(value).map(name=>{let id=taskTagKey(name),tag=state.taskTags[id];return `<span class="task-tag-pill" style="--tag-color:${esc(tag?.color||taskTagColor(id))}"><span class="task-tag-dot" aria-hidden="true"></span>${esc(tag?.name||name)}</span>`}).join('')}
function renderTasks(){
 finishListDrag(false);
 if(!$('task-page'))return; runRecurring();$('tracker-page').hidden=mode!=='track';if(window.lifeOutline)window.lifeOutline.show(mode==='outline');$('task-page').hidden=mode!=='tasks';$('tracker-nav').hidden=mode!=='track';$('task-nav').hidden=mode!=='tasks';$('mode-track').classList.toggle('selected',mode==='track');$('mode-task').classList.toggle('selected',mode==='tasks');if(mode!=='tasks')return;
 lastTaskDay=today();let open=ts().filter(t=>t.status!=='done'),done=ts().filter(t=>t.status==='done');
 if(!Object.hasOwn(taskViewDefaults,filter)&&!state.taskLists[filter]&&!state.taskTags[filter])filter='inbox';
 layout=layouts[filter]||'list';
 let conf=normalizeTaskViews(state.taskViews);
 $('task-nav').innerHTML=sectionHeading('Views','views-toggle',viewsOpen)+(viewsOpen?conf.order.map(id=>viewRow(id,open,done)).join(''):'')+sectionHeading('Tasks Management','projects-toggle',projectsOpen,'new-list','Add list')+(projectsOpen?taskListSection(open):'')+tagSection(open);
 let page=$('task-page'),title=viewLabel(filter);
 page.innerHTML=`<div class="task-top"><div class="row"><button class="plain mobile-menu" data-act="menu" aria-label="Open menu">☰</button><button class="plain desktop-collapse" data-act="collapse-sidebar" aria-label="Toggle sidebar">☰</button>${cloudBadgeMarkup()}<h1>${esc(title)}</h1></div><div class="row task-top-actions"><div class="main-zoom task-zoom" role="group" aria-label="Task panel zoom"><span class="muted tiny">Zoom</span><button id="task-zoom-out" data-task="zoom-out" title="Zoom out tasks" aria-label="Zoom out tasks">−</button><button id="task-zoom-value" class="zoom-value" data-task="zoom-reset" title="Reset task zoom to 100%" aria-label="Reset task zoom to 100%">100%</button><button id="task-zoom-in" data-task="zoom-in" title="Zoom in tasks" aria-label="Zoom in tasks">+</button></div><button data-task="export">Export tasks</button><button data-act="daily-note">✎ Add Daily Note</button><button class="primary" data-task="new">＋ New task</button></div></div><div class="task-toolbar"><input id="task-search" type="search" placeholder="Search tasks, notes, tags…" value="${esc(query)}"><select id="task-priority-filter" aria-label="Filter priority">${['all',...priorities].map(x=>`<option ${x===priority?'selected':''}>${x}</option>`).join('')}</select><select id="task-sort" aria-label="Sort tasks">${[['due','Due date'],['priority','Priority'],['created','Newest'],['title','Title']].map(([x,n])=>`<option value="${x}" ${x===sort?'selected':''}>${n}</option>`).join('')}</select><button data-task="layout">${layout==='list'?'Board view':'List view'}</button></div><div id="task-results"></div>`;applyTaskZoom();renderResults()
}
function results(day=today()){let a=ts().filter(t=>matches(t,day)).filter(t=>priority==='all'||t.priority===priority).filter(t=>[t.title,t.notes,t.tags,listName(t.list),...(t.subtasks||[]).map(s=>s.title)].join(' ').toLowerCase().includes(query.toLowerCase()));return a.sort((a,b)=>sort==='priority'?priorities.indexOf(b.priority)-priorities.indexOf(a.priority):sort==='created'?(b.created||'').localeCompare(a.created||''):sort==='title'?a.title.localeCompare(b.title):filter==='done'?(b.completed||'').localeCompare(a.completed||''):(a.due||'9999').localeCompare(b.due||'9999')||priorities.indexOf(b.priority)-priorities.indexOf(a.priority))}
function card(t){let subt=t.subtasks||[],n=subt.filter(s=>s.done).length,done=t.status==='done',p=priorities.includes(t.priority)?t.priority:'none',l=state.taskLists[t.list],repeat={daily:'Every day',weekly:'Every week',monthly:'Every month',yearly:'Every year'};
return `<article class="task-card ${done?'task-completed':''}"><button class="task-check ${done?'done':''}" data-task="toggle" data-id="${esc(t.id)}" aria-label="${done?'Reopen':'Complete'} ${esc(t.title)}" aria-pressed="${done}"><span class="task-check-box" aria-hidden="true">${done?'✓':''}</span></button><div class="task-copy"><button class="task-title" data-task="edit" data-id="${esc(t.id)}">${esc(t.title)}</button><div class="task-meta">${t.repeat&&t.repeat!=='none'?`<span class="task-meta-piece"><span aria-hidden="true">↻</span> ${esc(t.repeat==='custom'?recurrenceLabel(t):repeat[t.repeat]||t.repeat)}</span>`:''}<span class="task-meta-piece task-project-label">${projectIcon(l)}${esc(listName(t.list))}</span>${t.due?`<span class="task-meta-piece ${t.due<today()&&!done?'task-overdue':''}">▦ ${esc(t.due)}</span>`:''}${validDate(t.start)&&(!validDate(t.due)||filter==='today'||filter==='upcoming')?`<span>Start: ${esc(t.start)}</span>`:''}${done?`<span>✓ ${esc(t.completed||'')}</span>`:t.status==='doing'?'<span class="task-doing">In progress</span>':''}${subt.length?`<span>☑ ${n}/${subt.length}</span>`:''}${t.tags?cardTags(t.tags):''}</div></div><div class="task-row-actions">${p!=='none'?`<span class="task-priority priority-${p}" title="${esc(p)} priority" aria-label="${esc(p)} priority">${({low:'↓',medium:'–',high:'↑',urgent:'↑↑'})[p]}</span>`:''}${t.notes?`<button class="plain task-note-action" data-task="notes" data-id="${esc(t.id)}" aria-label="Open notes for ${esc(t.title)}" title="Open task notes"><span class="task-note-icon" aria-hidden="true"></span></button>`:''}<button class="plain task-row-edit" data-task="edit" data-id="${esc(t.id)}" aria-label="Edit ${esc(t.title)}" title="Edit task">⋯</button></div></article>`}
function renderUpcoming(items,day){
 let sections=upcomingPeriods(day).map(({label,from,to})=>{
  let group=items.filter(t=>{let d=upcomingDate(t,day);return d>=from&&d<=to});
  return `<section class="${layout==='board'?'task-lane':'task-upcoming-period'}"><h3${layout==='board'?'':' class="task-section"'}>${label} · ${group.length}</h3><p class="muted tiny task-period-range">${from>to?'No days remaining':from+' – '+to}</p>${group.map(card).join('')||'<p class="muted tiny">No tasks</p>'}</section>`
 }).join('');
 return layout==='board'?`<div class="task-board">${sections}</div>`:sections
}
function renderResults(){
 let el=$('task-results');if(!el)return;let day=today(),a=results(day);
 if(filter==='upcoming'){
  el.innerHTML=renderUpcoming(a,day);
 }else if(layout==='board'&&filter==='done'){
  el.innerHTML=`<div class="task-board" style="grid-template-columns:1fr"><section class="task-lane"><h3>Completed · ${a.length}</h3>${a.map(card).join('')||'<p class="muted tiny">No tasks</p>'}</section></div>`
 }else if(layout==='board'){
  // Today board uses the same completion-date filter as List view.
  // Other boards retain their existing completed-card history.
  let completed=filter==='today'?a.filter(t=>t.status==='done'):ts().filter(t=>t.status==='done'&&(filter==='all'||filter==='inbox'&&!t.list||isTagFilter(filter)&&hasTag(t,filter)||t.list===filter)).filter(t=>(priority==='all'||t.priority===priority)&&[t.title,t.notes,t.tags].join(' ').toLowerCase().includes(query.toLowerCase()));
  el.innerHTML=`<div class="task-board">${statuses.map(s=>{let items=s==='done'?completed:a.filter(t=>t.status===s),label=s==='done'&&filter==='today'?'Completed today':statusName[s];return `<section class="task-lane"><h3>${label} · ${items.length}</h3>${items.map(card).join('')||'<p class="muted tiny">No tasks</p>'}</section>`}).join('')}</div>`;
 }else if(filter==='today'){
  let open=a.filter(t=>t.status!=='done'),completed=a.filter(t=>t.status==='done');
  el.innerHTML=(open.map(card).join('')||'<div class="empty">No open tasks in this view.</div>')+`<section class="task-today-completed"><h3 class="task-section">Completed today · ${completed.length}</h3>${completed.map(card).join('')||'<p class="muted tiny">No tasks completed today.</p>'}</section>`;
 }else el.innerHTML=a.map(card).join('')||'<div class="empty">No tasks in this view. Add a task or change the filters.</div>'
}
// Calendar-based custom recurrence (legacy presets remain completion-based).
const recurrenceUnits=['days','weeks','months','years'],recurrencePolicies=['keep','skip','after'];
const recurrenceDays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const serial=d=>Date.parse(d+'T00:00:00Z')/86400000;
const fromSerial=n=>{let x=new Date(n*86400000);return Number.isFinite(x.getTime())&&x.getUTCFullYear()>=1000&&x.getUTCFullYear()<=9999?x.toISOString().slice(0,10):''};
const weekday=d=>(new Date(serial(d)*86400000).getUTCDay()+6)%7;
function validateRule(r){
 if(!r||!validDate(r.anchor)||Number(r.anchor.slice(0,4))<1000||!Number.isInteger(r.every)||r.every<1||r.every>999||!recurrenceUnits.includes(r.unit)||!recurrencePolicies.includes(r.policy)||r.end&&(!validDate(r.end)||r.end<r.anchor))return false;
 return Array.isArray(r.days)&&r.days.every(d=>Number.isInteger(d)&&d>=0&&d<7)&&(r.unit!=='weeks'||r.days.length>0)
}
function occurrenceOnOrAfter(r,target){
 if(!validateRule(r)||!validDate(target))return '';
 const a=serial(r.anchor),t=Math.max(a,serial(target));if(!Number.isFinite(t))return '';
 let n;
 if(r.unit==='days'){n=a+Math.ceil((t-a)/r.every)*r.every}
 else if(r.unit==='weeks'){
  let base=a-weekday(r.anchor),cycle=r.every*7,k=Math.max(0,Math.floor((t-base)/cycle)),days=[...new Set(r.days)].sort((x,y)=>x-y);
  for(let i=k;i<=k+1;i++){let candidate=days.map(d=>base+i*cycle+d).find(d=>d>=t);if(candidate!==undefined){n=candidate;break}}
 }else{
  let anchor=new Date(a*86400000),targetDate=new Date(t*86400000),base=anchor.getUTCFullYear()*12+anchor.getUTCMonth(),month=targetDate.getUTCFullYear()*12+targetDate.getUTCMonth(),interval=r.every*(r.unit==='years'?12:1),k=Math.max(0,Math.floor((month-base)/interval));
  for(let i=k;i<=k+1;i++){let m=base+i*interval,y=Math.floor(m/12),mo=m%12;if(y>9999)return '';let last=new Date(Date.UTC(y,mo+1,0)).getUTCDate(),candidate=Date.UTC(y,mo,Math.min(anchor.getUTCDate(),last))/86400000;if(candidate>=t){n=candidate;break}}
 }
 let d=fromSerial(n);return d&&(!r.end||d<=r.end)?d:''
}
function nextOccurrence(r,d){let next=fromSerial(serial(d)+1);return next?occurrenceOnOrAfter(r,next):''}
function recurrenceRule(t){return t?.seriesId&&state.taskRecurrences?.[t.seriesId]?.rule}
function recurrenceLabel(t){let r=recurrenceRule(t);if(!r||!validateRule(r))return t.repeat==='custom'?'Custom schedule':t.repeat||'none';let label='Every '+(r.every===1?'':r.every+' ')+(r.every===1?r.unit.slice(0,-1):r.unit);if(r.unit==='weeks')label+=' · '+[...new Set(r.days)].sort((a,b)=>a-b).map(d=>recurrenceDays[d]).join(', ');return label}
// Copy checklist rows rather than sharing objects between occurrences. A
// recurring main task starts open, while its checklist retains its progress.
function copySubtasks(items){return (items||[]).map(s=>({...s,done:!!s.done}))}
function recurrenceTemplate(t,old,previous){
 let subtasks=copySubtasks(t.subtasks);
 if(old&&previous){
  const before=new Map((old.subtasks||[]).map(s=>[s.id,!!s.done]));
  const checked=new Set((previous.subtasks||[]).filter(s=>s.done).map(s=>s.id));
  // Saving an older copy without changing a checkbox must not erase progress
  // carried into the series template. An explicit edit to a check is respected.
  subtasks=subtasks.map(s=>before.has(s.id)&&before.get(s.id)===s.done&&checked.has(s.id)?{...s,done:true}:s);
 }
 return {title:t.title,list:t.list||'',priority:t.priority||'none',tags:t.tags||'',notes:t.notes||'',subtasks}
}
function recurrenceInstances(id){return ts().filter(x=>x.seriesId===id)}
// Carry checked IDs only. Preserve independently checked rows, text, order,
// removed rows and task metadata in copies that already exist.
function carryCheckedSubtasks(source,target){
 const checked=new Set((source.subtasks||[]).filter(s=>s.done&&s.id).map(s=>s.id));
 if(!checked.size||!Array.isArray(target.subtasks))return;
 if(target.subtasks.some(s=>!s.done&&checked.has(s.id)))target.subtasks=target.subtasks.map(s=>!s.done&&checked.has(s.id)?{...s,done:true}:s)
}
function carryCustomProgress(t){
 let record=t.seriesId&&state.taskRecurrences?.[t.seriesId];if(!record)return;
 if(record.template)carryCheckedSubtasks(t,record.template);
 if(!validDate(t.occurrence))return;
 for(let future of recurrenceInstances(t.seriesId)){
  if(future.id!==t.id&&future.status!=='done'&&validDate(future.occurrence)&&future.occurrence>t.occurrence)carryCheckedSubtasks(t,future)
 }
}
function makeOccurrence(id,record,date){return {...record.template,id:id+'-occ-'+date,seriesId:id,occurrence:date,repeat:'custom',created:date,start:'',due:date,completed:'',status:'todo',subtasks:copySubtasks(record.template.subtasks)}}
// A stable series/date ID avoids duplicate occurrences when devices generate the same copy.
function processRecurring(day=today()){
 let changed=false;
 for(let [id,record] of Object.entries(state.taskRecurrences||{})){
  let r=record?.rule;if(!validateRule(r)||!record.template||typeof record.template.title!=='string')continue;
  const instances=recurrenceInstances(id),dates=new Set(instances.map(t=>t.occurrence)),open=instances.filter(t=>t.status!=='done');
  if(r.policy==='after'&&open.length)continue;
  let d=validDate(record.through)?nextOccurrence(r,record.through):occurrenceOnOrAfter(r,r.anchor);
  if(r.policy==='skip'||r.policy==='after'){
   let floor=day;if(r.policy==='after'&&instances.some(t=>t.status==='done'&&t.completed===day))floor=fromSerial(serial(day)+1)||day;
   if(d&&d<floor)d=occurrenceOnOrAfter(r,floor);
  }
  // Keep every due copy, and keep one upcoming date visible. Catch-up is batched
  // to avoid blocking the browser when a very old daily schedule is imported.
  let future=open.some(t=>validDate(t.occurrence)&&t.occurrence>day&&occurrenceOnOrAfter(r,t.occurrence)===t.occurrence);
  for(let count=0;d&&count<366;count++){
   if(d>day&&future)break;
   if(!dates.has(d)){let copy=makeOccurrence(id,record,d);if(!Object.hasOwn(state.tasks,copy.id)){state.tasks[copy.id]=copy;changed=true}dates.add(d)}
   if(record.through!==d){record.through=d;changed=true}
   if(d>day||r.policy==='after')break;
   d=nextOccurrence(r,d)
  }
 }
 return changed
}
function runRecurring(){if(processRecurring())persist()}
function defaultRule(t){let r=recurrenceRule(t);if(validateRule(r))return r;let anchor=validDate(t.due)?t.due:validDate(t.start)?t.start:today();return {every:1,unit:'weeks',days:[weekday(anchor)],anchor,end:'',policy:'keep'}}
function recurrenceEditor(t){let r=defaultRule(t);return `<div class="wide custom-recurrence" id="custom-recurrence" ${t.repeat==='custom'?'':'hidden'}><h3>Custom recurrence</h3><div class="formgrid"><div><label for="rec-every">Repeat every</label><input id="rec-every" type="number" min="1" max="999" step="1" value="${r.every}"></div><div><label for="rec-unit">Unit</label><select id="rec-unit">${recurrenceUnits.map(u=>`<option value="${u}" ${u===r.unit?'selected':''}>${u[0].toUpperCase()+u.slice(1)}</option>`).join('')}</select></div><div class="wide" id="rec-days" ${r.unit==='weeks'?'':'hidden'}><label>Repeat on</label><div class="rec-weekdays">${recurrenceDays.map((day,i)=>`<label class="rec-day"><input type="checkbox" data-rec-day="${i}" ${r.days.includes(i)?'checked':''}><span>${day}</span></label>`).join('')}</div></div><div><label for="rec-anchor">Schedule starts</label><input id="rec-anchor" type="date" value="${esc(r.anchor)}"></div><div><label for="rec-end">Ends on (optional)</label><input id="rec-end" type="date" value="${esc(r.end||'')}"></div><div class="wide"><label for="rec-policy">If you fall behind</label><select id="rec-policy"><option value="keep" ${r.policy==='keep'?'selected':''}>Keep every copy</option><option value="skip" ${r.policy==='skip'?'selected':''}>Skip missed dates</option><option value="after" ${r.policy==='after'?'selected':''}>Wait until completed</option></select><p class="fieldhelp" id="rec-policy-help"></p></div></div><div class="rec-preview"><label>Upcoming schedule</label><p id="rec-preview" role="status">Choose a valid schedule.</p></div><p class="fieldhelp">The end date is included. The first custom save assigns the scheduled date as the due date and clears the ordinary start date. Future copies use their scheduled date as the due date. Existing copies retain their dates when you edit the series. Select Repeat: none to stop the schedule. Copies are generated while the app is open or when it is reopened.</p></div>`}
function readRecurrence(){return {every:Number($('rec-every').value),unit:$('rec-unit').value,days:[...$('rec-days').querySelectorAll('input:checked')].map(el=>Number(el.dataset.recDay)),anchor:$('rec-anchor').value,end:$('rec-end').value,policy:$('rec-policy').value}}
function updateRecurrenceEditor(){let section=$('custom-recurrence');if(!section)return;section.hidden=$('task-repeat').value!=='custom';if(section.hidden)return;let r=readRecurrence();$('rec-days').hidden=r.unit!=='weeks';$('rec-policy-help').textContent={keep:'Creates every scheduled copy even if earlier ones are still open.',skip:'Skips ungenerated dates before today. Previously created tasks remain.',after:'Creates the next scheduled copy only after the previous one is completed.'}[r.policy]||'';let dates=[];if(validateRule(r)){let d=occurrenceOnOrAfter(r,today());for(let i=0;d&&i<5;i++){dates.push(dateObj(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}));d=nextOccurrence(r,d)}}$('rec-preview').textContent=dates.length?dates.join(' · '):validateRule(r)?'No remaining dates.':'Select a valid interval, start date and weekly days.'}
function stopSeries(id){if(!id)return;if(state.taskRecurrences)delete state.taskRecurrences[id];for(let x of recurrenceInstances(id)){x.repeat='none';delete x.seriesId;delete x.occurrence}}
function configureRecurrence(t,old,r){
 if(!validateRule(r))throw Error('Choose a valid interval (1–999), start date, end date and at least one weekday for weekly recurrence.');
 state.taskRecurrences||=Object.create(null);
 let id=old.seriesId,record=id&&state.taskRecurrences[id];
 if(record){
  let oldRule=record.rule;let changed=!validateRule(oldRule)||['every','unit','anchor','end','policy'].some(k=>oldRule[k]!==r[k])||[...oldRule.days].sort().join(',')!==[...r.days].sort().join(',');
  if(changed){let first=occurrenceOnOrAfter(r,today());record.through=first?fromSerial(serial(first)-1):today()}
  record.rule=r;record.template=recurrenceTemplate(t,old,record.template);t.seriesId=id;t.occurrence=old.occurrence;return
 }
 let first=occurrenceOnOrAfter(r,r.policy==='keep'?r.anchor:today());if(!first)throw Error('The schedule has no occurrence before its end date.');
 id=t.id; t.seriesId=id;t.occurrence=first;t.start='';t.due=first;
 state.taskRecurrences[id]={rule:r,template:recurrenceTemplate(t),through:first}
}

function defaultTask(title=''){return {id:uid(),title,list:state.taskLists[filter]?filter:'',status:'todo',priority:'none',due:filter==='today'?today():'',start:'',created:today(),completed:'',notes:'',tags:isTagFilter(filter)?viewLabel(filter):'',repeat:'none',subtasks:[]}}
function edit(t){let a=t||defaultTask();openDialog($('editor'),head(t?'Task details':'New task')+`<div class="modalbody"><div class="formgrid"><div class="wide"><label>Task title</label><input id="task-title" value="${esc(a.title)}" placeholder="What needs to be done?"></div>${t?`<div class="wide row"><button data-task="export-detail-md" data-id="${esc(t.id)}">Export MD</button><button data-task="export-detail-txt" data-id="${esc(t.id)}">Export TXT</button><span class="fieldhelp">Export current details and notes without saving changes.</span></div>`:''}<div><label>List / project</label><select id="task-list"><option value="">${esc(viewLabel('inbox'))}</option>${ls().map(l=>`<option value="${esc(l.id)}" ${a.list===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select></div><div><label>Status</label><select id="task-status">${statuses.map(x=>`<option value="${x}" ${a.status===x?'selected':''}>${statusName[x]}</option>`).join('')}</select></div><div><label>Priority</label><select id="task-priority">${priorities.map(x=>`<option ${a.priority===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Repeat</label><select id="task-repeat">${['none','daily','weekly','monthly','yearly','custom'].map(x=>`<option value="${x}" ${a.repeat===x?'selected':''}>${x==='custom'?'Custom…':x==='none'?'None':x[0].toUpperCase()+x.slice(1)+' (after completion)'}</option>`).join('')}</select></div>${recurrenceEditor(a)}<div><label>Start date</label><input type="date" id="task-start" value="${esc(a.start)}"></div><div><label>Due date</label><input type="date" id="task-due" value="${esc(a.due)}"></div><div class="wide"><label for="task-tags">Tags (comma separated)</label><input id="task-tags" value="${esc(a.tags)}" placeholder="e.g. Work, Family"><div class="task-tag-chip-list" id="task-tag-choices">${tagChips(a.tags)}</div></div><div class="wide"><label>Notes</label><button data-task="date-note" style="margin-bottom:6px">Insert today's date</button><textarea id="task-notes" class="task-notes">${esc(a.notes)}</textarea></div><div class="wide"><label id="task-subtasks-label">Subtasks</label><p class="task-sub-hint" id="task-subtask-hint">Drag the grip to reorder, or focus it and use ↑ / ↓.</p><div id="task-subtasks" role="group" aria-labelledby="task-subtasks-label">${(a.subtasks||[]).map(subrow).join('')}</div><span id="task-subtask-announcement" class="task-sub-announcement" role="status" aria-live="polite"></span><button data-task="sub-add">＋ Add subtask</button></div></div><p class="fieldhelp">Created: ${esc(a.created)}${a.completed?' · Completed: '+esc(a.completed):''}</p><div class="footer">${t?`<button class="danger" data-task="delete" data-id="${esc(t.id)}">Delete</button><button data-task="duplicate" data-id="${esc(t.id)}">Duplicate</button>`:''}<button data-act="close">Cancel</button><button class="primary" data-task="save" data-id="${t?esc(t.id):''}">Save task</button></div></div>`,'task');$('task-title').focus();updateRecurrenceEditor()}
function subrow(s){return `<div class="task-subrow" data-sub="${esc(s.id)}"><button type="button" class="task-sub-grip" draggable="false" aria-label="Reorder subtask" aria-describedby="task-subtask-hint" title="Drag to reorder, or use the arrow keys"><span aria-hidden="true">⠿</span></button><input type="checkbox" aria-label="Subtask completed" ${s.done?'checked':''}><input type="text" placeholder="Subtask" value="${esc(s.title)}"><button data-task="sub-remove" aria-label="Remove subtask">×</button></div>`}
// BEGIN LIST REORDER — persisted explicit order, pointer and keyboard movement.
// Object key ordering is not reliable after a cloud JSONB round-trip.
// Store a separate ordered ID array; missing/unlisted IDs retain their existing
// order until the first drag or creation, when the entire order is recorded.
function orderedTaskLists(){
 const lists=state.taskLists||{},ids=normalizeTaskListOrder(state.taskListOrder,lists);
 const seen=new Set(ids);
 return [...ids,...Object.keys(lists).filter(id=>!seen.has(id))].map(id=>lists[id]);
}
function taskListSection(open){
 const lists=ls();
 return '<div id="task-lists-order">'+lists.map(l=>`<div class="task-list-row" data-list-id="${esc(l.id)}"><button class="plain task-list-grip" type="button" aria-label="Reorder ${esc(l.name)}" title="Drag to reorder; arrow keys move up or down" ${lists.length<2?'disabled':''}>⠿</button>${nav(l.id,l.name,open.filter(t=>t.list===l.id).length,projectIcon(l))}<button class="plain task-list-edit" data-task="edit-list" data-id="${esc(l.id)}" aria-label="Edit ${esc(l.name)}" title="Edit list">⋯</button></div>`).join('')+'</div><div id="task-list-order-announcement" class="tracker-order-announcement" role="status" aria-live="polite"></div>';
}
function reorderTaskList(id,position){
 const ids=ls().map(l=>l.id),index=ids.indexOf(id);
 if(index<0||!Number.isInteger(position))return false;
 const to=Math.max(0,Math.min(ids.length-1,position));
 if(index===to)return false;
 const previous=state.taskListOrder;
 ids.splice(index,1);ids.splice(to,0,id);
 state.taskListOrder=ids;
 if(!persist()){state.taskListOrder=previous;return false}
 const scroll=$('task-nav')?.closest('.side-scroll'),top=scroll?.scrollTop||0;
 renderTasks();
 if(scroll)scroll.scrollTop=top;
 const row=[...($('task-lists-order')?.children||[])].find(r=>r.dataset.listId===id);
 const handle=row?.querySelector('.task-list-grip');
 handle?.focus({preventScroll:true});
 handle?.scrollIntoView({block:'nearest',inline:'nearest'});
 const live=$('task-list-order-announcement');
 if(live)live.textContent='List moved to position '+(to+1)+' of '+ids.length+'.';
 return true;
}
let listDrag=null;
function validListDrag(d){
 return d&&d.list.isConnected&&d.row.parentElement===d.list&&$('task-lists-order')===d.list&&
   ls().map(l=>l.id).join('\u0000')===d.order;
}
function clearListMarker(d){
 if(d.marker)d.marker.classList.remove('task-list-before','task-list-after');
 d.marker=null;
}
function markListDrop(d){
 if(!validListDrag(d))return;
 const rows=[...d.list.children],others=rows.filter(r=>r!==d.row);
 let position=others.findIndex(r=>{const box=r.getBoundingClientRect();return d.y<box.top+box.height/2});
 if(position<0)position=others.length;
 if(position===d.position&&d.marker?.isConnected)return;
 clearListMarker(d);d.position=position;
 if(position===rows.indexOf(d.row))return;
 d.marker=others[position]||others.at(-1);
 if(d.marker)d.marker.classList.add(position<others.length?'task-list-before':'task-list-after');
}
function insideListDrop(d){
 const box=d.list.getBoundingClientRect(),clip=d.scroll.getBoundingClientRect();
 return d.x>=box.left&&d.x<=box.right&&d.y>=Math.max(0,box.top-8,clip.top)&&d.y<=Math.min(window.innerHeight,box.bottom+8,clip.bottom);
}
function stepListScroll(){
 const d=listDrag;if(!d||!d.active)return;
 if(!validListDrag(d)){finishListDrag(false);return}
 const box=d.scroll.getBoundingClientRect(),top=Math.max(0,box.top),bottom=Math.min(window.innerHeight,box.bottom),edge=Math.min(56,(bottom-top)/4);
 let delta=0;
 if(d.x>=box.left-12&&d.x<=box.right+12&&d.y>=top-12&&d.y<=bottom+12){
  if(d.y<top+edge)delta=-Math.min(16,Math.max(0,(top+edge-d.y)/3));
  else if(d.y>bottom-edge)delta=Math.min(16,Math.max(0,(d.y-bottom+edge)/3));
 }
 if(delta){const before=d.scroll.scrollTop;d.scroll.scrollTop+=delta;if(d.scroll.scrollTop!==before)markListDrop(d)}
 d.frame=requestAnimationFrame(stepListScroll);
}
function finishListDrag(commit){
 const d=listDrag;if(!d)return;
 listDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 clearListMarker(d);d.row.classList.remove('task-list-dragging');
 try{if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer)}catch{}
 if(commit&&d.active&&validListDrag(d)&&insideListDrop(d))reorderTaskList(d.row.dataset.listId,d.position);
}
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('.task-list-grip');
 if(!handle||handle.disabled||e.button!==0||e.isPrimary===false||listDrag)return;
 const row=handle.closest('.task-list-row'),list=$('task-lists-order'),scroll=list?.closest('.side-scroll');
 if(!row||!list||!scroll||row.parentElement!==list||list.children.length<2)return;
 e.preventDefault();handle.focus({preventScroll:true});
 const index=[...list.children].indexOf(row);
 listDrag={handle,row,list,scroll,pointer:e.pointerId,startY:e.clientY,x:e.clientX,y:e.clientY,position:index,order:ls().map(l=>l.id).join('\u0000'),active:false,frame:0,marker:null};
 try{handle.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const d=listDrag;if(!d||e.pointerId!==d.pointer)return;
 if(!validListDrag(d)){finishListDrag(false);return}
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.abs(d.y-d.startY)<5)return;
  d.active=true;d.row.classList.add('task-list-dragging');d.frame=requestAnimationFrame(stepListScroll);
 }
 e.preventDefault();markListDrop(d);
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=listDrag;if(!d||e.pointerId!==d.pointer)return;
 d.x=e.clientX;d.y=e.clientY;
 if(d.active){e.preventDefault();markListDrop(d)}
 finishListDrag(true);
});
for(const event of ['pointercancel','lostpointercapture']){
 document.addEventListener(event,e=>{if(listDrag&&e.pointerId===listDrag.pointer)finishListDrag(false)});
}
document.addEventListener('keydown',e=>{
 if(listDrag&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finishListDrag(false);return}
 const handle=e.target.closest('.task-list-grip');
 if(!handle||handle.disabled||listDrag||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const row=handle.closest('.task-list-row'),list=$('task-lists-order');
 if(!list||row?.parentElement!==list)return;
 e.preventDefault();
 const index=[...list.children].indexOf(row);
 const position=e.key==='Home'?0:e.key==='End'?list.children.length-1:index+(e.key==='ArrowUp'?-1:1);
 reorderTaskList(row.dataset.listId,position);
});
window.addEventListener('blur',()=>finishListDrag(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishListDrag(false)});
// END LIST REORDER

// BEGIN SUBTASK REORDER — pointer-based desktop/touch drag and keyboard movement.
// The order of the original DOM rows is the draft order. Moving nodes instead
// of rebuilding HTML keeps their IDs, typed text, checkboxes and draft values.
function readTaskSubtasks(){return [...$('task-subtasks').children].map(row=>({id:row.dataset.sub,title:row.querySelector('input[type=text]').value.trim(),done:row.querySelector('input[type=checkbox]').checked})).filter(s=>s.title)}
function moveSubtaskRow(list,row,position){
 if(!list||row.parentElement!==list)return false;
 const rows=[...list.children],index=rows.indexOf(row),others=rows.filter(r=>r!==row);
 const to=Math.max(0,Math.min(others.length,position));
 if(index===to)return false;
 list.insertBefore(row,others[to]||null);
 return true;
}
function announceSubtaskMove(list,row){
 const live=$('task-subtask-announcement');
 if(live)live.textContent='Subtask moved to position '+([...list.children].indexOf(row)+1)+' of '+list.children.length+'.';
}
let subtaskDrag=null;
function validSubtaskDrag(d){return d&&d.list.isConnected&&d.row.parentElement===d.list&&d.dialog.open}
function subtaskDropIndex(d,y){
 const others=[...d.list.children].filter(r=>r!==d.row);
 let position=others.findIndex(r=>{const box=r.getBoundingClientRect();return y<box.top+box.height/2});
 return position<0?others.length:position;
}
function clearSubtaskMarker(d){
 if(d.marker)d.marker.classList.remove('task-sub-before','task-sub-after');
 d.marker=null;
}
function markSubtaskDrop(d){
 if(!validSubtaskDrag(d))return;
 const position=subtaskDropIndex(d,d.y),index=[...d.list.children].indexOf(d.row);
 if(position===d.position&&d.marker?.isConnected)return;
 clearSubtaskMarker(d);d.position=position;
 if(position===index)return;
 const others=[...d.list.children].filter(r=>r!==d.row);
 d.marker=others[position]||others.at(-1);
 if(d.marker)d.marker.classList.add(position<others.length?'task-sub-before':'task-sub-after');
}
function insideSubtaskDialog(d){
 const box=d.dialog.getBoundingClientRect();
 return d.x>=box.left&&d.x<=box.right&&d.y>=Math.max(0,box.top)&&d.y<=Math.min(window.innerHeight,box.bottom);
}
function stepSubtaskScroll(){
 const d=subtaskDrag;if(!d||!d.active)return;
 if(!validSubtaskDrag(d)){endSubtaskDrag(false);return}
 const box=d.dialog.getBoundingClientRect(),top=Math.max(0,box.top),bottom=Math.min(window.innerHeight,box.bottom),edge=Math.min(64,(bottom-top)/4);
 let delta=0;
 if(d.x>=box.left-20&&d.x<=box.right+20&&d.y>=top-20&&d.y<=bottom+20){
  if(d.y<top+edge)delta=-Math.min(18,Math.max(0,(top+edge-d.y)/3));
  else if(d.y>bottom-edge)delta=Math.min(18,Math.max(0,(d.y-(bottom-edge))/3));
 }
 if(delta){
  const before=d.dialog.scrollTop;d.dialog.scrollTop+=delta;
  if(d.dialog.scrollTop!==before)markSubtaskDrop(d);
 }
 d.frame=requestAnimationFrame(stepSubtaskScroll);
}
function endSubtaskDrag(commit){
 const d=subtaskDrag;if(!d)return;
 // Clear state before releasing pointer capture; lostpointercapture may fire.
 subtaskDrag=null;
 if(d.frame)cancelAnimationFrame(d.frame);
 clearSubtaskMarker(d);d.row.classList.remove('task-sub-dragging');
 try{if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer)}catch{}
 if(commit&&d.active&&validSubtaskDrag(d)&&insideSubtaskDialog(d)&&moveSubtaskRow(d.list,d.row,d.position)){
  announceSubtaskMove(d.list,d.row);
  d.handle.focus({preventScroll:true});
 }
}
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('.task-sub-grip');
 if(!handle||e.button!==0||e.isPrimary===false||subtaskDrag)return;
 const row=handle.closest('.task-subrow'),list=$('task-subtasks'),dialog=$('editor');
 if(!row||!list||row.parentElement!==list||list.children.length<2||!dialog.open)return;
 e.preventDefault();
 handle.focus({preventScroll:true});
 const index=[...list.children].indexOf(row);
 subtaskDrag={handle,row,list,dialog,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,position:index,active:false,frame:0,marker:null};
 try{handle.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 const d=subtaskDrag;if(!d||e.pointerId!==d.pointer)return;
 if(!validSubtaskDrag(d)){endSubtaskDrag(false);return}
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.abs(d.y-d.startY)<5)return;
  d.active=true;d.row.classList.add('task-sub-dragging');d.frame=requestAnimationFrame(stepSubtaskScroll);
 }
 e.preventDefault();markSubtaskDrop(d);
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=subtaskDrag;if(!d||e.pointerId!==d.pointer)return;
 d.x=e.clientX;d.y=e.clientY;
 if(d.active){e.preventDefault();markSubtaskDrop(d)}
 endSubtaskDrag(true);
});
for(const event of ['pointercancel','lostpointercapture']){
 document.addEventListener(event,e=>{if(subtaskDrag&&e.pointerId===subtaskDrag.pointer)endSubtaskDrag(false)});
}
document.addEventListener('keydown',e=>{
 if(subtaskDrag&&e.key==='Escape'){e.preventDefault();e.stopPropagation();endSubtaskDrag(false);return}
 const handle=e.target.closest('.task-sub-grip');
 if(!handle||subtaskDrag||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 const row=handle.closest('.task-subrow'),list=$('task-subtasks');
 if(!list||row?.parentElement!==list)return;
 e.preventDefault();
 const index=[...list.children].indexOf(row);
 const position=e.key==='Home'?0:e.key==='End'?list.children.length-1:index+(e.key==='ArrowUp'?-1:1);
 if(moveSubtaskRow(list,row,position)){
  announceSubtaskMove(list,row);handle.focus({preventScroll:true});handle.scrollIntoView({block:'nearest',inline:'nearest'});
 }
});
$('editor').addEventListener('close',()=>endSubtaskDrag(false));
window.addEventListener('blur',()=>endSubtaskDrag(false));
// END SUBTASK REORDER
function nextDue(d,r){if(r==='daily')return shift(d,1);if(r==='weekly')return shift(d,7);let x=dateObj(d),day=x.getDate();x.setDate(1);if(r==='monthly')x.setMonth(x.getMonth()+1);else x.setFullYear(x.getFullYear()+1);let last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(day,last));return localDate(x)}
function complete(t){
 t.status='done';t.completed=today();
 if(t.repeat==='custom'){carryCustomProgress(t);return}
 if(t.repeat&&t.repeat!=='none'){
  let id=t.id+'-next-'+t.completed,next=state.tasks[id];
  if(!next)state.tasks[id]={...t,id,created:t.completed,start:'',due:nextDue(t.due&&t.due>t.completed?t.due:t.completed,t.repeat),status:'todo',completed:'',subtasks:copySubtasks(t.subtasks)};
  else if(next.status!=='done')carryCheckedSubtasks(t,next)
 }
}
function saveEdit(id){let old=id?task(id):defaultTask(),title=$('task-title').value.trim();if(!title)throw Error('Enter a task title.');let start=$('task-start').value,due=$('task-due').value;if(start&&due&&start>due&&($('task-repeat').value!=='custom'||old.seriesId))throw Error('Due date cannot precede start date.');let t={...old,title,list:$('task-list').value,priority:$('task-priority').value,repeat:$('task-repeat').value,start,due,tags:$('task-tags').value,notes:$('task-notes').value,subtasks:readTaskSubtasks(),status:$('task-status').value};if(t.repeat==='custom')configureRecurrence(t,old,readRecurrence());else if(old.seriesId){if(!confirm('Stop this custom recurring schedule? Existing copies will be kept.'))return;stopSeries(old.seriesId);delete t.seriesId;delete t.occurrence}if(t.status==='done'&&old.status!=='done')complete(t);else if(t.status!=='done')t.completed='';state.tasks[t.id]=t;$('editor').close();save();notify('Task saved')}
function listDialog(l){openDialog($('editor'),head(l?'Edit list / project':'New list / project')+`<div class="modalbody"><label>List name</label><input id="task-list-name" value="${esc(l?.name||'')}"><label for="task-list-color" style="margin-top:14px">Project color</label><input class="task-tag-color-field" type="color" id="task-list-color" value="${esc(projectColor(l))}"><div class="footer">${l?`<button class="danger" data-task="delete-list" data-id="${esc(l.id)}">Delete list</button>`:''}<button class="primary" data-task="save-list" data-id="${esc(l?.id||'')}">Save list</button></div></div>`)}
function exportTaskEditor(t,format){
 let title=$('task-title').value.trim();if(!title)throw Error('Enter a task title first.');
 let status=$('task-status').value,repeat=$('task-repeat').value;
 let draft={...t,title,list:$('task-list').value,status,priority:$('task-priority').value,repeat,start:$('task-start').value,due:$('task-due').value,tags:$('task-tags').value,notes:$('task-notes').value,completed:status==='done'?t.completed:'',subtasks:readTaskSubtasks()};
 let rule=repeat==='custom'?readRecurrence():null;if(rule&&!validateRule(rule))throw Error('Choose a valid custom repeat schedule before exporting.');
 if(repeat!=='custom'){delete draft.seriesId;delete draft.occurrence}
 window.lifeExport.exportTask(draft,format,{project:listName(draft.list),rule,draft:true})
}
function exportTasks(){openDialog($('editor'),head('Export tasks')+`<div class="modalbody"><p>Exports all tasks, including completed tasks, notes and subtasks.</p><div class="exportgrid" style="margin-top:12px">${['xlsx','csv','txt','md','json'].map(x=>`<button data-task="download" data-id="${x}">${x.toUpperCase()}</button>`).join('')}<button data-note-export="notes" data-format="md">Organized notes ZIP (MD)</button><button data-note-export="notes" data-format="txt">Organized notes ZIP (TXT)</button><button data-note-export="records" data-format="md">Complete records ZIP (MD)</button></div></div>`)}
function downloadTasks(ext){let a=ts(),r=[['Title','List','Status','Priority','Created','Start','Due','Completed','Repeat','Tags','Notes','Subtasks'],...a.map(t=>[t.title,listName(t.list),statusName[t.status],t.priority,t.created,t.start,t.due,t.completed,recurrenceLabel(t),t.tags,t.notes,(t.subtasks||[]).map(s=>(s.done?'[x] ':'[ ] ')+s.title).join('\n')])],n='life-tracker-tasks-'+today();if(ext==='xlsx')return download(n+'.xlsx',xlsx(r),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');if(ext==='json')return download(n+'.json',JSON.stringify({tasks:state.tasks,taskLists:state.taskLists,taskListOrder:state.taskListOrder,taskTags:state.taskTags,taskRecurrences:state.taskRecurrences},null,2),'application/json');if(ext==='csv')return download(n+'.csv','\ufeff'+r.map(row=>row.map(x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv');let text=a.map(t=>`${ext==='md'?'## ':''}${t.title}\nList: ${listName(t.list)} | ${statusName[t.status]} | Priority: ${t.priority}\nCreated: ${t.created} | Start: ${t.start||'—'} | Due: ${t.due||'—'} | Completed: ${t.completed||'—'}\nTags: ${t.tags||''}\nRepeat: ${recurrenceLabel(t)}\n${t.notes||''}\n${(t.subtasks||[]).map(s=>'- ['+(s.done?'x':' ')+'] '+s.title).join('\n')}`).join('\n\n---\n\n');download(n+'.'+ext,text,ext==='md'?'text/markdown':'text/plain')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-task]');if(!b)return;let id=b.dataset.id,t=task(id);try{switch(b.dataset.task){case'outline':changeMode('outline');break;case'track':changeMode('track');break;case'tasks':changeMode('tasks');break;case'zoom-out':changeTaskZoom(-10);break;case'zoom-in':changeTaskZoom(10);break;case'zoom-reset':changeTaskZoom(0);break;case'filter':filter=id;query='';$('sidebar').classList.remove('open');renderTasks();break;case'new':edit();break;case'edit':if(t)edit(t);break;case'export-detail-md':if(t)exportTaskEditor(t,'md');break;case'export-detail-txt':if(t)exportTaskEditor(t,'txt');break;case'notes':if(t){edit(t);$('task-notes').focus()}break;case'views-toggle':viewsOpen=!viewsOpen;rememberTaskSections();renderTasks();break;case'projects-toggle':projectsOpen=!projectsOpen;rememberTaskSections();renderTasks();break;case'tags-toggle':tagsOpen=!tagsOpen;rememberTaskSections();renderTasks();break;case'tag-new':tagDialog('');break;case'tag-edit':tagDialog(id);break;case'tag-save':saveTag(id);break;case'tag-delete':deleteTag(id);break;case'tag-pick':pickTag(id);break;case'view-settings':viewSettings(id);break;case'view-save':saveView(id);break;case'view-reset':$('task-view-label').value=taskViewDefaults[id];break;case'layout':saveLayout(layout==='list'?'board':'list');renderTasks();break;case'toggle':if(t){if(t.status==='done'){t.status='todo';t.completed=''}else complete(t);save()}break;case'save':saveEdit(id);break;case'delete':if(t&&confirm(t.seriesId?'Delete this copy permanently? The recurring schedule will continue. To stop it, set Repeat to none first.':'Delete this task permanently?')){delete state.tasks[id];$('editor').close();save()}break;case'duplicate':if(t){let a={...t,id:uid(),title:t.title+' (copy)',created:today(),status:'todo',completed:'',subtasks:(t.subtasks||[]).map(s=>({...s,id:uid(),done:false}))};if(a.seriesId){delete a.seriesId;delete a.occurrence;a.repeat='none'}state.tasks[a.id]=a;$('editor').close();save()}break;case'date-note':{let a=$('task-notes');a.setRangeText((a.selectionStart?'\n':'')+today()+'\n',a.selectionStart,a.selectionEnd,'end');a.focus();break}case'sub-add':$('task-subtasks').insertAdjacentHTML('beforeend',subrow({id:uid(),title:'',done:false}));$('task-subtasks').lastElementChild.querySelector('input[type=text]').focus();break;case'sub-remove':b.closest('.task-subrow').remove();break;case'new-list':listDialog();break;case'edit-list':listDialog(state.taskLists[id]);break;case'save-list':{let name=$('task-list-name').value.trim();if(!name)throw Error('Enter a list name.');let k=id||uid();const newList=!Object.hasOwn(state.taskLists,k),previousOrder=ls().map(l=>l.id);let color=$('task-list-color').value;state.taskLists[k]={...state.taskLists[k],id:k,name,color:validTaskTagColor(color)?color:projectColor({id:k})};if(newList)state.taskListOrder=[...previousOrder,k];projectsOpen=true;rememberTaskSections();filter=k;$('editor').close();save();break}case'delete-list':if(confirm('Delete this list? Its tasks will move to '+viewLabel('inbox')+'.')){for(let t of ts())if(t.list===id)t.list='';for(let rec of Object.values(state.taskRecurrences||{}))if(rec.template?.list===id)rec.template.list='';delete state.taskLists[id];state.taskListOrder=(state.taskListOrder||[]).filter(k=>k!==id);filter='inbox';$('editor').close();save()}break;case'export':exportTasks();break;case'download':downloadTasks(id);break}}catch(err){notify(err.message,true)}});
document.addEventListener('input',e=>{if(e.target.id==='task-search'){query=e.target.value;renderResults()}if(e.target.id==='task-tags')refreshTagChips();if(e.target.id?.startsWith('rec-'))updateRecurrenceEditor()});document.addEventListener('change',e=>{if(e.target.id==='task-repeat'||e.target.id?.startsWith('rec-')||e.target.dataset?.recDay!==undefined)updateRecurrenceEditor();if(e.target.id==='task-sort'){sort=e.target.value;renderResults()}if(e.target.id==='task-priority-filter'){priority=e.target.value;renderResults()}});function clearDragMarks(){document.querySelectorAll('.task-core-row').forEach(row=>row.classList.remove('task-view-before','task-view-after','task-view-dragging'))}
document.addEventListener('dragstart',e=>{let grip=e.target.closest('.task-view-grip');if(!grip)return;draggedView=grip.dataset.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',draggedView);grip.closest('.task-core-row').classList.add('task-view-dragging')});
document.addEventListener('dragover',e=>{let row=e.target.closest('.task-core-row');if(!draggedView||!row)return;e.preventDefault();e.dataTransfer.dropEffect='move';document.querySelectorAll('.task-core-row').forEach(r=>r.classList.remove('task-view-before','task-view-after'));if(row.dataset.taskView!==draggedView){let box=row.getBoundingClientRect();row.classList.add(e.clientY<box.top+box.height/2?'task-view-before':'task-view-after')}});
document.addEventListener('drop',e=>{let row=e.target.closest('.task-core-row');if(!draggedView||!row)return;e.preventDefault();let id=draggedView,target=row.dataset.taskView;draggedView=null;let box=row.getBoundingClientRect(),after=e.clientY>=box.top+box.height/2;clearDragMarks();if(id===target)return;let conf=normalizeTaskViews(state.taskViews),remaining=conf.order.filter(x=>x!==id),pos=remaining.indexOf(target)+(after?1:0);state.taskViews=repositionView(id,pos,conf);save()});
document.addEventListener('dragend',()=>{draggedView=null;clearDragMarks()});
function refreshTaskDay(){let changed=processRecurring();if(changed)persist();if(mode==='tasks'&&(changed||today()!==lastTaskDay))renderTasks()}
window.addEventListener('focus',refreshTaskDay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTaskDay()});
setInterval(()=>{if(!document.hidden)refreshTaskDay()},30000);
window.lifeTaskView={
 capture:()=>({mode,filter,layout,query,sort,priority,viewsOpen,projectsOpen,tagsOpen}),
 restore(x={}){
  if(['tasks','track','outline'].includes(x.mode))mode=x.mode;
  if(typeof x.filter==='string'&&(Object.hasOwn(taskViewDefaults,x.filter)||Object.hasOwn(state.taskLists,x.filter)||Object.hasOwn(state.taskTags,x.filter))){
   filter=x.filter;query=typeof x.query==='string'?x.query:''
  }
  if(filter===x.filter&&!Object.hasOwn(layouts,filter)&&['list','board'].includes(x.layout))saveLayout(x.layout);
  layout=layouts[filter]||'list';
  if(['due','priority','created','title'].includes(x.sort))sort=x.sort;
  if(['all',...priorities].includes(x.priority))priority=x.priority;
  if(typeof x.viewsOpen==='boolean')viewsOpen=x.viewsOpen;
  if(typeof x.projectsOpen==='boolean')projectsOpen=x.projectsOpen;
  if(typeof x.tagsOpen==='boolean')tagsOpen=x.tagsOpen
 }
};
const originalRender=render;render=function(){originalRender();renderTasks()};renderTasks();
})();
