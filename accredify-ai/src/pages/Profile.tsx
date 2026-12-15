import {useState} from 'react'
import {useAuth} from '../context/auth'
import {updateUser} from '../services/api'
import {Btn,Card,Field,Title,inp,useToast} from '../components/common/ui'
export default function Profile(){const{user}=useAuth(),toast=useToast(),[n,setN]=useState(user!.name),[d,setD]=useState(user!.dept),[mail,setMail]=useState(true)
 return <><Title t="Profile and settings"/><Card className="max-w-lg"><Field label="Name"><input className={inp} value={n} onChange={e=>setN(e.target.value)}/></Field><Field label="Institutional email"><input className={inp+' bg-slate-50'} value={user!.email} disabled/></Field>
 <Field label="Department"><input className={inp} value={d} disabled={user!.role!=='ADMIN'} onChange={e=>setD(e.target.value)}/></Field><p className="mb-3 text-sm text-slate-600">Role: <b>{user!.role}</b> · Account: <b>{user!.active?'Active':'Inactive'}</b></p>
 <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={mail} onChange={e=>setMail(e.target.checked)}/>Notify me about report status changes</label>
 <Btn onClick={()=>{updateUser(user!.id,{name:n,dept:d});toast('Profile saved')}}>Save changes</Btn></Card></>}
