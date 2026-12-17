/* Local, read-only exports for Obsidian and other document readers. */
(()=>{
'use strict';
const plain=v=>String(v??'');
const scalar=v=>JSON.stringify(plain(v)).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const dateProperty=v=>validDate(v)?v:'null';
const listProperty=a=>'['+a.map(scalar).join(', ')+']';
const oneLine=v=>plain(v).replace(/[\r\n\u2028\u2029]+/g,' ').trim();
const heading=v=>oneLine(v).replace(/[\\`*_[\]<>#|]/g,'\\$&');
function safePart(v,fallback='Untitled'){
 let x=plain(v).normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g,'-').replace(/\s+/g,' ').trim().replace(/^[. ]+|[. ]+$/g,'');
 let bounded='',bytes=0;for(const ch of x){let n=new TextEncoder().encode(ch).length;if(bytes+n>86)break;bounded+=ch;bytes+=n}x=bounded.replace(/[. ]+$/g,'')||fallback;
 if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x))x='_'+x;
 return x
}
function obsidianTag(v){
 let s=plain(v).normalize('NFC').trim().replace(/^#+/,'').replace(/[^\p{L}\p{N}_/-]+/gu,'-').replace(/^[-/]+|[-/]+$/g,'').replace(/\/{2,}/g,'/');
 return s?(/\p{L}|[_-]/u.test(s)?s:'tag-'+s):''
}
function tagProperties(names){return [...new Set(names.map(obsidianTag).filter(Boolean))]}
function yaml(fields){return '---\n'+fields.map(([key,val])=>key+': '+val).join('\n')+'\n---\n\n'}
function dateText(v){return validDate(v)?v:'Not recorded'}
function taskProject(t){return state.taskLists[t.list]?.name||state.taskViews?.labels?.inbox||'Collect'}
function taskStatus(t){return {todo:'To do',doing:'In progress',done:'Completed'}[t.status]||'Unknown'}
function recurrenceSummary(t,rule){
 if(t.repeat!=='custom')return t.repeat||'none';
 const r=rule||state.taskRecurrences?.[t.seriesId]?.rule;
 if(!r)return 'Custom schedule (details unavailable)';
 let s='Every '+r.every+' '+r.unit;
 if(r.unit==='weeks'&&Array.isArray(r.days))s+=' on '+r.days.map(d=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][d]).filter(Boolean).join(', ');
 return s+'; starts '+dateText(r.anchor)+'; ends '+(r.end||'Never')+'; '+({keep:'Keep every copy',skip:'Skip missed dates',after:'Wait until completed'}[r.policy]||plain(r.policy))
}
function noteBody(note,format){return plain(note).trim()?plain(note):(format==='md'?'*No note recorded.*':'No note recorded.')}
function block(label,value,format){return (format==='md'?'## ':'')+label+'\n\n'+value+'\n'}
function taskDocument(t,format='md',options={}){
 let project=options.project||taskProject(t),names=splitTaskTags(t.tags),repeat=recurrenceSummary(t,options.rule),status=taskStatus(t),md=format==='md';
 let fields=[['kind',scalar('task')],['title',scalar(t.title)],['record_id',scalar(t.id)],['project',scalar(project)],['status',scalar(status)],['priority',scalar(t.priority||'none')],['created',dateProperty(t.created)],['start',dateProperty(t.start)],['due',dateProperty(t.due)],['completed',dateProperty(t.completed)],['repeat',scalar(repeat)],['tags',listProperty(tagProperties(names))],['tag_names',listProperty(names)]];
 if(t.seriesId)fields.push(['series_id',scalar(t.seriesId)],['occurrence',dateProperty(t.occurrence)]);
 if(options.draft)fields.push(['exported_from',scalar('task editor (current form)')]);
 let text=md?yaml(fields)+'# '+heading(t.title)+'\n\n':oneLine(t.title)+'\n'+
  'Project: '+project+'\nStatus: '+status+'\nPriority: '+plain(t.priority||'none')+'\nCreated: '+dateText(t.created)+'\nStart: '+dateText(t.start)+'\nDue: '+dateText(t.due)+'\nCompleted: '+dateText(t.completed)+'\nTags: '+names.join(', ')+'\nRepeat: '+repeat+'\nRecord ID: '+plain(t.id)+'\n'+(options.draft?'Source: Current editor form (not saved by export)\n':'')+'\n';
 text+=block('Notes',noteBody(t.notes,format),format);
 if(!options.notesOnly){let subt=(Array.isArray(t.subtasks)?t.subtasks:[]).map(x=>'- ['+(x.done?'x':' ')+'] '+(md?heading(x.title):oneLine(x.title))).join('\n');text+='\n'+block('Subtasks',subt||'No subtasks recorded.',format)}
 return text
}
function trackerDocument(m,format='md',options={}){
 let md=format==='md',kind=labelFor(m.kind),start=startFor(m),status=statusFor(m),names=[plain(m.category)].filter(Boolean),note=options.note===undefined?m.note:options.note;
 let fields=[['kind',scalar('tracker')],['title',scalar(m.name)],['record_id',scalar(m.id)],['section',scalar(kind)],['category',scalar(m.category)],['status',scalar(status)],['start',dateProperty(start)],['completed',dateProperty(m.completedAt)],['tracking_style',scalar(m.type)],['unit',scalar(m.unit)],['goal',m.goal==null?'null':Number.isFinite(m.goal)?String(m.goal):scalar(m.goal)],['weekly_target',Number.isFinite(m.weekly)?String(m.weekly):'null'],['tags',listProperty(tagProperties(names))],['tag_names',listProperty(names)]];
 let text=md?yaml(fields)+'# '+heading(m.name)+'\n\n':oneLine(m.name)+'\nSection: '+kind+'\nCategory: '+plain(m.category)+'\nStatus: '+status+'\nStarted: '+dateText(start)+'\nCompleted: '+dateText(m.completedAt)+'\nTracking style: '+plain(m.type)+'\nUnit: '+plain(m.unit)+'\nDaily goal: '+plain(m.goal??'Not set')+'\nWeekly target: '+plain(m.weekly)+'\nRecord ID: '+plain(m.id)+'\n\n';
 text+=block('Notes',noteBody(note,format),format);
 if(!options.notesOnly){
  const history=historyFor(m);
  const vals=history.map(([d,v])=>md?'| '+d+' | '+plain(display(m,v)).replace(/\|/g,'\\|').replace(/\r?\n/g,' ')+' |':d+' — '+display(m,v));
  text+='\n'+block('Recorded history',history.length?(md?'| Date | Value |\n| --- | --- |\n':'')+vals.join('\n'):'No recorded entries.',format);
 }
 return text
}
function dailyDocument(d,note,format){return format==='md'?yaml([['kind',scalar('daily-note')],['date',dateProperty(d)]])+'# Daily note — '+d+'\n\n'+plain(note)+'\n':'Daily note — '+d+'\n\n'+plain(note)+'\n'}
function documentName(title,id,format){return safePart(title)+' — '+safePart(id,'record')+'.'+format}
function archiveFiles(format='md',details=false){
 const files=Object.create(null),used=new Set();
 function add(folder,name,content){let path=folder+'/'+name,i=2,ext='.'+format,base=path.slice(0,-ext.length);while(used.has(path.normalize('NFC').toLowerCase()))path=base+' ('+i+++')'+ext;used.add(path.normalize('NFC').toLowerCase());files[path]=content}
 for(let d of dates()){let n=state.entries[d]?.notes;if(typeof n==='string'&&n.trim())add('Daily Notes/'+d.slice(0,7),d+'.'+format,dailyDocument(d,n,format))}
 for(let m of state.metrics){if(details||plain(m.note).trim())add((details?'Trackers':'Tracker Notes')+'/'+safePart(m.category,'Uncategorized'),documentName(m.name,m.id,format),trackerDocument(m,format,{notesOnly:!details}))}
 for(let t of Object.values(state.tasks||{})){if(details||plain(t.notes).trim())add((details?'Tasks':'Task Notes')+'/'+safePart(taskProject(t),'Collect'),documentName(t.title,t.id,format),taskDocument(t,format,{notesOnly:!details}))}
 return files
}
function exportArchive(format='md',details=false){let files=archiveFiles(format,details),count=Object.keys(files).length;if(!count){notify('No saved '+(details?'records':'notes')+' to export.');return}if(count>65535)throw Error('Too many files for one ZIP archive. Export individual records instead.');download('life-tracker-'+(details?'records':'notes')+'-'+today()+'-'+format+'.zip',zip(files),'application/zip');notify(count+' files exported')}
function exportTask(t,format,options={}){download(documentName(t.title,t.id,format),taskDocument(t,format,options),format==='md'?'text/markdown;charset=utf-8':'text/plain;charset=utf-8');notify('Task details exported')}
function exportTracker(m,format,options={}){download(documentName(m.name,m.id,format),trackerDocument(m,format,options),format==='md'?'text/markdown;charset=utf-8':'text/plain;charset=utf-8');notify('Tracker details exported')}
window.lifeExport={exportArchive,exportTask,exportTracker,archiveFiles,taskDocument,trackerDocument,safePart};
document.addEventListener('click',e=>{const b=e.target.closest('[data-note-export]');if(!b)return;try{let {noteExport:action,format='md',id}=b.dataset;if(action==='notes'||action==='records')exportArchive(format,action==='records');else if(action==='tracker'){let m=metric(id);if(m)exportTracker(m,format)}else if(action==='tracker-note'){let m=metric(id);if(m)exportTracker(m,format,{note:$('tracker-note-text').value})}}catch(err){notify(err.message,true)}});
})();
