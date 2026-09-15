from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.database import Base, engine
from models import (
    Complaint,
    ComplaintAttachment,
    ComplaintStatusHistory,
    ComplaintAssignment,
    Department,
    Substation,
)


from routers import auth
from routers import citizens
from routers.service_requests import router as service_requests_router
from routers.complaints import router as complaints_router
from routers.departments import router as departments_router
from routers.complaint_assignments import router as complaint_assignments_router
from routers.complaint_status import router as complaint_status_router
from routers.complaint_uploads import router as complaint_uploads_router
from routers.water_zones import router as water_zones_router
from routers.water_schedules import router as water_schedules_router
from routers.water_tanks import router as water_tanks_router
from routers.water_leak_reports import router as water_leak_reports_router
from routers.water_consumption import router as water_consumption_router
from routers.substations import router as substations_router
from routers.transformers import router as transformers_router
from routers.power_outages import router as power_outages_router
from routers.electricity_usage import router as electricity_usage_router
from routers.transformer_maintenance import router as transformer_maintenance_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart City Management API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(citizens.router)
app.include_router(service_requests_router)

app.include_router(departments_router)
app.include_router(complaint_assignments_router)
app.include_router(complaint_status_router)
app.include_router(complaint_uploads_router)
app.include_router(complaints_router)
app.include_router(water_zones_router)
app.include_router(water_schedules_router)
app.include_router(water_tanks_router)
app.include_router(water_leak_reports_router)
app.include_router(water_consumption_router)
app.include_router(substations_router)
app.include_router(transformers_router)
app.include_router(power_outages_router)
app.include_router(electricity_usage_router)
app.include_router(transformer_maintenance_router)

@app.get("/")
def root():
    return {"message": "Smart City Management API is running"}