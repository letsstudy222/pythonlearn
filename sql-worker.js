/* A05c: SQL in a dedicated worker; pinned sql.js; fresh database for each run. */
'use strict';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/';
let SQL=null,active=false;
const ROWS=100, MAX_ROWS=100000, MAX_COLS=64, MAX_TABLES=16, MAX_TEXT=2048, MAX_TOTAL=500000, MAX_STMTS=100, MAX_CELLS=20000;
function limit(message){throw Object.assign(new Error(message),{kind:'limit'});}
function preview(value){
 if(value===null)return null;
 if(value instanceof Uint8Array)return `[BLOB ${value.length} byte]`;
 const text=String(value);return text.length>MAX_TEXT?text.slice(0,MAX_TEXT)+'… [đã rút gọn]':text;
}
self.onmessage=async ({data:m})=>{
 if(active||!m||m.op!=='run')return;active=true;
 let db=null,stage='loading',results=[],failure=null;
 const send=(type,extra={})=>self.postMessage({id:m.id,type,...extra});
 try{
  if(typeof m.code!=='string'||m.code.length>256*1024)limit('SQL vượt giới hạn 256 Ki ký tự.');
  if(!SQL){send('phase',{phase:'loading'});importScripts(CDN+'sql-wasm.js');SQL=await initSqlJs({locateFile:f=>CDN+f});}
  stage='running';send('phase',{phase:'running'});
  db=new SQL.Database();db.run(m.seed);
  let rows=0,chars=0,statements=0,cells=0;
  const bounded=v=>{if(++cells>MAX_CELLS)limit('Vượt 20.000 ô hiển thị mỗi lượt. Hãy SELECT ít cột/dòng hơn.');const p=preview(v);chars+=p===null?4:p.length;if(chars>MAX_TOTAL)limit('Kết quả hiển thị vượt ngân sách 500.000 ký tự. Hãy SELECT ít cột/dòng hơn.');return p;};
  // The iterator manages prepared statement lifetimes. Never manually split SQL on semicolons.
  for(const stmt of db.iterateStatements(m.code)){
   if(++statements>MAX_STMTS)limit('Tối đa 100 câu lệnh mỗi lượt.');
   const columns=stmt.getColumnNames();if(columns.length>MAX_COLS)limit('Tối đa 64 cột mỗi bảng kết quả.');
   let result=null;
   if(columns.length){if(results.length>=MAX_TABLES)limit('Tối đa 16 bảng kết quả mỗi lượt.');result={columns:columns.map(bounded),values:[],rowCount:0};}
   while(stmt.step()){
    if(++rows>MAX_ROWS)limit('Vượt 100.000 dòng kết quả mỗi lượt. Hãy lọc hoặc dùng LIMIT.');
    if(result){result.rowCount++;if(result.values.length<ROWS)result.values.push(stmt.get().map(bounded));}
   }
   if(result)results.push(result);
  }
 }catch(e){failure={kind:e?.kind==='limit'?'limit':stage==='loading'?'load':'sql',message:String(e?.message||e).slice(0,4000)};}
 finally{try{db?.close();}catch(e){failure={kind:'runtime',message:'Không giải phóng được cơ sở dữ liệu.'};}active=false;}
 if(failure)send('error',failure);else send('done',{results});
};
