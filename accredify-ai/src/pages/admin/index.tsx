import {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {
  Users, FileText, Cpu, Clock, BadgeCheck, AlertTriangle,
  Download, FileSpreadsheet, CheckCircle2
} from 'lucide-react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts'
import {useStore} from '../../services/mock/store'
import {
  listUsers, createUser, updateUser, ownerName, completeness,
  getAccreditationSummary, exportAccreditationReport
} from '../../services/api'
import type {ReportSummary} from '../../types'
import DocTable from '../../components/documents/DocTable'
import {Badge,Btn,Card,Field,Modal,Stat,Title,Workflow,inp,useToast} from '../../components/common/ui'
import {staffSchema} from '../../schemas'
import {fmtDate} from '../../utils'
const SS=['Uploaded','Processing','Needs Attention','Pending Admin Review','Verified','Returned for Correction']
function chart(docs:any[]){return SS.map(s=>({name:s.replace('Pending Admin Review','Pending').replace('Returned for Correction','Returned'),count:docs.filter(d=>d.status===s).length}))}
const Chart=({docs}:{docs:any[]})=><ResponsiveContainer width="100%" height={240}><BarChart data={chart(docs)}><CartesianGrid vertical={false} stroke="#E2E8F0"/><XAxis dataKey="name" fontSize={11}/><YAxis allowDecimals={false} fontSize={11}/><Tooltip/><Bar dataKey="count" fill="#12A594" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer>

export function ConsolidatedReportCard() {
  const toast = useToast()
  const [dept, setDept] = useState('All')
  const [cat, setCat] = useState('All')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [downloading, setDownloading] = useState<'pdf' | 'excel' | null>(null)
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const loadSummary = async () => {
    try {
      const data = await getAccreditationSummary({
        dept: dept !== 'All' ? dept : undefined,
        category: cat !== 'All' ? cat : undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      })
      setSummary(data)
    } catch (e: any) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadSummary()
  }, [dept, cat, fromDate, toDate])

  const handleDownload = async (format: 'pdf' | 'excel') => {
    try {
      setDownloading(format)
      await exportAccreditationReport(format, {
        dept: dept !== 'All' ? dept : undefined,
        category: cat !== 'All' ? cat : undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      })
      toast(`Accreditation report (${format.toUpperCase()}) downloaded successfully.`)
    } catch (e: any) {
      toast(e.message || `Failed to download ${format.toUpperCase()} report.`, true)
    } finally {
      setDownloading(null)
    }
  }

  const depts = [
    'All',
    'Computer Science',
    'Information Science',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Civil Engineering',
    'Basic Science',
    'MBA'
  ]

  const categories = [
    'All',
    'Workshop Report',
    'Seminar Report',
    'Guest Lecture Report',
    'Faculty Development Programme (FDP) Report'
  ]

  const totalActivities = summary?.totalApprovedActivities ?? 0
  const totalSubmissions = summary?.totalApprovedSubmissions ?? 0

  return (
    <Card className="border-teal/30 bg-gradient-to-br from-white to-teal-50/20 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-teal px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              Official Export
            </span>
            <h2 className="text-lg font-bold text-navy">Consolidated Accreditation Report</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Generate college-wide NAAC / NBA consolidated audit reports using{' '}
            <strong className="text-teal-700">Admin-approved submissions only</strong>. Pending, draft, and returned submissions are excluded. Multiple uploads of the same event are deduplicated.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Btn
            v="teal"
            onClick={() => handleDownload('pdf')}
            disabled={downloading !== null || totalActivities === 0}
            className="text-xs"
          >
            <Download size={14} />
            {downloading === 'pdf' ? 'Generating PDF...' : 'Download PDF Report'}
          </Btn>
          <Btn
            v="primary"
            onClick={() => handleDownload('excel')}
            disabled={downloading !== null || totalActivities === 0}
            className="text-xs"
          >
            <FileSpreadsheet size={14} />
            {downloading === 'excel' ? 'Generating Excel...' : 'Download Excel (.xlsx)'}
          </Btn>
        </div>
      </div>

      {/* Filter Row */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Department</label>
          <select
            className={inp}
            value={dept}
            onChange={(e) => setDept(e.target.value)}
          >
            {depts.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Departments' : d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Document Category</label>
          <select
            className={inp}
            value={cat}
            onChange={(e) => setCat(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">From Date</label>
          <input
            type="date"
            className={inp}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">To Date</label>
          <input
            type="date"
            className={inp}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      {/* Live Statistics & Scope */}
      <div className="mt-4 rounded-lg bg-slate-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-teal" />
              <span>Approved Activities:</span>
              <strong className="rounded bg-teal-100 px-1.5 py-0.5 text-teal-800">
                {totalActivities}
              </strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span>Approved Submissions:</span>
              <strong className="rounded bg-slate-200 px-1.5 py-0.5 text-slate-800">
                {totalSubmissions}
              </strong>
            </span>
            {(fromDate || toDate) && (
              <span className="text-slate-500">
                Period: {fromDate || 'Any'} to {toDate || 'Present'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {(dept !== 'All' || cat !== 'All' || fromDate || toDate) && (
              <button
                onClick={() => {
                  setDept('All')
                  setCat('All')
                  setFromDate('')
                  setToDate('')
                }}
                className="text-xs text-rose-600 underline hover:text-rose-700"
              >
                Reset filters
              </button>
            )}
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="text-xs font-semibold text-navy hover:text-teal"
            >
              {showPreview ? 'Hide Approved Activities ▲' : 'View Approved Activities ▼'}
            </button>
          </div>
        </div>

        {/* Breakdown Tags */}
        {summary && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/60 pt-2 text-xs">
            {Object.entries(summary.departmentBreakdown || {}).map(([dName, cnt]) => (
              <span
                key={dName}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 shadow-sm"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                {dName}: <strong>{cnt}</strong>
              </span>
            ))}
            {Object.entries(summary.categoryBreakdown || {}).map(([cName, cnt]) => (
              <span
                key={cName}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 shadow-sm"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                {cName}: <strong>{cnt}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Optional Preview Table */}
      {showPreview && summary?.activities && (
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-2.5">Category</th>
                <th className="p-2.5">Activity Title</th>
                <th className="p-2.5">Department</th>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Uploader</th>
                <th className="p-2.5">Participants</th>
                <th className="p-2.5">Approved On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.activities.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-slate-400">
                    No approved activities found matching this filter criteria.
                  </td>
                </tr>
              ) : (
                summary.activities.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-medium text-slate-700">{a.category}</td>
                    <td className="p-2.5 font-semibold text-navy">{a.title}</td>
                    <td className="p-2.5 text-slate-600">{a.department}</td>
                    <td className="p-2.5 text-slate-500">{a.date}</td>
                    <td className="p-2.5 text-slate-600">{a.uploaderName}</td>
                    <td className="p-2.5 text-slate-600">{a.participants || '—'}</td>
                    <td className="p-2.5 text-teal-700">
                      {a.approvedAt ? a.approvedAt.substring(0, 10) : 'Verified'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

export function Dashboard(){const{docs,users,logs}=useStore()
 const miss=docs.filter(d=>d.checklist.some(c=>c.state==='Missing'&&!c.verified)).length
 return <><Title t="Admin dashboard" sub="Monitor staff and workshop reports across the college."/>
 <Workflow at={5}/>
 <div className="grid grid-cols-2 gap-4 lg:grid-cols-3"><Stat label="Total staff" value={users.filter(u=>u.role==='STAFF').length} icon={<Users/>}/><Stat label="Workshop reports" value={docs.length} icon={<FileText/>}/><Stat label="Documents processed" value={docs.filter(d=>d.status!=='Processing').length} icon={<Cpu/>}/><Stat label="Pending review" value={docs.filter(d=>d.status==='Pending Admin Review').length} icon={<Clock/>}/><Stat label="Verified reports" value={docs.filter(d=>d.status==='Verified').length} icon={<BadgeCheck/>}/><Stat label="Missing information" value={miss} icon={<AlertTriangle/>}/></div>
 <div className="mt-6"><ConsolidatedReportCard/></div>
 <div className="mt-6 grid gap-4 lg:grid-cols-2"><Card><h2 className="mb-2 font-bold text-navy">Report status</h2><Chart docs={docs}/></Card>
 <Card><h2 className="mb-2 font-bold text-navy">Recent activity</h2><ul className="space-y-2 text-sm">{logs.slice(0,6).map(l=><li key={l.id} className="flex justify-between gap-2"><span>{l.text}</span><span className="shrink-0 text-xs text-slate-400">{fmtDate(l.at)}</span></li>)}</ul></Card></div>
 <h2 className="mb-2 mt-6 font-bold text-navy">Recent uploads</h2><DocTable docs={docs.slice(0,4)} base="/admin/reports" owner/></>}
export function Staff(){const{docs}=useStore();useStore();const toast=useToast(),[open,setOpen]=useState(false),[err,setErr]=useState('')
 const{register,handleSubmit,reset,formState:{errors}}=useForm<{name:string;email:string;dept:string}>({resolver:zodResolver(staffSchema)})
 const add=handleSubmit(async v=>{try{await createUser(v);toast('Staff account created');reset();setOpen(false);setErr('')}catch(e:any){setErr(e.message)}})
 const staff=listUsers()
 return <><Title t="Staff management" sub="Admins create and manage staff accounts. Self-registration is not available." right={<Btn onClick={()=>setOpen(true)}>Create staff account</Btn>}/>
 <Card className="overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">Name</th><th>Email</th><th>Department</th><th>Reports</th><th>Status</th><th/></tr></thead><tbody>
 {staff.map(u=><tr key={u.id} className="border-t"><td className="p-3 font-medium text-navy">{u.name}</td><td>{u.email}</td><td><input aria-label={`Department for ${u.name}`} className="rounded border border-transparent px-1 hover:border-slate-300" defaultValue={u.dept} onBlur={e=>e.target.value!==u.dept&&(updateUser(u.id,{dept:e.target.value},`Admin updated department for ${u.name}`),toast('Department updated'))}/></td><td>{docs.filter(d=>d.uploadedBy===u.id).length}</td>
 <td><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.active?'bg-teal-50 text-teal-600':'bg-slate-200 text-slate-600'}`}>{u.active?'Active':'Inactive'}</span></td>
 <td className="pr-3"><Btn v="ghost" onClick={()=>{updateUser(u.id,{active:!u.active},`Admin ${u.active?'deactivated':'activated'} ${u.name}`);toast(u.active?'Account deactivated':'Account activated')}}>{u.active?'Deactivate':'Activate'}</Btn></td></tr>)}</tbody></table></Card>
 <Modal open={open} onClose={()=>setOpen(false)} title="Create staff account"><form onSubmit={add} noValidate><Field label="Full name" error={errors.name?.message}><input className={inp} {...register('name')}/></Field><Field label="VVCE email" error={errors.email?.message}><input className={inp} {...register('email')}/></Field><Field label="Department" error={errors.dept?.message}><input className={inp} {...register('dept')}/></Field>{err&&<p className="mb-2 text-sm text-rose-600">{err}</p>}<p className="mb-3 text-xs text-slate-500">New accounts always get the Staff role.</p><Btn className="w-full">Create account</Btn></form></Modal></>}
export function Reports(){const{docs}=useStore();return <><Title t="All workshop reports" sub="View, filter and audit documents across all departments."/><div className="mb-6"><ConsolidatedReportCard/></div><DocTable docs={docs} base="/admin/reports" owner staffFilter={listUsers()}/></>}
export function Review(){const{docs}=useStore();const q=docs.filter(d=>d.status==='Pending Admin Review'||d.status==='Needs Attention')
 return <><Title t="Review center" sub="Reports awaiting your decision or still missing information."/><div className="space-y-3">
 {q.map(d=><Card key={d.id} className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-semibold text-navy">{d.fields.title}</div><div className="text-sm text-slate-500">{ownerName(d.uploadedBy)} · {completeness(d)}% complete{d.checklist.some(c=>c.state==='Missing'&&!c.verified)&&' · missing: '+d.checklist.filter(c=>c.state==='Missing'&&!c.verified).map(c=>c.label).join(', ')}</div></div><div className="flex items-center gap-3"><Badge s={d.status}/><Link to={`/admin/reports/${d.id}`}><Btn v="ghost">{d.status==='Pending Admin Review'?'Review':'View'}</Btn></Link></div></Card>)}
 {!q.length&&<Card className="text-center text-slate-500">Nothing needs review right now.</Card>}</div></>}
export function Analytics(){const{docs}=useStore();const c=(f:(d:any)=>boolean)=>docs.filter(f).length
 return <><Title t="Analytics"/><div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Total reports" value={docs.length} icon={<FileText/>}/><Stat label="Processed" value={c(d=>d.status!=='Processing')} icon={<Cpu/>}/><Stat label="Verified" value={c(d=>d.status==='Verified')} icon={<BadgeCheck/>}/><Stat label="Pending" value={c(d=>d.status==='Pending Admin Review')} icon={<Clock/>}/></div>
 <Card className="mt-4"><h2 className="mb-2 font-bold text-navy">Reports by status</h2><Chart docs={docs}/></Card>
 <Card className="mt-4"><h2 className="mb-2 font-bold text-navy">Missing information</h2><ul className="text-sm">{['Authorized signature','Event photographs / supporting evidence'].map(l=><li key={l} className="flex justify-between border-b py-2"><span>{l}</span><b>{c(d=>d.checklist.some((x:any)=>x.label===l&&x.state!=='Present'&&!x.verified))} reports</b></li>)}</ul></Card></>}
export function Logs(){const{logs}=useStore();return <><Title t="Activity logs"/><Card><ul className="divide-y text-sm">{logs.map(l=><li key={l.id} className="flex justify-between gap-2 py-2"><span>{l.text}</span><span className="text-xs text-slate-400">{fmtDate(l.at)}</span></li>)}</ul></Card></>}
