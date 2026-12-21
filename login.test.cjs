const {check}=require('./access.cjs')
const assert=require('node:assert/strict')
for(const [role,email,website,ok] of [
 ['University','a@iitb.com','iitb.com',true],
 ['Company','b@tcs.com','tcs.com',true],
 ['Candidate','a@gmail.com','',true],
 ['Candidate','a@tcs.com','',false],
 ['University','a@gmail.com','gmail.com',false],
 ['Company','a@iitb.ac.in','iitb.ac.in',false],
 ['Company','a@eviltcs.com','tcs.com',false],
 ['Company','a@tcs.com.fake.com','tcs.com',false],
 ['Company','a@tcs.com','com',false],
 ['Admin','a@tcs.com','tcs.com',false]
]){
 const input={role,email,website}
 assert.equal(!check(input).error,ok,email)
 if(ok){
 const user={email,email_confirmed_at:'today',identities:[{provider:'google',identity_data:{email,email_verified:true}}]}
 assert.ok(!check(input,user).error)
 assert.ok(check(input,{...user,email:'other@gmail.com'}).error)
 user.identities[0].identity_data.email_verified=false
 assert.ok(check(input,user).error)
 }
}
console.log('Login checks passed')
const email='test@gmail.com'
const candidate={role:'Candidate',email}
const account={email,email_confirmed_at:'today',identities:[{provider:'email',identity_data:{email}}]}
assert.equal(check(candidate,account).email,email)
assert.ok(check(candidate,{...account,email_confirmed_at:null}).error)
assert.ok(check({...candidate,email:'other@gmail.com'},account).error)

for(const role of ['University','Company']){
 const input={role,email:'test@hr.sample.org'}
 assert.ok(check(input).error)
 input.signIn=true
 assert.equal(check(input).website,'sample.org')
 const user={email:input.email,email_confirmed_at:'today',identities:[{provider:'email',identity_data:{email:input.email}}],user_metadata:{user_type:role,name:'hr.sample.org'}}
 assert.equal(check(input,user).website,'hr.sample.org')
}
