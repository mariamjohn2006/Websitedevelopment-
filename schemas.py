from pydantic import BaseModel
from typing import Optional

class LoginRequest(BaseModel):
    email: str
    password: str
    role: str

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str
    phone: Optional[str] = ""
    # Optional fields if registering a doctor
    specialty: Optional[str] = "General Physician"
    location: Optional[str] = "Kochi"
    experience_years: Optional[int] = 5
    consultation_fee: Optional[float] = 500.0
    availability_days: Optional[str] = "Mon - Fri"
    bio: Optional[str] = "Dedicated healthcare practitioner."

class AppointmentCreate(BaseModel):
    patient_id: int
    doctor_id: int
    appointment_date: str
    time_slot: str
    reason: str

class AppointmentUpdate(BaseModel):
    appointment_date: Optional[str] = None
    time_slot: Optional[str] = None
    status: Optional[str] = None
    consultation_notes: Optional[str] = None

class PrescriptionCreate(BaseModel):
    appointment_id: Optional[int] = None
    patient_id: int
    doctor_id: int
    diagnosis: str
    medicine_name: str
    dosage: str
    duration: str
    instructions: str