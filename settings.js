/* Device-specific appearance. No tracker or task data is modified by this module. */
(()=>{'use strict';
const KEY='life-tracker-appearance-v1';
const defaults=Object.freeze({fontSize:14,rightFontSize:16,font:'system',theme:'original',accent:'#379de0',text:'#25313a',density:'standard'});
const themes={
 original:{label:'Original blue',background:'#f8fafb',sideTop:'#e2edf5',sideBottom:'#f1f5f7',line:'#d9e1e6'},
 neutral:{label:'Neutral gray',background:'#f7f7f7',sideTop:'#e9e9e9',sideBottom:'#f1f1f1',line:'#d8d8d8'},
 warm:{label:'Warm paper',background:'#fffaf2',sideTop:'#f2e6d2',sideBottom:'#f9f1e4',line:'#e0d5c4'},
 mint:{label:'Soft green',background:'#f5faf7',sideTop:'#dceee5',sideBottom:'#eef6f0',line:'#d2e3da'}
};
const fonts={system:['System default','Inter,Segoe UI,system-ui,sans-serif'],arial:['Arial','Arial,Helvetica,sans-serif'],serif:['Georgia','Georgia,serif'],mono:['Monospace','Consolas,monospace']};
const densities={standard:'Standard',compact:'Compact',comfortable:'Comfortable'};
const hex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
function normalizeAppearance(x){x=x&&typeof x==='object'?x:{};let n=Number(x.fontSize),r=Number(x.rightFontSize),fontSize=Number.isFinite(n)?Math.max(12,Math.min(18,Math.round(n))):defaults.fontSize;return {fontSize,rightFontSize:Number.isFinite(r)&&r>0?Math.max(12,Math.min(24,Math.round(r))):Math.max(defaults.rightFontSize,fontSize),font:Object.hasOwn(fonts,x.font)?x.font:defaults.font,theme:Object.hasOwn(themes,x.theme)?x.theme:defaults.theme,accent:hex(x.accent)?x.accent.toLowerCase():defaults.accent,text:hex(x.text)?x.text.toLowerCase():defaults.text,density:Object.hasOwn(densities,x.density)?x.density:defaults.density}}
let saved=defaults,editing=false;
// BEGIN GLOBAL VIEW SETTINGS
const viewKey='life-tracker-resume-v1';
let remember=true,preferredPeriod=30;
function saveViews(){
 try{
  const data=remember?{enabled:true,tasks:window.lifeTaskView.capture(),outliner:window.lifeOutline.capture(),
   tracker:{view,search:$('search').value,end:end===today()?'today':end,period:preferredPeriod}}:{enabled:false};
  localStorage.setItem(viewKey,JSON.stringify(data));return true
 }catch{return false}
}
function restoreViews(){
 let x;try{x=JSON.parse(localStorage.getItem(viewKey))}catch{return}
 if(!x||typeof x!=='object')return;
 remember=x.enabled!==false;if(!remember)return;
 const t=x.tracker||{};
 if(['all','completed','kind:Habit','kind:Work','kind:Project'].includes(t.view)||state.types.some(k=>'type:'+k.id===t.view)){
  view=t.view;$('search').value=typeof t.search==='string'?t.search:''
 }
 end=validDate(t.end)?t.end:today();
 if([0,7,30,90,365].includes(t.period))preferredPeriod=t.period;
 window.lifeOutline.restore(x.outliner);window.lifeTaskView.restore(x.tasks||{});render()
}
window.lifeGraphPeriod=()=>preferredPeriod;
restoreViews();
for(const name of ['click','input','change','keydown','focusin','pointerup'])document.addEventListener(name,e=>{
 if(!remember)return;
 if(name==='change'&&e.target.id==='graph-period')preferredPeriod=Number(e.target.value);
 if(name==='keydown'&&!['Tab','Enter','Backspace','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 if(name==='input'&&!['task-search','search','ol-find'].includes(e.target.id))return;
 queueMicrotask(saveViews)
});
window.addEventListener('pagehide',saveViews);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveViews()});
// END GLOBAL VIEW SETTINGS
try{let raw=localStorage.getItem(KEY);if(raw)saved=normalizeAppearance(JSON.parse(raw))}catch{}
function components(color){return color.slice(1).match(/../g).map(x=>parseInt(x,16))}
function mix(a,b,amount){let x=components(a),y=components(b);return '#'+x.map((v,i)=>Math.round(v*(1-amount)+y[i]*amount).toString(16).padStart(2,'0')).join('')}
function luminance(color){let v=components(color).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function contrast(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function applyAppearance(p){
 let r=document.documentElement,t=themes[p.theme],accent=p.accent,ink=contrast(accent,'#ffffff')>=contrast(accent,'#17232c')?'#ffffff':'#17232c', original=accent===defaults.accent;
 let properties={'--font-scale':String(p.fontSize/14),'--right-font-scale':String(p.rightFontSize/14),'--app-font':fonts[p.font][1],'--bg':t.background,'--side-top':t.sideTop,'--side-bottom':t.sideBottom,'--line':t.line,'--ink':p.text,'--blue':accent,'--blue-dark':original?'#17699b':mix(accent,'#000000',.5),'--accent-hover':original?'#2188cc':mix(accent,'#000000',.12),'--select':original?'#d3e8f8':mix(accent,'#ffffff',.76),'--active-ink':original?'#164d71':mix(accent,'#000000',.58),'--today-bg':original?'#eaf4fc':mix(accent,'#ffffff',.89),'--logo-color':original?'#278dcb':accent,'--on-primary':ink,'--tick-ink':ink};
 for(let [k,v] of Object.entries(properties))r.style.setProperty(k,v);r.dataset.density=p.density;
}
function options(values,selected,label){return Object.keys(values).map(k=>`<option value="${esc(k)}" ${k===selected?'selected':''}>${esc(label(values[k]))}</option>`).join('')}
function readForm(){return normalizeAppearance({fontSize:$('appearance-size').value,rightFontSize:$('appearance-right-size').value,font:$('appearance-font').value,theme:$('appearance-theme').value,accent:$('appearance-accent').value,text:$('appearance-text').value,density:$('appearance-density').value})}
function setForm(p){$('appearance-size').value=String(p.fontSize);$('appearance-right-size').value=String(p.rightFontSize);$('appearance-font').value=p.font;$('appearance-theme').value=p.theme;$('appearance-accent').value=p.accent;$('appearance-text').value=p.text;$('appearance-density').value=p.density}
function preview(){if(!editing||!$('appearance-size'))return;let p=readForm();applyAppearance(p);let t=themes[p.theme],note=$('appearance-contrast');if(note)note.textContent=Math.min(contrast(p.text,t.background),contrast(p.text,t.sideTop),contrast(p.text,'#ffffff'))<4.5?'This text color may be hard to read on light backgrounds. Choose a darker color.':''}
function settingsDialog(){ $('sidebar').classList.remove('open');editing=true;openDialog($('editor'),head('Settings')+`<div class="modalbody appearance-form" id="appearance-form"><h3>Global Settings</h3>
<label style="display:flex;gap:9px;align-items:center;margin:12px 0 4px"><input style="width:auto" type="checkbox" id="remember-views" ${remember?'checked':''}> Restore last view on startup</label>
<p class="fieldhelp" style="margin-bottom:20px">Remember the active section, filters, searches, tracker week and selected outline on this device. Tasks and notes always save independently.</p>
<h3 style="margin:0 0 14px">Appearance</h3><div class="formgrid">
<div><label for="appearance-size">Sidebar and dialog font size</label><select id="appearance-size">${Array.from({length:7},(_,i)=>i+12).map(n=>`<option value="${n}" ${n===saved.fontSize?'selected':''}>${n} px${n===14?' (default)':''}</option>`).join('')}</select></div>
<div><label for="appearance-right-size">Right panel font size</label><select id="appearance-right-size">${Array.from({length:13},(_,i)=>i+12).map(n=>`<option value="${n}" ${n===saved.rightFontSize?'selected':''}>${n} px${n===16?' (default)':''}</option>`).join('')}</select></div>
<div><label for="appearance-font">Font family</label><select id="appearance-font">${options(fonts,saved.font,v=>v[0])}</select></div>
<div><label for="appearance-theme">Background theme</label><select id="appearance-theme">${options(themes,saved.theme,v=>v.label)}</select></div>
<div><label for="appearance-density">Row spacing</label><select id="appearance-density">${options(densities,saved.density,v=>v)}</select></div>
<div><label for="appearance-accent">Accent color</label><input type="color" id="appearance-accent" value="${esc(saved.accent)}"></div>
<div><label for="appearance-text">Text color</label><input type="color" id="appearance-text" value="${esc(saved.text)}"></div></div>
<div class="appearance-preview"><span class="preview-check">✓</span><span class="preview-copy"><b>Task complete</b><small>Right panel font preview</small></span><button class="primary" type="button" disabled>Sample</button></div>
<p class="fieldhelp" id="appearance-contrast" style="color:#a06120" role="status"></p><p class="fieldhelp">Right panel font size affects Tasks and Trackers, independently of the sidebar and dialogs. Each tab also has its own zoom controls. Appearance preferences are saved on this device.</p>
<div class="footer"><button data-act="appearance-reset">Reset defaults</button><button data-act="close">Cancel</button><button class="primary" data-act="appearance-save">Save settings</button></div></div>`);preview()}
function saveSettings(){if(!editing)return;let p=readForm();try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){notify('Unable to save appearance settings on this device.',true);return}remember=$('remember-views').checked;if(!saveViews()){notify('Could not save startup preferences.',true);return}saved=p;editing=false;applyAppearance(saved);$('editor').close();notify('Settings saved')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b)return;switch(b.dataset.act){case'appearance-settings':settingsDialog();break;case'appearance-reset':if(editing){setForm(defaults);$('remember-views').checked=true;preview()}break;case'appearance-save':saveSettings();break}});
for(let ev of ['input','change'])document.addEventListener(ev,e=>{if(editing&&e.target.id?.startsWith('appearance-'))preview()});
$('editor').addEventListener('close',()=>{if(editing){editing=false;applyAppearance(saved)}});
applyAppearance(saved);
})();
