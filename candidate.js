function workspaceStyles(){return `
 :host{display:block;color:#192644;font:15px/1.5 "Segoe UI",sans-serif}*{box-sizing:border-box}
 header{background:white;border-bottom:1px solid #e4e7ef}.wrap,main{width:min(1140px,94%);margin:auto}
 .row,.spread,.wrap,nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.spread,.wrap{justify-content:space-between}
 .wrap{padding:14px 0}.brand{font-weight:750;font-size:23px;letter-spacing:-1px}.brand span,.logo{display:inline-grid;place-items:center;background:#5546d8;color:white;border-radius:11px;width:39px;height:39px;margin-right:5px}
 button,input,select{font:inherit;color:inherit;background:white;border:1px solid #dce1ec;border-radius:9px;padding:9px 14px;max-width:100%}
 button{cursor:pointer;font-size:14px;font-weight:600}button:hover{color:#4531cd;border-color:#8275f8}button:disabled{opacity:.45;cursor:default}
 nav{gap:3px}nav button,.link{border:0;color:#53617a;background:transparent}.active,.link{color:#5141ca}.active{background:#efedff}
 .primary,.primary:hover{background:#5144d6;color:white;border-color:#5144d6}.danger{color:#ad3247}
 main{padding:24px 0 60px}h1,h2,h3,p{margin:0}h1{font-size:30px;line-height:1.2;letter-spacing:-1px}h2{font-size:18px}small,p{display:block;color:#64718b;overflow-wrap:anywhere}small{font-size:13px}
 .banner{border-radius:20px;background:linear-gradient(115deg,#1b2550,#413897);color:white;padding:32px;position:relative;overflow:hidden;margin-top:16px}
 .banner button{color:#36299f}.banner svg{position:absolute;right:4%;bottom:0;width:295px}.banner p{color:#dddfff;margin:10px 0 20px}.banner h1{max-width:65%;overflow-wrap:anywhere}
 .stats,.columns,.cards,.form{display:grid;gap:16px;margin-top:18px}.stats{grid-template-columns:repeat(4,1fr)}.stats button{text-align:left;padding:17px 21px;border-radius:14px}.stats strong{font-size:27px;display:block}
 .columns{grid-template-columns:1.85fr 1fr;align-items:start}.cards,.form{grid-template-columns:repeat(2,minmax(0,1fr))}
 section,dialog{border:1px solid #e1e5ed;background:white;padding:22px;border-radius:16px;min-width:0}section+section{margin-top:16px}.cards section{margin:0}
 .line{padding:16px 0;border-bottom:1px solid #edf0f6}.line:last-child{border:0;padding-bottom:0}.logo{font-size:19px;font-weight:bold;margin:0}
 .pill{font-size:12px;font-weight:600;color:#4237ae;background:#eeebff;padding:5px 11px;border-radius:20px}.Interview{color:#04735f;background:#dff8ee}.Assessment{color:#975400;background:#fff1da}.Withdrawn{color:#646779;background:#eee}
 .bar{margin:15px 0;background:#eeeef7;height:7px;border-radius:10px;overflow:hidden}.bar div{background:#5c50d8;height:100%}
 .space{margin:18px 0}.filters input{flex:1;min-width:170px}label input{display:block;width:100%;margin-top:6px}.empty{padding:26px 0 14px}
 dialog{width:min(480px,92%);color:inherit}dialog::backdrop{background:#10193880}dialog p{margin:14px 0}
 #message{color:#4735ba;font-weight:600}#message:not(:empty){padding:14px 0}
 ${colors.map((c,i)=>'.l'+i+'{background:'+c+'}').join('')}
 @media(max-width:800px){.columns,.cards,.form{grid-template-columns:1fr}.stats{grid-template-columns:1fr 1fr;gap:8px}nav{order:3;width:100%;overflow:auto;flex-wrap:nowrap}nav button{white-space:nowrap;padding:8px}.banner svg{display:none}.banner h1{max-width:100%}.banner,section{padding:18px}.stats button{padding:12px}h1{font-size:25px}.line{gap:8px}}
 `}
const samples=[
 ['Razorpay','Software Engineer','Bengaluru',18,'Engineering','Java, SQL, APIs','Build payment APIs and test transaction flows.',4],
 ['Deloitte','Business Analyst','Hyderabad',10,'Consulting','Excel, SQL, Communication','Translate client needs into reports and process improvements.',7],
 ['Adobe','Product Designer','Noida',16,'Design','Figma, Prototyping, Research','Prototype creative tools and run usability studies.',3],
 ['Microsoft','Cloud Engineer','Hyderabad',22,'Engineering','Azure, Python, Networks','Automate infrastructure and investigate service reliability.',10],
 ['Meesho','Data Analyst','Bengaluru',14,'Data','SQL, Python, Statistics','Measure product experiments and understand shopping behaviour.',5],
 ['TCS','Systems Engineer','Pune',7,'Engineering','Java, Git, Testing','Develop and maintain enterprise applications.',14],
 ['Flipkart','Associate Product Manager','Bengaluru',20,'Product','Analytics, Strategy, UX','Plan checkout improvements with designers and engineers.',8],
 ['Infosys','Data Engineer','Chennai',9,'Data','Python, SQL, Spark','Build batch pipelines and monitor data quality.',12]
]
const colors=['#2157dd','#283634','#da3437','#076899','#a82373','#6533ce','#1856da','#067aaf']
const day=86400000
const dateLabel=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
const escapeText=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function candidateState(state,preview,name,now=Date.now()){
  if(state?.profile && Array.isArray(state.saved)&&Array.isArray(state.apps))return state
  return {start:now,profile:{name,...(preview?{college:'VIT Vellore',degree:'B.Tech · Computer Science',year:'2027',skills:'Python, SQL, Java'}:{})},
    saved:preview?[2,4]:[],apps:preview?[0,1,3].map((id,i)=>({id,at:now-day*(i+1),stage:['Interview','Assessment','Applied'][i]})):[]}
}
function changeCandidate(s,action,id,now=Date.now()){
  const a=s.apps.find(x=>x.id===id)
  if(!samples[id])throw Error('Unknown role')
  if(action==='save')s.saved=s.saved.includes(id)?s.saved.filter(x=>x!==id):[id,...s.saved]
  if(action==='apply'){
    if(a||s.start+samples[id][7]*day<=now)throw Error('This application is unavailable.')
    s.apps.push({id,at:now,stage:'Applied'})
    s.saved=s.saved.filter(x=>x!==id)
  }
  if(action==='withdraw'&&a){a.stage='Withdrawn';a.closed=now}
  if(action==='up'||action==='down'){
    const live=s.apps.filter(x=>!x.closed)
    const i=live.indexOf(a),b=live[i+(action==='up'?-1:1)]
    if(!a||!b)return
    const x=s.apps.indexOf(a),y=s.apps.indexOf(b)
    ;[s.apps[x],s.apps[y]]=[b,a]
  }
}
function candidateWorkspace({name,email,preview=false,state,save,logout,api,sandbox=false}){
 const host=document.getElementById('workspace')
 document.getElementById('shell').hidden=true
 document.body.style.cssText='display:block;background:#f5f6fa;margin:0'
 host.hidden=false
 const root=host.attachShadow({mode:'open'})
 let openings=preview?samples:[],revision=0,previous=''
 let s=preview?candidateState(state,true,name):{profile:state?.profile||{name},apps:[],saved:[]}
 let ids=openings.map((_,i)=>i),page='Overview',busy=false,search='',city='',field='',status=''
 let drives=[],campus=0
 const pages=['Overview',...(preview?[]:['Placements']),'Find jobs','Applications','Saved','Profile']
 const e=escapeText
 const app=i=>s.apps.find(x=>x.id===i)
 const deadline=i=>preview?s.start+day*openings[i][7]:openings[i][7]
 const open=i=>!app(i)&&(preview||openings[i][8])&&deadline(i)>Date.now()
 const fields={name:'Full name',college:'University',degree:'Degree and branch',year:'Graduation year',skills:'Skills, separated by commas',resume:'Résumé link',portfolio:'Portfolio link'}
 const button=(label,act,id='',cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+act+'" data-id="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const logo=i=>'<span class="logo l'+(i%8)+'">'+openings[i][0][0]+'</span>'
 const rowTitle=i=>logo(i)+'<div><strong>'+openings[i][1]+'</strong><small>'+openings[i][0]+' · '+openings[i][2]+'</small></div>'
 const pill=a=>(Number.isInteger(a.rank)?'<span class="pill Interview">Your rank #'+a.rank+'</span> ':'')+'<span class="pill '+e(a.stage)+'">'+e(a.stage)+'</span>'
 const select=(key,options,value,label)=>'<select aria-label="'+label+'" id="'+key+'"><option value="">'+label+'</option>'+[...new Set(options)].map(x=>'<option '+(x===value?'selected':'')+'>'+x+'</option>').join('')+'</select>'
 const styles=workspaceStyles()
 function applications(list,compact=false){
  if(!list.length)return '<div class="empty"><p>No applications here yet.</p>'+button('Find jobs →','Find jobs','','link')+'</div>'
  const active=s.apps.filter(x=>!x.closed)
  return list.map(a=>{
   const rank=active.indexOf(a),i=a.id
   return '<div class="spread line"><div class="row">'+rowTitle(i)+'</div><div class="row">'+pill(a)+button('Details','details',i)+'</div>'+
    (compact?'':'<div class="spread" style="width:100%"><small>Applied '+dateLabel(a.at)+(a.closed?' · Withdrawn '+dateLabel(a.closed):'')+'</small>'+(!a.closed?'<div class="row">Preference '+(rank+1)+button('↑','up',i,'',rank===0)+button('↓','down',i,'',rank===active.length-1)+'</div>':'')+'</div>')+'</div>'
  }).join('')
 }
 function overview(){
  const active=s.apps.filter(a=>!a.closed),upcoming=ids.filter(open).sort((a,b)=>deadline(a)-deadline(b))
  const completion=Math.round(Object.keys(fields).filter(k=>s.profile[k]).length*100/7)
  return '<div class="banner"><svg viewBox="0 0 300 170" aria-hidden="true"><circle cx="160" cy="105" r="99" fill="#8076ee" opacity=".4"/><path d="M0 170V139H68V108H136V77H204V46H272V170" fill="#b7afff"/><path d="M0 170L68 139 136 108 204 77 272 46V170" fill="#9084f9"/><path d="M25 109Q111 102 168 21L124 33M168 21L159 64" fill="none" stroke="#88ead1" stroke-width="6" stroke-linecap="round"/><circle cx="235" cy="24" r="16" fill="#ffe197"/></svg><h1>Welcome, '+e(s.profile.name?.split(' ')[0]||'candidate')+'</h1><p>'+upcoming.length+' open roles · '+active.length+' active applications</p>'+button('Explore jobs →','Find jobs')+'</div>'+
   '<div class="stats">'+[['Applications',s.apps.length,'Applications'],['Interviews',active.filter(a=>a.stage==='Interview').length,'Applications'],['Saved roles',s.saved.length,'Saved'],['Profile complete',completion+'%','Profile']].map(([l,n,p])=>button('<small>'+l+'</small><strong>'+n+'</strong>',p,l==='Interviews'?'Interview':'')).join('')+'</div>'+
   '<div class="columns"><div><section><div class="spread"><h2>Recent applications</h2>'+button('View all →','Applications','','link')+'</div>'+applications([...s.apps].sort((a,b)=>b.at-a.at).slice(0,4),true)+'</section><section><h2>Closing soon</h2>'+ (upcoming.slice(0,3).map(i=>'<div class="spread line"><div class="row">'+rowTitle(i)+'</div>'+button(dateLabel(deadline(i))+' →','details',i,'link')+'</div>').join('')||'<p>No remaining openings.</p>')+'</section></div>'+
   '<div><section><h2>Profile · '+completion+'%</h2><div class="bar"><div style="width:'+completion+'%"></div></div><p>'+e(s.profile.college||'Add your university, skills and résumé link.')+'</p>'+button('Edit profile →','Profile','','link')+'</section><section><h2>Next steps</h2>'+
   (active.filter(a=>a.stage!=='Applied').map(a=>'<div class="line">'+pill(a)+'<h3>'+openings[a.id][0]+'</h3>'+button('Review role →','details',a.id,'link')+'</div>').join('')||'<p class="space">No interviews or assessments scheduled.</p>')+
   '<p>Rank your active applications in the order you prefer.</p>'+button('Manage preferences →','Applications','','link')+'</section></div></div>'
 }
 function cards(){
  const matches=ids.filter(i=>{
   const j=openings[i]
   return (!campus||j[10]===campus)&&(page==='Saved'?s.saved.includes(i):open(i))&&(!city||j[2]===city)&&(!field||j[4]===field)&&j.join(' ').toLowerCase().includes(search.toLowerCase().trim())
  })
  return matches.map(i=>{
   const j=openings[i]
   return '<section><div class="spread"><div class="row">'+rowTitle(i)+'</div>'+button(s.saved.includes(i)?'Unsave':'Save','save',i)+'</div>'+(j[10]?'<small>Campus · '+e(drives.find(d=>d.id===j[10])?.title)+'</small>':'')+'<p class="space">'+j[6]+'</p><small>'+j[5]+'</small><div class="spread space"><strong>₹'+j[3]+' LPA</strong><small>Closes '+dateLabel(deadline(i))+'</small></div>'+button(open(i)?'View & apply':'View closed role','details',i,'primary')+'</section>'
  }).join('')||'<section><h2>'+(ids.length?'No matching roles':'No open roles yet')+'</h2><p>'+(ids.length?'Try another filter or browse all open jobs.':'New postings will appear here automatically.')+'</p>'+button('Browse all jobs','Find jobs','','link')+'</section>'
 }
 function jobs(){
  return (campus?'<p>'+e(drives.find(d=>d.id===campus)?.title)+button('Show all jobs','Find jobs','','link')+'</p>':'')+'<div class="row filters space"><input id="search" aria-label="Search jobs" placeholder="Search company, role or skill" value="'+e(search)+'">'+select('city',ids.map(i=>openings[i][2]),city,'All locations')+select('field',ids.map(i=>openings[i][4]),field,'All fields')+'</div><div class="cards" id="results">'+cards()+'</div>'
 }
 function profileForm(){
  return '<section><p>'+e(email)+'</p><form class="form">'+Object.entries(fields).map(([key,label])=>'<label>'+label+'<input name="'+key+'" value="'+e(s.profile[key])+'" maxlength="'+(key==='name'?100:key==='skills'?180:120)+'" '+(key==='name'?'required':key==='year'?'type="number" min="2000" max="2100"':key==='resume'||key==='portfolio'?'type="url" placeholder="https://"':'')+'></label>').join('')+'<div><button class="primary">Save profile</button></div></form></section>'
 }
 function render(message=''){
  document.title='Merit · '+page
  root.innerHTML='<style>'+styles+'</style><header><div class="wrap"><div class="brand"><span>M</span> Merit</div><nav>'+pages.map(p=>button(p,p,'',p===page?'active':'')).join('')+'</nav>'+button(preview||sandbox?'Exit preview':'Sign out','exit')+'</div></header><main><div class="spread"><small>Candidate workspace · '+(preview?'Preview only · Changes reset on reload':sandbox?'Linked preview · <a href="/?preview=company">Switch to company →</a> · <a href="/?preview=university">University preview →</a>':'Local pilot · Self-registered employers')+'</small><small>'+e(email)+'</small></div><div role="status" id="message">'+e(message)+'</div>'+
  (page==='Overview'?overview():'<h1 class="space">'+page+'</h1>'+(page==='Placements'?placementCards(drives):page==='Profile'?profileForm():page==='Applications'?'<section><div class="spread"><h2>Application tracker</h2>'+select('status',['Applied','Shortlisted','Assessment','Interview','Waitlisted','Offered','Rejected','Withdrawn'],status,'All statuses')+'</div><p>Preference 1 is your first choice. Use the arrows to reorder active roles.</p>'+applications(s.apps.filter(a=>!status||a.stage===status))+'</section>':jobs()))+'</main><dialog></dialog>'
 }
 function details(i,withdraw=false){
  const j=openings[i],a=app(i),dialog=root.querySelector('dialog')
  dialog.innerHTML='<div class="row">'+rowTitle(i)+'</div><p>'+j[6]+'</p><strong>₹'+j[3]+' LPA · Full time</strong><p>'+j[5]+'</p><p>Applications close '+dateLabel(deadline(i))+'</p>'+
  (withdraw?'<p>Withdraw this application? You cannot reapply in this drive.</p>':a?pill(a)+'<p>Applied '+dateLabel(a.at)+'</p>':!preview?'<p>'+j[9]+' openings. Applying shares a copy of your name, '+(j[10]?'university email':'personal email')+', education, skills and profile links with this '+(sandbox?'preview':'self-registered')+' employer. Check your profile first.</p>':'<p>This sample application will appear in your tracker. No information is sent to an employer.</p>')+
  '<div class="row">'+button('Cancel','close')+(a?(a.closed?'':button(withdraw?'Confirm withdrawal':'Withdraw',withdraw?'withdraw':'ask',i,'danger')):open(i)?button('Apply now','apply',i,'primary'):'Closed')+'</div>'
  if(!dialog.open)dialog.showModal()
 }
 function install(view){
   previous=JSON.stringify(view)
   drives=view.drives||[]
   openings=[]
   ids=view.jobs.map(j=>{
     openings[j.id]=[j.company,j.title,j.location,j.pay,j.field,j.skills,j.description,j.deadline,j.active,j.seats,j.drive].map(v=>typeof v==='string'?e(v):v)
     return j.id
   })
   s.apps=view.apps;s.saved=view.saved
 }
 async function refresh(){
   if(busy||page==='Profile'||root.querySelector('dialog').open)return
   const seq=++revision
   try{
     const view=await api()
     if(seq!==revision||busy||page==='Profile'||root.querySelector('dialog').open||root.activeElement?.tagName==='INPUT')return
     if(previous!==JSON.stringify(view)){install(view);render()}
   }catch(err){if(seq===revision)root.querySelector('#message').textContent=err.message}
 }
 async function commit(change,message,command){
  if(busy)return
  busy=true;revision++
  const next=structuredClone(s)
  root.querySelector('#message').textContent='Saving…'
  root.querySelector('main').inert=true
  try{
    if(command&&!preview)install(await api(command))
    else{
      change(next)
      if(!preview)await save(next)
      s=next
    }
    render(message)
  }catch(err){root.querySelector('#message').textContent='Could not save. '+err.message}
  finally{busy=false;root.querySelector('main').inert=false}
 }
 root.addEventListener('click',event=>{
  const b=event.target.closest('button[data-act]')
  if(!b||busy)return
  const act=b.dataset.act,i=Number(b.dataset.id)
  if(act==='exit')return preview?location.replace('/'):logout().catch(()=>{root.querySelector('#message').textContent='Sign-out failed. Please retry.'})
  if(pages.includes(act)){
    campus=0;page=act;search=city=field='';status=b.dataset.id||'';render();window.scrollTo(0,0);return
  }
  if(act==='campusJobs'){campus=i;page='Find jobs';search=city=field='';render();return}
  if(act==='details'||act==='ask')return details(i,act==='ask')
  root.querySelector('dialog').close()
  if(act==='close')return
  commit(next=>changeCandidate(next,act,i),act==='apply'?'Applied to '+openings[i][0]+'. See Applications for status.':act==='withdraw'?'Application withdrawn.':act==='save'?'Saved roles updated.':'Preference order updated.',{action:['up','down'].includes(act)?'preference':act,id:i,value:act==='up'?-1:1})
 })
 root.addEventListener('input',({target})=>{
  if(target.id==='status'){status=target.value;render();return}
  if(!['search','city','field'].includes(target.id))return
  search=root.querySelector('#search').value
  city=root.querySelector('#city').value
  field=root.querySelector('#field').value
  root.querySelector('#results').innerHTML=cards()
 })
 root.addEventListener('submit',event=>{
  event.preventDefault()
  const data=Object.fromEntries(new FormData(event.target))
  if(event.target.dataset.drive)return commit(null,'Request sent for university review.',{action:'joinDrive',id:Number(event.target.dataset.drive),value:data.campusEmail})
  data.name=cleanName(data.name)
  if(!data.name||[data.resume,data.portfolio].some(x=>x&&!/^https?:\/\//i.test(x))){
    root.querySelector('#message').textContent='Enter a name and use http or https for links.'
    return
  }
  commit(next=>{next.profile=data},'Profile saved.')
 })
 render()
 if(!preview){
   refresh()
   setInterval(()=>{if(!document.hidden)refresh()},5000)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 }
}
if(typeof module!=='undefined')module.exports={candidateState,changeCandidate}
