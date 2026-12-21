import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.demo import seed_demo_account_if_missing
from app.routers import accounts, auth, bills, goals, insights, transactions


@asynccontextmanager
async def lifespan(application: FastAPI):
    Base.metadata.create_all(bind=engine)
    try:
        seed_demo_account_if_missing()
    except Exception:
        logging.getLogger("kosh.demo").exception("Demo account seeding failed; the API starts without it")
    yield


app = FastAPI(title="Personal Finance Management System", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for module in (auth, accounts, transactions, bills, goals, insights):
    app.include_router(module.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
