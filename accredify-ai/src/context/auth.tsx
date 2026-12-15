import {Navigate,Outlet} from 'react-router-dom'
import {useStore} from '../services/mock/store'
import type {Role} from '../types'
export function useAuth(){const s=useStore();return {user:s.users.find(u=>u.id===s.sessionId)||null,state:s}}
// UX-only guard. The real security boundary is the backend (JWT + role checks).
export function Guard({role}:{role?:Role}){const {user}=useAuth()
 if(!user)return <Navigate to="/login" replace/>
 if(role&&user.role!==role)return <Navigate to={user.role==='ADMIN'?'/admin':'/staff'} replace/>
 return <Outlet/>}
