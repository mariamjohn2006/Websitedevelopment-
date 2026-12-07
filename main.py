import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, SessionLocal
import models
from router import router

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MediVault Digital Health Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

def seed_initial_data():
    db = SessionLocal()
    if db.query(models.User).count() > 0:
        db.close()
        return

    # 1. Seed Users across all 4 roles
    patient = models.User(name="Ananya Nair", email="patient@medivault.com", password="123", role="patient", phone="+91 98470 11111")
    doc1 = models.User(name="Dr. Arjun Menon", email="doctor@medivault.com", password="123", role="doctor", phone="+91 98470 22222")
    doc2 = models.User(name="Dr. Meera Krishnan", email="meera@medivault.com", password="123", role="doctor", phone="+91 98470 33333")
    doc3 = models.User(name="Dr. Rahul Varma", email="rahul@medivault.com", password="123", role="doctor", phone="+91 98470 44444")
    receptionist = models.User(name="Sneha Thomas", email="reception@medivault.com", password="123", role="receptionist", phone="+91 98470 55555")
    admin = models.User(name="System Admin", email="admin@medivault.com", password="123", role="admin", phone="+91 98470 66666")

    db.add_all([patient, doc1, doc2, doc3, receptionist, admin])
    db.commit()

    # 2. Seed Doctor Profiles
    profiles = [
        models.DoctorProfile(
            user_id=doc1.id, specialty="Cardiologist", location="Kochi", experience_years=12,
            consultation_fee=700, availability_days="Mon, Wed, Fri",
            available_slots="09:30 AM,11:00 AM,02:30 PM,04:30 PM",
            bio="Senior Interventional Cardiologist specializing in preventive heart care and echocardiography.", rating=4.9
        ),
        models.DoctorProfile(
            user_id=doc2.id, specialty="Dermatologist", location="Trivandrum", experience_years=8,
            consultation_fee=500, availability_days="Tue, Thu, Sat",
            available_slots="10:00 AM,12:00 PM,03:00 PM",
            bio="Clinical & Cosmetic Dermatologist focusing on chronic skin allergies and laser therapy.", rating=4.8
        ),
        models.DoctorProfile(
            user_id=doc3.id, specialty="General Physician", location="Kozhikode", experience_years=10,
            consultation_fee=400, availability_days="Mon, Tue, Wed, Thu, Fri",
            available_slots="09:00 AM,10:30 AM,01:30 PM,05:00 PM",
            bio="Internal medicine specialist managing metabolic disorders, hypertension, and routine checkups.", rating=4.7
        ),
    ]
    db.add_all(profiles)
    db.commit()

    # 3. Seed Sample Appointment, Prescription, and Sample Report File
    appt = models.Appointment(
        patient_id=patient.id, doctor_id=doc1.id, appointment_date="2026-12-10",
        time_slot="11:00 AM", reason="Routine Cardiac Screening & ECG",
        status="Completed", consultation_notes="BP 118/78 mmHg. Normal sinus rhythm. Advised regular cardio."
    )
    db.add(appt)
    db.commit()

    rx = models.Prescription(
        appointment_id=appt.id, patient_id=patient.id, doctor_id=doc1.id,
        diagnosis="Mild Vitamin D Deficiency & Routine Wellness",
        medicine_name="Cholecalciferol 60K IU", dosage="1 Capsule", duration="8 Weeks (Once weekly)",
        instructions="Take after Sunday breakfast with warm milk or water."
    )
    db.add(rx)

    os.makedirs("uploads", exist_ok=True)
    sample_file_path = os.path.join("uploads", "sample_cbc_report.txt")
    with open(sample_file_path, "w") as f:
        f.write("MEDIVAULT DIAGNOSTICS - LAB REPORT\nPatient: Ananya Nair\nTest: Complete Blood Count (CBC)\nHemoglobin: 13.8 g/dL (Normal)\nWBC: 6,800 /mcL (Normal)\n")

    doc_record = models.MedicalDocument(
        patient_id=patient.id, title="Complete Blood Count (CBC)",
        doc_type="Lab Report", file_path=sample_file_path
    )
    db.add(doc_record)
    db.commit()
    db.close()

seed_initial_data()