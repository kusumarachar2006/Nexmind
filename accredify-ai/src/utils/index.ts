import {VVCE_EMAIL_DOMAIN} from '../config'
export const isVvceEmail=(e:string)=>{const p=e.trim().toLowerCase().split('@');return p.length===2&&p[0].length>0&&p[1]===VVCE_EMAIL_DOMAIN}
export const fmtSize=(b:number)=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'
export const fmtDate=(iso:string)=>new Date(iso).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
