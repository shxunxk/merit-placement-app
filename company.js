function linkedPreview(company,university=false){
 const office={uid:'office',role:'University',website:'campus.example'}
 const key='merit-linked-preview-1'
 const recruiter={uid:'employer',role:'Company',website:'orbit.example'}
 const student={uid:'student',role:'Candidate',email:'ananya@example.com',profile:{name:'Ananya Rao',college:'VIT',degree:'Computer Science',skills:'Python, SQL'}}
 if(!localStorage.getItem(key)){
   const db={jobs:[],apps:[],bookmarks:[]}
   const value={title:'Software Engineer',location:'Bengaluru',field:'Engineering',skills:'Java, SQL, Git',description:'Build internal tools for the payments team.',pay:12,seats:2,deadline:Date.now()+14*86400000}
   hiring(db,recruiter,{action:'post',value})
   hiring(db,recruiter,{action:'post',value:{...value,title:'Data Analyst',field:'Data',location:'Mumbai',skills:'Python, Excel',description:'Analyse customer journeys and report on product metrics.'}})
   for(const name of ['Riya Shah','Dev Kumar']){
     hiring(db,{...student,uid:name,email:name.split(' ')[0]+'@example.com',profile:{...student.profile,name}},{action:'apply',id:1})
     hiring(db,recruiter,{action:'stage',id:1,appId:db.apps.length,value:'Shortlisted'})
   }
   localStorage.setItem(key,JSON.stringify(db))
 }
 const seed=JSON.parse(localStorage.getItem(key))
 if(!seed.drives?.length){
   hiring(seed,office,{action:'createDrive',value:{title:'Graduate placements · 2027',domain:'students.campus.example'}})
   for(const [i,company] of [recruiter,{...recruiter,uid:'wave',website:'wave.example'},{...recruiter,uid:'north',website:'north.example'}].entries()){
     hiring(seed,company,{action:'joinDrive',id:1})
     hiring(seed,office,{action:'reviewMember',id:1,memberId:i+1,value:'Approved'})
     hiring(seed,company,{action:'post',value:{drive:1,title:['Platform Engineer','Business Analyst','Product Designer'][i],location:'Pune',field:'Technology',skills:['Go, SQL','Excel, SQL','Figma'][i],description:'Graduate role in the campus hiring programme.',pay:12+i,seats:2,deadline:Date.now()+14*86400000}})
   }
   const employers=[recruiter,{...recruiter,uid:'wave',website:'wave.example'},{...recruiter,uid:'north',website:'north.example'}]
   const roles=seed.jobs.filter(j=>j.drive===1)
   for(const [i,name] of ['Riya Shah','Dev Kumar','Nitya Sen','Aman Das','Sanya Roy','Vikram Patel'].entries()){
     const applicant={...student,uid:name,profile:{...student.profile,name}}
     const job=roles[i%3]
     hiring(seed,applicant,{action:'joinDrive',id:1,value:'student'+(i+1)+'@students.campus.example'})
     hiring(seed,office,{action:'reviewMember',id:1,memberId:seed.drives[0].members.length,value:'Approved'})
     hiring(seed,applicant,{action:'apply',id:job.id})
     hiring(seed,employers[i%3],{action:'stage',id:job.id,appId:seed.apps.length,value:['Offered','Offered','Interview','Shortlisted','Assessment','Waitlisted'][i]})
   }
   localStorage.setItem(key,JSON.stringify(seed))
 }
 const api=async command=>{
   const db=JSON.parse(localStorage.getItem(key))
   const data=hiring(db,university?office:company?recruiter:student,command)
   if(command)localStorage.setItem(key,JSON.stringify(db))
   return data
 }
 const logout=()=>location.replace('/')
 if(university)return universityWorkspace({api,logout,name:office.website,sandbox:true})
 if(company)return companyWorkspace({api,logout,name:recruiter.website,sandbox:true})
 student.profile=JSON.parse(localStorage.getItem(key+'profile')||'null')||student.profile
 return candidateWorkspace({api,logout,sandbox:true,email:student.email,name:student.profile.name,state:{profile:student.profile},save:async s=>{
   student.profile=s.profile;localStorage.setItem(key+'profile',JSON.stringify(s.profile))
 }})
}
function companyWorkspace({api,name,logout,sandbox=false}){
 const host=document.getElementById('workspace')
 host.hidden=false
 document.getElementById('shell').hidden=true
 document.body.style.cssText='display:block;background:#f5f6fa;margin:0'
 const root=host.attachShadow({mode:'open'}),e=escapeText
 let campus=0,data={drives:[],jobs:[],apps:[]},page='Overview',selected=0,filter='',busy=false,version=0,search=''
 const stages=['Applied','Shortlisted','Assessment','Interview','Waitlisted','Offered','Rejected']
 const btn=(label,action,id='',cls='',disabled=false)=>'<button type="button" class="'+cls+'" data-click="'+action+'" data-id="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const job=()=>data.jobs.find(j=>j.id===selected)
 const apps=id=>data.apps.filter(a=>a.id===id)
 const isOpen=j=>!j.driveClosed&&j.active&&j.deadline>Date.now()
 const options=(list,v)=>list.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')
 function posting(){
   const fields=[['title','Job title','Software Engineer'],['field','Field','Engineering'],['location','Location','Bengaluru'],['skills','Key skills','Python, SQL'],['pay','Annual CTC (₹ LPA)','12','number'],['seats','Openings','2','number'],['deadline','Closing date','','date']]
   return '<section class="space"><h2>New full-time position · '+e(name)+'</h2><form class="form"><label class="full">Job audience <select name="drive"><option value="">All candidates</option>'+data.drives.filter(d=>d.active&&d.status==='Approved').map(d=>'<option '+(d.id===campus?'selected':'')+' value="'+d.id+'">'+e(d.university)+' · '+e(d.title)+' #'+d.id+'</option>').join('')+'</select></label>'+fields.map(([k,l,p,t])=>'<label>'+l+'<input name="'+k+'" type="'+(t||'text')+'" placeholder="'+p+'" required maxlength="'+(k==='skills'?250:100)+'" '+(t==='number'?'max="10000" '+(k==='pay'?'min="0.01" step="0.01"':'min="1"'):'')+'></label>').join('')+
   '<small>Closes at the end of the selected day in your local time, within the next year.</small><label class="full">Role description<textarea required name="description" maxlength="2000" rows="5"></textarea></label><div><button class="primary">Publish job</button> '+btn('Cancel','Jobs')+'</div></form></section>'
 }
 function rankControl(j){
   return btn(j.ranksVisible?'Hide ranks':'Release ranks','visibility',j.id,j.ranksVisible?'':'primary',!j.ranksVisible&&!apps(j.id).some(a=>a.rank&&!a.closed))
 }
 function jobs(){
   return '<section class="space"><div class="spread"><h2>Job postings</h2>'+btn('+ Post a job','Post job','','primary')+'</div>'+
   ([...data.jobs].reverse().map(j=>'<div class="spread line"><div><strong>'+e(j.title)+'</strong><small>'+(j.drive?'Drive #'+j.drive+' · ':'')+e(j.location)+' · ₹'+j.pay+' LPA · '+j.seats+' openings · '+dateLabel(j.deadline)+'</small></div><div class="row"><span class="pill '+(isOpen(j)?'Interview':'Withdrawn')+'">'+(isOpen(j)?'Open':'Closed')+'</span>'+btn(apps(j.id).length+(apps(j.id).length===1?' applicant →':' applicants →'),'view',j.id)+rankControl(j)+btn(isOpen(j)?'Close':'Reopen','toggle',j.id,'',j.driveClosed||j.deadline<=Date.now())+'</div></div>').join('')||'<p class="empty">Publish your first job to start receiving applications.</p>')+'</section>'
 }
 function overview(){
   const stats=[['Open positions',data.jobs.filter(isOpen).reduce((n,j)=>n+j.seats,0)],['Applications',data.apps.length],['Interviews',data.apps.filter(a=>a.stage==='Interview').length],['Offers',data.apps.filter(a=>a.stage==='Offered').length]]
   return '<div class="banner"><h1>'+e(name)+'</h1><p>Manage campus hiring across your open roles.</p>'+btn('Review applicants →','Applicants','','',!data.jobs.length)+'</div><div class="stats">'+stats.map(([l,n],i)=>btn('<small>'+l+'</small><strong>'+n+'</strong>',i?'Applicants':'Jobs',i===2?'Interview':i===3?'Offered':'')).join('')+'</div>'+jobs()
 }
 function rows(){
   const list=apps(selected).sort((a,b)=>(a.rank||Infinity)-(b.rank||Infinity)||b.at-a.at)
   const count=list.filter(a=>a.rank).length
   return list.filter(a=>(!filter||filter===a.stage)&&Object.values(a.profile).join(' ').toLowerCase().includes(search.toLowerCase())).map(a=>{
    const p=a.profile
    return '<div class="line spread"><div><strong>'+e(p.name)+'</strong><small>'+e(p.college||p.email)+' · '+dateLabel(a.at)+'</small>'+btn('View profile','profile',a.appId,'link')+'</div><div class="row">'+
     (a.rank?'<strong>#'+a.rank+'</strong>'+btn('↑','up',a.appId,'',a.rank===1)+btn('↓','down',a.appId,'',a.rank===count):'')+
     (a.closed?'<span class="pill Withdrawn">'+a.stage+'</span>':(a.stage==='Applied'?btn('Shortlist','shortlist',a.appId,'primary'):'')+'<select aria-label="Status for '+e(p.name)+'" data-stage="'+a.appId+'">'+options(stages,a.stage)+'</select>')+'</div></div>'
   }).join('')||'<p class="empty">No matching applicants yet.</p>'
 }
 function applicants(){
   if(!data.jobs.length)return jobs()
   const j=job()
   return '<section class="space"><div class="spread"><select aria-label="Job" id="job">'+data.jobs.map(x=>'<option value="'+x.id+'" '+(x===j?'selected':'')+'>'+e(x.title)+' · '+e(x.location)+' (#'+x.id+')</option>').join('')+'</select><strong>'+apps(j.id).filter(a=>a.stage==='Offered').length+' / '+j.seats+' offers</strong></div><p class="space">Shortlist to start ranking. '+(j.ranksVisible?'Each ranked applicant can see their own rank. Changes are shared automatically.':'Ranks are private until released.')+'</p><div class="space">'+rankControl(j)+'</div><div class="row"><input id="search" placeholder="Name, skill or college" value="'+e(search)+'"><select id="filter" aria-label="Filter by status"><option value="">All statuses</option>'+options([...stages,'Withdrawn'],filter)+'</select></div><div id="rows">'+rows()+'</div></section>'
 }
 function render(message=''){
   if(!job())selected=data.jobs[0]?.id||0
   document.title='Merit · Company · '+page
   root.innerHTML='<style>'+workspaceStyles()+' .full{grid-column:1/-1}textarea{display:block;width:100%;font:inherit;border:1px solid #dce1ec;border-radius:10px;padding:12px}a{color:#5144d6}strong{overflow-wrap:anywhere}</style><header><div class="wrap"><div class="brand"><span>M</span> Merit</div><nav>'+['Overview','Jobs','Applicants','Placements','Post job'].map(p=>btn(p,p,'',page===p?'active':'')).join('')+'</nav>'+btn(sandbox?'Exit preview':'Sign out','exit')+'</div></header><main><div class="spread"><small>Company workspace · '+e(name)+'</small>'+(sandbox?'<a href="/?preview=applicant">Switch to candidate preview →</a><a href="/?preview=university">University preview →</a>':'<small>Local pilot · Self-registered employer</small>')+'</div><div id="message" role="status">'+e(message)+'</div>'+(page==='Overview'?overview():'<h1 class="space">'+page+'</h1>'+(page==='Placements'?placementCards(data.drives,true):page==='Jobs'?jobs():page==='Post job'?posting():applicants()))+'</main><dialog></dialog>'
 }
 const find=q=>root.querySelector(q)
 function showProfile(id){
   const a=data.apps.find(x=>x.appId===id),p=a.profile
   const link=k=>/^https?:\/\//i.test(p[k])?'<p><a target="_blank" rel="noopener noreferrer" href="'+e(p[k])+'">Open '+k+' ↗</a></p>':''
   find('dialog').innerHTML='<h2>'+e(p.name)+'</h2><small>Submitted '+dateLabel(a.at)+'</small><p>'+e(p.email)+'</p><p>'+e([p.degree,p.college,p.year].filter(Boolean).join(' · '))+'</p><p>'+e(p.skills)+'</p>'+link('resume')+link('portfolio')+btn('Done','done')
   find('dialog').showModal()
 }
 async function sync(command,initial=false){
   if(busy)return
   const seq=++version
   if(command){busy=true;find('main').inert=true}
   try{
     const next=await api(command)
     if(seq!==version)return
     if(!command&&!initial&&(page==='Post job'||find('dialog').open||root.activeElement?.tagName==="INPUT"))return
     const changed=JSON.stringify(data)!==JSON.stringify(next)
     data=next
     if(command?.action==='post'){page='Jobs';selected=data.jobs.at(-1).id}
     if(changed||command||initial)render(command?(command.action==='post'?'Job published.':'Updated.'):'')
   }catch(err){find('#message').textContent=err.message; if(command?.action==='stage')render(err.message)}
   finally{if(command){busy=false;find('main').inert=false}}
 }
 root.addEventListener('submit',ev=>{
   ev.preventDefault()
   const value=Object.fromEntries(new FormData(ev.target))
   value.drive=Number(value.drive)||null;value.pay=Number(value.pay);value.seats=Number(value.seats);value.deadline=Date.parse(value.deadline+'T23:59:59')
   sync({action:'post',value})
 })
 root.addEventListener('input',ev=>{if(ev.target.id==='search'){search=ev.target.value;find('#rows').innerHTML=rows()}})
 root.addEventListener('change',({target:t})=>{
   if(t.id==='job'){selected=Number(t.value);filter=search='';render()}
   if(t.id==='filter'){filter=t.value;render()}
   if(t.dataset.stage){
     if(['Rejected','Offered'].includes(t.value)&&!confirm('Set this application to '+t.value+'? '+(t.value==='Rejected'?'Rejection is final.':'The candidate will see this status.')))return render()
     sync({action:'stage',id:selected,appId:Number(t.dataset.stage),value:t.value})
   }
 })
 root.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-click]')
   if(!b||busy)return
   const act=b.dataset.click,id=Number(b.dataset.id)
   if(act==='exit')return Promise.resolve(logout()).catch(()=>find('#message').textContent='Sign-out failed.')
   if(act==='profile')return showProfile(id)
   if(act==='done')return find('dialog').close()
   if(act==='visibility'){
     const j=data.jobs.find(x=>x.id===id)
     if(!j.ranksVisible){
       find('dialog').innerHTML='<h2>Release ranks for '+e(j.title)+'?</h2><p>Each ranked candidate will see only their own rank. Future changes will be visible until you hide ranks.</p><div class="row">'+btn('Cancel','done')+btn('Confirm release','release',id,'primary')+'</div>'
       return find('dialog').showModal()
     }
     return sync({action:'releaseRanks',id,value:false})
   }
   if(act==='release'){
     find('dialog').close()
     return sync({action:'releaseRanks',id,value:true})
   }
   if(act==='toggle')return sync({action:'publish',id,value:!data.jobs.find(x=>x.id===id).active})
   if(act==='shortlist')return sync({action:'stage',id:selected,appId:id,value:'Shortlisted'})
   if(['up','down'].includes(act))return sync({action:'rank',id:selected,appId:id,value:act==='up'?-1:1})
   filter='';search=''
   if(act==='join')return sync({action:'joinDrive',id})
   campus=act==='campusPost'?id:0
   if(campus){page='Post job';render();return}
   if(act==='view'){selected=id;page='Applicants'}
   else{page=act;if(act==='Applicants'){filter=b.dataset.id;selected=data.apps.find(a=>!filter||a.stage===filter)?.id||selected}}
   render()
 })
 render();sync(undefined,true)
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&page!=="Post job")sync()})
 setInterval(()=>{if(!document.hidden&&page!=='Post job'&&!find('dialog').open)sync()},5000)
}
