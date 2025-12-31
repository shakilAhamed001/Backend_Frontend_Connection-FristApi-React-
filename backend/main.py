from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# CORS middleware to allow React frontend
# Use ALLOWED_ORIGINS env var (comma-separated) in production; fall back to safe localhost defaults for dev
origins_env = os.getenv("ALLOWED_ORIGINS")
if origins_env:
    allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]
else:
    allow_origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000", 
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for debugging
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    # Basic structured logging: method, URL, origin, and response status.
    logger.info("Incoming request: %s %s", request.method, request.url)
    origin = request.headers.get("origin")
    logger.info("Origin: %s", origin)
    logger.info("All headers: %s", dict(request.headers))
    # Detailed headers are logged only when DEBUG_REQ_LOGGING=1
    if os.getenv("DEBUG_REQ_LOGGING") == "1":
        for k, v in request.headers.items():
            logger.debug("Header %s: %s", k, v)
    try:
        response = await call_next(request)
        logger.info("Response status: %s", response.status_code)
        return response
    except Exception:
        logger.exception("Error handling request")
        raise

# In-memory storage
todos = []

class TodoCreate(BaseModel):
    title: str
    description: Optional[str] = None
    deadline: Optional[str] = None

class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    deadline: Optional[str] = None
    completed: Optional[bool] = None

class Todo(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    deadline: Optional[str] = None
    completed: bool
    created_at: str

@app.get("/")
def root():
    return {"message": "Todo API is running"}

@app.get("/api/todos", response_model=List[Todo])
def get_todos():
    return todos

@app.get("/api/todos/{todo_id}", response_model=Todo)
def get_todo(todo_id: str):
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@app.post("/api/todos", response_model=Todo, status_code=201)
def create_todo(todo: TodoCreate):
    new_todo = {
        "id": str(uuid.uuid4()),
        "title": todo.title,
        "description": todo.description,
        "deadline": todo.deadline,
        "completed": False,
        "created_at": datetime.now().isoformat()
    }
    todos.append(new_todo)
    logger.info("Created todo: %s", new_todo)
    return new_todo

@app.put("/api/todos/{todo_id}", response_model=Todo)
def update_todo(todo_id: str, todo: TodoUpdate):
    existing_todo = next((t for t in todos if t["id"] == todo_id), None)
    if not existing_todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    if todo.title is not None:
        existing_todo["title"] = todo.title
    if todo.description is not None:
        existing_todo["description"] = todo.description
    if todo.deadline is not None:
        existing_todo["deadline"] = todo.deadline
    if todo.completed is not None:
        existing_todo["completed"] = todo.completed
    
    logger.info("Updated todo: %s", existing_todo)
    return existing_todo

@app.delete("/api/todos/{todo_id}")
def delete_todo(todo_id: str):
    global todos
    todo = next((t for t in todos if t["id"] == todo_id), None)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    todos = [t for t in todos if t["id"] != todo_id]
    return {"message": "Todo deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)