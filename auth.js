const el = id => document.getElementById(id)
const notice = msg => { el('notice').textContent = msg }
async function main(){
  const {auth} = window.supabase.createClient('https://dsnaaasbgalmqvjtqsou.supabase.co',
    'sb_publishable_n4U_h8vIkDkcF3OkdBqSgg_y6wW7dZl',
    {auth:{flowType:'pkce',detectSessionInUrl:false}})
  const query = new URLSearchParams(location.search)
  if(location.search || location.hash) history.replaceState(null,'','/')
  function show(user){
    el('guest').hidden = !!user
    el('account').hidden = !user
    el('email').textContent = user?.email || ''
    el('role').value = user?.user_metadata?.merit_interest || 'Candidate'
    el('org').value = user?.user_metadata?.merit_org || ''
  }
  auth.onAuthStateChange((event, session)=>{
    if(event !== 'TOKEN_REFRESHED') show(session?.user)
    if(event === 'SIGNED_OUT') notice('')
  })
  el('login').onclick = async ()=>{
    el('login').disabled = true
    try {
      const {error} = await auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}})
      if(error) throw error
    } catch { notice('Could not start Google sign-in. Try again.'); el('login').disabled=false }
  }
  el('logout').onclick = async ()=>{
    try {
      const {error}=await auth.signOut({scope:'local'})
      if(error) throw error
    } catch {notice('Sign-out failed. Please retry.')}
  }
  el('profile').onsubmit = async e=>{
    e.preventDefault()
    notice('Saving…')
    try {
      const {error}=await auth.updateUser({data:{
        merit_interest:el('role').value,merit_org:el('org').value.trim()
      }})
      if(error) throw error
      notice('Profile saved.')
    } catch {notice('Unable to save your profile. Try again.')}
  }
  if(query.has('error')) notice('Sign-in was cancelled or denied. Please retry.')
  if(query.has('code')){
    const {error}=await auth.exchangeCodeForSession(query.get('code'))
    if(error) notice('Sign-in expired. Try again in this browser.')
  }
  el('login').disabled=false
}
main().catch(()=>notice('Unable to load authentication. Refresh to retry.'))
