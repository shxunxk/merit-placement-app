const vm=require('node:vm'),assert=require('node:assert/strict')
const script=require('node:fs').readFileSync('auth.js','utf8')
async function test(role,search,ok=true){
 const elements={},getElementById=id=>elements[id]??={remove(){},hidden:id==='account',classList:new Set()}
 getElementById('shell').classList.remove=Set.prototype.delete
 const session={access_token:'mock',user:{user_metadata:{full_name:'Test User'}}}
 let url,listener,stored
 const auth={updateUser:async({data})=>{stored=data;return {}},onAuthStateChange(fn){listener=fn},signOut:()=>({}),getSession:()=>({data:{session}}),exchangeCodeForSession:()=>({data:{session}})}
 vm.runInNewContext(script,{URLSearchParams,window:{supabase:{createClient:()=>({auth})}},location:{search},history:{replaceState(a,b,path){url=path}},localStorage:{setItem(){},getItem:()=>JSON.stringify({role,name:'Sam Patel'}),removeItem(){}},document:{getElementById,querySelectorAll:()=>[]},fetch:async()=>({ok,json:async()=>({role,website:'example.com',email:'test@example.com',error:'Denied'})})})
 await new Promise(setImmediate)
 assert.equal(elements.account?.hidden??true,!ok)
 if(ok){
 assert.equal(stored.user_type,role);assert.equal(stored.name,role==='Candidate'?'Sam Patel':'example.com');assert.equal(url,'/#home')
 assert.equal(elements.launch.href,'/demo#'+role.toLowerCase())
 listener('SIGNED_OUT')
 assert.equal(elements.account.hidden,true)
 assert.equal(url,'/')
 }
}
;(async()=>{
 for(const role of ['Candidate','Company','University']){
 for(const query of ['','?code=test'])await test(role,query)
 }
 await test('Candidate','?code=test',false)
 console.log('Landing page checks passed')
})()
async function registration(role){
 const elements={},getElementById=id=>elements[id]??={reset(){},reportValidity(){return true}}
 const lookup=id=>['site','website'].includes(id)?elements[id]:getElementById(id)
 elements.siteTemplate={content:{cloneNode(){}},after(){
   elements.site={remove(){delete elements.site;delete elements.website}}
   elements.website={value:'',reportValidity(){return true}}
 }}
 const button={textContent:role,setAttribute(){}}
 let sent,oauth,auto=false,redirect
 const auth={onAuthStateChange(){},getSession:()=>({data:{}}),signInWithOAuth:options=>{oauth=options;return {}}}
 vm.runInNewContext(script,{URLSearchParams,window:{supabase:{createClient:()=>({auth})}},location:{origin:'http://localhost:3000',replace:path=>redirect=path},localStorage:{setItem(){}},document:{getElementById:lookup,querySelectorAll:()=>[button]},fetch:async(path,options)=>{if(path.endsWith("/settings"))return {ok:true,json:async()=>({mailer_autoconfirm:auto})};sent=JSON.parse(options.body);return {ok:true,json:async()=>sent}}})
 await new Promise(setImmediate)
 button.onclick()
 assert.equal(elements.site,undefined)
 assert.equal(elements.person.hidden,true)
 elements.email.value=role==='Candidate'?'me@gmail.com':'me@sample.org'

 elements.mode.onclick()
 assert.equal(elements.login.textContent,'Create account with Google')
 assert.equal(!!elements.website?.required,role!=='Candidate')
 assert.equal(!!elements.site,role!=='Candidate')
 if(elements.website)elements.website.value='sample.org'
 assert.equal(elements.fullName.required,role==='Candidate')
 if(role==='Candidate'){
   await elements.login.onclick()
   assert.match(elements.notice.textContent,/full name/)
   elements.fullName.value=' Sam   Patel '
 }
 await elements.login.onclick()
 assert.equal(sent.role,role)
 assert.equal(oauth.provider,'google')
 assert.equal(oauth.options.queryParams.login_hint,elements.email.value)
 elements.mode.onclick()
 assert.equal(elements.website,undefined)
 assert.equal(elements.login.textContent,'Continue with Google')
 let credentials
 auth.signInWithPassword=async input=>{credentials=input;return {error:new Error('Invalid login credentials')}}
 const submit=()=>elements.details.onsubmit({preventDefault(){}})
 elements.password.value='example-test-pass'
 await submit()
 assert.equal(sent.website,undefined)
 assert.equal(sent.signIn,true)
 assert.equal(credentials.password,'example-test-pass')
 assert.ok(!('password' in sent))
 elements.mode.onclick()
 if(elements.website)elements.website.value='sample.org'
 elements.password.value='example-test-pass'
 await submit()
 assert.equal(elements.notice.textContent,'Passwords do not match.')
 elements.confirm.value=elements.password.value
 let calls=0
 let signup;auth.signUp=async input=>{signup=input;calls++;return {data:{session:{}}}}
 await submit()
 assert.equal(calls,0)
 auto=true
 await submit()
 assert.equal(signup.options.data.user_type,role)
 assert.equal(signup.options.data.name,role==='Candidate'?'Sam Patel':'sample.org')
 assert.equal(signup.options.data.full_name,signup.options.data.name)
 assert.equal(calls,1);assert.equal(redirect,"/")
 assert.equal(elements.password.value,'')
}
Promise.all(['University','Company','Candidate'].map(registration)).then(()=>console.log('Registration checks passed'))

