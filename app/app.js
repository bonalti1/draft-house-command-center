// Founder Studio client. All data is text; nothing from GitHub is rendered as markup.
{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//.test(String(u||''))?String(u):'#';
const CHEV='<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1.5 1.5l6 6-6 6"/></svg>';
const OUT='<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10L10 4M5 4h5v5"/></svg>';
const ICONS={
 claude:'<svg viewBox="0 0 24 24"><path fill="#D97757" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>',
 laptop:'<svg viewBox="0 0 24 24" fill="none" stroke="#2B2926" stroke-width="1.6" stroke-linejoin="round"><rect x="4.5" y="5" width="15" height="10" rx="1.2"/><path d="M2.5 18.5h19l-1.5-2.5H4z"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path fill="#111" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
 openai:'<svg viewBox="0 0 24 24"><path fill="#111" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>',
 founder:'<svg viewBox="0 0 24 24" fill="none" stroke="#4E3C30" stroke-width="1.6"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5"/></svg>',
 commit:'<svg viewBox="0 0 24 24" fill="none" stroke="#4E3C30" stroke-width="1.6"><circle cx="12" cy="12" r="3.5"/><path d="M2 12h6.5M15.5 12H22"/></svg>',
 none:'<svg viewBox="0 0 24 24" fill="none" stroke="#8D867F" stroke-width="1.6"><circle cx="12" cy="12" r="7"/></svg>'};
const TABS=[['home','Home','<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5"/>'],['agents','Agents','<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.6c2.3-.4 4.2.9 5 3.4"/>'],['activity','Activity','<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>'],['roadmap','Roadmap','<path d="M6 21V4M6 4h11l-2 3.5 2 3.5H6"/>'],['talk','Talk','<path d="M4 5.5h16v10H9.5L5 19.5v-4H4z"/>']];
const fmt=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const when=iso=>{if(!iso)return'unknown';const d=new Date(iso),m=(Date.now()-d)/6e4;if(m<1)return'just now';if(m<60)return Math.round(m)+' min ago';if(m<1440)return Math.round(m/60)+' h ago';return fmt.format(d)};
const STALE_MIN=180;

/* ---------- state ---------- */
const S={data:null,err:null,loading:true,company:'draft-house',project:'development',filter:'all',agentFilter:'',
 auth:'checking',csrf:null,configured:true,talk:{recipient:'',priority:'P2',text:'',title:'',stage:'edit'}};
try{const d=JSON.parse(localStorage.getItem('fs.draft')||'null');if(d)Object.assign(S.talk,d,{stage:'edit'})}catch(e){}
const proj=()=>S.data?.project||null;
const agentById=id=>proj()?.agents.find(a=>a.id===id);
const auditOf=type=>(S.data?.audit||[]).filter(r=>r.type===type);
const newKey=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,14)+'-k');

/* ---------- server API: session cookie + CSRF header on every write ---------- */
async function api(path,body){
  const r=await fetch('/api/'+path,body?{method:'POST',headers:{'content-type':'application/json','x-csrf-token':S.csrf||''},body:JSON.stringify(body),credentials:'same-origin'}:{cache:'no-store',credentials:'same-origin'});
  let j={};try{j=await r.json()}catch(e){}
  if(r.status===401&&path!=='login'){S.auth='signed-out';S.data=null;render()}
  if(!r.ok)throw Object.assign(new Error(j.error||('HTTP '+r.status)),{status:r.status,body:j});
  return j;
}
async function checkSession(){
  try{const s=await api('session');S.configured=s.configured;S.auth=s.authenticated?'in':'signed-out';S.csrf=s.csrf}catch(e){S.auth='signed-out';S.err=e.message}
  render();if(S.auth==='in')load();
}
async function load(){
  if(S.auth!=='in')return;
  S.loading=true;render();
  try{S.data=await api('data?company='+encodeURIComponent(S.company)+'&project='+encodeURIComponent(S.project));S.err=null}
  catch(e){if(e.status!==401)S.err='Project data could not be loaded ('+e.message+').'}
  S.loading=false;render();
}
function source(){
  if(S.loading&&!S.data)return'<div class="src"><span>Loading from GitHub…</span></div>';
  if(S.err)return`<div class="card err"><b>Not loaded.</b><div class="meta">${esc(S.err)}</div><button class="btn ghost" data-refresh style="margin-top:12px">Try again</button></div>`;
  const p=proj(),age=(Date.now()-new Date(S.data.fetchedAt))/6e4;
  return`<div class="src"><span class="${age>STALE_MIN?'stale':''}">${age>STALE_MIN?'Out of date · ':''}GitHub · ${esc(p.repo)} · ${S.loading?'updating…':'updated '+esc(when(S.data.fetchedAt))}</span><button data-refresh>Refresh</button></div>`;
}
function vLogin(){
  return`<h1>Sign in</h1><p class="sub">Founder access only.</p>
  ${S.configured?'':'<div class="card err" style="margin-bottom:14px"><div class="meta">Sign-in is not configured on the host yet.</div></div>'}
  <form id="login"><label class="f" for="pw">Password</label><input class="field" id="pw" type="password" autocomplete="current-password" required minlength="12">
  <button class="btn" style="margin-top:18px">Sign in</button></form>`;
}

/* ---------- derived ---------- */
function agentState(a){
  const p=proj(),open=p.issues.filter(i=>i.state==='open'&&i.agent===a.id);
  const last=p.activity.find(x=>x.agent===a.id);
  if(open.some(i=>i.status==='blocked'))return{cls:'bad',text:'Blocked',open,last};
  if(!last)return{cls:'',text:'No reported activity',open,last};
  const h=(Date.now()-new Date(last.at))/36e5;
  return h<24?{cls:'ok',text:'Reported '+when(last.at),open,last}:{cls:'warn',text:'Stale · last '+when(last.at),open,last};
}
const kindOf=a=>a.type==='commit'?'updates':(a.kind==='validation'||a.kind==='evidence')?'validation':a.kind==='founder-decision'?'decisions':'updates';
const decisions=()=>proj().issues.filter(i=>i.state==='open'&&i.kind==='founder-decision');
const STATUS={proposed:['','Proposed'],underway:['brown','Underway'],accepted:['ok','Accepted'],blocked:['bad','Blocked']};

/* ---------- views ---------- */
function vHome(p){
  const ms=p.issues.find(i=>i.state==='open'&&i.kind==='milestone');
  const latest=p.activity[0];
  const nDec=decisions().length;
  return`<h1>Overview</h1><p class="sub">Draft House / ${esc(p.name)}</p>${source()}
  <div class="card"><div class="label">Current milestone</div>
   ${ms?`<div class="big">${esc(ms.title.replace(/^Milestone\s*/,''))}</div>
   <div class="meta">${esc(ms.fields['Status']||ms.status||'status not given')} · reported in <a href="${esc(safeUrl(ms.url))}">issue ${ms.number}</a></div>`
   :`<div class="big">None open</div><div class="meta">No open milestone issue.</div>`}
   <div class="meta" style="margin:10px 0 14px">Latest commit <code>${esc(p.commit.short)}</code> on <code>${esc(p.branch)}</code> · ${esc(when(p.commit.date))}</div>
   <a class="btn" href="${esc(safeUrl(p.preview.url))}" target="_blank" rel="noopener">Open application ${OUT}</a></div>
  ${latest?`<h2>Latest</h2>${actRow(latest)}`:''}
  <h2>Your team <a href="#agents">See all ›</a></h2><div class="stack">${p.agents.map(a=>{const s=agentState(a);return`<button class="row" data-agent="${esc(a.id)}"><span class="glyph">${ICONS[a.icon]||ICONS.none}</span><span class="t"><b>${esc(a.name)}</b><span>${esc(a.role)} · <span class="${s.cls?'':''}">${esc(s.text)}</span></span></span>${CHEV}</button>`}).join('')}</div>
  <div class="stack" style="margin-top:16px"><a class="row" href="#decisions"><span class="t"><b>Founder decisions</b><span>${nDec?nDec+' open, waiting on you':'Nothing waiting on you'}</span></span>${CHEV}</a></div>`;
}
function vAgents(p){
  return`<h1>Your team</h1><p class="sub">Assignments and last reported activity</p>${source()}
  <div class="stack">${p.agents.map(a=>{const s=agentState(a);return`<button class="row" data-agent="${esc(a.id)}"><span class="glyph">${ICONS[a.icon]||ICONS.none}</span><span class="t"><b>${esc(a.name)}</b><span>${esc(a.role)} · ${s.open.length} open</span><span style="margin-top:6px"><span class="pill ${s.cls}"><i></i>${esc(s.text)}</span></span></span>${CHEV}</button>`}).join('')}</div>
  <div class="card" style="margin-top:18px"><b style="font-family:var(--head)">Status is evidence-based.</b><div class="meta" style="margin-top:6px">Assignments are open issues carrying the agent's label. Activity is the agent's own signed comments and the branch's commits. Nothing here means an agent is online.</div></div>`;
}
function actRow(a){
  const ag=agentById(a.agent),icon=a.type==='commit'?ICONS.commit:ag?ICONS[ag.icon]:a.agent==='founder'?ICONS.founder:ICONS.none;
  const sub=a.type==='commit'?`Commit ${a.sha}`:`Issue ${a.issue} · ${a.issueTitle}`;
  return`<a class="row" href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener"><span class="glyph">${icon}</span><span class="t"><b>${esc(a.title)}</b><span>${esc(when(a.at))} · ${esc(sub)}</span></span>${CHEV}</a>`;
}
function vActivity(p){
  const F=[['all','All'],['updates','Updates'],['validation','Validation'],['decisions','Decisions']];
  const list=p.activity.filter(a=>(S.filter==='all'||kindOf(a)===S.filter)&&(!S.agentFilter||a.agent===S.agentFilter));
  return`<h1>Activity</h1><p class="sub">The latest reports, all in one place.</p>${source()}
  <div class="chips" role="group" aria-label="Type">${F.map(([k,l])=>`<button class="chip" data-filter="${k}" aria-pressed="${S.filter===k}">${l}</button>`).join('')}</div>
  <label class="sr" for="af">Agent</label><select class="field" id="af" style="margin-bottom:14px"><option value="">Every agent</option>${p.agents.map(a=>`<option value="${esc(a.id)}"${S.agentFilter===a.id?' selected':''}>${esc(a.name)}</option>`).join('')}<option value="founder"${S.agentFilter==='founder'?' selected':''}>Founder</option></select>
  <div class="stack">${list.map(actRow).join('')||'<p class="note">No verified activity for this filter.</p>'}</div>`;
}
/* Roadmap: where we are and when it is expected to finish. Every date is a projection from the
   roadmap's own figures, counted from its date; nothing here is a percentage of work done. */
const DAY=864e5;
const d0=iso=>{const[y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fmtD=(d,yr)=>d.toLocaleDateString('en-US',yr?{month:'short',day:'numeric',year:'numeric'}:{month:'short',day:'numeric'});
const fmtR=(a,b)=>+a===+b?fmtD(a,1):a.getFullYear()===b.getFullYear()?`${fmtD(a)} – ${fmtD(b,1)}`:`${fmtD(a,1)} – ${fmtD(b,1)}`;
const wkEnd=(start,w)=>addD(start,w*7-1);
const ITEM={done:['ok','Done'],review:['brown','In review'],underway:['brown','In progress'],blocked:['bad','Blocked']};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
function vRoadmap(p){
  const r=p.roadmap,sc=r.schedule;
  if(!sc)return vMilestones(p,null);
  const plan=S.plan||'parallel',start=d0(sc.start),now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const day=Math.floor((today-start)/DAY),week=Math.max(1,Math.floor(day/7)+1),W=sc.totalWeeks||8;
  const tg=sc.targets.map(t=>{const[w1,w2]=t[plan];return{...t,w1,w2,a:wkEnd(start,w1),b:wkEnd(start,w2)}});
  const launch=tg.find(t=>t.id==='launch')||tg[0],end=tg.reduce((m,t)=>t.b>m?t.b:m,start);
  const span=Math.max(1,(end-start)/DAY+1),pos=d=>Math.min(100,Math.max(0,((d-start)/DAY+.5)/span*100));
  const away=t=>{const n=Math.round((t.a-today)/DAY/7),m=Math.round((t.b-today)/DAY/7);return t.b<today?'Date passed':n===m?`in about ${n} week${n===1?'':'s'}`:`in about ${n}–${m} weeks`};
  const hero=`<div class="rm-hero">
   <div class="label">Expected finish · ${esc(launch.label)}</div>
   <div class="rm-date">${esc(fmtR(launch.a,launch.b))}</div>
   <div class="rm-sub">${esc(away(launch))} · ${plan==='parallel'?'with parallel streams':'with one stream'}</div>
   <div class="rm-track" aria-hidden="true"><i class="rm-fill" style="width:${pos(today)}%"></i>
    <b class="rm-now" style="left:${pos(today)}%"></b>
    ${tg.filter(t=>t.id!=='all').map(t=>`<b class="rm-mark${t.id===launch.id?' end':''}" style="left:${pos(t.a)}%;width:${Math.max(0,pos(t.b)-pos(t.a))}%"></b>`).join('')}</div>
   <div class="rm-ends"><span>Start ${esc(fmtD(start))}</span><span>${esc(fmtD(end))} · all done</span></div>
   <div class="rm-leg"><span><i class="lg-now"></i>Today · week ${week} of ${sc.totalWeeks||8}</span><span><i class="lg-bp"></i>Blueprint</span><span><i class="lg-ln"></i>Launch</span></div></div>`;
  const toggle=`<div class="seg rm-seg" role="group" aria-label="Plan"><button data-plan="parallel" aria-pressed="${plan==='parallel'}">Parallel streams</button><button data-plan="single" aria-pressed="${plan==='single'}">One stream</button></div>
   <p class="hint" style="margin:6px 2px 16px">${plan==='parallel'?'The roadmap\'s plan: four streams at once. It needs your yes to more than one building session.':'Without that yes: one stream, in the order A, B, C, then D.'}</p>`;
  const targets=`<h2>Finish dates</h2><div class="stack">${tg.map(t=>`<a class="row" href="${esc(safeUrl(t.source))}" target="_blank" rel="noopener"><span class="t"><b>${esc(t.label)}</b><span>${esc(fmtR(t.a,t.b))} · ${esc(away(t))}</span><span class="rm-small">Week ${t.w1===t.w2?t.w1:t.w1+'–'+t.w2} · ${esc(t.note)} Roadmap §${esc(t.section)}.</span></span>${CHEV}</a>`).join('')}</div>`;
  let gantt='';
  if(plan==='parallel'&&sc.weeks.length){
    const cols=Array.from({length:W},(_,i)=>i+1);
    const tl=Math.min(100,Math.max(0,(day+.5)/(W*7)*100));
    gantt=`<h2>Timeline <a href="${esc(safeUrl(sc.weekPlan))}" target="_blank" rel="noopener">§8</a></h2><div class="card rm-g" style="--w:${W}">
     <div class="rm-gh">${cols.map(w=>`<span class="${w===week?'cur':''}"><b>${w}</b>${esc(fmtD(addD(start,(w-1)*7)))}</span>`).join('')}</div>
     <div class="rm-gb">
     ${r.milestones.map(m=>{const w=sc.milestoneWeeks[m.id];if(!w)return'';const st=m.status;return`<button class="rm-gr" data-ms="${esc(m.id)}"><span class="rm-gn"><b>${esc(m.id)}</b> ${esc(m.title)}</span><span class="rm-gt">${day>=0&&day<W*7?`<i class="rm-tick" style="left:${tl}%"></i>`:''}<i class="rm-bar ${st}" style="left:${(w[0]-1)/W*100}%;width:${(w[1]-w[0]+1)/W*100}%"></i></span></button>`}).join('')}
     <div class="rm-gr rm-goal"><span class="rm-gn"><b>Finish</b> first blueprint · launch</span><span class="rm-gt">${day>=0&&day<W*7?`<i class="rm-tick" style="left:${tl}%"></i>`:''}${tg.filter(t=>t.id!=='all').map(t=>`<i class="rm-dia${t.id===launch.id?' end':''}" style="left:${(t.w2-.5)/W*100}%" title="${esc(t.label)}"></i>`).join('')}</span></div></div>
     <div class="rm-key"><span><i class="rm-tick"></i>Today</span><span><i class="rm-bar underway"></i>Underway</span><span><i class="rm-bar proposed"></i>Planned</span><span><i class="rm-dia"></i>Blueprint</span><span><i class="rm-dia end"></i>Launch</span></div></div>`;
  }else if(plan==='single'){
    gantt=`<div class="card" style="margin-top:22px"><div class="label">One stream</div><div class="meta" style="margin-top:6px">The roadmap gives a week plan only for parallel streams. With one stream the same work runs in the order <b>A, then B's fixes, then C, then D</b>, so each finish date moves out as shown above.</div></div>`;
  }
  const streamName=id=>(sc.streams.find(s=>s.id===id)||{name:id}).name;
  const items=w=>w.streams.map(s=>s.items.length?`<div class="rm-it"><span class="rm-s">${esc(s.id)}</span><span class="rm-tx"><b>${esc(streamName(s.id))}</b> ${s.items.map(i=>{const st=ITEM[i.state];return`<span class="rm-i ${st?st[0]:''}">${st?'<i></i>':''}${esc(cap(i.text))}${st?` · ${st[1]}${i.issues.length?' (issue '+i.issues.join(', ')+')':''}`:''}</span>`}).join('')}</span></div>`:'').join('');
  const weeks=plan==='parallel'&&sc.weeks.length?`<h2>Week by week</h2><ol class="rm-weeks">${sc.weeks.map(w=>{const cur=week>=w.from&&week<=w.to,past=week>w.to;return`<li class="${cur?'cur':past?'past':''}"><div class="rm-wh"><b>Week ${w.from===w.to?w.from:w.from+'–'+w.to}</b><span>${esc(fmtR(addD(start,(w.from-1)*7),wkEnd(start,w.to)))}</span>${cur?'<span class="pill brown"><i></i>This week</span>':''}</div>${items(w)}</li>`}).join('')}</ol>`:'';
  const stale=sc.changed?`<div class="card rm-warn"><b>The roadmap changed on ${esc(fmtD(new Date(sc.updated),1))}.</b> These week figures were read from the version of ${esc(fmtD(d0(sc.start),1))}. The milestones below are live; ask Building to confirm the dates.</div>`:'';
  return`<h1>Roadmap</h1><p class="sub">Where we are, and when it is expected to finish.</p>${source()}
  ${stale}${toggle}${hero}${targets}${gantt}${weeks}${vMilestones(p,sc,plan,start,true)}
  <p class="note">Dates are projections, counted from ${esc(fmtD(start,1))}, the roadmap's date. They use Building's estimates in working days, which leave out waits for outside answers and holidays. ${r.proposal?'The roadmap is a proposal for your decision and authorizes nothing by itself. ':''}A milestone shows Underway only while an open milestone issue says so.</p>`;
}
function vMilestones(p,sc,plan,start,inner){
  const r=p.roadmap;
  const rows=r.milestones.map(m=>{const[c,t]=STATUS[m.status]||STATUS.proposed;const w=sc&&sc.milestoneWeeks[m.id];
   const when=w&&plan==='parallel'?`Weeks ${w[0]===w[1]?w[0]:w[0]+'–'+w[1]} · ${fmtR(addD(start,(w[0]-1)*7),wkEnd(start,w[1]))} · `:'';
   return`<button class="row" data-ms="${esc(m.id)}"><span class="t"><b>${esc(m.id)} · ${esc(m.title)}</b><span>${esc(when+(m.estimate||'No estimate given'))}</span><span style="margin-top:6px"><span class="pill ${c}"><i></i>${t}</span></span></span>${CHEV}</button>`}).join('');
  if(inner)return`<h2>Milestones <a href="${esc(safeUrl(r.url))}" target="_blank" rel="noopener">Roadmap</a></h2><div class="stack">${rows}</div>`;
  return`<h1>Roadmap</h1><p class="sub">Milestones, not invented percentages.</p>${source()}<div class="stack">${rows}</div><p class="note"><a href="${esc(safeUrl(r.url))}" target="_blank" rel="noopener">Read the roadmap on GitHub</a></p>`;
}
function vDecisions(p){
  const list=decisions();
  return`<h1>Decisions</h1><p class="sub">Only items requiring your approval.</p>${source()}
  <div class="stack">${list.map(i=>{const mine=auditOf('decision').filter(r=>r.issue===i.number&&r.repo===p.repo);return`<button class="row" data-dec="${i.number}"><span class="t"><b>${esc(i.title)}</b><span>Issue ${i.number} · ${esc(i.priority||'')} · updated ${esc(when(i.updated))}${mine.length?' · you answered '+esc(mine[mine.length-1].choice):''}</span></span>${CHEV}</button>`}).join('')||'<p class="note">No open founder decisions.</p>'}</div>
  <div class="card" style="margin-top:16px"><b style="font-family:var(--head)">Review before approving</b><div class="meta" style="margin-top:6px">Each answer is shown in full before you submit it. Nothing is approved, merged or closed automatically.</div></div>`;
}
function talkPreview(p){
  const a=agentById(S.talk.recipient),text=S.talk.text.trim();
  const title=(S.talk.title||text.split(/[.\n]/)[0]).slice(0,90);
  const body=['```',`Responsible agent:   ${a?a.name:''}`,`Objective:           ${title}`,`Priority:            ${S.talk.priority}`,`Branch and commit:   ${p.branch} @ ${p.commit.short}`,`Acceptance criteria: to be confirmed by ${a?a.name:'the agent'}`,'Dependencies:        none','Status:              open','Evidence:            (the agent fills this in)','Next agent:          Founder','```','',text,'','Sent by the founder from Founder Studio.'].join('\n');
  return{title,body,labels:['task',a?a.label:'',S.talk.priority,'status:open'].filter(Boolean)};
}
const modeSwitch=()=>`<div class="seg" role="group" aria-label="Talk to" style="grid-template-columns:1fr 1fr;margin-bottom:18px"><button data-mode="team" aria-pressed="${S.talkMode!=='chat'}">Team</button><button data-mode="chat" aria-pressed="${S.talkMode==='chat'}">ChatGPT</button></div>`;
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
const micBtn=id=>S.speechOK?`<button class="iconbtn mic" data-mic="${id}" aria-label="Speak" aria-pressed="${S.listening===id}">${MIC}</button>`:'';
function vTalk(p){
  if(S.talkMode==='chat')return vChat(p);
  const t=S.talk;
  const sent=auditOf('instruction').filter(o=>o.repo===p.repo).reverse();
  const dbNote='';
  if(t.stage==='review'){const pv=talkPreview(p);return`<h1>Review instruction</h1><p class="sub">This becomes one GitHub issue in ${esc(p.repo)}.</p>
   <div class="card"><dl class="kv"><dt>Company</dt><dd>Draft House</dd><dt>Project</dt><dd>${esc(p.name)}</dd><dt>Recipient</dt><dd>${esc(agentById(t.recipient)?.name||'')}</dd><dt>Labels</dt><dd>${pv.labels.map(l=>`<span class="pill" style="margin:0 4px 4px 0">${esc(l)}</span>`).join('')}</dd></dl>
   <label class="f" for="ttl">Issue title</label><input class="field" id="ttl" maxlength="90" value="${esc(pv.title)}">
   <label class="f">Issue body</label><div class="pre card" style="background:var(--paper)">${esc(pv.body)}</div></div>
   <div class="stack" style="margin-top:16px"><button class="btn" data-send>Send to team</button><button class="btn ghost" data-edit>Edit</button></div>
   <p class="note">Submitted ≠ executed. Each agent picks up its issues on its own schedule.</p>${dbNote}`}
  return`<h1>Direct your team</h1><p class="sub">Draft an instruction, then review and send.</p>${modeSwitch()}
  <label class="f" for="rc">Recipient</label><select class="field" id="rc"><option value="">Select an agent</option>${p.agents.map(a=>`<option value="${esc(a.id)}"${t.recipient===a.id?' selected':''}>${esc(a.name)} · ${esc(a.role)}</option>`).join('')}</select>
  <label class="f">Priority</label><div class="seg" role="group" aria-label="Priority">${['P0','P1','P2','P3'].map(x=>`<button data-prio="${x}" aria-pressed="${t.priority===x}">${x}</button>`).join('')}</div>
  <div style="display:flex;justify-content:space-between;align-items:end"><label class="f" for="tx">Your instruction</label>${micBtn('tx')}</div><textarea class="field" id="tx" placeholder="What should the team work on?" maxlength="4000">${esc(t.text)}</textarea>
  <div class="hint">${S.speechOK?'Tap the microphone and speak, or type.':'Use iPhone keyboard dictation.'} Drafts are kept on this device.</div>
  <button class="btn" style="margin-top:20px" data-review ${t.recipient&&t.text.trim().length>=8?'':'disabled'}>Review instruction</button>
  <p class="note">Submitted ≠ executed. Track acknowledgement below.</p>${dbNote}
  ${sent.length?`<h2>Sent</h2><div class="stack">${sent.map(o=>{const st=outState(o);return`<div class="card receipt"><b style="font-family:var(--head)">${esc(o.title)}</b><div class="meta">${esc(agentById(o.recipient)?.name||o.recipient)} · ${esc(o.priority||'')} · ${esc(when(o.at))}</div><div style="margin-top:8px"><span class="pill ${st.cls}"><i></i>${esc(st.text)}</span></div><div class="meta" style="margin-top:6px"><a href="${esc(safeUrl(st.link||o.url))}" target="_blank" rel="noopener">${st.link?'See the evidence':'Open issue '+esc(o.issue)}</a></div></div>`}).join('')}</div>`:''}`;
}
// Audit trail: submitted (issue opened), acknowledged (the agent commented), completed (closed or status:done).
function outState(o){
  const a=agentById(o.recipient),name=a?a.name:'the agent';
  const done=auditOf('completed').find(r=>r.issue===o.issue&&r.repo===o.repo);
  if(done)return{cls:'ok',text:`Completed · ${when(done.reportedAt)}`,link:done.evidence};
  const ack=auditOf('acknowledged').find(r=>r.issue===o.issue&&r.repo===o.repo);
  if(ack)return{cls:'ok',text:`Acknowledged by ${name} · ${when(ack.reportedAt)}`,link:ack.evidence};
  return{cls:'brown',text:`Submitted as issue ${o.issue} · not yet acknowledged`};
}
function vWorkspaces(){
  const companies=S.data?S.data.companies:[];
  return`<h1>Workspaces</h1><p class="sub">One interface. Future companies when ready.</p>
  <div class="stack">${companies.filter(c=>c.enabled).map(c=>`<a class="row" href="#home" data-company="${esc(c.id)}"><span class="wslogo"><img src="logo.webp" alt=""></span><span class="t"><b style="font-size:19px">${esc(c.name)}</b><span>${c.id===S.company?'Current workspace':'Workspace'} · ${c.projects.length} project${c.projects.length===1?'':'s'}</span></span>${CHEV}</a>`).join('')}
  ${(S.data?.requests||[]).map(r=>`<div class="row"><span class="plus" aria-hidden="true">·</span><span class="t"><b>${esc(r.name)}</b><span>Pending configuration · not connected</span></span></div>`).join('')}
  <button class="row" data-addco><span class="plus" aria-hidden="true">+</span><span class="t"><b>Add company</b><span>Pending configuration</span></span>${CHEV}</button></div>
  <p class="note" style="text-align:left">Additional workspaces are not connected.</p>
  <button class="btn ghost" style="margin-top:28px" data-logout>Sign out</button>`;
}

/* ---------- sheets ---------- */
function openSheet(html){$('#panel').innerHTML='<div class="grab"></div>'+html;$('#sheet').classList.add('open');$('#panel').focus?.()}
function closeSheet(){$('#sheet').classList.remove('open')}
function sheetAgent(id){
  const p=proj(),a=agentById(id),s=agentState(a);
  const acts=p.activity.filter(x=>x.agent===id).slice(0,5);
  openSheet(`<div style="display:flex;gap:14px;align-items:center"><span class="glyph">${ICONS[a.icon]}</span><div><h1 id="sheetTitle" style="font-size:24px;margin:0">${esc(a.name)}</h1><div class="meta">${esc(a.role)}</div></div></div>
  <div style="margin:12px 0"><span class="pill ${s.cls}"><i></i>${esc(s.text)}</span></div>
  <h2>Assigned (${s.open.length})</h2><div class="stack">${s.open.map(i=>`<a class="row" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener"><span class="t"><b>${esc(i.title)}</b><span>Issue ${i.number} · ${esc(i.kind||'')} · ${esc(i.status||'')} · ${esc(i.priority||'')}</span></span>${CHEV}</a>`).join('')||'<p class="meta">No open issue carries this agent\'s label.</p>'}</div>
  <h2>Last reported</h2><div class="stack">${acts.map(actRow).join('')||'<p class="meta">Nothing reported in the last 21 days.</p>'}</div>
  <button class="btn ghost" style="margin-top:18px" data-close>Close</button>`);
}
function sheetMilestone(id){
  const p=proj(),m=p.roadmap.milestones.find(x=>x.id===id),[c,t]=STATUS[m.status]||STATUS.proposed;
  const linked=p.issues.filter(i=>m.issues.includes(i.number));
  openSheet(`<h1 id="sheetTitle" style="font-size:24px">${esc(m.id)} · ${esc(m.title)}</h1><span class="pill ${c}"><i></i>${t}</span>
  <div class="card" style="margin-top:14px"><div class="label">Estimate</div><div class="meta" style="margin-top:4px">${esc(m.estimate||'Not given')} Building's judgement, excluding waits for outside answers.</div></div>
  <h2>Milestone issues</h2><div class="stack">${linked.map(i=>`<a class="row" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener"><span class="t"><b>${esc(i.title)}</b><span>Issue ${i.number} · ${esc(i.state)} · ${esc(i.status||'')}</span></span>${CHEV}</a>`).join('')||'<p class="meta">No milestone issue opened for it yet.</p>'}</div>
  <a class="btn ghost" style="margin-top:18px" href="${esc(safeUrl(m.source))}" target="_blank" rel="noopener">Read it in the roadmap ${OUT}</a>`);
}
function sheetDecision(n,stage,choice,text){
  const p=proj(),i=p.issues.find(x=>x.number===n);
  if(stage==='review'){
    const comment=`Founder (via Founder Studio): ${choice}.\n\n${text}`.trim();
    openSheet(`<h1 id="sheetTitle" style="font-size:24px">Review your answer</h1><p class="sub">This will be posted as a comment on issue ${n}. It closes nothing and approves nothing else.</p>
    <div class="card pre">${esc(comment)}</div>
    <label style="display:flex;gap:12px;align-items:center;margin-top:16px;min-height:44px;font-size:15px"><input type="checkbox" id="dconf" style="width:22px;height:22px;accent-color:var(--brown)">I confirm: post this answer to GitHub.</label>
    <div class="stack" style="margin-top:12px"><button class="btn" data-decsend="${n}" disabled>Submit answer</button><button class="btn ghost" data-dec="${n}">Back</button></div>`);
    S.pendingDec={n,choice,text,comment,key:newKey()};return;
  }
  const mine=auditOf('decision').filter(r=>r.issue===n&&r.repo===p.repo).map(r=>({choice:r.choice,createdAt:r.at,state:'Posted to GitHub'}));
  openSheet(`<h1 id="sheetTitle" style="font-size:22px">${esc(i.title)}</h1><div class="meta">Issue ${n} · ${esc(i.priority||'')} · <a href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener">open on GitHub</a></div>
  <div class="card pre" style="margin-top:14px">${esc(i.body)}</div>
  ${mine.map(r=>`<div class="card receipt" style="margin-top:10px"><b>${esc(r.choice)}</b> · ${esc(when(r.createdAt))}<div class="meta">${esc(r.state)}</div></div>`).join('')}
  <label class="f">Your answer</label><div class="seg" style="grid-template-columns:repeat(3,1fr)">${['Approve','Decline','Answer'].map(c=>`<button data-choice="${c}" aria-pressed="false">${c}</button>`).join('')}</div>
  <label class="f" for="dtx">Details (for example "1: default, 2: (c), 3: no")</label><textarea class="field" id="dtx" style="min-height:120px" maxlength="3000"></textarea>
  <button class="btn" style="margin-top:16px" data-decreview="${n}" disabled>Review answer</button>`);
}
function sheetAddCompany(){
  const admin=S.auth==='in';
  openSheet(`<h1 id="sheetTitle" style="font-size:24px">Add company</h1><p class="sub">Saved as a configuration request. Nothing is fetched until its repository is on the allowlist with its own credentials.</p>
  <form id="coform"><label class="f" for="cn">Company name</label><input class="field" id="cn" required maxlength="60">
  <label class="f" for="cp">First project</label><input class="field" id="cp" required maxlength="60">
  <label class="f" for="cr">Repository (owner/name)</label><input class="field" id="cr" required pattern="[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+" autocapitalize="off" spellcheck="false">
  <label class="f" for="cb">Branch</label><input class="field" id="cb" value="main" pattern="[A-Za-z0-9._/-]+" autocapitalize="off" spellcheck="false">
  <label class="f" for="cu">Preview link (https)</label><input class="field" id="cu" type="url" pattern="https://.+" autocapitalize="off">
  <div class="hint">Logo and palette are added by Building from approved files, never from a link.</div>
  <button class="btn" style="margin-top:18px" ${admin?'':'disabled'}>Save request</button>${admin?'':'<p class="note">Only the owner can save company configuration.</p>'}</form>`);
}

/* ---------- render ---------- */
/* ---------- ChatGPT planning chat ---------- */
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
const STOP='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>';
const clean=s=>String(s||'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/^#{1,6}\s+/gm,'').replace(/`([^`]+)`/g,'$1');
function vChat(){
  const c=S.chat,msgs=c?.messages||[];
  const head=`<h1>Plan with ChatGPT</h1><p class="sub">Speak or write. It can answer with pictures.</p>${modeSwitch()}`;
  if(S.chatErr&&!c)return head+`<div class="card err"><div class="meta">${esc(S.chatErr)}</div></div>`;
  if(!c)return head+'<p class="note">Opening the conversation…</p>';
  const bubble=(m,i)=>m.role==='founder'
    ?`<div class="msg me">${m.images.map(k=>`<a href="/api/chat/img?k=${esc(k)}" target="_blank" rel="noopener"><img src="/api/chat/img?k=${esc(k)}" alt="Your photo"></a>`).join('')}${m.text?`<div class="pre">${esc(m.text)}</div>`:''}</div>`
    :`<div class="msg gpt"><span class="glyph">${ICONS.openai}</span><div class="body">${m.error?`<div class="meta" style="color:var(--bad)">${esc(m.error)}</div>`:''}${m.text?`<div class="pre">${esc(clean(m.text))}</div>`:''}${m.images.map(k=>`<a href="/api/chat/img?k=${esc(k)}" target="_blank" rel="noopener"><img src="/api/chat/img?k=${esc(k)}" alt="Picture from ChatGPT"></a>`).join('')}${m.note?`<div class="meta">${esc(m.note)}</div>`:''}
      ${m.text?`<button class="play" data-play="${i}" aria-label="${S.speaking===i?'Stop':'Play'}">${S.speaking===i?STOP+' Stop':PLAY+' Play'}</button>`:''}<div class="meta">${esc(when(m.at))}</div></div></div>`;
  return head+`<div class="chat">${msgs.length?msgs.map(bubble).join(''):'<p class="note">Nothing yet. Ask about the plan, a decision, or ask for a sketch.</p>'}
  ${c.pending?`<div class="msg gpt"><span class="glyph">${ICONS.openai}</span><div class="body"><div class="meta">ChatGPT is thinking… pictures take up to a minute.</div></div></div>`:''}</div>
  <div class="card composer">
    ${S.chatImg?`<div class="thumb"><img src="${esc(S.chatImg)}" alt="Photo to send"><button class="chip" data-unattach>Remove</button></div>`:''}
    <label class="sr" for="cx">Message</label><textarea class="field" id="cx" placeholder="Talk it through…" maxlength="8000">${esc(S.chatText||'')}</textarea>
    <div class="tools">${micBtn('cx')}<label class="iconbtn" for="cimg" aria-label="Attach a photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><circle cx="9" cy="10.5" r="1.8"/><path d="M20.5 15.5l-5-4.5-8 7.5"/></svg></label><input type="file" id="cimg" accept="image/*" class="sr">
      <button class="btn" data-chatsend ${c.pending?'disabled':''} style="flex:1">${c.pending?'Waiting…':'Send'}</button></div>
    <label class="auto"><input type="checkbox" id="autoplay" ${S.autoplay?'checked':''}> Read replies aloud</label>
  </div>
  ${msgs.length?'<button class="btn ghost" data-newchat style="margin-top:14px">New conversation</button>':''}
  <p class="note">This chat plans; it does not instruct the team. To give an agent work, switch to Team.</p>`;
}
async function chatOpen(){
  S.chatErr=null;
  try{S.chat=await api('chat');if(S.chat.pending)chatPoll()}catch(e){S.chatErr=e.message}
  render();scrollChat();
}
const scrollChat=()=>{const m=document.querySelector('.composer');if(m&&S.talkMode==='chat')m.scrollIntoView({block:'end'})};
let polling=false;
async function chatPoll(){
  if(polling)return;polling=true;const start=Date.now();
  while(Date.now()-start<240000){
    await new Promise(r=>setTimeout(r,2000));
    try{const c=await api('chat/poll');const done=!c.pending;S.chat=c;
      if(done){polling=false;if(S.talkMode==='chat'&&location.hash==='#talk'){render();scrollChat()}const last=c.messages[c.messages.length-1];if(S.autoplay&&last?.role==='chatgpt'&&last.text)speak(c.messages.length-1);return}}
    catch(e){polling=false;S.chatErr=e.message;render();return}
  }
  polling=false;
}
async function chatSend(btn){
  const text=(S.chatText||'').trim();if(!text&&!S.chatImg)return;
  stopListening();primeSpeech();
  btn.disabled=true;btn.textContent='Sending…';
  try{S.chat=await api('chat/send',{company:S.company,project:proj()?.projectId,text,image:S.chatImg||undefined});S.chatText='';S.chatImg=null;
    try{localStorage.removeItem('fs.chat')}catch(e){}render();scrollChat();chatPoll()}
  catch(err){btn.disabled=false;btn.textContent='Send';alertIn(btn.closest('.composer'),'Not sent: '+err.message)}
}
function attachPhoto(file){
  if(!file||!/^image\//.test(file.type))return;
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);S.chatImg=cv.toDataURL('image/jpeg',0.85);URL.revokeObjectURL(url);render();scrollChat()};
  img.src=url;
}

/* ---------- voice: the iPhone's own speech recognition and voice ---------- */
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
S.speechOK=!!Rec;S.listening=null;S.speaking=null;
try{S.autoplay=localStorage.getItem('fs.autoplay')==='1'}catch(e){}
let rec=null;
function startListening(id){
  stopListening();const el=$('#'+id);if(!el)return;
  const base=el.value?el.value.replace(/\s*$/,' '):'';let finalText='';
  rec=new Rec();rec.lang=navigator.language||'en-US';rec.continuous=true;rec.interimResults=true;
  rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)finalText+=r[0].transcript;else interim+=r[0].transcript}
    const v=base+finalText+interim,t=$('#'+id);if(t){t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))}};
  rec.onerror=e=>{if(e.error==='not-allowed'){S.speechOK=false;render()}};
  rec.onend=()=>{if(S.listening===id){S.listening=null;const b=document.querySelector(`[data-mic="${id}"]`);if(b)b.setAttribute('aria-pressed','false')}};
  try{rec.start();S.listening=id;const b=document.querySelector(`[data-mic="${id}"]`);if(b)b.setAttribute('aria-pressed','true')}catch(e){S.listening=null}
}
function stopListening(){if(rec){const r=rec;rec=null;S.listening=null;try{r.stop()}catch(e){}document.querySelectorAll('[data-mic]').forEach(b=>b.setAttribute('aria-pressed','false'))}}
const synth=window.speechSynthesis;
function primeSpeech(){if(synth&&S.autoplay&&!S.primed){try{synth.speak(new SpeechSynthesisUtterance(''));S.primed=true}catch(e){}}}
function speak(i){
  if(!synth)return;synth.cancel();
  if(S.speaking===i){S.speaking=null;render();return}
  const m=S.chat?.messages[i];if(!m?.text)return;
  const u=new SpeechSynthesisUtterance(clean(m.text));u.lang=navigator.language||'en-US';u.rate=1.02;
  u.onend=u.onerror=()=>{if(S.speaking===i){S.speaking=null;if(S.talkMode==='chat')render()}};
  S.speaking=i;synth.speak(u);render();
}
try{S.chatText=localStorage.getItem('fs.chat')||''}catch(e){}

function render(){
  const route=(location.hash||'#home').slice(1);
  const valid=['home','agents','activity','roadmap','talk','decisions','workspaces'];
  const r=valid.includes(route)?route:'home';
  $('#tabs').innerHTML=TABS.map(([k,l,d])=>`<a href="#${k}"${k===r?' aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>${l}</a>`).join('');
  const out=S.auth!=='in';
  $('#tabs').style.display=out?'none':'';
  $('#cta').style.display=(out||r==='talk'||r==='workspaces')?'none':'';
  if(out){$('#view').innerHTML=S.auth==='checking'?'<p class="note">Opening…</p>':vLogin();return}
  const p=proj();
  let html;
  if(r==='workspaces')html=vWorkspaces();
  else if(!p)html=`<h1>${{home:'Overview',agents:'Your team',activity:'Activity',roadmap:'Roadmap',talk:'Direct your team',decisions:'Decisions'}[r]}</h1>${source()}`;
  else html={home:vHome,agents:vAgents,activity:vActivity,roadmap:vRoadmap,talk:vTalk,decisions:vDecisions}[r](p);
  $('#view').innerHTML=html;
}
let lastRoute='';
addEventListener('hashchange',()=>{const r=location.hash;closeSheet();render();if(r!==lastRoute){scrollTo(0,0);lastRoute=r}});

/* ---------- events ---------- */
const saveDraft=()=>{try{localStorage.setItem('fs.draft',JSON.stringify({recipient:S.talk.recipient,priority:S.talk.priority,text:S.talk.text}))}catch(e){}};
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;
  if(t.closest('#sheet')&&t.hasAttribute('data-close')||e.target.hasAttribute?.('data-close')){closeSheet();return}
  if(t.dataset.refresh!==undefined){load();return}
  if(t.dataset.agent){sheetAgent(t.dataset.agent);return}
  if(t.dataset.ms){sheetMilestone(t.dataset.ms);return}
  if(t.dataset.dec){sheetDecision(Number(t.dataset.dec));return}
  if(t.dataset.filter){S.filter=t.dataset.filter;render();return}
  if(t.dataset.plan){S.plan=t.dataset.plan;render();return}
  if(t.dataset.prio){S.talk.priority=t.dataset.prio;saveDraft();render();return}
  if(t.dataset.review!==undefined){S.talk.stage='review';S.talk.title='';S.talk.key=newKey();render();scrollTo(0,0);return}
  if(t.dataset.logout!==undefined){try{await api('logout',{})}catch(e){}S.auth='signed-out';S.data=null;S.csrf=null;render();return}
  if(t.dataset.edit!==undefined){S.talk.stage='edit';render();return}
  if(t.dataset.addco!==undefined){sheetAddCompany();return}
  if(t.dataset.choice){t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));S.choice=t.dataset.choice;$('[data-decreview]').disabled=false;return}
  if(t.dataset.decreview){sheetDecision(Number(t.dataset.decreview),'review',S.choice,$('#dtx').value.trim());return}
  if(t.dataset.decsend){await sendDecision(t);return}
  if(t.dataset.send!==undefined){await sendInstruction(t);return}
  if(t.dataset.mode){stopListening();S.talkMode=t.dataset.mode;render();if(S.talkMode==='chat')chatOpen();return}
  if(t.dataset.mic){S.listening===t.dataset.mic?stopListening():startListening(t.dataset.mic);return}
  if(t.dataset.chatsend!==undefined){await chatSend(t);return}
  if(t.dataset.play!==undefined){speak(Number(t.dataset.play));return}
  if(t.dataset.unattach!==undefined){S.chatImg=null;render();return}
  if(t.dataset.newchat!==undefined){if(synth)synth.cancel();try{S.chat=await api('chat/new',{});render()}catch(err){alertIn(t.parentElement,err.message)}return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='tx'){S.talk.text=e.target.value;saveDraft();const b=$('[data-review]');if(b)b.disabled=!(S.talk.recipient&&S.talk.text.trim().length>=8)}
  if(e.target.id==='ttl')S.talk.title=e.target.value;
  if(e.target.id==='cx'){S.chatText=e.target.value;try{localStorage.setItem('fs.chat',S.chatText)}catch(err){}}
  if(e.target.id==='dconf'){const b=$('[data-decsend]');if(b)b.disabled=!e.target.checked}
});
document.addEventListener('change',e=>{
  if(e.target.id==='rc'){S.talk.recipient=e.target.value;saveDraft();render()}
  if(e.target.id==='af'){S.agentFilter=e.target.value;render()}
  if(e.target.id==='cimg'){attachPhoto(e.target.files[0]);e.target.value=''}
  if(e.target.id==='autoplay'){S.autoplay=e.target.checked;try{localStorage.setItem('fs.autoplay',S.autoplay?'1':'0')}catch(err){}primeSpeech()}
});
document.addEventListener('submit',async e=>{
  const f=e.target;
  if(f.id==='login'){e.preventDefault();const b=f.querySelector('button');b.disabled=true;b.textContent='Signing in…';
    try{const s=await api('login',{password:$('#pw').value});S.csrf=s.csrf;S.auth='in';S.err=null;render();load()}
    catch(err){b.disabled=false;b.textContent='Sign in';f.querySelector('.note')?.remove();alertIn(f,err.message)}
    return}
  if(f.id!=='coform')return;e.preventDefault();
  const v=id=>$('#'+id).value.trim();
  try{await api('company',{name:v('cn'),project:v('cp'),repo:v('cr'),branch:v('cb')||'main',preview:v('cu')});closeSheet();load()}catch(err){alertIn(f,'Not saved: '+err.message)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
function alertIn(el,msg){const d=document.createElement('p');d.className='note';d.style.color='var(--bad)';d.textContent=msg;el.appendChild(d)}
const norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
async function sendInstruction(btn){
  const p=proj(),pv=talkPreview(p);if(S.talk.title)pv.title=S.talk.title.trim();
  btn.disabled=true;btn.textContent='Sending…';
  try{const r=await api('talk',{company:S.company,project:p.projectId,recipient:S.talk.recipient,priority:S.talk.priority,title:pv.title,text:S.talk.text.trim(),key:S.talk.key||newKey()});
    S.talk={recipient:'',priority:'P2',text:'',title:'',stage:'edit'};saveDraft();await load();scrollTo(0,0);
    $('#view').insertAdjacentHTML('afterbegin',`<div class="card receipt" style="margin-bottom:16px"><b style="font-family:var(--head)">Submitted as issue ${esc(r.issue)}</b><div class="meta">Not executed yet. It shows Acknowledged when the agent comments on the issue.</div></div>`)}
  catch(err){btn.disabled=false;btn.textContent='Send to team';alertIn(btn.parentElement,'Not sent: '+err.message+(err.status===409?'':' Your draft is kept.'))}
}
async function sendDecision(btn){
  const d=S.pendingDec;if(!d||!$('#dconf')?.checked)return;
  btn.disabled=true;btn.textContent='Submitting…';
  try{await api('decision',{company:S.company,project:proj().projectId,issue:d.n,choice:d.choice,text:d.text,confirmed:true,key:d.key});
   openSheet(`<h1 id="sheetTitle" style="font-size:24px">Posted</h1><div class="card receipt"><div class="meta">Your answer is a comment on issue ${d.n}. Nothing was approved, merged or closed by it. Building records it in the decision register.</div></div><button class="btn ghost" style="margin-top:16px" data-close>Close</button>`);load()}
  catch(err){btn.disabled=false;btn.textContent='Submit answer';alertIn(btn.parentElement,'Not posted: '+err.message)}
}

$('#sheet').addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))closeSheet()});
checkSession();
setInterval(()=>{if(document.visibilityState==='visible')load()},2*60*1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.data&&Date.now()-new Date(S.data.fetchedAt)>60000)load()});
}
