const {DatabaseSync}=require('node:sqlite')
const hiring=require('./hiring.js')
function openStore(filename){
const db=new DatabaseSync(filename)
db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, data TEXT NOT NULL)')
const get=db.prepare('SELECT data FROM workspace WHERE id=1')
const set=db.prepare('INSERT OR REPLACE INTO workspace VALUES(1,?)')
function run(actor,command){
 db.exec('BEGIN IMMEDIATE')
 try{
  const row=get.get()
  const state=row?JSON.parse(row.data):{jobs:[],apps:[],bookmarks:[]}
  const view=hiring(state,actor,command)
  if(command?.action && command.action!=='read')set.run(JSON.stringify(state))
  db.exec('COMMIT')
  return view
 }catch(error){db.exec('ROLLBACK');throw error}
}

return {run,close:()=>db.close()}
}
let db
module.exports=(actor,command)=>{
  db??=openStore(require('node:path').join(__dirname,'merit.sqlite'))
  return db.run(actor,command)
}
module.exports.openStore=openStore
