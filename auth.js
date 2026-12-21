const el = id => document.getElementById(id)
const notice = msg => { el('notice').textContent = msg }
function cleanName(value){
  if(typeof value!=='string')return ''
  const name=value.trim().replace(/\s+/g,' ')
  return name.length<=100 && /\p{L}/u.test(name)?name:''
}
function profile(details){
  const name=details.role==='Candidate'?cleanName(details.name):details.website
  return {name,full_name:name,user_type:details.role}
}
async function main(){
  const project='https://dsnaaasbgalmqvjtqsou.supabase.co'
  const apikey='sb_publishable_n4U_h8vIkDkcF3OkdBqSgg_y6wW7dZl'
  const {auth} = window.supabase.createClient(project,apikey,
    {auth:{flowType:'pkce',detectSessionInUrl:false}})
  const query = new URLSearchParams(location.search)
  if(query.get('preview')==='university')return linkedPreview(false,true)
  if(['company','applicant','candidate'].includes(query.get('preview')))return linkedPreview(query.get('preview')==='company')
  if(query.get('preview')==='samples'){
    return candidateWorkspace({preview:true,name:'Ananya Rao',email:'ananya@example.com'})
  }
  if(location.search || location.hash) history.replaceState(null,'','/')
  const key='merit-login'
  const roles=document.querySelectorAll('nav button')
  let role, registering=false
  function updateMode(reset=true){
    const needsWebsite=registering && (role==='Company'||role==='University')
    el('site')?.remove()
    if(needsWebsite){
      const template=el('siteTemplate')
      template.after(template.content.cloneNode(true))
      el('website').required=true
      el('website').placeholder=role==='University'?'iitb.com':'tcs.com'
    }
    el('fullName').required=registering && role==='Candidate'
    el('person').hidden=!el('fullName').required
    el('heading').textContent=registering?'Create your Merit account':'Sign in to Merit'
    el('subtitle').textContent=registering
      ? (role?'Choose a password with at least 8 characters or use Google.':'Choose the type of account you want to create.')
      :'Choose how you’re joining campus placements.'
    el('login').textContent=registering?'Create account with Google':'Continue with Google'
    el('passwordLogin').textContent=registering?'Create account with email':'Sign in with email'
    el('password').autocomplete=registering?'new-password':'current-password'
    el('password').minLength=registering?8:1
    el('repeat').hidden=!registering
    el('confirm').required=registering
    el('confirm').value=el('password').value=''
    el('prompt').textContent=registering?'Already have an account?':'New to Merit?'
    el('mode').textContent=registering?'Sign in':'Create account'
    if(reset)notice('')
  }
  el('mode').onclick=()=>{
    registering=!registering
    updateMode()
  }
  for(const button of roles) button.onclick=()=>{
    role=button.textContent
    for(const item of roles)item.setAttribute('aria-pressed',String(item===button))
    const candidate=role==='Candidate'
    el('details').hidden=false

    el('caption').textContent=candidate?'Personal email':role+' email'
    el('email').placeholder=candidate?'you@gmail.com':'you@organization.org'
    el('hint').textContent=candidate?'Use a personal email address.':'Use your official email. Organization approval is separate.'
    el('details').reset()
    updateMode()
  }
  async function request(path,details,token){
    const headers={'Content-Type':'application/json'}
    if(token)headers.Authorization='Bearer '+token
    const response=await fetch(path,{method:'POST',headers,body:JSON.stringify(details)})
    const result=await response.json()
    if(!response.ok)throw new Error(result.error||'Verification failed.')
    return result
  }
  function busy(value){
    for(const id of ['login','passwordLogin','mode'])el(id).disabled=value
    for(const button of roles)button.disabled=value
  }
  el('details').onsubmit=event=>{event.preventDefault();return submit(false)}
  el('login').onclick=()=>submit(true)
  async function submit(google){
    const enteredName=cleanName(el('fullName').value)
    if(registering && role==='Candidate' && !enteredName)return notice('Enter your full name.')
    if(google && (!el('email').reportValidity()||(el('website') && !el('website').reportValidity())))return
    const password=el('password').value
    if(!google && registering && password!==el('confirm').value)return notice('Passwords do not match.')
    busy(true)
    notice('')
    try{
      const details=await request('/check',{role,email:el('email').value.trim(),website:el('website')?.value.trim(),signIn:!registering})
      if(registering && details.role==='Candidate')details.name=enteredName
      if(!google){
        if(registering){
          const settings=await fetch(project+'/auth/v1/settings',{headers:{apikey},cache:'no-store'})
          if(!settings.ok)throw new Error('Unable to check registration settings. Please retry.')
          if((await settings.json()).mailer_autoconfirm!==true)
            throw new Error('Email registration is paused until Merit disables email confirmation. No email was sent.')
        }
        const credentials={email:details.email,password}
        const {data,error}=registering
          ?await auth.signUp({...credentials,options:{data:profile(details)}})
          :await auth.signInWithPassword(credentials)
        if(error)throw error
        localStorage.setItem(key,JSON.stringify(details))
        el('password').value=el('confirm').value=''
        if(data.session)return location.replace('/')
        registering=false
        updateMode()
        notice('No session returned. Try signing in with your existing account.')
        busy(false)
        return
      }
      el('password').value=el('confirm').value=''
      localStorage.setItem(key,JSON.stringify(details))
      const {error}=await auth.signInWithOAuth({provider:'google',options:{
        redirectTo:location.origin+'/',queryParams:{login_hint:details.email,prompt:'select_account'}
      }})
      if(error)throw error
    }catch(error){notice(error.message);busy(false)}
  }
  async function clear(){
    localStorage.removeItem(key)
    const {error}=await auth.signOut({scope:'local'})
    if(error)throw error
  }
  el('logout').onclick=async()=>{
    try{await clear();location.replace('/')}catch{notice('Sign-out failed. Please retry.')}
  }
  auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_IN' && el('workspace').dataset?.uid && session?.user.id!==el('workspace').dataset.uid)location.reload()
    if(event==='SIGNED_OUT'){
      if(el('workspace').shadowRoot){el('workspace').hidden=true;location.replace('/')}

      registering=false
      updateMode(false)
      el('shell').classList.remove('home')
      el('foot').hidden=false
      history.replaceState(null,'','/')
      document.title='Merit · Sign in'
      el('account').hidden=true
      el('guest').hidden=false
      el('logout').hidden=true
    }
  })
  try{
    if(query.has('error'))throw new Error('Sign-in was cancelled or the confirmation link expired.')
    const {data,error}=query.has('code')?await auth.exchangeCodeForSession(query.get('code')):await auth.getSession()
    if(error)throw new Error('Sign-in expired. Try again.')
    if(!data.session)return
    el('logout').hidden=false
    const details=JSON.parse(localStorage.getItem(key)||'null')
    if(!details)throw new Error('Please select a role and sign in again.')
    const result=await request('/verify',details,data.session.access_token)
    const saved=data.session.user.user_metadata||{}
    if(saved.user_type && saved.user_type!==result.role)
      throw new Error('Sign in with the account type used at registration.')
    const existing=cleanName(saved.full_name)||cleanName(saved.name)
    const candidateName=(saved.user_type && existing)||cleanName(details.name)||existing
    const fields=profile({...result,name:candidateName})
    async function saveProfile(values){
      const {error}=await auth.updateUser({data:values})
      if(error)throw error
    }
    el('guest').hidden=true
    if(!fields.name){delete fields.name;delete fields.full_name}
    if(Object.keys(fields).some(k=>saved[k]!==fields[k]))await saveProfile(fields)
    localStorage.setItem(key,JSON.stringify(result))
    if(['Candidate','Company','University'].includes(result.role) && typeof candidateWorkspace==='function'){
      const uid=data.session.user.id
      el('workspace').dataset.uid=uid
      const api=async command=>{
        const current=await auth.getSession()
        if(current.data.session?.user.id!==uid)throw new Error('Session changed. Reload to continue.')
        return request('/hiring',{...result,command},current.data.session.access_token)
      }
      const logout=async()=>{await clear();location.replace('/')}
      if(result.role==='University')return universityWorkspace({name:result.website,api,logout})
      if(result.role==='Company')return companyWorkspace({name:result.website,api,logout})
      return candidateWorkspace({api,name:fields.name||'',email:result.email,state:saved.merit_candidate,
        logout,save:async state=>{
          const current=await auth.getSession()
          if(current.data.session?.user.id!==uid)throw new Error('Session changed. Reload to continue.')
          const data={merit_candidate:{...saved.merit_candidate,profile:state.profile}}
          if(state.profile.name)Object.assign(data,profile({role:'Candidate',name:state.profile.name}))
          await saveProfile(data)
        }})
    }
    el('account').hidden=false
    const [intro,preview]={
      Candidate:['Explore campus opportunities and see how your preferences affect placement offers.','Try ranking your preferred roles'],
      University:['See how recruitment drives and waitlists work across your campus.','Follow a placement round'],
      Company:['Explore how ranked shortlists help fill vacancies as candidates change offers.','Try managing a hiring drive']
    }[result.role]
    const name=result.role==='Candidate'?fields.name?.split(' ')[0]:fields.name
    el('shell').classList.add('home')
    el('foot').hidden=true
    el('portal').textContent=result.role+' home'
    el('title').textContent=name?'Welcome, '+name:'Welcome to Merit'
    el('intro').textContent=intro
    el('preview').textContent=preview
    el('launch').href='/demo#'+result.role.toLowerCase()
    document.title='Merit · '+result.role+' home'
    history.replaceState(null,'','/#home')
    el('address').textContent=result.email
    el('status').textContent=result.website?'Signed in for '+result.website+'. Organization access requires approval.':'Signed in to your candidate account'
  }catch(error){
    notice(error.message)
    try{await clear()}catch{el('logout').hidden=false}
  }finally{busy(false)}
}
main().catch(()=>notice('Unable to load authentication. Refresh to retry.'))
