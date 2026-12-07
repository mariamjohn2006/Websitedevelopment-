import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional

import models
import schemas
from database import get_db

router = APIRouter(prefix="/api", tags=["MediVault API"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ---------------- AUTHENTICATION ----------------
@router.post("/login")
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.email == payload.email,
        models.User.password == payload.password,
        models.User.role == payload.role
    ).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials or incorrect role selected.")
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "phone": user.phone
    }
@router.post("/register")
def register_patient(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email is already registered.")

    new_patient = models.User(
        name=payload.name,
        email=payload.email,
        password=payload.password,
        role="patient",
        phone=payload.phone or ""
    )
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return {
        "id": new_patient.id,
        "name": new_patient.name,
        "email": new_patient.email,
        "role": new_patient.role,
        "phone": new_patient.phone
    }

# ---------------- DOCTOR DISCOVERY & PROFILES ----------------
@router.get("/doctors")
def get_doctors(
    specialty: Optional[str] = None,
    location: Optional[str] = None,
    availability: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.DoctorProfile).join(models.User).filter(models.DoctorProfile.status == "Approved")
    if specialty:
        query = query.filter(models.DoctorProfile.specialty.ilike(f"%{specialty}%"))
    if location:
        query = query.filter(models.DoctorProfile.location.ilike(f"%{location}%"))
    if availability:
        query = query.filter(models.DoctorProfile.availability_days.ilike(f"%{availability}%"))

    profiles = query.all()
    return [
        {
            "doctor_id": p.user.id,
            "profile_id": p.id,
            "name": p.user.name,
            "email": p.user.email,
            "phone": p.user.phone,
            "specialty": p.specialty,
            "location": p.location,
            "experience_years": p.experience_years,
            "consultation_fee": p.consultation_fee,
            "availability_days": p.availability_days,
            "available_slots": p.available_slots.split(","),
            "bio": p.bio,
            "rating": p.rating
        }
        for p in profiles
    ]

# ---------------- APPOINTMENTS ----------------
@router.post("/appointments")
def book_appointment(payload: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == payload.doctor_id,
        models.Appointment.appointment_date == payload.appointment_date,
        models.Appointment.time_slot == payload.time_slot,
        models.Appointment.status != "Cancelled"
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="This time slot is already booked for the selected date.")

    appt = models.Appointment(**payload.model_dump())
    db.add(appt)
    db.commit()
    db.refresh(appt)
    return {"message": "Appointment confirmed", "appointment_id": appt.id}

@router.get("/appointments")
def list_appointments(
    patient_id: Optional[int] = None,
    doctor_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Appointment)
    if patient_id:
        query = query.filter(models.Appointment.patient_id == patient_id)
    if doctor_id:
        query = query.filter(models.Appointment.doctor_id == doctor_id)

    appts = query.order_by(models.Appointment.id.desc()).all()
    results = []
    for a in appts:
        patient = db.query(models.User).filter(models.User.id == a.patient_id).first()
        doctor = db.query(models.User).filter(models.User.id == a.doctor_id).first()
        results.append({
            "id": a.id,
            "patient_id": a.patient_id,
            "patient_name": patient.name if patient else "Unknown",
            "doctor_id": a.doctor_id,
            "doctor_name": doctor.name if doctor else "Unknown",
            "appointment_date": a.appointment_date,
            "time_slot": a.time_slot,
            "reason": a.reason,
            "status": a.status,
            "consultation_notes": a.consultation_notes
        })
    return results

@router.put("/appointments/{appointment_id}")
def update_appointment(appointment_id: int, payload: schemas.AppointmentUpdate, db: Session = Depends(get_db)):
    appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if payload.appointment_date:
        appt.appointment_date = payload.appointment_date
    if payload.time_slot:
        appt.time_slot = payload.time_slot
    if payload.status:
        appt.status = payload.status
    if payload.consultation_notes is not None:
        appt.consultation_notes = payload.consultation_notes

    db.commit()
    return {"message": "Appointment updated successfully"}

# ---------------- PRESCRIPTIONS & TIMELINE ----------------
@router.post("/prescriptions")
def create_prescription(payload: schemas.PrescriptionCreate, db: Session = Depends(get_db)):
    rx = models.Prescription(**payload.model_dump())
    db.add(rx)
    if payload.appointment_id:
        appt = db.query(models.Appointment).filter(models.Appointment.id == payload.appointment_id).first()
        if appt:
            appt.status = "Completed"
    db.commit()
    db.refresh(rx)
    return {"message": "Prescription issued", "id": rx.id}

@router.get("/prescriptions")
def get_prescriptions(patient_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Prescription)
    if patient_id:
        query = query.filter(models.Prescription.patient_id == patient_id)
    rxs = query.order_by(models.Prescription.id.desc()).all()
    results = []
    for r in rxs:
        doc = db.query(models.User).filter(models.User.id == r.doctor_id).first()
        results.append({
            "id": r.id,
            "appointment_id": r.appointment_id,
            "patient_id": r.patient_id,
            "doctor_name": doc.name if doc else "Doctor",
            "diagnosis": r.diagnosis,
            "medicine_name": r.medicine_name,
            "dosage": r.dosage,
            "duration": r.duration,
            "instructions": r.instructions,
            "created_at": r.created_at
        })
    return results

@router.get("/timeline/{patient_id}")
def get_health_timeline(patient_id: int, db: Session = Depends(get_db)):
    timeline = []

    appts = db.query(models.Appointment).filter(models.Appointment.patient_id == patient_id).all()
    for a in appts:
        doc = db.query(models.User).filter(models.User.id == a.doctor_id).first()
        timeline.append({
            "date": a.appointment_date,
            "type": "Visit",
            "title": f"Consultation with {doc.name if doc else 'Doctor'}",
            "details": f"Reason: {a.reason} | Status: {a.status} | Notes: {a.consultation_notes or 'Pending visit notes'}"
        })

    rxs = db.query(models.Prescription).filter(models.Prescription.patient_id == patient_id).all()
    for r in rxs:
        timeline.append({
            "date": r.created_at,
            "type": "Prescription",
            "title": f"Prescription: {r.diagnosis}",
            "details": f"{r.medicine_name} ({r.dosage}) for {r.duration} — {r.instructions}"
        })

    docs = db.query(models.MedicalDocument).filter(models.MedicalDocument.patient_id == patient_id).all()
    for d in docs:
        timeline.append({
            "date": d.uploaded_at,
            "type": "Document",
            "title": f"{d.doc_type}: {d.title}",
            "details": f"Stored in Medical Vault (File ID #{d.id})",
            "doc_id": d.id
        })

    timeline.sort(key=lambda x: x["date"], reverse=True)
    return timeline

# ---------------- DOCUMENTS VAULT ----------------
@router.post("/documents/upload")
def upload_document(
    patient_id: int = Form(...),
    title: str = Form(...),
    doc_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    allowed_ext = {".pdf", ".png", ".jpg", ".jpeg", ".txt"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_ext:
        raise HTTPException(status_code=400, detail="Unsupported file format. Allowed: PDF, PNG, JPG, TXT")

    safe_name = f"patient_{patient_id}_{int(os.urandom(3).hex(), 16)}{ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    doc = models.MedicalDocument(
        patient_id=patient_id,
        title=title,
        doc_type=doc_type,
        file_path=file_path
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return {"message": "Document uploaded successfully", "id": doc.id}

@router.get("/documents")
def list_documents(
    patient_id: Optional[int] = None,
    doc_type: Optional[str] = None,
    date_filter: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.MedicalDocument)
    if patient_id:
        query = query.filter(models.MedicalDocument.patient_id == patient_id)
    if doc_type:
        query = query.filter(models.MedicalDocument.doc_type == doc_type)
    if date_filter:
        query = query.filter(models.MedicalDocument.uploaded_at == date_filter)

    return query.order_by(models.MedicalDocument.id.desc()).all()

@router.get("/documents/download/{doc_id}")
def download_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(models.MedicalDocument).filter(models.MedicalDocument.id == doc_id).first()
    if not doc or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Document file not found")
    return FileResponse(path=doc.file_path, filename=os.path.basename(doc.file_path))

# ---------------- ADMIN MANAGEMENT ----------------
@router.get("/admin/users")
def get_all_users(role: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    users = query.all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "phone": u.phone,
            "specialty": u.doctor_profile.specialty if u.doctor_profile else "-"
        }
        for u in users
    ]

@router.post("/admin/users")
def create_user_by_admin(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = models.User(
        name=payload.name,
        email=payload.email,
        password=payload.password,
        role=payload.role,
        phone=payload.phone
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    if payload.role == "doctor":
        profile = models.DoctorProfile(
            user_id=new_user.id,
            specialty=payload.specialty,
            location=payload.location,
            experience_years=payload.experience_years,
            consultation_fee=payload.consultation_fee,
            availability_days=payload.availability_days,
            bio=payload.bio
        )
        db.add(profile)
        db.commit()

    return {"message": f"{payload.role.capitalize()} account created", "id": new_user.id}

@router.delete("/admin/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.doctor_profile:
        db.delete(user.doctor_profile)
    db.delete(user)
    db.commit()
    return {"message": "User removed"}