const {createClient}=require('@supabase/supabase-js')
const {auth}=createClient('https://dsnaaasbgalmqvjtqsou.supabase.co',
  'sb_publishable_n4U_h8vIkDkcF3OkdBqSgg_y6wW7dZl',
  {auth:{persistSession:false,autoRefreshToken:false}})

const {getDomain}=require('tldts')
const personal=new Set(require('free-email-domains'))
function check(input,user){
  const {role,email}=input||{}
  if(!['University','Candidate','Company'].includes(role))return {error:'Choose your role.'}
  if(typeof email!=='string'||email.length>254||!/^([a-z0-9_+%-]+\.)*[a-z0-9_+%-]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(email))
    return {error:'Enter a valid email address.'}
  const address=email.toLowerCase()
  const host=address.split('@')[1]
  const domain=h=>getDomain(h,{allowPrivateDomains:true})
  const root=domain(host)
  if(!root)return {error:'Check your email domain.'}
  let org=''
  if(role==='Candidate'){
    if(!personal.has(root))return {error:'Use a personal email such as Gmail for candidate sign-in.'}
  }else{
    if(personal.has(root))return {error:'Use your official organization email instead of personal email.'}
    const saved=user?.user_metadata
    const website=saved?.user_type===role && saved.name ? saved.name :
      input.signIn===true ? root : input.website
    if(typeof website!=='string'||website.length>253)return {error:'Enter your official website domain.'}
    org=website.toLowerCase().replace(/^https?:\/\//,'').replace(/\/$/,'').replace(/^www\./,'')
    if(!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(org)||!domain(org)||!(host===org||host.endsWith('.'+org))||domain(org)!==root)
      return {error:'Your email must match the official website domain or a subdomain.'}
    if(role==='Company' && /\.(edu|ac)(\.[a-z]{2})?$/.test(root))
      return {error:'Use a company address. Academic email belongs under University.'}
  }
  if(user!==undefined){
    const google=user?.identities?.find(i=>i.provider==='google')?.identity_data
    const verifiedGoogle=google?.email_verified===true && google.email?.toLowerCase()===address
    const emailLogin=user?.identities?.some(i=>i.provider==='email' &&
      i.identity_data?.email?.toLowerCase()===address)
    if(!user?.email_confirmed_at || user.email?.toLowerCase()!==address || !(verifiedGoogle||emailLogin))
      return {error:'Sign in with the verified email address you entered.'}
  }
  return {role,website:org,email:address}
}
async function api(req,res){
  const reply=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))}

  if(req.method!=='POST'||req.headers.origin!=='http://localhost:3000')return reply(403,{error:'Invalid origin.'})
  let data
  try{
    req.setEncoding('utf8')
    let body=''
    for await(const chunk of req){body+=chunk;if(body.length>12000)return reply(413,{error:'Form too long.'})}
    data=JSON.parse(body)
  }catch{return reply(400,{error:'Invalid request.'})}
  const result=check(data)
  if(result.error||req.url==='/check')return reply(result.error?400:200,result)
  const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]
  if(!token)return reply(401,{error:'Sign in with Google.'})
  try{
    const {data:{user},error}=await auth.getUser(token)
    if(error||!user)return reply(401,{error:'Session verification failed. Sign in again.'})
    const verified=check(data,user)
    if(!verified.error && req.url==='/hiring'){
      const meta=user.user_metadata||{}
      if(meta.user_type!==verified.role||!['Company','Candidate','University'].includes(verified.role))
        return reply(403,{error:'Account type mismatch.'})
      const actor={...verified,uid:user.id,profile:{...meta.merit_candidate?.profile,name:meta.full_name||meta.name}}
      try{return reply(200,require('./store.cjs')(actor,data.command))}
      catch(err){return reply(400,{error:err.code?'Database unavailable.':err.message})}
    }
    return reply(verified.error?403:200,verified)
  }catch{return reply(503,{error:'Unable to reach Supabase. Please retry.'})}
}
module.exports={check,api}

