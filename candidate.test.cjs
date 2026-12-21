const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const page=await browser.newPage()
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 const click=name=>page.getByRole('button',{name,exact:true}).first().click()
 const visible=text=>page.getByText(text,{exact:true}).first().waitFor()
 await page.goto('http://localhost:3000/?preview=samples')
 await visible('Welcome, Ananya')
 assert.equal(await page.locator('.banner button').evaluate(b=>getComputedStyle(b).color),'rgb(54, 41, 159)')
 await click('Find jobs')
 await page.getByPlaceholder('Search company, role or skill').fill('Excel test')
 await visible('No matching roles')
 await click('Browse all jobs')
 await click('Save')
 await click('Saved')
 await click('View & apply')
 await click('Apply now')
 await click('Applications')
 await page.getByRole('button',{name:'↑',exact:true}).nth(1).click()
 await click('Details')
 await click('Withdraw')
 await click('Confirm withdrawal')
 await page.locator('.pill.Withdrawn').waitFor()
 await click('Profile')
 await page.getByLabel('University',{exact:true}).fill('Sample Institute')
 await click('Save profile')
 await visible('Profile saved.')
 await page.setViewportSize({width:390,height:844})
 for(const p of ['Overview','Find jobs','Applications','Saved','Profile']){
   await click(p)
   assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),p)
 }
 await page.route('**/supabase.js',route=>route.fulfill({contentType:'text/javascript',body:`
 window.supabase={createClient:()=>({auth:{onAuthStateChange(){},getSession:async()=>({data:{session:{user:{id:'fixture',user_metadata:{name:'Test User',full_name:'Test User',user_type:'Candidate',merit_candidate:JSON.parse(localStorage.getItem('saved'))}}}}}),updateUser:async({data})=>{localStorage.setItem('saved',JSON.stringify(data.merit_candidate));return {}}}})}
 localStorage.setItem('merit-login',JSON.stringify({role:'Candidate',email:'test@example.com'}))`}))
 await page.route('**/verify',route=>route.fulfill({json:{role:'Candidate',email:'test@example.com'}}))
 const db={jobs:[],apps:[],bookmarks:[]}
 const hiring=require('./hiring.js')
 hiring(db,{uid:'r',role:'Company',website:'Razorpay'},{action:'post',value:{title:'Developer',location:'Pune',field:'IT',skills:'Git',description:'Test',pay:8,seats:1,deadline:Date.now()+86400000}})
 await page.route('**/hiring',route=>route.fulfill({json:hiring(db,{uid:'c',role:'Candidate',email:'test@example.com',profile:{name:'Test User'}},route.request().postDataJSON().command)}))
 await page.goto('http://localhost:3000/')
 await visible('Welcome, Test')
 await click('Find jobs')
 await click('View & apply')
 await click('Apply now')
 await visible('Applied to Razorpay. See Applications for status.')
 await page.reload()
 await visible('Applied')
 assert.deepEqual(errors,[])
 console.log('Candidate browser checks passed')
 }finally{await browser.close()}
})()


