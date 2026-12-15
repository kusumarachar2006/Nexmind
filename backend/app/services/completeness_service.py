from typing import List, Dict, Any

def build_completeness_checklist(analysis: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Constructs the 8 standard verification checklist items.
    Allowed states: 'Present', 'Missing', 'Needs Manual Verification'
    """
    checklist = []

    # 1. Title
    has_title = bool(analysis.get("title", "").strip())
    checklist.append({
        "key": "title",
        "label": "Workshop title",
        "state": "Present" if has_title else "Missing",
        "verified": False,
        "source": "Document header / Page 1" if has_title else "Not detected in extracted text"
    })

    # 2. Date
    has_date = bool(analysis.get("date", "").strip())
    checklist.append({
        "key": "date",
        "label": "Date",
        "state": "Present" if has_date else "Missing",
        "verified": False,
        "source": "Header, page 1" if has_date else "Date not detected"
    })

    # 3. Venue
    has_venue = bool(analysis.get("venue", "").strip())
    checklist.append({
        "key": "venue",
        "label": "Venue",
        "state": "Present" if has_venue else "Missing",
        "verified": False,
        "source": "Section 1" if has_venue else "Venue not specified"
    })

    # 4. Resource Person
    has_rp = bool(analysis.get("resourcePerson", "").strip())
    checklist.append({
        "key": "resource",
        "label": "Resource person",
        "state": "Present" if has_rp else "Missing",
        "verified": False,
        "source": "Speaker details section" if has_rp else "Resource person not mentioned"
    })

    # 5. Participants
    has_part = bool(analysis.get("participants", "").strip())
    checklist.append({
        "key": "participants",
        "label": "Number of participants",
        "state": "Present" if has_part else "Missing",
        "verified": False,
        "source": "Attendance summary" if has_part else "Participant count not found"
    })

    # 6. Objectives
    has_obj = bool(analysis.get("objectives", "").strip())
    checklist.append({
        "key": "objectives",
        "label": "Workshop objectives",
        "state": "Present" if has_obj else "Missing",
        "verified": False,
        "source": "Objectives section" if has_obj else "Objectives not stated"
    })

    # 7. Photographs / Evidence
    has_photos = analysis.get("has_photos", False)
    checklist.append({
        "key": "photos",
        "label": "Event photographs / supporting evidence",
        "state": "Present" if has_photos else "Needs Manual Verification",
        "verified": False,
        "source": "Embedded document image stream" if has_photos else "Visual confirmation needed by staff"
    })

    # 8. Authorized Signature
    has_sig = analysis.get("has_signature", False)
    checklist.append({
        "key": "signature",
        "label": "Authorized signature",
        "state": "Present" if has_sig else "Missing",
        "verified": False,
        "source": "Footer signature block" if has_sig else "No signature found near footer"
    })

    return checklist
