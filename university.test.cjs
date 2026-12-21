const assert=require('node:assert/strict')
const hiring=require('./hiring.js')
const db={jobs:[],apps:[],bookmarks:[]}
const office={uid:'u',role:'University',website:'sample.ac.in'}
const other={...office,uid:'other'}
const student={uid:'s',role:'Candidate',email:'private@gmail.com',profile:{name:'Sam'}}
const employer={uid:'e',role:'Company',website:'sample.com'}
const run=(actor,action='read',value,memberId)=>hiring(db,actor,{action,id:1,value,memberId,appId:1})
const post={title:'Designer',location:'Pune',field:'Design',skills:'UX',description:'Design tools',deadline:Date.now()+86400000,pay:15,seats:2,drive:1}
const campus='sam@students.sample.ac.in'
run(office,'createDrive',{title:'2027',domain:'students.sample.ac.in'})
assert.throws(()=>run(student,'joinDrive','sam@fake.students.sample.ac.in'))
assert.throws(()=>run(student,'joinDrive','sam@gmail.com'))
run(student,'joinDrive',campus)
run(employer,'joinDrive')
assert.throws(()=>run(employer,'post',post))
assert.throws(()=>run(other,'reviewMember','Approved',2))
run(office,'reviewMember','Approved',2)
run(employer,'post',post)
assert.equal(run(student).jobs.length,0)
assert.throws(()=>run(student,'apply'))
run(office,'reviewMember','Approved',1)
assert.equal(run(student).jobs.length,1)
assert.throws(()=>run({...student,uid:'z'},'joinDrive',campus))
run(student,'apply')
assert.equal(run(employer).apps[0].profile.email,campus)
run(employer,'stage','Offered')
const view=run(office)
assert.equal(view.drives[0].jobs[0].offers,1)
assert.equal(view.drives[0].members[0].activity[0].stage,'Offered')
assert.ok(!JSON.stringify(view).includes(student.email))
assert.equal(run(other).drives.length,0)
run(office,'toggleDrive')
assert.equal(run(student).jobs[0].active,false)
assert.throws(()=>run(employer,'post',post))
console.log('Drive membership, privacy, reporting and closure passed')
