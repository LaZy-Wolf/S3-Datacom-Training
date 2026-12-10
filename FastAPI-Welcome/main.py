from fastapi import FastAPI

app = FastAPI(
    title="My FastAPI Application",
    description="This is a sample FastAPI application.",
    version="1.0.0"
)


@app.get("/test")
def home():
    return {"message": "Welcome to my FastAPI application!"}


@app.get("/addition")
def add(x: int, y: int):
    addition = int(x) + int(y)
    return {f"The sum x, y is={addition}"}
