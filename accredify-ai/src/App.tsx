import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom'
import {Guard,useAuth} from './context/auth'
import AppLayout from './components/layout/AppLayout'
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Profile from './pages/Profile'
import DocDetail from './components/analysis/DocDetail'
import * as A from './pages/admin'
import * as S from './pages/staff'

const DashboardRedirect=()=>{
  const{user}=useAuth()
  return <Navigate to={!user?'/login':user.role==='ADMIN'?'/admin':'/staff'} replace/>
}

export default function App(){
  return <BrowserRouter><Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/landing" element={<Landing/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/dashboard" element={<DashboardRedirect/>}/>
    <Route element={<Guard role="ADMIN"/>}><Route element={<AppLayout/>}>
      <Route path="/admin" element={<A.Dashboard/>}/><Route path="/admin/staff" element={<A.Staff/>}/><Route path="/admin/reports" element={<A.Reports/>}/><Route path="/admin/reports/:id" element={<DocDetail/>}/>
      <Route path="/admin/documents/:id" element={<DocDetail/>}/>
      <Route path="/admin/review" element={<A.Review/>}/><Route path="/admin/analytics" element={<A.Analytics/>}/><Route path="/admin/logs" element={<A.Logs/>}/><Route path="/admin/settings" element={<Profile/>}/></Route></Route>
    <Route element={<Guard role="STAFF"/>}><Route element={<AppLayout/>}>
      <Route path="/staff" element={<S.Dashboard/>}/><Route path="/staff/upload" element={<S.Upload/>}/><Route path="/staff/reports" element={<S.Reports/>}/><Route path="/staff/reports/:id" element={<S.Detail/>}/>
      <Route path="/staff/documents/:id" element={<S.Detail/>}/>
      <Route path="/staff/analysis" element={<S.Analysis/>}/><Route path="/staff/verification" element={<S.Verification/>}/><Route path="/staff/profile" element={<Profile/>}/><Route path="/staff/settings" element={<Profile/>}/></Route></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/></Routes></BrowserRouter>
}
