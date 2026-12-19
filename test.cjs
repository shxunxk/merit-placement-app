const assert=require('node:assert/strict'),document={getElementById:()=>({})},localStorage={getItem(){},setItem(){}},confirm=()=>true
eval(require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]+ `
assert.deepEqual(s.a,[1,0,0,1,0,-1])
release(2)
assert.deepEqual(s.a,[2,1,0,1,0,0])
withdraw(2)
assert.equal(s.a[2],2)
reset(false);lockOffer();release(2);assert.equal(s.a[0],1)
reset(true);release(0);assert.deepEqual(s.a,[0,0,0,-1,-1,-1])
for(tab of [0,1,2])for(let fn of [university,company,candidate])for(let m of fn().matchAll(/onclick="([^"]+)"/g))new Function(m[1])
s.jobs.push(job("New","Test",8,1,[5]));s.pref[5].unshift(3);release(3);assert.equal(s.a[5],3)
console.log("passed")
`)
