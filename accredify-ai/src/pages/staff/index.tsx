import {useRef,useState,DragEvent} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {FileText,CheckCircle2,Clock,AlertTriangle,UploadCloud,X,Loader2,Check} from 'lucide-react'
import {useStore} from '../../services/mock/store'
import {useAuth} from '../../context/auth'
import {uploadDocument,STEPS,listDocuments,checkDuplicateDocument} from '../../services/api'
import type {DuplicateInfo} from '../../types'
import DocTable from '../../components/documents/DocTable'
import DocDetail from '../../components/analysis/DocDetail'
import {Alert,Badge,Btn,Card,DemoNote,Stat,Title,Workflow,stageOf,useToast} from '../../components/common/ui'
import {ALLOWED_TYPES,MAX_MB} from '../../config'
import {fmtSize} from '../../utils'
export function Dashboard(){const{user}=useAuth();useStore();const d=listDocuments()
 const latest=d[0]
 const returned=d.filter(x=>x.status==='Returned for Correction')
 return <><Title t={`Welcome, ${user!.name.split(' ')[0]==='Demo'?'Staff':user!.name.split(' ')[0]}`} sub="Upload a workshop report and let AI check it for you." right={<Link to="/staff/upload"><Btn>Upload workshop report</Btn></Link>}/>
 <Workflow at={latest?stageOf(latest.status):0}/>

 {returned.length > 0 && (
  <div className="mb-6 space-y-3">
    {returned.map(r => (
      <Card key={r.id} className="border-rose-300 bg-rose-50/60 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-rose-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                Action Required
              </span>
              <span className="font-semibold text-navy">
                "{r.fields.title || r.fileName}" returned by Admin
              </span>
            </div>
            <p className="mt-1.5 text-sm text-rose-800">
              <strong>Admin Remark:</strong> {r.returnReason || 'Please review and make required corrections.'}
            </p>
          </div>
          <Link to={`/staff/documents/${r.id}`}>
            <Btn v="danger" className="text-xs">
              Correct & Re-upload Evidence →
            </Btn>
          </Link>
        </div>
      </Card>
    ))}
  </div>
 )}

 <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="My workshop reports" value={d.length} icon={<FileText/>}/><Stat label="Processed" value={d.filter(x=>x.status!=='Processing').length} icon={<CheckCircle2/>}/><Stat label="Pending verification" value={d.filter(x=>x.status==='Needs Attention').length} icon={<Clock/>}/><Stat label="Requiring attention" value={d.filter(x=>x.status==='Returned for Correction'||x.checklist.some(c=>c.state==='Missing'&&!c.verified)).length} icon={<AlertTriangle/>}/></div>
 <h2 className="mb-2 mt-6 font-bold text-navy">Recent uploads</h2><DocTable docs={d.slice(0,5)} base="/staff/documents"/></>}
export function Upload(){
  const nav=useNavigate(),toast=useToast(),ref=useRef<HTMLInputElement>(null)
  const [file,setFile]=useState<File|null>(null)
  const [err,setErr]=useState('')
  const [step,setStep]=useState(-1)
  const [id,setId]=useState('')
  const [dup,setDup]=useState<DuplicateInfo|null>(null)
  const [checkingDup,setCheckingDup]=useState(false)
  const [confirmedDup,setConfirmedDup]=useState(false)

  const pick = async (f?: File) => {
    setErr('')
    setDup(null)
    setConfirmedDup(false)
    if (!f) return
    if (!ALLOWED_TYPES.includes(f.type)) return setErr('Unsupported file. Upload a PDF, DOCX, JPG or PNG.')
    if (f.size > MAX_MB * 1048576) return setErr(`File is larger than ${MAX_MB} MB.`)
    setFile(f)

    // Pre-upload SHA-256 duplicate detection
    setCheckingDup(true)
    try {
      const res = await checkDuplicateDocument(f)
      if (res.isDuplicate && res.duplicateDetails) {
        setDup(res.duplicateDetails)
      }
    } catch {
      // Gracefully continue without blocking
    } finally {
      setCheckingDup(false)
    }
  }

  const drop = (e: DragEvent) => {
    e.preventDefault()
    pick(e.dataTransfer.files[0])
  }

  const run = async () => {
    if (!file) return
    setStep(0)
    try {
      const newId = await uploadDocument(file, setStep)
      setId(newId)
      toast('Analysis ready')
    } catch {
      toast('Upload failed', true)
      setStep(-1)
    }
  }

  const done = step >= STEPS.length

  return (
    <>
      <Title t="Upload workshop report" sub="PDF, DOCX, JPG or PNG, up to 10 MB." />
      <div className="mb-4"><DemoNote/></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          {!file ? (
            <div
              onDrop={drop}
              onDragOver={e => e.preventDefault()}
              className="grid place-items-center rounded-xl border-2 border-dashed border-slate-300 p-10 text-center"
            >
              <UploadCloud size={36} className="text-teal" />
              <p className="mt-2 font-semibold text-navy">Drag and drop your report here</p>
              <Btn v="ghost" className="mt-3" onClick={() => ref.current?.click()}>Browse files</Btn>
              <input
                ref={ref}
                hidden
                type="file"
                accept=".pdf,.docx,.jpg,.jpeg,.png"
                onChange={e => pick(e.target.files?.[0])}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                <div>
                  <div className="font-semibold text-navy">{file.name}</div>
                  <div className="text-xs text-slate-500">
                    {file.type.split('/')[1]?.toUpperCase().slice(0, 12) || 'FILE'} · {fmtSize(file.size)}
                  </div>
                </div>
                {step < 0 && (
                  <button aria-label="Remove file" onClick={() => { setFile(null); setDup(null); setConfirmedDup(false); }}>
                    <X size={18} />
                  </button>
                )}
              </div>

              {checkingDup && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 size={13} className="animate-spin text-teal" />
                  <span>Checking file digital fingerprint (SHA-256) for duplicates...</span>
                </div>
              )}

              {dup && (
                <div className="rounded-lg border border-amber-300 bg-amber-50/80 p-4 text-xs text-amber-900 shadow-sm space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-amber-600" />
                    <div className="flex-1 space-y-1">
                      <div className="font-bold text-sm text-amber-950">
                        This document has already been uploaded.
                      </div>
                      <p className="text-amber-900">
                        An identical document with matching SHA-256 hash was previously uploaded to the system.
                      </p>
                    </div>
                  </div>

                  <div className="rounded border border-amber-200 bg-white/90 p-2.5 space-y-1 text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Original Document:</span>
                      <span className="font-semibold text-navy">{dup.originalFileName}</span>
                    </div>
                    {dup.originalTitle && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Activity Title:</span>
                        <span className="font-semibold text-navy">{dup.originalTitle}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-500">Upload Date:</span>
                      <span>{dup.uploadedAt.slice(0, 10)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Department:</span>
                      <span className="font-medium">{dup.department || 'Institutional'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status:</span>
                      <span className="font-semibold">{dup.status}</span>
                    </div>
                  </div>

                  {dup.canAccess ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <Link to={`/staff/documents/${dup.originalDocId}`}>
                        <Btn v="ghost" className="text-xs text-amber-950 border-amber-300 hover:bg-amber-100 py-1">
                          View Existing Submission →
                        </Btn>
                      </Link>
                      <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-700">
                        <input
                          type="checkbox"
                          checked={confirmedDup}
                          onChange={e => setConfirmedDup(e.target.checked)}
                          className="rounded border-amber-400 text-amber-600"
                        />
                        <span>Upload duplicate anyway</span>
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-slate-600">
                        This identical document is recorded under {dup.department}. Cross-department direct view is restricted by RBAC.
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={confirmedDup}
                          onChange={e => setConfirmedDup(e.target.checked)}
                          className="rounded border-amber-400 text-amber-600"
                        />
                        <span>I understand this is a duplicate and wish to proceed</span>
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {err && <div className="mt-3"><Alert>{err}</Alert></div>}

          {file && step < 0 && (!dup || confirmedDup) && (
            <Btn className="mt-4 w-full" onClick={run}>
              {dup ? 'Upload Duplicate & Analyze' : 'Upload and analyze'}
            </Btn>
          )}

          {file && step < 0 && dup && !confirmedDup && (
            <Btn
              v="ghost"
              className="mt-3 w-full border-slate-300 text-slate-600 hover:bg-slate-100"
              onClick={() => { setFile(null); setDup(null); setConfirmedDup(false); }}
            >
              Choose a Different Document
            </Btn>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-bold text-navy">Processing</h2>
          <ol className="space-y-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full ${
                    i < step
                      ? 'bg-teal text-white'
                      : i === step
                      ? 'bg-soft text-navy-500'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {i < step ? <Check size={14} /> : i === step ? <Loader2 size={14} className="animate-spin" /> : i + 1}
                </span>
                <span className={i <= step ? 'text-navy' : 'text-slate-400'}>{s}</span>
              </li>
            ))}
          </ol>
          {done && (
            <>
              <div className="mt-4">
                <Alert>Attention Required: Authorized Signature is missing (demo result).</Alert>
              </div>
              <Btn v="teal" className="mt-3 w-full" onClick={() => nav(`/staff/documents/${id}`)}>
                View AI analysis and verify
              </Btn>
            </>
          )}
        </Card>
      </div>
    </>
  )
}
export function Reports(){useStore();return <><Title t="My workshop reports"/><DocTable docs={listDocuments()} base="/staff/documents"/></>}
export const Detail=()=><DocDetail/>
export function Analysis(){useStore();const d=listDocuments()[0];return d?<DocDetail id={d.id}/>:<Card>No reports yet. <Link className="text-teal-600" to="/staff/upload">Upload one</Link>.</Card>}
export function Verification(){useStore();const q=listDocuments().filter(d=>d.status==='Needs Attention'||d.status==='Returned for Correction')
 return <><Title t="Verification center" sub="Review extracted details, fix errors, and submit for Admin review."/><div className="space-y-3">{q.map(d=><Card key={d.id} className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-semibold text-navy">{d.fields.title}</div>{d.returnReason&&<div className="text-sm text-rose-600">Returned: {d.returnReason}</div>}</div><div className="flex items-center gap-3"><Badge s={d.status}/><Link to={`/staff/documents/${d.id}`}><Btn>Verify</Btn></Link></div></Card>)}{!q.length&&<Card className="text-center text-slate-500">All caught up. Nothing to verify.</Card>}</div></>}
