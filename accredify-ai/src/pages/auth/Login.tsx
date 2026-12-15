import {useState} from 'react'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {useNavigate,Navigate,Link} from 'react-router-dom'
import {Eye,EyeOff,GraduationCap} from 'lucide-react'
import {loginSchema} from '../../schemas'
import {login} from '../../services/api'
import {useAuth} from '../../context/auth'
import {VVCE_EMAIL_DOMAIN} from '../../config'
import {DEMO_PASSWORD} from '../../services/mock/store'
import {Btn,Field,inp,useToast,Alert} from '../../components/common/ui'
export default function Login(){const nav=useNavigate(),{user}=useAuth(),toast=useToast(),[show,setShow]=useState(false),[err,setErr]=useState('')
 const{register,handleSubmit,setValue,formState:{errors,isSubmitting}}=useForm<{email:string;password:string;remember?:boolean}>({resolver:zodResolver(loginSchema)})
 if(user)return <Navigate to={user.role==='ADMIN'?'/admin':'/staff'} replace/>
 const go=handleSubmit(async v=>{setErr('');try{const u=await login(v.email,v.password);nav(u.role==='ADMIN'?'/admin':'/staff')}catch(e:any){setErr(e.message)}})
 const demo=(l:string)=>{setValue('email',`${l}@${VVCE_EMAIL_DOMAIN}`);setValue('password',DEMO_PASSWORD)}
 return <div className="grid min-h-screen lg:grid-cols-2">
 <div className="hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between"><div className="flex items-center gap-3"><GraduationCap size={32} className="text-teal"/><div><div className="text-xl font-bold">Accredify AI</div><div className="text-sm text-blue-200">Vidyavardhaka College of Engineering</div></div></div>
  <div><h2 className="max-w-md text-3xl font-bold leading-tight">Workshop reports, checked and ready for accreditation.</h2><p className="mt-3 max-w-md text-blue-200">Upload a report, let AI find what is missing, verify it, and send it for approval.</p></div><p className="text-xs text-blue-300">Frontend demo build with mock data.</p></div>
 <div className="grid place-items-center p-6"><form onSubmit={go} className="w-full max-w-sm" noValidate>
  <div className="mb-4">
    <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy transition">
      ← Back to Home
    </Link>
  </div>
  <h1 className="mb-1 text-2xl font-bold text-navy">Sign in</h1><p className="mb-6 text-sm text-slate-500">Use your official VVCE email. Accounts are created by an Admin.</p>
  <Field label="Institutional email" error={errors.email?.message}><input className={inp} type="email" autoComplete="username" placeholder={`name@${VVCE_EMAIL_DOMAIN}`} {...register('email')}/></Field>
  <Field label="Password" error={errors.password?.message}><div className="relative"><input className={inp} type={show?'text':'password'} autoComplete="current-password" {...register('password')}/><button type="button" aria-label={show?'Hide password':'Show password'} className="absolute right-3 top-2.5 text-slate-500" onClick={()=>setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></Field>
  <div className="mb-4 flex justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" {...register('remember')}/>Remember me</label><button type="button" className="text-teal-600" onClick={()=>toast('Password resets are handled by your Admin.')}>Forgot password?</button></div>
  {err&&<div className="mb-3"><Alert>{err}</Alert></div>}
  <Btn className="w-full" disabled={isSubmitting}>{isSubmitting?'Signing in…':'Sign in'}</Btn>
  <div className="mt-6 rounded-lg border border-dashed p-3 text-xs text-slate-500"><b>Demo accounts</b> (mock login, not secure authentication)<div className="mt-2 flex gap-2"><Btn type="button" v="ghost" onClick={()=>demo('admin')}>Fill Demo Admin</Btn><Btn type="button" v="ghost" onClick={()=>demo('staff')}>Fill Demo Staff</Btn></div><p className="mt-2">Email domain is a placeholder: @{VVCE_EMAIL_DOMAIN}. Password: {DEMO_PASSWORD}</p></div>
 </form></div></div>}
