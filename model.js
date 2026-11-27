"use strict";
function validateTask(input){const title=typeof input?.title==="string"?input.title.trim():"",description=typeof input?.description==="string"?input.description.trim():"",priority=input?.priority;if(!title||title.length>120)throw Error("Enter a task title of 1–120 characters.");if(description.length>1000)throw Error("Description must be at most 1000 characters.");if(!["low","medium","high"].includes(priority))throw Error("Select a valid priority.");return {title,description,priority};}

function normalizeTasks(raw){if(!Array.isArray(raw))return [];const result=[],seen=new Set();for(const row of raw){try{const id=typeof row.id==="number"||typeof row.id==="string"?String(row.id):"";if(!id||seen.has(id))continue;const fields=validateTask(row);seen.add(id);result.push({id,...fields,completed:row.completed===true,createdAt:typeof row.createdAt==="string"?row.createdAt:""});}catch{}}return result;}

function saveTask(rows,input,id,now){const fields=validateTask(input),key=String(id);const old=rows.find(r=>r.id===key);return old?rows.map(r=>r.id===key?{...r,...fields}:r):[...rows,{id:key,...fields,completed:false,createdAt:now}];}

function filterTasks(rows,query="",priority="all",status="all"){const q=String(query).trim().toLowerCase();return rows.filter(r=>(priority==="all"||r.priority===priority)&&(status==="all"||(status==="completed"&&r.completed)||(status==="pending"&&!r.completed))&&(r.title+" "+r.description).toLowerCase().includes(q));}

function summarize(rows){return {total:rows.length,completed:rows.filter(r=>r.completed).length,pending:rows.filter(r=>!r.completed).length,high:rows.filter(r=>!r.completed&&r.priority==="high").length};}

function toggleTask(rows,id){return rows.map(r=>r.id===id?{...r,completed:!r.completed}:r);}
if(typeof module!=="undefined"&&module.exports)module.exports={validateTask,normalizeTasks,saveTask,filterTasks,summarize,toggleTask};
