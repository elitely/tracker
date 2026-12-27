/* Life Tracker: optional Supabase cloud sync. No third-party script/CDN.
   All records remain in local storage; only authenticated, RLS-scoped requests
   reach the configured Supabase project. Passwords are never stored. */
(()=>{'use strict';
const CONFIG='lt-cloud-config-v1', SESSION='lt-cloud-session-v1';
const file=window.lifeFileSync, snapshot=file.snapshot, equal=file.equal;
const clone=x=>JSON.parse(JSON.stringify(x));
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
let lastVerified=0, connectionProblem=false;
let status='Cloud sync not configured', kind='', busy=false, suppress=false, timer, review=null, lastHistory=[], staleTab=false, failures=0, retryAt=0, headCache=null, baselineCache=null;
const cfg=()=>read(CONFIG)||{};
const enabled=()=>cfg().enabled===true;
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const sameAccount=(a,b)=>a.url===b.url&&a.user===b.user;
const sessionFor=c=>{let s=read(SESSION);return s&&s.url===c.url&&s.user===c.user&&s.access&&s.refresh?s:null};
const validConfig=(url,pub)=>{
  url=url.trim().replace(/\/+$/,'');pub=pub.trim();
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url))throw Error('Enter your project URL, for example https://your-project.supabase.co.');
  if(!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(pub))throw Error('Use the Supabase publishable key (sb_publishable_…). Never enter a secret or service-role key.');
  return {url,pub};
};
const normalized=x=>{if(!x||x.version!==3||!x.tasks||typeof x.tasks!=='object'||Array.isArray(x.tasks))throw Error('Invalid or unsupported cloud snapshot. Local data was not changed.');let n=normalize({...x,mainZoom:100});delete n.mainZoom;return n};
const panel=()=>$('editor').open&&!!$('cloud-panel');
const editing=()=>$('detail').open||($('editor').open&&!$('workspace-options')&&!$('cloud-panel'));
function saveConfig(c){save(CONFIG,c);file.refresh()}
function activeAccount(){let c=cfg();if(!c.enabled||!c.url||!c.user||!c.pub)throw Error('Connect your cloud account first.');return c}
function current(c){return enabled()&&sameAccount(cfg(),c)&&cfg().pub===c.pub}
function indicator(){
 const c=cfg();
 if(!navigator.onLine)return {state:'error',label:'Offline · Changes saved on this device'};
 if(!c.enabled)return {state:'error',label:c.url?'Supabase sync paused':'Not connected to Supabase · Set up cloud sync'};
 if(!sessionFor(c))return {state:'error',label:'Not connected to Supabase · Sign in to reconnect'};
 if(connectionProblem||kind==='error')return {state:'error',label:'Supabase sync issue · '+(connectionProblem||status)};
 if(staleTab)return {state:'error',label:status};
 if(kind==='good'&&lastVerified&&Date.now()-lastVerified<45000)return {state:'good',label:'Supabase · Cloud up to date'};
 return {state:'warn',label:kind==='good'?'Supabase connection not recently verified · Waiting for a check':status};
}
function renderIndicator(){
 const b=indicator();
 for(const el of document.querySelectorAll?.('[data-cloud-indicator]')||[]){
  el.dataset.state=b.state;el.title=b.label;el.setAttribute('aria-label',b.label);
 }
}
function setStatus(s,k=''){status=s;kind=k;renderIndicator();for(let id of ['cloud-workspace-status','cloud-status']){let el=$(id);if(el){el.textContent=s;el.dataset.state=k}}let el=$('cloud-last');if(el)el.textContent=cfg().last?new Date(cfg().last).toLocaleString():'Never';file.refresh();renderReview()}
window.lifeCloudWorkspace=()=>({status,kind,indicator:indicator(),attention:!enabled()?'':review?'Review':kind==='error'?'Cloud issue':!sessionFor(cfg())?'Sign in':staleTab?'Reload':''});
function syncState(){
 const c=cfg();if(!c.enabled)setStatus(c.url?'Cloud sync paused · Local data retained':'Cloud sync not configured');
 else if(!sessionFor(c))setStatus('Cloud paused · Sign in to reconnect','warn');
 else if(!navigator.onLine)setStatus('Offline · Changes saved on this device','warn');
 else setStatus('Supabase · Waiting for connection check','warn');
}
function count(s){return (Object.keys(s.tasks||{}).length)+' tasks · '+s.metrics.length+' trackers · '+Object.keys(s.entries||{}).length+' dated entries'}
function renderReview(){
 const el=$('cloud-review');if(!el)return;
 if(!review){el.innerHTML='';return}
 const r=review;
 el.innerHTML=`<div class="sync-conflict"><b>${esc(r.title)}</b><p>${esc(r.reason)}</p>
 <p><b>This device:</b> ${esc(count(snapshot()))}</p>
 ${r.remote?`<p><b>Cloud:</b> ${esc(count(r.remote.state))}<br><span class="muted tiny">${esc(new Date(r.remote.updated_at).toLocaleString())}</span></p>`:''}
 <div class="sync-actions"><button data-cloud="backup-local">Download local backup</button>${r.remote?'<button data-cloud="backup-remote">Download cloud copy</button>':''}</div>
 <div class="sync-actions">${r.remote?'<button class="primary" data-cloud="keep-remote">Use cloud copy</button>':''}<button data-cloud="keep-local" ${loadError?'disabled':''}>${r.remote?'Keep this device':'Create cloud copy'}</button></div>
 <p class="sync-help">Review both backups first. Choosing the cloud copy replaces local records. Choosing this device creates a new cloud revision; the older cloud revision remains in history.</p></div>`;
}
function showReview(title,reason,remote){
 review={title,reason,remote};setStatus('Review required · No records overwritten','warn');
}
function dialog(){
 $('sidebar').classList.remove('open');let c=cfg(),s=sessionFor(c);
 openDialog($('editor'),head('Cloud sync (Supabase)',true)+`<div class="modalbody" id="cloud-panel">
 <p class="sync-status-line" id="cloud-status" role="status">${esc(status)}</p>
 ${c.enabled&&s?`<div class="sync-card"><b>Connected account</b><p>${esc(s.email||c.user)}<br><span class="muted tiny">${esc(c.url)}</span></p>
 <p class="sync-help">Last successful cloud check: <span id="cloud-last">${c.last?esc(new Date(c.last).toLocaleString()):'Never'}</span></p>
 <div class="sync-actions"><button class="primary" data-cloud="sync">Sync now</button><button data-cloud="signout">Sign out</button></div>
 <p class="sync-help">Changes save locally first. Upload and download automatically while this app is open and online. Reopening checks the cloud; no external folder permission is required.</p></div>`
 :`<div class="sync-card"><b>Connect your private Supabase project</b><p class="sync-help">Follow the included setup guide; create one email/password user in your Supabase dashboard. Use the same project and account on PC and mobile.</p>
 <label for="cloud-url">Project URL</label><input id="cloud-url" type="url" autocomplete="off" placeholder="https://your-project.supabase.co" value="${esc(c.url||'')}">
 <label for="cloud-pub" style="margin-top:10px">Publishable key</label><input id="cloud-pub" autocomplete="off" spellcheck="false" placeholder="sb_publishable_…" value="${esc(c.pub||'')}">
 <label for="cloud-email" style="margin-top:10px">Email address</label><input id="cloud-email" type="email" autocomplete="username" value="${esc(c.email||'')}">
 <label for="cloud-password" style="margin-top:10px">Password</label><input id="cloud-password" type="password" autocomplete="current-password">
 <div class="sync-actions"><button class="primary" data-cloud="signin">Connect &amp; sign in</button></div>
 <p class="sync-help">Use a publishable key only, never a secret or service-role key. The password is not saved; the device remembers an authentication session.</p></div>`}
 <div id="cloud-review"></div>
 ${c.enabled&&s?`<div class="sync-card"><b>Cloud revision history</b><p class="sync-help">Download a previous snapshot for inspection or manual recovery. Each successful update preserves a historical copy.</p><div class="sync-actions"><button data-cloud="history">Load recent revisions</button><button data-cloud="backup-local">Download local backup</button></div><div id="cloud-history"></div></div>`:''}
 ${c.enabled?`<div class="sync-card"><b>Synchronization method</b><p class="sync-help">Syncthing folder access is paused while cloud sync is selected. Pausing cloud sync re-enables the previous folder link; export backups and check the folder first.</p><button data-cloud="disable">Turn off cloud sync</button></div>`:''}
 <p class="sync-help">Cloud data includes tasks, recurring rules, projects, tracker values and notes. Device appearance preferences stay local. Data is private to your signed-in account using database security policies; it is not end-to-end encrypted. Keep separate backups.</p>
 </div>`);renderReview();renderHistory();
}
function renderHistory(){let el=$('cloud-history');if(!el)return;el.innerHTML=lastHistory.length?`<label for="cloud-history-select" style="margin-top:12px">Revision</label><select id="cloud-history-select">${lastHistory.map(h=>`<option value="${esc(h.revision)}">${esc(new Date(h.created_at).toLocaleString())} · ${esc(h.revision.slice(0,8))}</option>`).join('')}</select><div class="sync-actions"><button data-cloud="history-download">Download selected snapshot</button></div>`:''}
class HttpError extends Error{constructor(code,message){super(message);this.code=code}}
async function request(c,path,{method='GET',body,token}={}){
 let controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),15000);
 try{
  let headers={'apikey':c.pub,'Accept':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(body!==undefined)headers['Content-Type']='application/json';
  let r=await fetch(c.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store',signal:controller.signal});
  let val=null;try{val=await r.json()}catch{}
  if(!r.ok){
   if(r.status===401||r.status===403)throw new HttpError(r.status,'Authentication or database access denied. Sign in again and verify the setup SQL.');
   if(r.status===400&&path.startsWith('/auth/'))throw new HttpError(400,'Sign-in or session refresh failed. Check your email, password and confirmed user.');
   if(r.status===404||val?.code==='PGRST202'||val?.code==='PGRST205')throw new HttpError(r.status,'Cloud tables or function not found. Run supabase-setup.sql in your project.');
   if(r.status===429)throw new HttpError(429,'Cloud request limit reached. Retrying later.');
   throw new HttpError(r.status,'Cloud request failed (HTTP '+r.status+'). Local data retained.');
  }
  return val;
 }catch(e){if(e instanceof HttpError)throw e;throw Error('Cloud unreachable · Local data retained. Try again when online.')}
 finally{clearTimeout(deadline)}
}
function authSession(c,res){
 if(!res||!res.access_token||!res.refresh_token||!uuid(res.user?.id))throw Error('No valid login session returned. Check your Supabase user settings.');
 return {url:c.url,user:res.user.id,email:res.user.email||'',access:res.access_token,refresh:res.refresh_token,expires:Number(res.expires_at)||Math.floor(Date.now()/1000)+(Number(res.expires_in)||3600)};
}
async function getSession(c,force=false){
 let s=sessionFor(c);if(!s)throw new HttpError(401,'Sign in again to reconnect.');
 if(!force&&s.expires>Math.floor(Date.now()/1000)+60)return s;
 let value;
 try{value=await request(c,'/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh}})}
 catch(e){if([400,401,403].includes(e.code)&&sessionFor(c)?.refresh===s.refresh){localStorage.removeItem(SESSION);if(panel())dialog();throw new HttpError(401,'Session expired · Sign in again. Local data retained.')}throw e}
 let next=authSession(c,value);
 if(next.user!==c.user||!current(c))throw Error('Cloud account changed. Reopen cloud settings.');
 save(SESSION,next);return next;
}
async function dataRequest(c,path,options={}){
 let s=await getSession(c);
 try{return await request(c,path,{...options,token:s.access})}
 catch(e){if(e.code!==401)throw e;s=await getSession(c,true);return request(c,path,{...options,token:s.access})}
}
function cached(cache,c,revision){return cache&&sameAccount(cache,c)&&cache.row.revision===revision?cache.row:null}
function rememberHead(c,row){headCache=row?{url:c.url,user:c.user,row}:null;return row}
async function latestHead(c){
 let a=await dataRequest(c,'/rest/v1/life_tracker_heads?select=revision,updated_at&user_id=eq.'+encodeURIComponent(c.user)+'&limit=1');
 if(!Array.isArray(a)||a.length>1)throw Error('Unexpected cloud response. Check setup SQL.');
 if(!a.length){headCache=null;return null}
 if(!uuid(a[0].revision))throw Error('Invalid cloud revision. Local data retained.');
 return cached(headCache,c,a[0].revision)||rememberHead(c,await readHead(c));
}
async function readHead(c){
 let a=await dataRequest(c,'/rest/v1/life_tracker_heads?select=revision,state,updated_at&user_id=eq.'+encodeURIComponent(c.user)+'&limit=1');
 if(!Array.isArray(a)||a.length>1)throw Error('Unexpected cloud response. Check setup SQL.');
 if(!a.length)return null;let r=a[0];if(!uuid(r.revision))throw Error('Invalid cloud revision. Local data retained.');return {...r,state:normalized(r.state)};
}
async function getHistory(c,id){
 if(!uuid(id))throw Error('Invalid revision identifier.');
 let a=await dataRequest(c,'/rest/v1/life_tracker_revisions?select=revision,state,created_at&user_id=eq.'+encodeURIComponent(c.user)+'&revision=eq.'+encodeURIComponent(id)+'&limit=1');
 if(!Array.isArray(a)||a.length>1)throw Error('Unexpected cloud history response.');
 return a.length?{...a[0],state:normalized(a[0].state)}:null;
}
async function commit(c,expected,data){
 let revision=crypto.randomUUID();
 let result=await dataRequest(c,'/rest/v1/rpc/life_tracker_commit',{method:'POST',body:{p_expected:expected,p_revision:revision,p_state:data}});
 if(typeof result!=='boolean')throw Error('Unexpected cloud commit response. Local data retained.');
 return result?{revision,state:data,updated_at:new Date().toISOString()}:null;
}
function unchanged(c,local){return current(c)&&!editing()&&!staleTab&&equal(local,snapshot())}
function apply(data){
 // Detach nested task/checklist objects from the cached cloud snapshot.
 // This prevents a locally mutated array from also changing the merge baseline.
 let before=state;state=normalize({...clone(data),mainZoom:before.mainZoom});suppress=true;
 try{if(!persist()){state=before;throw Error('Could not save the cloud data on this device. Export a local backup.')}loadError=''}finally{suppress=false}
 if(view.startsWith('type:')&&!state.types.some(t=>'type:'+t.id===view))view='all';
}
function finish(c,r,data,local){
 if(!unchanged(c,local)){setStatus('New local edits · Cloud will check again','warn');return false}
 if(!equal(local,data))apply(data);
 try{saveConfig({...cfg(),base:r.revision,last:new Date().toISOString()})}
 catch{throw Error('Cloud checked, but local sync metadata could not be saved. Keep a backup and review on next sync.')}
 baselineCache={url:c.url,user:c.user,row:r};rememberHead(c,r);review=null;failures=0;retryAt=0;connectionProblem=false;lastVerified=navigator.onLine?Date.now():0;setStatus('Cloud up to date','good');
 if(!equal(local,data))render();return true;
}
async function check(){
 let c=activeAccount();if(!sessionFor(c)){setStatus('Cloud paused · Sign in to reconnect','warn');return}
 if(staleTab){setStatus('Another tab changed local data · Reload this tab','warn');return}
 if(!navigator.onLine){setStatus('Offline · Changes saved on this device','warn');return}
 if(editing())return;
 let local=snapshot();setStatus('Checking cloud…','warn');
 let remote=await latestHead(c);connectionProblem=false;renderIndicator();if(!unchanged(c,local))return;
 if(!remote){showReview(c.base?'Cloud copy missing':'Create your first cloud copy',c.base?'The previous cloud copy is missing. Review local data before rebuilding it.':'Confirm this device has the records you want to upload. No records have been transferred yet.',null);return}
 if(loadError){showReview('Local storage needs recovery','The previous local data could not be read. Download the cloud copy or import your backup before uploading anything.',remote);return}
 if(equal(local,remote.state)){finish(c,remote,local,local);return}
 if(!uuid(c.base)){showReview('First connection · Choose your source','This device and the cloud have different records. Download both backups and choose which copy to use.',remote);return}
 let base=c.base===remote.revision?remote:cached(baselineCache,c,c.base)||await getHistory(c,c.base);
 if(!unchanged(c,local))return;
 if(!base){showReview('Common cloud revision missing','The shared baseline could not be verified. Automatic merge is paused.',remote);return}
 let merged=file.merge(base.state,local,remote.state);
 if(merged.clashes.length){showReview('Overlapping changes','Both devices changed the same data: '+merged.clashes.slice(0,8).join(', ')+'. Review both snapshots.',remote);return}
 if(equal(merged.data,remote.state)){finish(c,remote,remote.state,local);return}
 // Persist locally before an upload. Do not publish if storage failed.
 suppress=true;try{if(!persist())throw Error('Local save failed. Export a backup before syncing.')}finally{suppress=false}
 if(!unchanged(c,local))return;
 const r=await commit(c,remote.revision,merged.data);
 if(!r){setStatus('Cloud changed on another device · Rechecking','warn');queue(300);return}
 if(!finish(c,r,merged.data,local)&&current(c)&&!staleTab&&equal(merged.data,local)){
  // We published the exact pre-request local copy. Any subsequent local edit
  // is based on this committed revision; record the baseline without applying.
  saveConfig({...cfg(),base:r.revision,last:new Date().toISOString()});
  baselineCache={url:c.url,user:c.user,row:r};rememberHead(c,r);queue(500);
 }
}
function fail(e){
 connectionProblem=e.message||'Connection failed';lastVerified=0;failures++;retryAt=Date.now()+Math.min(120000,5000*2**Math.min(5,failures-1));
 if(e.code===401&&!sessionFor(cfg())){setStatus('Cloud paused · Sign in again','warn');if(panel())dialog()}
 else setStatus(e.message||'Cloud sync failed. Local records retained.','error');
}
async function locked(task,{manual=false}={}){
 if(busy)return;
 if(!manual&&Date.now()<retryAt)return;
 busy=true;try{
  if(navigator.locks)await navigator.locks.request('life-tracker-cloud-v1',{ifAvailable:true},async lock=>{if(lock)await task();else if(manual)notify('Cloud sync is running in another tab. Try again.')});
  else await task();
 }catch(e){fail(e);if(manual)notify(e.message||'Cloud operation failed',true)}
 finally{busy=false}
}
const sync=(manual=false)=>{if(!enabled()||editing()||(!manual&&document.hidden))return;return locked(check,{manual})};
function queue(ms=900){clearTimeout(timer);if(enabled())timer=setTimeout(()=>sync(),ms)}
window.queueCloudSync=()=>{if(!enabled()||suppress)return;if(!review)setStatus(navigator.onLine?'Local saved · Cloud check pending':'Offline · Changes saved on this device','warn');queue()};
function backup(data,label){download('life-tracker-'+label+'-'+Date.now()+'.json',JSON.stringify({...data,mainZoom:state.mainZoom},null,2),'application/json')}
async function resolve(choice){
 if(!review||!sessionFor(cfg())||staleTab)return;
 let c=activeAccount(),r=review,local=snapshot();
 if(choice==='local'&&loadError)throw Error('Restore your local backup first.');
 if(!confirm(choice==='remote'?'Replace records on this device with the cloud snapshot? Download both backups first.':'Publish this device as the new cloud copy? Download both backups first.'))return;
 let remote=await readHead(c);
 if(!unchanged(c,local)||remote?.revision!==r.remote?.revision){review=null;setStatus('Cloud or local data changed · Rechecking','warn');queue(200);return}
 if(choice==='remote'){
  if(!remote)throw Error('Cloud copy no longer available.');
  backup(local,'before-cloud-recovery');finish(c,remote,remote.state,local);return;
 }
 suppress=true;try{if(!persist())throw Error('Cannot save local records. Export a backup first.')}finally{suppress=false}
 const written=await commit(c,remote?.revision||null,local);
 if(!written){review=null;setStatus('Cloud changed on another device · Rechecking','warn');queue(200);return}
 finish(c,written,local,local);
}
async function signIn(){
 const c=validConfig($('cloud-url').value,$('cloud-pub').value),email=$('cloud-email').value.trim(),password=$('cloud-password').value;
 if(!email||!password)throw Error('Enter an email address and password.');
 if(!navigator.onLine)throw Error('Connect to the internet to sign in.');
 if(file.busy())throw Error('Folder sync is running. Try again shortly.');
 if(!confirm('Connect to this cloud project? Folder sync will be paused and existing data will be kept until synchronization is reviewed.'))return;
 setStatus('Signing in…','warn');
 let s=authSession(c,await request(c,'/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}));
 if(file.busy())throw Error('Folder sync is running. Try again shortly.');
 let before=cfg(),next={...c,user:s.user,email:s.email||email,enabled:true};
 if(sameAccount(before,next)){next.base=before.base||null;next.last=before.last||null}
 // Save configuration before session. If session storage fails, cloud remains paused, not destructive.
 saveConfig(next);save(SESSION,s);review=null;lastHistory=[];headCache=null;baselineCache=null;failures=0;retryAt=0;connectionProblem=false;lastVerified=0;
 if(panel())dialog();await check();
}
async function signOut(){
 if(!confirm('Sign out this device? Local records and cloud history remain.'))return;
 let c=cfg(),s=sessionFor(c);
 if(s&&navigator.onLine){try{await request(c,'/auth/v1/logout?scope=local',{method:'POST',token:s.access})}catch{/* local logout still clears the stored tokens */}}
 localStorage.removeItem(SESSION);review=null;lastHistory=[];headCache=null;baselineCache=null;setStatus('Cloud paused · Sign in to reconnect','warn');if(panel())dialog();
}
function disable(){
 if(!confirm('Turn cloud synchronization off on this device and re-enable the previous folder link? Make independent backups before switching.'))return;
 saveConfig({...cfg(),enabled:false});localStorage.removeItem(SESSION);review=null;lastHistory=[];headCache=null;baselineCache=null;setStatus('Cloud sync paused · Local data retained');if(panel())dialog();file.restart();
}
async function history(){
 let c=activeAccount();let a=await dataRequest(c,'/rest/v1/life_tracker_revisions?select=revision,created_at&user_id=eq.'+encodeURIComponent(c.user)+'&order=created_at.desc&limit=30');
 if(!Array.isArray(a))throw Error('Could not read cloud history.');
 lastHistory=a.filter(x=>uuid(x.revision));renderHistory();if(!lastHistory.length)notify('No cloud revisions yet.');
}
async function historyDownload(){let row=await getHistory(activeAccount(),$('cloud-history-select')?.value);if(!row)throw Error('Revision no longer available.');backup(row.state,'cloud-history-'+row.revision.slice(0,8))}
document.addEventListener('click',e=>{
 let open=e.target.closest('[data-act="cloud-sync-settings"]');if(open){dialog();return}
 let b=e.target.closest('[data-cloud]');if(!b)return;e.preventDefault();
 const a=b.dataset.cloud;
 if(a==='backup-local'){backup(snapshot(),'local-backup');return}
 if(a==='backup-remote'){if(review?.remote)backup(review.remote.state,'cloud-copy');return}
 if(busy){notify('Cloud operation running. Try again shortly.');return}
 if(a==='sync'){sync(true);return}
 let tasks={signin:signIn,signout:signOut,disable,history,'history-download':historyDownload,'keep-remote':()=>resolve('remote'),'keep-local':()=>resolve('local')};
 if(tasks[a])locked(tasks[a],{manual:true});
});
$('editor').addEventListener('close',()=>queue(250));$('detail').addEventListener('close',()=>queue(250));
window.addEventListener('focus',()=>sync());window.addEventListener('online',()=>{lastVerified=0;retryAt=0;syncState();sync()});window.addEventListener('offline',()=>{lastVerified=0;if(enabled())setStatus('Offline · Changes saved on this device','warn');else renderIndicator()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('storage',e=>{
 if(e.key===key&&enabled()){
  // The original app keeps in-memory records per tab. Do not cloud-publish a stale
  // tab after another tab saves. Reopen the app instead of replacing drafts.
  try{let n=normalized(JSON.parse(e.newValue));if(!equal(n,snapshot())){staleTab=true;setStatus('Another tab changed local data · Reload this tab','warn')}}catch{staleTab=true;setStatus('Local storage changed · Reload this tab','warn')}
 }
 if(e.key===CONFIG||e.key===SESSION){review=null;lastVerified=0;connectionProblem=false;syncState();if(panel())dialog();queue(500)}
});
setInterval(()=>{renderIndicator();if(!document.hidden)sync()},15000);
syncState();queue(500);
})();
