from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)  # Plain/hashed for demo; use bcrypt in prod
    role = Column(String, nullable=False)      # patient | doctor | receptionist | admin
    phone = Column(String, default="")

    doctor_profile = relationship("DoctorProfile", back_populates="user", uselist=False)

class DoctorProfile(Base):
    __tablename__ = "doctor_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    specialty = Column(String, nullable=False)
    location = Column(String, nullable=False)
    experience_years = Column(Integer, default=5)
    consultation_fee = Column(Float, default=500.0)
    availability_days = Column(String, default="Mon, Wed, Fri")
    available_slots = Column(String, default="09:30 AM,11:00 AM,02:30 PM,04:30 PM")
    bio = Column(Text, default="Experienced specialist committed to patient-centered care.")
    rating = Column(Float, default=4.8)
    status = Column(String, default="Approved")  # Approved | Pending

    user = relationship("User", back_populates="doctor_profile")

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    doctor_id = Column(Integer, ForeignKey("users.id"))
    appointment_date = Column(String, nullable=False)
    time_slot = Column(String, nullable=False)
    reason = Column(String, default="General Consultation")
    status = Column(String, default="Scheduled")  # Scheduled | Completed | Cancelled | Rescheduled
    consultation_notes = Column(Text, default="")

    patient = relationship("User", foreign_keys=[patient_id])
    doctor = relationship("User", foreign_keys=[doctor_id])

class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    doctor_id = Column(Integer, ForeignKey("users.id"))
    diagnosis = Column(String, nullable=False)
    medicine_name = Column(String, nullable=False)
    dosage = Column(String, nullable=False)
    duration = Column(String, nullable=False)
    instructions = Column(Text, default="Take after meals.")
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

class MedicalDocument(Base):
    __tablename__ = "medical_documents"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    doc_type = Column(String, nullable=False)  # Lab Report | Prescription | Scan | Discharge Summary
    file_path = Column(String, nullable=False)
    uploaded_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))