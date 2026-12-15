import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Search} from 'lucide-react'
import type {Doc,Status} from '../../types'
import {Badge,Card,inp} from '../common/ui'
import {completeness,ownerName} from '../../services/api'
import {fmtDate} from '../../utils'

const SS:Status[]=['Uploaded','Processing','Needs Attention','Pending Admin Review','Verified','Returned for Correction']
const CATS = ['Workshop Report', 'Seminar Report', 'Guest Lecture Report', 'FDP Report']

export default function DocTable({docs,base,owner,staffFilter}:{docs:Doc[];base:string;owner?:boolean;staffFilter?:{id:string;name:string}[]}){
  const[q,setQ]=useState(''),[st,setSt]=useState(''),[by,setBy]=useState(''),[dp,setDp]=useState(''),[cat,setCat]=useState('')

  const depts = Array.from(new Set(docs.map(d => d.department || 'CSE'))).filter(Boolean)

  const r=docs.filter(d=>{
    const matchQ = (d.fields.title+d.fileName+(d.department||'')).toLowerCase().includes(q.toLowerCase())
    const matchSt = !st || d.status === st
    const matchBy = !by || d.uploadedBy === by
    const matchDp = !dp || (d.department || 'CSE') === dp
    const matchCat = !cat || d.category === cat
    return matchQ && matchSt && matchBy && matchDp && matchCat
  })

  return <Card className="p-0">
    <div className="flex flex-wrap gap-2 border-b p-4">
      <div className="relative min-w-[200px] flex-1">
        <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
        <input aria-label="Search reports" className={inp+' pl-9'} placeholder="Search by title, file, or dept" value={q} onChange={e=>setQ(e.target.value)}/>
      </div>

      <select aria-label="Filter by status" className={inp+' w-auto'} value={st} onChange={e=>setSt(e.target.value)}>
        <option value="">All statuses</option>
        {SS.map(s=><option key={s}>{s}</option>)}
      </select>

      <select aria-label="Filter by category" className={inp+' w-auto'} value={cat} onChange={e=>setCat(e.target.value)}>
        <option value="">All categories</option>
        {CATS.map(c=><option key={c}>{c}</option>)}
      </select>

      {owner && depts.length > 0 && (
        <select aria-label="Filter by department" className={inp+' w-auto'} value={dp} onChange={e=>setDp(e.target.value)}>
          <option value="">All departments</option>
          {depts.map(d=><option key={d}>{d}</option>)}
        </select>
      )}

      {staffFilter && (
        <select aria-label="Filter by staff" className={inp+' w-auto'} value={by} onChange={e=>setBy(e.target.value)}>
          <option value="">All staff</option>
          {staffFilter.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      )}
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="p-3">Activity Title</th>
            <th>Category</th>
            {owner && <th>Department</th>}
            {owner && <th>Uploaded By</th>}
            <th>Uploaded</th>
            <th>Completeness</th>
            <th>Status</th>
            <th/>
          </tr>
        </thead>
        <tbody>
          {r.map(d=>(
            <tr key={d.id} className="border-t hover:bg-slate-50">
              <td className="p-3 font-medium text-navy">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span>{d.fields.title}</span>
                  {d.isDuplicate && (
                    <span
                      title="Identical file hash (SHA-256 duplicate)"
                      className="inline-flex items-center rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-300"
                    >
                      Duplicate
                    </span>
                  )}
                </div>
                <div className="text-xs font-normal text-slate-400">{d.fileName}</div>
              </td>
              <td><span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{d.category}</span></td>
              {owner && <td className="text-slate-600 font-medium">{d.department || 'CSE'}</td>}
              {owner && <td>{d.uploaderName || ownerName(d.uploadedBy)}</td>}
              <td>{fmtDate(d.uploadedAt)}</td>
              <td>{completeness(d)}%</td>
              <td><Badge s={d.status}/></td>
              <td className="pr-3">
                <Link className="font-semibold text-teal-600 hover:underline inline-flex items-center gap-1" to={`${base}/${d.id}`}>
                  View Document
                </Link>
              </td>
            </tr>
          ))}
          {!r.length && (
            <tr>
              <td colSpan={owner ? 8 : 6} className="p-8 text-center text-slate-500">
                No reports match. Clear the filters or upload a new institutional report.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </Card>
}
