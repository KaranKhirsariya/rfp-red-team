from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage
from .state import AgentState
from .prompts import WRITER_PROMPT, RED_TEAM_PROMPT, JUDGE_PROMPT
import os
from dotenv import load_dotenv

load_dotenv()

def get_llm():
    provider = os.getenv("LLM_PROVIDER", "openai").lower()
    model = os.getenv("LLM_MODEL")
    
    if provider == "google":
        return ChatGoogleGenerativeAI(model=model or "gemini-flash-latest", temperature=0.7)
    else:
        return ChatOpenAI(model=model or "gpt-5.1-2025-11-13", temperature=0.7)

llm = get_llm()

def writer_node(state: AgentState) -> AgentState:
    """Generates or refines the proposal draft."""
    messages = [SystemMessage(content=WRITER_PROMPT)]
    
    user_content = f"RFP Requirement:\n{state['input_rfp']}"
    if state.get('critique_history'):
        latest_critique = state['critique_history'][-1]
        user_content += f"\n\nLatest Critique to Address:\n{latest_critique}"
        if state.get('current_draft'):
             user_content += f"\n\nCurrent Draft:\n{state['current_draft']}"

    messages.append(HumanMessage(content=user_content))
    
    response = llm.invoke(messages)
    
    return {
        "current_draft": response.content,
        "revision_count": state.get("revision_count", 0) + 1,
        "status": "working"
    }

def red_team_node(state: AgentState) -> AgentState:
    """Critiques the current draft."""
    messages = [
        SystemMessage(content=RED_TEAM_PROMPT),
        HumanMessage(content=f"RFP Requirement:\n{state['input_rfp']}\n\nCurrent Draft:\n{state['current_draft']}")
    ]
    
    response = llm.invoke(messages)
    
    critique_history = state.get("critique_history", [])
    critique_history.append(response.content)
    
    return {
        "critique_history": critique_history,
        "status": "working"
    }

def judge_node(state: AgentState) -> AgentState:
    """Scores the draft based on critique."""
    latest_critique = state['critique_history'][-1]
    
    messages = [
        SystemMessage(content=JUDGE_PROMPT),
        HumanMessage(content=f"Critique:\n{latest_critique}\n\nRate the severity of this critique and the quality of the draft (implied) on a scale of 0-100.")
    ]
    
    response = llm.invoke(messages)
    
    try:
        # Simple heuristic to extract number if LLM is chatty
        # Convert to string first in case response.content is an object
        content = str(response.content).strip()
        import re
        match = re.search(r'\d+', content)
        if match:
            score = int(match.group())
        else:
            score = 0
    except (ValueError, AttributeError):
        score = 0
        
    return {
        "score": score,
        "status": "working" 
    }
