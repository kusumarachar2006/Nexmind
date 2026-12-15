import {useState} from 'react'
import {NavLink,Outlet,useNavigate} from 'react-router-dom'
import {LayoutDashboard,Users,FileText,ClipboardCheck,BarChart3,ScrollText,Settings,Upload,Sparkles,ShieldCheck,UserCircle,Menu,LogOut,GraduationCap} from 'lucide-react'
import {useAuth} from '../../context/auth'
import {logout} from '../../services/api'
const A=[['/admin','Dashboard',LayoutDashboard],['/admin/staff','Staff Management',Users],['/admin/reports','All Workshop Reports',FileText],['/admin/review','Review Center',ClipboardCheck],['/admin/analytics','Analytics',BarChart3],['/admin/logs','Activity Logs',ScrollText],['/admin/settings','Settings',Settings]] as const
const S=[['/staff','Dashboard',LayoutDashboard],['/staff/upload','Upload Workshop Report',Upload],['/staff/reports','My Workshop Reports',FileText],['/staff/analysis','AI Analysis',Sparkles],['/staff/verification','Verification Center',ShieldCheck],['/staff/profile','My Profile',UserCircle],['/staff/settings','Settings',Settings]] as const
export default function AppLayout(){const {user}=useAuth(),nav=useNavigate(),[o,setO]=useState(false),[m,setM]=useState(false)
 const items=user!.role==='ADMIN'?A:S
 return <div className="min-h-screen lg:flex">
 <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy p-4 text-white transition-transform lg:static lg:translate-x-0 ${o?'':'-translate-x-full'}`}>
  <div className="mb-8 flex items-center gap-2 px-2"><GraduationCap className="text-teal"/><div><div className="font-bold leading-tight">Accredify AI</div><div className="text-[11px] text-blue-200">Vidyavardhaka College of Engineering</div></div></div>
  <nav className="space-y-1">{items.map(([to,l,I])=><NavLink key={to} to={to} end={to.split('/').length===2} onClick={()=>setO(false)} className={({isActive})=>`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive?'bg-white/15 font-semibold':'text-blue-100 hover:bg-white/10'}`}><I size={18}/>{l}</NavLink>)}</nav>
 </aside>
 {o&&<div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={()=>setO(false)}/>}
 <div className="min-w-0 flex-1">
  <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-4 py-3">
   <button className="lg:hidden" aria-label="Open menu" onClick={()=>setO(true)}><Menu/></button><span className="hidden text-sm text-slate-500 lg:block">{user!.role==='ADMIN'?'Admin workspace':'Staff workspace'}</span>
   <div className="relative"><button onClick={()=>setM(!m)} className="flex items-center gap-2 text-sm font-medium"><span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-white">{user!.name[0]}</span><span className="hidden sm:block">{user!.name}</span></button>
    {m&&<div className="absolute right-0 mt-2 w-52 rounded-lg border bg-white p-1 shadow-lg"><div className="px-3 py-2 text-xs text-slate-500">{user!.email}<br/>{user!.role}</div>
     <button className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm hover:bg-slate-50" onClick={()=>{logout();nav('/login')}}><LogOut size={16}/>Log out</button></div>}</div>
  </header>
  <main className="page mx-auto max-w-6xl p-4 sm:p-6"><Outlet/></main>
 </div></div>}
