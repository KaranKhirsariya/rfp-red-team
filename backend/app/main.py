from fastapi import FastAPI, HTTPException, BackgroundTasks, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import uuid
from .graph import graph
from .state import AgentState
from .utils import parse_file

app = FastAPI(title="RFP Red Team Agent API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StartRequest(BaseModel):
    rfp_text: str

class ResumeRequest(BaseModel):
    approved: bool = True

async def run_graph_background(thread_id: str, rfp_text: str):
    """Runs the graph in the background until it hits an interrupt or finishes."""
    initial_state = {
        "input_rfp": rfp_text,
        "revision_count": 0,
        "critique_history": [],
        "current_draft": "",
        "score": 0,
        "status": "working"
    }
    thread = {"configurable": {"thread_id": thread_id}}
    
    # Use ainvoke to run async
    await graph.ainvoke(initial_state, thread)

async def resume_graph_background(thread_id: str):
    """Resumes the graph execution from the interrupt."""
    thread = {"configurable": {"thread_id": thread_id}}
    # Resume by invoking with None (or specific input if needed)
    await graph.ainvoke(None, thread)

@app.post("/start")
async def start_agent(
    background_tasks: BackgroundTasks,
    rfp_text: str = Form(...),
    files: List[UploadFile] = File(None)
):
    combined_text = rfp_text
    
    if files:
        for file in files:
            file_text = await parse_file(file)
            combined_text += file_text
            
    thread_id = str(uuid.uuid4())
    background_tasks.add_task(run_graph_background, thread_id, combined_text)
    return {"thread_id": thread_id, "message": "Agent started"}

@app.get("/state/{thread_id}")
async def get_state(thread_id: str):
    thread = {"configurable": {"thread_id": thread_id}}
    try:
        # Get the current state snapshot
        state_snapshot = graph.get_state(thread)
        if not state_snapshot.values:
             return {"status": "not_started"}
             
        return state_snapshot.values
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.post("/resume/{thread_id}")
async def resume_agent(thread_id: str, request: ResumeRequest, background_tasks: BackgroundTasks):
    if not request.approved:
        return {"message": "Approval denied. Workflow stopped."}
        
    background_tasks.add_task(resume_graph_background, thread_id)
    return {"message": "Agent resumed for final approval"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}
