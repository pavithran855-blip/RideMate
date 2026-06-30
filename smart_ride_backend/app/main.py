from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.models import Driver, Ride, User  # noqa: F401 — register models
from app.routes.driver_routes import router as driver_router
from app.routes.ride_routes import router as ride_router
from app.routes.user_routes import router as user_router
from app.seed import seed_drivers


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_drivers(db)
    finally:
        db.close()
    yield


app = FastAPI(title="RideMate API", version="1.0.0", lifespan=lifespan)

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

app.include_router(user_router)
app.include_router(driver_router)
app.include_router(ride_router)


@app.get("/")
def home():
    return {
        "message": "RideMate Backend is running",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
