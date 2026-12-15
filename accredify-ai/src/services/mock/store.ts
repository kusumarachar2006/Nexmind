// DEMO DATA ONLY. Replace with FastAPI/MySQL via services/api.
import {useSyncExternalStore} from 'react'
import type {Doc,Log,User,CheckItem} from '../../types'
import {VVCE_EMAIL_DOMAIN as D} from '../../config'
export const DEMO_PASSWORD='demo1234' // mock only. Real auth: JWT + backend password hashing.
const u=(id:string,name:string,local:string,dept:string,role:'ADMIN'|'STAFF'='STAFF',active=true):User=>({id,name,email:`${local}@${D}`,dept,role,active})
export const baseChecklist=():CheckItem[]=>[
['title','Workshop title','Present','Line 1 of page 1'],['date','Date','Present','Header, page 1'],['venue','Venue','Present','Paragraph 1'],
['resource','Resource person','Present','Paragraph 2'],['participants','Number of participants','Present','Attendance summary'],['objectives','Workshop objectives','Present','Objectives section'],
['photos','Event photographs / supporting evidence','Needs Manual Verification','Images cannot be confirmed from text'],['signature','Authorized signature','Missing','No signature found near footer']
].map(([key,label,state,source])=>({key,label,state,source,verified:false}) as CheckItem)
export const sampleFields=(title='AI & Machine Learning Workshop')=>({title,date:'15 November 2026',venue:'VVCE Seminar Hall',resourcePerson:'Dr. Arun Kumar',participants:'85',objectives:'Introduce fundamental AI concepts; demonstrate practical machine learning applications; encourage hands-on experimentation.'})
export const sampleSummary=(t:string)=>`The ${t} was conducted to introduce participants to fundamental concepts and practical applications. The session included expert guidance and interactive learning activities.`
export const sampleOcr=(t:string)=>`VIDYAVARDHAKA COLLEGE OF ENGINEERING\nWORKSHOP REPORT\n\nTitle: ${t}\nDate: 15 November 2026\nVenue: VVCE Seminar Hall\nResource Person: Dr. Arun Kumar\nParticipants: 85\n\nObjectives: Introduce fundamental concepts; demonstrate practical applications; encourage hands-on experimentation.\n\n(Demo OCR text. Simulated output.)`
const mk=(id:string,t:string,by:string,status:Doc['status'],hrs:number,verify=false):Doc=>({id,fileName:t.replace(/[^A-Za-z]+/g,'_')+'.pdf',size:482000,uploadedBy:by,uploadedAt:new Date(Date.now()-hrs*36e5).toISOString(),status,category:'Workshop Report',confidence:0.96,fields:sampleFields(t),summary:sampleSummary(t),ocrText:sampleOcr(t),checklist:baseChecklist().map(c=>verify?{...c,verified:true}:c)})
interface S{users:User[];docs:Doc[];logs:Log[];sessionId:string|null}
let s:S={sessionId:sessionStorage.getItem('demo_session'),
users:[u('a1','Demo Admin','admin','Administration','ADMIN'),u('s1','Demo Staff (Priya Nair)','staff','Computer Science'),u('s2','Rahul Gowda','rahul.gowda','Information Science'),u('s3','Meera Shenoy','meera.shenoy','Electronics','STAFF',false)],
docs:[mk('d1','Web Development Workshop','s2','Verified',70,true),mk('d2','Cybersecurity Workshop','s1','Pending Admin Review',30,true),mk('d3','Cloud Computing Workshop','s2','Returned for Correction',20)],
logs:[{id:'l0',at:new Date().toISOString(),text:'Demo data loaded'}]}
s.docs[2].returnReason='Please attach the signed attendance sheet.'
const L=new Set<()=>void>()
export const getState=()=>s
export const setState=(p:Partial<S>,log?:string)=>{s={...s,...p,logs:log?[{id:Math.random().toString(36).slice(2),at:new Date().toISOString(),text:log},...s.logs]:s.logs};L.forEach(f=>f())}
export const useStore=()=>useSyncExternalStore(f=>{L.add(f);return()=>L.delete(f)},getState)
