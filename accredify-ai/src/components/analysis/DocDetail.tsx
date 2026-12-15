import {useState, useRef, useEffect} from 'react'
import {useParams,Link} from 'react-router-dom'
import {CheckCircle2,Eye,FileText,Image,Award,ClipboardCheck,UploadCloud,RefreshCw,AlertTriangle,Fingerprint,Loader2} from 'lucide-react'
import {useStore} from '../../services/mock/store'
import {useAuth} from '../../context/auth'
import {saveVerification,submitDocument,reviewDocument,completeness,ownerName,openDocumentFile,replaceDocumentFile,fetchDocumentById} from '../../services/api'
import {Alert,Badge,Btn,Card,DemoNote,Modal,Title,Workflow,stageOf,useToast,inp} from '../common/ui'
import {fmtSize} from '../../utils'
import type {Doc,Fields} from '../../types'

const FL:[keyof Fields,string][]=[['title','Activity title'],['date','Date'],['venue','Venue'],['resourcePerson','Resource person / Speaker'],['participants','Participants'],['objectives','Objectives']]
const CATS = ['Workshop Report', 'Seminar Report', 'Guest Lecture Report', 'FDP Report']

export default function DocDetail({id:pid}:{id?:string}){
  const p=useParams(),id=pid||p.id,{user}=useAuth()
  const {docs}=useStore()
  const storeDoc = docs.find(x=>x.id===id)

  const [doc, setDoc] = useState<Doc | null>(storeDoc || null)
  const [loading, setLoading] = useState<boolean>(!storeDoc)
  const [errMsg, setErrMsg] = useState<string>('')

  useEffect(() => {
    let isMounted = true

    if (storeDoc) {
      setDoc(storeDoc)
      setLoading(false)
      setErrMsg('')
      return
    }

    if (!id) {
      setErrMsg('No document ID specified.')
      setLoading(false)
      return
    }

    setLoading(true)
    setErrMsg('')
    fetchDocumentById(id)
      .then(fetchedDoc => {
        if (isMounted) {
          setDoc(fetchedDoc)
          setLoading(false)
        }
      })
      .catch(err => {
        if (isMounted) {
          setErrMsg(err.message || 'Document not found or access denied.')
          setLoading(false)
        }
      })

    return () => { isMounted = false }
  }, [id, storeDoc])

  if (loading) {
    return (
      <Card className="p-10 text-center text-slate-500">
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="animate-spin text-teal" size={20} />
          <span className="font-medium text-sm text-navy">Loading document details...</span>
        </div>
      </Card>
    )
  }

  const d = doc || storeDoc

  // Handle missing or invalid document ID
  if (!d || errMsg) {
    return (
      <Card className="border-slate-300 p-8 text-center space-y-3">
        <div className="font-bold text-lg text-navy">Document Not Found</div>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          {errMsg || `The requested document submission (ID: ${id || 'unknown'}) could not be found or has been removed.`}
        </p>
        <div className="pt-2">
          <Link to={user?.role === 'ADMIN' ? '/admin/reports' : '/staff/reports'}>
            <Btn v="ghost">
              ← Return to {user?.role === 'ADMIN' ? 'All Reports' : 'My Reports'}
            </Btn>
          </Link>
        </div>
      </Card>
    )
  }

  // Handle role-based staff isolation (Staff cannot view other staff members' documents)
  if (user?.role === 'STAFF' && d.uploadedBy !== user.id) {
    return (
      <Card className="border-amber-200 bg-amber-50/50 p-8 text-center space-y-3">
        <div className="font-bold text-lg text-amber-950">Access Restricted</div>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          You do not have permission to access institutional document submissions belonging to other staff members.
        </p>
        <div className="pt-2">
          <Link to="/staff/reports">
            <Btn v="ghost">← Return to My Reports</Btn>
          </Link>
        </div>
      </Card>
    )
  }

  return <Inner key={d.id+d.status} d={d} admin={user?.role==='ADMIN'}/>
}

function Inner({d,admin}:{d:Doc;admin:boolean}){
  const toast=useToast(),[f,setF]=useState(d.fields),[c,setC]=useState(d.checklist),[cat,setCat]=useState(d.category),[ret,setRet]=useState(false),[why,setWhy]=useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [replacing, setReplacing] = useState(false)
  const edit=!admin&&(d.status==='Needs Attention'||d.status==='Returned for Correction'),missing=c.filter(x=>x.state==='Missing')
  const pct=completeness({...d,checklist:c}),all=c.every(x=>x.state==='Present'||x.verified)
  const save=()=>{saveVerification(d.id,{fields:f,checklist:c,category:cat});toast('Corrections saved')}

  const handlePreviewFile = async () => {
    try {
      await openDocumentFile(d.id)
    } catch (e: any) {
      toast(e.message || 'Could not open original file', true)
    }
  }

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['pdf', 'docx', 'jpg', 'jpeg', 'png'].includes(ext || '')) {
      toast('Unsupported file. Please upload a PDF, DOCX, JPG or PNG.', true)
      return
    }
    if (file.size > 10 * 1048576) {
      toast('File is larger than 10 MB.', true)
      return
    }

    try {
      setReplacing(true)
      const updated = await replaceDocumentFile(d.id, file)
      setF(updated.fields)
      setC(updated.checklist)
      setCat(updated.category)
      toast('Revised document uploaded & re-processed! Checklist refreshed.')
    } catch (err: any) {
      toast(err.message || 'Failed to replace document', true)
    } finally {
      setReplacing(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const uploaderInfo = `${d.uploaderName || ownerName(d.uploadedBy)} (${d.department || 'CSE'})`

  return <>
  <Title
    t={d.fields.title}
    sub={`${d.fileName} · Uploaded by ${uploaderInfo} on ${d.uploadedAt.slice(0, 10)}`}
    right={
      <div className="flex items-center gap-2">
        <Btn v="ghost" onClick={handlePreviewFile} title="Preview uploaded original file">
          <Eye size={16} /> Preview Original File
        </Btn>
        <Badge s={d.status}/>
      </div>
    }
  />

  <Workflow at={stageOf(d.status)}/>
  <div className="mb-4"><DemoNote/></div>
  {d.returnReason&&<div className="mb-4"><Alert><b>Returned by Admin:</b> {d.returnReason}</Alert></div>}
  {missing.length>0&&<div className="mb-4"><Alert><b>Attention Required:</b> {missing.map(m=>m.label).join(', ')} {missing.length>1?'are':'is'} missing.</Alert></div>}

  {/* Duplicate Document Warning Banner */}
  {d.isDuplicate && (
    <Card className="mb-4 border-amber-300 bg-amber-50/70 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700 flex-shrink-0">
          <AlertTriangle size={18} />
        </div>
        <div className="flex-1 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-sm text-amber-950">
              Duplicate Evidence Detected
            </span>
            {d.fileHash && (
              <span className="rounded bg-amber-200/70 px-2 py-0.5 font-mono text-[10px] text-amber-900 flex items-center gap-1">
                <Fingerprint size={11} /> SHA-256: {d.fileHash.slice(0, 16)}...
              </span>
            )}
          </div>

          <p className="text-amber-900 leading-relaxed">
            {admin
              ? 'This document has an identical SHA-256 cryptographic hash to an existing uploaded file in the institutional repository. Admins can cross-examine the original submission below before making an approval decision.'
              : 'This document is an identical duplicate (matching SHA-256 hash) of another uploaded submission.'}
          </p>

          {d.duplicateOf && (
            <div className="rounded border border-amber-200/80 bg-white/90 p-3 space-y-1.5 text-slate-700">
              <div className="flex flex-wrap justify-between gap-1">
                <span className="text-slate-500 font-medium">Original Document:</span>
                <span className="font-semibold text-navy">{d.duplicateOf.originalFileName}</span>
              </div>
              {d.duplicateOf.originalTitle && (
                <div className="flex flex-wrap justify-between gap-1">
                  <span className="text-slate-500 font-medium">Activity Title:</span>
                  <span className="font-semibold text-navy">{d.duplicateOf.originalTitle}</span>
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-1">
                <span className="text-slate-500 font-medium">Uploaded On:</span>
                <span>{d.duplicateOf.uploadedAt.slice(0, 10)}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1">
                <span className="text-slate-500 font-medium">Uploader / Dept:</span>
                <span>
                  {d.duplicateOf.uploaderName} ({d.duplicateOf.department || 'Institutional'})
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-1">
                <span className="text-slate-500 font-medium">Original Status:</span>
                <span className="font-semibold">{d.duplicateOf.status}</span>
              </div>

              {d.duplicateOf.canAccess && (
                <div className="pt-1.5 border-t border-amber-100 flex justify-end">
                  {d.duplicateOf.originalDocId && d.duplicateOf.originalDocId !== d.id ? (
                    <Link
                      to={admin ? `/admin/reports/${d.duplicateOf.originalDocId}` : `/staff/documents/${d.duplicateOf.originalDocId}`}
                      title={`Inspect original submission: ${d.duplicateOf.originalFileName}`}
                    >
                      <Btn v="ghost" className="text-xs text-amber-950 border border-amber-300 hover:bg-amber-100 py-1">
                        Inspect Original Document Submission →
                      </Btn>
                    </Link>
                  ) : (
                    <span className="text-xs text-amber-800 italic">
                      Original submission record reference is unavailable.
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  )}

  {/* Document Correction and Re-upload Card (Staff) */}
  {edit && (
    <Card className="mb-4 border-teal/40 bg-teal-50/20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 font-bold text-navy">
            <RefreshCw size={17} className={`text-teal ${replacing ? 'animate-spin' : ''}`} />
            <span>Upload Corrected / Revised Document</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Need to add a missing signature, attach an attendance sheet, or upload a clearer scan? Upload the revised document below to re-run OCR extraction and refresh the completeness checklist for this submission without creating duplicates.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Current file:</span>
            <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono font-semibold text-navy">
              {d.fileName}
            </span>
            <span className="text-slate-400">({fmtSize(d.size)})</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.jpg,.jpeg,.png"
            className="hidden"
            onChange={handleReplaceFile}
          />
          <Btn
            v="teal"
            disabled={replacing}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs"
          >
            <UploadCloud size={15} />
            {replacing ? 'Re-processing Document...' : 'Upload / Replace Document'}
          </Btn>
        </div>
      </div>
    </Card>
  )}

  <div className="grid gap-4 lg:grid-cols-3">
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-bold text-navy">Original Document (OCR Text)</h2>
        <div className="flex items-center gap-2">
          {edit && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1"
            >
              <RefreshCw size={12} /> Replace
            </button>
          )}
          <button onClick={handlePreviewFile} className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1">
            <Eye size={13} /> View File
          </button>
        </div>
      </div>
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs text-slate-600 font-mono">{d.ocrText}</pre>
      <p className="mt-2 text-xs text-slate-500">Confidence {Math.round(d.confidence*100)}%{d.confidence<0.8&&' (low, verify carefully)'}</p>
    </Card>

    <Card className="lg:col-span-1">
      <h2 className="mb-2 font-bold text-navy">Extracted Information</h2>
      {FL.map(([k,l])=><label key={k} className="mb-2 block text-xs font-medium text-slate-500">{l}<span className="ml-1 font-normal text-slate-400">(source: OCR)</span>
        {k==='objectives'?<textarea disabled={!edit} className={inp+' mt-1'} rows={3} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>:<input disabled={!edit} className={inp+' mt-1'} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>}</label>)}
    </Card>

    <div className="space-y-4">
      <Card>
        <h2 className="mb-2 font-bold text-navy">AI Summary</h2>
        <p className="text-sm text-slate-600">{d.summary}</p>
        <p className="mt-2 text-xs text-slate-400">AI-generated (demo). Verify against the original.</p>
      </Card>

      <Card>
        <h2 className="mb-2 font-bold text-navy">Document Classification</h2>
        <select disabled={!edit} className={inp} value={cat} onChange={e=>setCat(e.target.value)}>
          {CATS.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <p className="mt-2 text-sm text-slate-500">Predicted: {cat} · {Math.round(d.confidence*100)}% confidence</p>
      </Card>
    </div>
  </div>

  {/* Linked Supporting Evidence Section */}
  <Card className="mt-4">
    <h2 className="mb-3 font-bold text-navy flex items-center gap-2">
      <ClipboardCheck size={20} className="text-teal" /> Linked Supporting Evidence
    </h2>
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
        <FileText className="text-teal" size={24} />
        <div>
          <div className="text-xs font-semibold text-navy">Attendance Sheet</div>
          <div className="text-[11px] text-slate-500">
            {c.find(x=>x.key==='participants')?.state === 'Present' ? 'Attendance detected in report' : 'Verification pending'}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
        <Image className="text-teal" size={24} />
        <div>
          <div className="text-xs font-semibold text-navy">Event Photographs</div>
          <div className="text-[11px] text-slate-500">
            {c.find(x=>x.key==='photos')?.state === 'Present' ? 'Photographs verified' : 'No photo stream detected'}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
        <Award className="text-teal" size={24} />
        <div>
          <div className="text-xs font-semibold text-navy">Certificates / Signoff</div>
          <div className="text-[11px] text-slate-500">
            {c.find(x=>x.key==='signature')?.state === 'Present' ? 'Signoff verified' : 'Signature pending'}
          </div>
        </div>
      </div>
    </div>
  </Card>

  {/* Completeness Checklist & Decision Section */}
  <Card className="mt-4">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-bold text-navy">Completeness Checklist</h2>
      <span className="text-sm font-semibold text-navy">{pct}% complete</span>
    </div>
    <div className="mb-4 h-2 rounded bg-slate-200">
      <div className="h-2 rounded bg-teal" style={{width:pct+'%'}}/>
    </div>

    <ul className="divide-y">
      {c.map((x,i)=>(
        <li key={x.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
          <div>
            <div className="font-medium">{x.label}</div>
            <div className="text-xs text-slate-400">Source: {x.source}</div>
          </div>
          <div className="flex items-center gap-3">
            <Badge s={x.state}/>
            {x.state!=='Present'&&<label className="flex items-center gap-1 text-xs"><input type="checkbox" disabled={!edit} checked={x.verified} onChange={e=>setC(c.map((y,j)=>j===i?{...y,verified:e.target.checked}:y))}/>Verified by staff</label>}
            {x.verified&&<CheckCircle2 size={16} className="text-teal"/>}
          </div>
        </li>
      ))}
    </ul>

    {edit && (
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn v="ghost" onClick={save}>Save corrections</Btn>
        <Btn disabled={!all} onClick={()=>{save();submitDocument(d.id);toast('Submitted for Admin review')}}>Submit for Admin review</Btn>
        {!all&&<span className="self-center text-xs text-slate-500">Verify all flagged items to submit.</span>}
      </div>
    )}

    {admin && (
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
        <span className="text-xs font-semibold text-slate-500 mr-2">Admin Decision:</span>
        <Btn v="teal" onClick={()=>{reviewDocument(d.id,true);toast('Report approved successfully')}}>
          Approve Report
        </Btn>
        <Btn v="danger" onClick={()=>setRet(true)}>
          Return for Correction
        </Btn>
      </div>
    )}
  </Card>

  <Modal open={ret} onClose={()=>setRet(false)} title="Return for Correction">
    <textarea className={inp} rows={3} placeholder="Please provide specific reason for return..." value={why} onChange={e=>setWhy(e.target.value)}/>
    <div className="mt-3 flex justify-end gap-2">
      <Btn v="ghost" onClick={()=>setRet(false)}>Cancel</Btn>
      <Btn v="danger" disabled={!why.trim()} onClick={()=>{reviewDocument(d.id,false,why);setRet(false);toast('Report returned')}}>Return report</Btn>
    </div>
  </Modal>
  </>
}
