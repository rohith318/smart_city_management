from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from routers import auth
from routers import citizens
from routers.service_requests import router as service_requests_router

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


@app.get("/")
def root():
    return {"message": "Smart City Management API is running"}