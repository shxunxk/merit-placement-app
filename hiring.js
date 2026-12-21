/* Shared rules for the server and the isolated browser sandbox. */
function hiring(db, actor, input={}, now=Date.now()){
 const {uid,role,website,email,profile}=actor
 const {action='read',id,appId,value}=input
 const fail=message=>{throw new Error(message)}
 const text=(v,max=100)=>typeof v==='string'&&v.trim().length<=max?v.trim():''
 const company=role==='Company'
 const university=role==='University'
 if(!uid||(!company&&!university&&role!=='Candidate'))fail('Account unavailable.')
 db.drives??=[]
 const drive=k=>db.drives.find(d=>d.id===k)
 const member=d=>d?.members.find(m=>m.user===uid&&m.role===role)
 const approved=d=>member(d)?.status==='Approved'
 const accessible=j=>!j.drive||(approved(drive(j.drive))&&drive(j.drive).active)
 if(action==='createDrive'){
   if(!university)fail('University account required.')
   const title=text(value?.title),domain=text(value?.domain,253).toLowerCase().replace(/^@/,'')
   if(!title||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain))fail('Enter a drive name and student email domain.')
   if(typeof module!=='undefined' && module.exports){
     const root=require('tldts').getDomain(domain)
     if(!root||require('free-email-domains').includes(root))fail('Use an institutional student email domain.')
   }
   db.drives.push({id:db.drives.length+1,owner:uid,university:website,title,domain,active:true,members:[]})
 }else if(action==='joinDrive'){
   const d=drive(id)
   if(!d?.active||university||member(d))fail('Drive unavailable or already requested.')
   const contact=company?website:text(value,254).toLowerCase()
   if(!company&&(!/^[^@\s]+@[^@\s]+$/.test(contact)||contact.split('@')[1]!==d.domain||contact===email?.toLowerCase()))
     fail('Enter your separate university address ending in @'+d.domain+'.')
   if(d.members.some(m=>m.role===role&&m.contact===contact&&m.status==='Approved'))fail('Already linked to this drive.')
   const name=company?website:text(profile?.name)
   if(!name)fail('Complete your name in Profile first.')
   d.members.push({id:d.members.length+1,user:uid,role,contact,name,status:'Pending'})
 }else if(action==='reviewMember'||action==='toggleDrive'){
   const d=drive(id)
   if(!university||!d||d.owner!==uid)fail('Drive unavailable.')
   if(action==='toggleDrive')d.active=!d.active
   else{
     const m=d.members.find(m=>m.id===input.memberId)
     if(!m||!['Approved','Declined'].includes(value)||m.status==='Approved')fail('Invalid request.')
     if(value==='Approved'&&d.members.some(x=>x.role===m.role&&x.contact===m.contact&&x.status==='Approved'))fail('Already linked.')
     m.status=value
   }
 }
 if(university){
   if(!['read','createDrive','reviewMember','toggleDrive'].includes(action))fail('Unknown action.')
   return {drives:db.drives.filter(d=>d.owner===uid).map(({owner,members,...d})=>{
     const jobs=db.jobs.filter(j=>j.drive===d.id)
     const apps=db.apps.filter(a=>jobs.some(j=>j.id===a.id))
     return {...d,members:members.map(({user,...m})=>({...m,activity:m.role==='Candidate'?apps.filter(a=>a.user===user).map(a=>({job:a.id,stage:a.stage})):[]})),
       jobs:jobs.map(({id,title,company,seats,pay,deadline,active})=>({id,title,company,seats,pay,deadline,active,applications:apps.filter(a=>a.id===id).length,offers:apps.filter(a=>a.id===id&&a.stage==='Offered').length}))}
   })}
 }
 const drives=db.drives.filter(d=>d.active||member(d)).map(({owner,members,...d})=>{
   const m=member(drive(d.id))
   return {...d,status:m?.status,contact:m?.contact,companies:members.filter(x=>x.role==='Company'&&x.status==='Approved').map(x=>x.name)}
 })
 const job=db.jobs.find(j=>j.id===id)
 const open=j=>j.active&&j.deadline>now&&accessible(j)
 const mine=a=>a.user===uid
 const own=j=>j.owner===uid
 const candidates=()=>db.apps.filter(a=>a.id===id)
 const live=a=>!a.closed
 const ranks=()=>candidates().filter(a=>a.rank&&live(a)).sort((a,b)=>a.rank-b.rank)
 const normalize=(list,key)=>list.forEach((a,i)=>a[key]=i+1)
 function move(list,a,key){
   const i=list.indexOf(a),k=i+value
   if(![-1,1].includes(value)||i<0||!list[k])fail('Order changed. Refresh and retry.')
   list[i]=list[k];list[k]=a;normalize(list,key)
 }
 if(action!=='read'&&action!=='joinDrive'){
  if(company){
   if(action==='post'){
    const {title,location,field,skills,description,pay,seats,deadline}=value||{}
    const data=[text(title),text(location),text(field),text(skills,250),text(description,2000)]
    if(!data.every(Boolean)||!Number.isFinite(pay)||pay<=0||pay>10000||!Number.isInteger(seats)||seats<1||seats>10000||!Number.isSafeInteger(deadline)||deadline<=now||deadline>now+366*86400000)
      fail('Fill all fields and choose a future deadline within one year.')
    const campus=value.drive||null
    if(campus&&(!drive(campus)?.active||!approved(drive(campus))))fail('Join this drive and wait for approval before posting.')
    db.jobs.push({id:db.jobs.length+1,owner:uid,company:website,title:data[0],location:data[1],field:data[2],skills:data[3],description:data[4],pay,seats,deadline,active:true,drive:campus})
   }else{
    if(!job||!own(job))fail('Job unavailable.')
    if(action==='releaseRanks'){
      if(typeof value!=='boolean'||(value&&!ranks().length))fail('Rank at least one applicant before release.')
      job.ranksVisible=value
    }else if(action==='publish'){
      if(typeof value!=='boolean'||(value&&job.deadline<=now))fail('This deadline has passed.')
      job.active=value
    }else{
      const a=candidates().find(x=>x.appId===appId)
      if(!a||!live(a))fail('Application no longer active.')
      if(action==='rank')move(ranks(),a,'rank')
      else if(action==='stage'){
        if(!['Applied','Shortlisted','Assessment','Interview','Waitlisted','Offered','Rejected'].includes(value))fail('Invalid status.')
        if(value==='Offered'&&a.stage!==value&&candidates().filter(x=>x.stage==='Offered').length>=job.seats)fail('All positions have offers.')
        a.stage=value
        a.updated=now
        if(value==='Applied'||value==='Rejected')a.rank=null
        else if(!a.rank)a.rank=ranks().length+1
        if(value==='Rejected')a.closed=now
        normalize(ranks(),'rank')
      }else fail('Unknown action.')
    }
   }
  }else{
    if(!job)fail('Job unavailable.')
    const a=candidates().find(mine)
    const prefs=()=>db.apps.filter(x=>mine(x)&&live(x)).sort((x,y)=>x.pref-y.pref)
    const saved=db.bookmarks.find(x=>x.id===id&&mine(x))
    if(action==='save'){
      if(saved)db.bookmarks.splice(db.bookmarks.indexOf(saved),1)
      else if(!a&&open(job))db.bookmarks.push({id,user:uid})
      else fail('Role no longer available.')
    }else if(action==='apply'){
      if(a||!open(job))fail('Application unavailable.')
      const snapshot={email:job.drive?member(drive(job.drive)).contact:email}
      for(const k of ['name','college','degree','year','skills','resume','portfolio'])snapshot[k]=text(profile?.[k],250)
      if(!snapshot.name)fail('Add your full name in Profile before applying.')
      db.apps.push({id,user:uid,appId:db.apps.length+1,profile:snapshot,at:now,stage:'Applied',pref:prefs().length+1,rank:null})
      if(saved)db.bookmarks.splice(db.bookmarks.indexOf(saved),1)
    }else if(!a||!live(a))fail('Application unavailable.')
    else if(action==='withdraw'){
      a.stage='Withdrawn';a.closed=now;a.rank=null
      normalize(ranks(),'rank')
    }else if(action==='preference')move(prefs(),a,'pref')
    else fail('Unknown action.')
  }
 }
 if(company){
   const jobs=db.jobs.filter(own).map(j=>({...j,driveClosed:!!j.drive&&!accessible(j)}))
   return {drives,jobs,apps:db.apps.filter(a=>jobs.some(j=>j.id===a.id)).map(({user,pref,...a})=>a)}
 }
 const apps=db.apps.filter(mine).sort((a,b)=>a.pref-b.pref).map(({id,at,stage,closed,updated,rank})=>{
   const result={id,at,stage,closed,updated}
   if(!closed&&rank&&db.jobs.find(j=>j.id===id)?.ranksVisible===true)result.rank=rank
   return result
 })
 const saved=db.bookmarks.filter(mine).map(x=>x.id)
 return {drives,apps,saved,jobs:db.jobs.filter(j=>open(j)||saved.includes(j.id)||apps.some(a=>a.id===j.id)).map(({owner,...j})=>({...j,active:j.active&&accessible(j)}))}
}
if(typeof module!=='undefined')module.exports=hiring
