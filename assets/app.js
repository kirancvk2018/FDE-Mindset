const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const storeKey = 'fde-discovery-lab-v1';
const defaults = {
 stakeholderAssignments:{}, explored:[], discoveryNotes:'',
 painCategories:{}, whys:['','','','',''], impactWho:'',impactOps:'',impactMeasure:'',
 problemWho:'',problemWhat:'',problemWhy:'',problemOutcome:'',
 journey:[
  {action:'Employee notices an IT issue',pain:'Does not know where to find help',opportunity:'Offer a clear support entry point'},
  {action:'Searches internal resources',pain:'Knowledge is spread across locations',opportunity:'Search approved knowledge centrally'},
  {action:'Submits a ticket',pain:'Repeats information already provided',opportunity:'Capture structured issue details'},
  {action:'Waits for support',pain:'Ticket routing and ownership may be unclear',opportunity:'Improve classification and routing'},
  {action:'Receives a resolution',pain:'Resolution may not be captured for reuse',opportunity:'Record validated resolution knowledge'}
 ],
 requirements:[
  {name:'Search approved IT knowledge articles',type:'Functional',priority:'Must'},
  {name:'Create a support ticket',type:'Functional',priority:'Must'},
  {name:'Show source references with answers',type:'Functional',priority:'Must'},
  {name:'Classify incoming support requests',type:'Functional',priority:'Should'},
  {name:'Provide a support team dashboard',type:'Functional',priority:'Should'},
  {name:'Protect employee and ticket data',type:'Non-functional',priority:'Must'}
 ],
 scopeIn:'Employee knowledge search; source-grounded guidance; support escalation; basic ticket creation.',
 scopeOut:'Autonomous password changes; broad enterprise workflow automation; predictive workforce planning.',
 assumptions:'Approved knowledge articles can be provided. A test ticketing environment is available.',
 constraints:'Identity and access controls; knowledge quality; ticketing API access; security approval.',
 mvpFeatures:['knowledge','sources','escalate'],acceptRequirement:'Employee can search IT knowledge articles in natural language.',
 acceptCriteria:'Given an employee asks a support question, when relevant approved content exists, then the application returns a useful answer with source references. If no relevant content is found, it offers escalation.',
 completed:{}
};
let state = loadState();
let currentPage = 'welcome';
let selectedStakeholder = null;
let selectedJourney = 0;
const stakeholders = [
 {id:'head',name:'Head of IT',role:'Business owner',icon:'HI'},
 {id:'manager',name:'Service Desk Manager',role:'Operational owner',icon:'SD'},
 {id:'engineer',name:'Support Engineers',role:'Daily users',icon:'SE'},
 {id:'employee',name:'Employees',role:'End users',icon:'EM'},
 {id:'security',name:'IT Security Team',role:'Risk and controls',icon:'IS'},
 {id:'apps',name:'Application Owners',role:'System specialists',icon:'AO'}
];
const questions = [
 {q:'How many support requests do you receive, and what are the main categories?',a:'We handle a high volume of requests across password access, VPN connectivity, email, devices and business applications. Volumes vary by business unit and time of month.',tag:'Volume & demand'},
 {q:'Can you walk me through what happens after an employee reports an issue?',a:'Employees use a portal, email or phone. A ticket is logged, triaged, assigned to a support queue and investigated. Some requests are resolved at first contact; others move between teams.',tag:'Current workflow'},
 {q:'Which issues consume the most support effort?',a:'Password and access questions, VPN connectivity, software access and common application questions generate many repeat contacts. Complex issues still need specialist investigation.',tag:'Repetitive work'},
 {q:'How do support engineers find troubleshooting information?',a:'They search a mix of knowledge articles, team documents, old tickets and messages. Some experienced engineers also rely on personal notes and memory.',tag:'Knowledge access'},
 {q:'Where do delays or handoffs commonly occur?',a:'Tickets can wait in the wrong queue, need clarification from employees or depend on another application team. Ownership is not always obvious to the employee.',tag:'Bottlenecks'},
 {q:'How do you know whether the support process is improving?',a:'We look at ticket volume, response time, resolution time, reopen rates and employee satisfaction. Reporting is available, but it does not always explain why issues recur.',tag:'Success measures'},
 {q:'What security or policy constraints should we understand?',a:'Employees must only see information they are authorised to access. Any action that changes access or systems needs identity checks and the right approval. Sensitive information must be protected.',tag:'Constraints'},
 {q:'What would a successful first release achieve?',a:'We would like employees to find reliable answers faster, reduce avoidable tickets and make escalation straightforward when self-service is not enough. We need evidence before expanding scope.',tag:'Desired outcomes'}
];
const painPoints = [
 'Employees repeatedly ask how to reset passwords or unlock accounts.',
 'VPN troubleshooting information is spread across several locations.',
 'Tickets sometimes reach the wrong support queue.',
 'Employees repeat details when a ticket is escalated.',
 'Support knowledge is held in documents and experienced employees’ notes.',
 'Managers struggle to identify recurring causes behind ticket volumes.'
];
const features = [
 {id:'knowledge',title:'Search approved knowledge',desc:'Natural-language search across approved support content.'},
 {id:'sources',title:'Show supporting sources',desc:'Display the article or guidance used to form an answer.'},
 {id:'escalate',title:'Escalate unresolved issues',desc:'Offer a clear route to the existing support process.'},
 {id:'ticket',title:'Create a support ticket',desc:'Pass a structured issue summary to the ticketing system.'},
 {id:'dashboard',title:'Support team dashboard',desc:'Show basic volume, category and escalation trends.'},
 {id:'autonomous',title:'Perform account changes automatically',desc:'High-risk action; requires separate controls and approvals.'}
];
function loadState(){try{return {...structuredClone(defaults),...JSON.parse(localStorage.getItem(storeKey)||'{}')}}catch(e){return structuredClone(defaults)}}
function save(){localStorage.setItem(storeKey,JSON.stringify(state));updateProgress()}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function go(page){if(!$('#page-'+page))return;currentPage=page;$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#crumbTitle').textContent=({welcome:'BRIEFING',stakeholders:'STAKEHOLDER MAP',discovery:'CUSTOMER DISCOVERY',rootcause:'PAIN POINTS & CAUSES',framing:'PROBLEM FRAMING',requirements:'JOURNEY & REQUIREMENTS',mvp:'SCOPE & MVP',summary:'DISCOVERY PACK'})[page];$('#sidebar').classList.remove('open');if(page==='summary')renderSummary();window.scrollTo({top:0,behavior:'smooth'})}
function updateProgress(){const keys=['stakeholders','discovery','rootcause','framing','requirements','mvp'];const done=keys.filter(k=>state.completed[k]).length;const pct=Math.round(done/keys.length*100);$('#progressText').textContent=pct+'%';$('#progressBar').style.width=pct+'%';keys.forEach((k,i)=>{const b=$(`.nav-item[data-page="${k}"]`);if(b)b.classList.toggle('completed',!!state.completed[k])})}
function markDone(k){state.completed[k]=true;save();toast('Activity saved to your discovery pack.')}
function initStakeholders(){renderStakeholders();$$('.quadrant').forEach(q=>q.addEventListener('click',()=>{if(!selectedStakeholder){toast('Select a stakeholder card first.');return}state.stakeholderAssignments[selectedStakeholder]=q.dataset.quadrant;selectedStakeholder=null;save();renderStakeholders()}))}
function renderStakeholders(){const bank=$('#stakeholderCards');bank.innerHTML='';stakeholders.filter(s=>!state.stakeholderAssignments[s.id]).forEach(s=>{const b=document.createElement('button');b.className='stakeholder-card'+(selectedStakeholder===s.id?' selected':'');b.innerHTML=`<span>${s.icon}</span><span style="width:auto;height:auto;background:none;display:block"><b>${s.name}</b><small style="display:block;color:#8995a8;font-weight:400;margin-top:3px">${s.role}</small></span>`;b.onclick=()=>{selectedStakeholder=s.id;renderStakeholders()};bank.appendChild(b)});$$('.quadrant').forEach(q=>{const list=q.querySelector('.drop-list');list.innerHTML='';stakeholders.filter(s=>state.stakeholderAssignments[s.id]===q.dataset.quadrant).forEach(s=>{const chip=document.createElement('button');chip.className='placed-chip';chip.textContent=s.name+' ×';chip.title='Click to return to pool';chip.onclick=()=>{delete state.stakeholderAssignments[s.id];save();renderStakeholders()};list.appendChild(chip)})});$('#stakeholderCount').textContent=stakeholders.filter(s=>!state.stakeholderAssignments[s.id]).length+' remaining'}
function initDiscovery(){const list=$('#questionList');questions.forEach((q,i)=>{const b=document.createElement('button');b.className='question-btn';b.innerHTML=`<span>Q${String(i+1).padStart(2,'0')}</span>${q.q}`;b.onclick=()=>{state.explored=[...new Set([...state.explored,i])];$('#customerResponse').innerHTML=`<div class="response-label">${q.tag.toUpperCase()}</div><p>${q.a}</p>`;renderQuestions();save()};list.appendChild(b)});$('#discoveryNotes').value=state.discoveryNotes;$('#discoveryNotes').addEventListener('input',e=>{state.discoveryNotes=e.target.value;save()});renderQuestions()}
function renderQuestions(){$$('.question-btn').forEach((b,i)=>b.classList.toggle('explored',state.explored.includes(i)));$('#questionCount').textContent=state.explored.length+' of '+questions.length+' explored';$('#questionBar').style.width=(state.explored.length/questions.length*100)+'%'}
function initRoot(){const list=$('#painPointList');painPoints.forEach((p,i)=>{const wrap=document.createElement('div');wrap.className='pain-item';const s=document.createElement('span');s.textContent=p;const sel=document.createElement('select');['Select category','People','Process','Technology','Data / Knowledge','Governance'].forEach((v,j)=>{const o=document.createElement('option');o.value=j?v:'';o.textContent=v;sel.appendChild(o)});sel.value=state.painCategories[i]||'';sel.onchange=()=>{state.painCategories[i]=sel.value;save()};wrap.append(s,sel);list.appendChild(wrap)});const wf=$('#whyFields');for(let i=0;i<5;i++){const l=document.createElement('label');l.innerHTML=`<b>WHY ${i+1}</b>`;const inp=document.createElement('input');inp.placeholder=i===0?'Why are routine tickets slow?':'Why does that happen?';inp.value=state.whys[i]||'';inp.oninput=()=>{state.whys[i]=inp.value;save()};l.appendChild(inp);wf.appendChild(l)};['impactWho','impactOps','impactMeasure'].forEach(id=>{$('#'+id).value=state[id]||'';$('#'+id).addEventListener('input',e=>{state[id]=e.target.value;save()})})}
function initFraming(){['problemWho','problemWhat','problemWhy','problemOutcome'].forEach(id=>{$('#'+id).value=state[id]||'';$('#'+id).addEventListener('input',e=>{state[id]=e.target.value;save();updateProblemPreview()})});updateProblemPreview()}
function updateProblemPreview(){const {problemWho:w,problemWhat:p,problemWhy:i,problemOutcome:o}=state;const parts=[];if(w)parts.push(w);if(p)parts.push('experience '+p);let sentence=parts.join(' ');if(i)sentence+=(sentence?' because ':'')+i;if(o)sentence+=(sentence?' . ':'')+'The desired outcome is '+o+'.';$('#problemPreview').textContent=sentence||'Your completed statement will appear here as you type.'}
function initRequirements(){renderJourney();renderRequirements();$('#newRequirement').value='';$('#addRequirement').onclick=()=>{const name=$('#newRequirement').value.trim();if(!name){toast('Enter a requirement first.');return}state.requirements.push({name,type:$('#newType').value,priority:$('#newPriority').value});$('#newRequirement').value='';save();renderRequirements()}}
function renderJourney(){const steps=$$('.journey-step');steps.forEach((b,i)=>b.classList.toggle('selected',i===selectedJourney));const data=state.journey[selectedJourney];$('#journeyStageTitle').textContent=['Issue occurs','Search for help','Raise ticket','Get support','Resolve'][selectedJourney];[['journeyAction','action'],['journeyPain','pain'],['journeyOpportunity','opportunity']].forEach(([id,key])=>{const el=$('#'+id);el.value=data[key]||'';el.oninput=e=>{state.journey[selectedJourney][key]=e.target.value;save()}})}
function renderRequirements(){const body=$('#requirementsBody');body.innerHTML='';state.requirements.forEach((r,i)=>{const tr=document.createElement('tr');const td1=document.createElement('td'),inp=document.createElement('input');inp.value=r.name;inp.onchange=()=>{r.name=inp.value;save()};td1.appendChild(inp);const td2=document.createElement('td'),type=document.createElement('select');['Functional','Non-functional'].forEach(v=>{const o=document.createElement('option');o.textContent=v;type.appendChild(o)});type.value=r.type;type.onchange=()=>{r.type=type.value;save()};td2.appendChild(type);const td3=document.createElement('td'),pri=document.createElement('select');['Must','Should','Could','Later'].forEach(v=>{const o=document.createElement('option');o.textContent=v;pri.appendChild(o)});pri.value=r.priority;pri.onchange=()=>{r.priority=pri.value;save()};td3.appendChild(pri);const td4=document.createElement('td'),del=document.createElement('button');del.className='delete-row';del.textContent='✕';del.onclick=()=>{state.requirements.splice(i,1);save();renderRequirements()};td4.appendChild(del);tr.append(td1,td2,td3,td4);body.appendChild(tr)})}
function initMvp(){['scopeIn','scopeOut','assumptions','constraints','acceptRequirement','acceptCriteria'].forEach(id=>{$('#'+id).value=state[id]||'';$('#'+id).addEventListener('input',e=>{state[id]=e.target.value;save()})});renderFeatures()}
function renderFeatures(){const root=$('#mvpFeatures');root.innerHTML='';features.forEach(f=>{const l=document.createElement('label');l.className='feature-option';const cb=document.createElement('input');cb.type='checkbox';cb.checked=state.mvpFeatures.includes(f.id);cb.onchange=()=>{state.mvpFeatures=cb.checked?[...state.mvpFeatures,f.id]:state.mvpFeatures.filter(x=>x!==f.id);save();$('#mvpCount').textContent=state.mvpFeatures.length+' selected'};const text=document.createElement('span');text.innerHTML=`<strong>${f.title}</strong><small>${f.desc}</small>`;l.append(cb,text);root.appendChild(l)});$('#mvpCount').textContent=state.mvpFeatures.length+' selected'}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderSummary(){const quadrantNames={manage:'Manage closely',keep:'Keep satisfied',inform:'Keep informed',monitor:'Monitor'};const stakeholderText=stakeholders.filter(s=>state.stakeholderAssignments[s.id]).map(s=>s.name+' — '+quadrantNames[state.stakeholderAssignments[s.id]]);const pains=painPoints.map((p,i)=>state.painCategories[i]?p+' ['+state.painCategories[i]+']':null).filter(Boolean);const journey=state.journey.map((j,i)=>({stage:['Issue occurs','Search for help','Raise ticket','Get support','Resolve'][i],...j}));const cards=[
 ['01 · Stakeholders',stakeholderText.length?'<ul>'+stakeholderText.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>No stakeholders mapped yet.</p>'],
 ['02 · Discovery',`<p>${state.explored.length} of ${questions.length} questions explored.</p><p>${esc(state.discoveryNotes||'No interview notes captured.')}</p>`],
 ['03 · Pain points & causes',`<ul>${pains.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><p><b>5 Whys:</b> ${esc(state.whys.filter(Boolean).join(' → ')||'Not completed')}</p><p><b>Success measure:</b> ${esc(state.impactMeasure||'Not defined')}</p>`],
 ['04 · Problem statement',`<p>${esc($('#problemPreview').textContent)}</p>`],
 ['05 · Requirements & journey',`<p>${state.requirements.length} requirements defined.</p><ul>${state.requirements.map(r=>'<li>'+esc(r.name)+' — '+esc(r.priority)+'</li>').join('')}</ul>`],
 ['06 · Scope & MVP',`<p><b>In scope:</b> ${esc(state.scopeIn)}</p><p><b>Out of scope:</b> ${esc(state.scopeOut)}</p><p><b>Selected features:</b> ${state.mvpFeatures.map(id=>features.find(f=>f.id===id)?.title).filter(Boolean).map(esc).join(', ')||'None selected'}</p><p><b>Acceptance:</b> ${esc(state.acceptCriteria)}</p>`]
];$('#summaryGrid').innerHTML=cards.map(([h,c])=>`<article class="summary-card"><h3>${h}</h3>${c}</article>`).join('')}
function exportData(){return {title:'FDE Customer Discovery Pack',scenario:'Enterprise IT Service Desk Transformation',createdAt:new Date().toISOString(),...state}}
function download(name,content,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function init(){initStakeholders();initDiscovery();initRoot();initFraming();initRequirements();initMvp();updateProgress();
$$('.nav-item').forEach(b=>b.onclick=()=>go(b.dataset.page));$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('#stakeholderDone').onclick=()=>markDone('stakeholders');$('#discoveryDone').onclick=()=>markDone('discovery');$('#rootDone').onclick=()=>markDone('rootcause');$('#framingDone').onclick=()=>markDone('framing');$('#requirementsDone').onclick=()=>markDone('requirements');$('#mvpDone').onclick=()=>markDone('mvp');
$$('.journey-step').forEach(b=>b.onclick=()=>{selectedJourney=Number(b.dataset.step);renderJourney()});
$('#trainerMode').onchange=e=>{$$('.trainer-panel').forEach(p=>p.classList.toggle('hidden',!e.target.checked));toast(e.target.checked?'Trainer guidance enabled.':'Participant view enabled.')};
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
$('#printBtn').onclick=()=>window.print();$('#printSummary').onclick=()=>window.print();
$('#exportJson').onclick=()=>download('FDE_Discovery_Pack.json',JSON.stringify(exportData(),null,2),'application/json');
$('#exportText').onclick=()=>{renderSummary();download('FDE_Discovery_Summary.txt',makeTextSummary(),'text/plain')};
$('#resetBtn').onclick=()=>{if(confirm('Reset all workshop responses in this browser?')){localStorage.removeItem(storeKey);state=structuredClone(defaults);location.reload()}};
}
function makeTextSummary(){const d=exportData();return `FDE CUSTOMER DISCOVERY PACK\n${d.scenario}\n\nSTAKEHOLDERS\n${JSON.stringify(d.stakeholderAssignments,null,2)}\n\nDISCOVERY NOTES\n${d.discoveryNotes}\n\nPAIN POINT CATEGORIES\n${JSON.stringify(d.painCategories,null,2)}\n\n5 WHYS\n${d.whys.join('\n')}\n\nPROBLEM STATEMENT\n${[d.problemWho,d.problemWhat,d.problemWhy,d.problemOutcome].join('\n')}\n\nREQUIREMENTS\n${d.requirements.map(r=>`${r.priority} | ${r.type} | ${r.name}`).join('\n')}\n\nSCOPE\nIN: ${d.scopeIn}\nOUT: ${d.scopeOut}\nASSUMPTIONS: ${d.assumptions}\nCONSTRAINTS: ${d.constraints}\n\nMVP FEATURES\n${d.mvpFeatures.join(', ')}\n\nACCEPTANCE CRITERIA\n${d.acceptCriteria}\n`}
document.addEventListener('DOMContentLoaded',init);
