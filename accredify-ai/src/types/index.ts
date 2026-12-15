export type Role='ADMIN'|'STAFF'
export type Status='Uploaded'|'Processing'|'Needs Attention'|'Pending Admin Review'|'Verified'|'Returned for Correction'
export type CheckState='Present'|'Missing'|'Needs Manual Verification'
export interface User{id:string;name:string;email:string;dept:string;role:Role;active:boolean}
export interface CheckItem{key:string;label:string;state:CheckState;verified:boolean;source:string}
export interface Fields{title:string;date:string;venue:string;resourcePerson:string;participants:string;objectives:string}

export interface DuplicateInfo {
  originalDocId: string;
  originalFileName: string;
  originalTitle?: string;
  uploadedAt: string;
  status: string;
  department?: string;
  uploaderName?: string;
  sameUploader: boolean;
  canAccess: boolean;
}

export interface DuplicateCheckResponse {
  isDuplicate: boolean;
  fileHash: string;
  message: string;
  duplicateDetails?: DuplicateInfo;
}

export interface Doc{
  id:string;
  fileName:string;
  size:number;
  uploadedBy:string;
  uploaderName?:string;
  department?:string;
  uploadedAt:string;
  status:Status;
  approvedAt?:string;
  category:string;
  confidence:number;
  fields:Fields;
  summary:string;
  checklist:CheckItem[];
  ocrText:string;
  returnReason?:string;
  fileHash?:string;
  isDuplicate?:boolean;
  duplicateOf?:DuplicateInfo;
}
export interface Log{id:string;at:string;text:string}

export interface ReportSummaryActivity{
  id:string;
  category:string;
  title:string;
  date:string;
  department:string;
  uploaderName:string;
  participants:string;
  venue:string;
  resourcePerson:string;
  approvedAt:string|null;
  supportingEvidence:string;
}

export interface ReportSummary{
  totalApprovedActivities:number;
  totalApprovedSubmissions:number;
  departmentBreakdown:Record<string,number>;
  categoryBreakdown:Record<string,number>;
  activities:ReportSummaryActivity[];
}
