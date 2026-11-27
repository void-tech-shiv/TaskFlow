"use strict";
const http=require("node:http"),fs=require("node:fs/promises"),path=require("node:path");
const routes=new Map([["/","index.html"],["/index.html","index.html"],["/styles.css","styles.css"],["/model.js","model.js"],["/script.js","script.js"],["/api/tasks","tasks.json"],["/assets/cover.svg","assets/cover.svg"]]);
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml"};
function routeFor(method,url){if(method!=="GET"&&method!=="HEAD")return {status:405};const pathname=String(url||"").split("?")[0];if(!routes.has(pathname))return {status:404};return {status:200,file:routes.get(pathname)};}
function createServer(){return http.createServer(async(req,res)=>{
res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Referrer-Policy","no-referrer");res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
const route=routeFor(req.method,req.url);if(route.status!==200){res.statusCode=route.status;if(route.status===405)res.setHeader("Allow","GET, HEAD");res.setHeader("Content-Type","text/plain; charset=utf-8");res.end(req.method==="HEAD"?undefined:route.status===405?"Method not allowed":"Not found");return;}
try{const content=await fs.readFile(path.join(__dirname,route.file));res.setHeader("Content-Type",types[path.extname(route.file)]);res.setHeader("Cache-Control","no-store");res.end(req.method==="HEAD"?undefined:content);}catch{res.statusCode=500;res.setHeader("Content-Type","application/json; charset=utf-8");res.end(req.method==="HEAD"?undefined:JSON.stringify({error:"Unable to load resource"}));}
});}
if(require.main===module){const port=Number(process.env.PORT||3000);createServer().listen(port,"127.0.0.1",()=>console.log("TaskFlow: http://127.0.0.1:"+port));}
module.exports={createServer,routeFor};