function universityWorkspace({name,api,logout,sandbox}){
 const host=document.getElementById('workspace'),e=escapeText
 document.getElementById('shell').hidden=true
 document.body.style.cssText='display:block;background:#f5f6fa;margin:0'
 host.hidden=false
 const root=host.attachShadow({mode:'open'})
 const tabs=['Overview','Requests','Students','Companies','Jobs']
 let drives=[],selected,page='Overview',busy=false,seq=0
 const btn=(label,act,id='',cls='')=>'<button type="button" class="'+cls+'" data-action="'+act+'" data-id="'+id+'">'+label+'</button>'
 const line=(title,detail,right='')=>'<div class="spread line"><div><strong>'+e(title)+'</strong><small>'+e(detail)+'</small></div>'+right+'</div>'
 const badge=t=>'<span class="pill '+(t==='Offered'?'Interview':'')+'">'+e(t)+'</span>'
 function content(d){
   if(page==='Create drive'||!d)return '<section class="space"><h2>Create a placement drive</h2><form class="form"><label>Drive name<input name="title" required maxlength="100" placeholder="Class of 2027 · Full time"></label><label>Student email domain<input name="domain" required maxlength="253" value="'+e(name)+'"></label><p>Use the exact student domain, including any subdomain. Students and companies can request access once published.</p><div><button class="primary">Publish drive</button></div></form></section>'
   const approved=d.members.filter(m=>m.status==='Approved')
   const students=approved.filter(m=>m.role==='Candidate'),companies=approved.filter(m=>m.role==='Company')
   const requests=d.members.filter(m=>m.status!=='Approved')
   const pending=requests.filter(m=>m.status==='Pending')
   const offered=students.filter(m=>m.activity.some(a=>a.stage==='Offered')).length
   const jobs=d.jobs
   const stats=[['Students',students.length,'Students'],['Companies',companies.length,'Companies'],['Seats posted',jobs.reduce((s,j)=>s+j.seats,0),'Jobs'],['Students with offers',offered,'Students']]
   const reviews=list=>list.map(m=>line(m.name,m.role+' · '+m.contact+' · '+m.status,'<div class="row">'+btn('Approve','Approved',m.id,'primary')+(m.status==='Pending'?btn('Decline','Declined',m.id):'')+'</div>')).join('')||'<p class="empty">No requests to review.</p>'
   const positions=jobs.map(j=>line(j.title,j.company+' · ₹'+j.pay+' LPA · '+j.seats+' seats · '+(d.active&&j.active&&j.deadline>Date.now()?'Open':'Closed'),badge(j.applications+' applications · '+j.offers+' offers'))).join('')||'<p class="empty">No jobs posted yet.</p>'
   if(page==='Overview')return '<div class="banner"><h1>'+e(d.title)+'</h1><p>@'+e(d.domain)+' · '+(d.active?'Accepting registrations and applications':'Closed to new registrations and applications')+'</p>'+btn(d.active?'Close drive':'Reopen drive','toggleDrive')+'</div><div class="stats">'+stats.map(([l,n,t])=>btn('<small>'+l+'</small><strong>'+n+'</strong>',t)).join('')+'</div><div class="columns"><section><div class="spread"><h2>Pending requests · '+pending.length+'</h2>'+btn('All requests →','Requests','','link')+'</div><p>Check each applicant against your own records. Email ownership is unverified.</p>'+reviews(pending.slice(0,4))+'</section><section><h2>Offer coverage</h2><h1>'+Math.round(100*offered/(students.length||1))+'%</h1><p>'+offered+' of '+students.length+' students have at least one offer.</p><div class="bar"><div style="width:'+100*offered/(students.length||1)+'%"></div></div>'+btn('View students →','Students','','link')+'</section></div><section class="space"><h2>Drive jobs</h2>'+positions+'</section>'
   let body=positions
   if(page==='Requests')body='<p>Check names and addresses against your own records before approval. No email verification is sent.</p>'+reviews(requests)
   if(page==='Students')body=students.map(m=>line(m.name,m.contact,m.activity.map(a=>{
     const j=jobs.find(j=>j.id===a.job)
     return badge(j.company+' · '+j.title+' · '+a.stage)
   }).join(' ')||badge('No applications'))).join('')||'<p>No students approved yet.</p>'
   if(page==='Companies')body=companies.map(m=>{
     const roles=jobs.filter(j=>j.company===m.name)
     return line(m.name,roles.map(j=>j.title).join(', ')||'No jobs posted',badge(roles.length+' jobs'))
   }).join('')||'<p>No companies approved yet.</p>'
   return '<section class="space"><h2>'+page+'</h2>'+body+'</section>'
 }
 function render(msg=''){
   const d=drives.find(x=>x.id===selected)||drives.at(-1)
   selected=d?.id
   document.title='Merit · University'
   root.innerHTML='<style>'+workspaceStyles()+'strong,h1{overflow-wrap:anywhere}.columns section{margin:0}.pill{white-space:normal;overflow-wrap:anywhere}</style><header><div class="wrap"><div class="brand"><span>M</span> Merit</div><nav>'+tabs.map(t=>btn(t,t,'',page===t?'active':'')).join('')+'</nav>'+btn(sandbox?'Exit preview':'Sign out','exit')+'</div></header><main><div class="spread"><small>Placement office · '+e(name)+'</small>'+(sandbox?'<div class="row"><a href="/?preview=candidate">Candidate preview →</a><a href="/?preview=company">Company preview →</a></div>':'')+'</div><div class="spread space">'+(d?'<select aria-label="Placement drive">'+drives.map(x=>'<option value="'+x.id+'" '+(selected===x.id?'selected':'')+'>'+e(x.title)+' · #'+x.id+'</option>').join('')+'</select>'+btn('+ Create drive','Create drive','','primary'):'')+'</div><div id="message" role="status">'+e(msg)+'</div>'+content(d)+'</main>'
 }
 async function load(command){
   if(busy)return
   const current=++seq
   if(command)busy=true
   try{
     const result=await api(command)
     if(current!==seq)return
     if(!command&&(page==='Create drive'||root.activeElement?.tagName==='INPUT'))return
     if(!command&&JSON.stringify(drives)===JSON.stringify(result.drives))return
     drives=result.drives
     if(command?.action==='createDrive'){selected=drives.at(-1).id;page='Overview'}
     render(command?'Drive updated.':'')
   }catch(err){root.querySelector('#message').textContent=err.message}
   finally{if(command)busy=false}
 }
 root.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-action]')
   if(!b||busy)return
   const act=b.dataset.action
   if(act==='exit')return Promise.resolve(logout()).catch(()=>root.querySelector('#message').textContent='Unable to sign out.')
   if(act==='toggleDrive')return load({action:act,id:selected})
   if(['Approved','Declined'].includes(act))return load({action:'reviewMember',id:selected,memberId:Number(b.dataset.id),value:act})
   page=act;render()
 })
 root.addEventListener('change',ev=>{if(!busy&&ev.target.tagName==='SELECT'){selected=Number(ev.target.value);page='Overview';render()}})
 root.addEventListener('submit',ev=>{ev.preventDefault();load({action:'createDrive',value:Object.fromEntries(new FormData(ev.target))})})
 render();load()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
 setInterval(()=>{if(!document.hidden&&page!=='Create drive')load()},5000)
}

function placementCards(drives,company=false){
 const e=escapeText
 const card=d=>{
   const joined=d.status==='Approved'
   const action=d.status?'<span class="pill">'+(joined?'Joined':e(d.status))+'</span>':''
   return '<section><div class="spread"><h2>'+e(d.title)+'</h2>'+action+'</div><small>'+e(d.university)+' · #'+d.id+' · '+(d.active?'Open':'Closed')+'</small><p class="space">'+d.companies.length+' companies · '+e(d.companies.join(', ')||'Registration open')+'</p>'+
    (d.contact?'<small>'+e(d.contact)+'</small>':'')+
    (joined&&d.active?(company?'<button data-click="campusPost" data-id="'+d.id+'">Post a campus job</button>':'<button class="primary" data-act="campusJobs" data-id="'+d.id+'">View drive jobs →</button>'):
    d.status?'<small>'+(d.status==='Pending'?'Waiting for placement office approval.':d.status==='Declined'?'Contact the placement office for review.':'Drive closed.')+'</small>':
    company?'<button class="primary" data-click="join" data-id="'+d.id+'">Request to join</button>':
    '<form data-drive="'+d.id+'"><label>University email<input type="email" required maxlength="254" name="campusEmail" placeholder="you@'+e(d.domain)+'"></label><p>Share your name, university email and campus application statuses with this placement office. This university is self-registered. Check its identity before joining.</p><button class="primary">Request to join</button></form>')+'</section>'
 }
 const group=(title,list)=>'<h2 class="space">'+title+'</h2><div class="cards">'+(list.map(card).join('')||'<p>None yet.</p>')+'</div>'
 return '<p>'+(company?'Join a drive to publish roles exclusively for its approved students.':'Keep your personal sign-in. Each university reviews your separate campus email before unlocking drive jobs.')+'</p>'+group('Joined drives',drives.filter(d=>d.status==='Approved'))+group('Requests',drives.filter(d=>d.status&&d.status!=='Approved'))+group('Available drives',drives.filter(d=>!d.status&&d.active))
}
