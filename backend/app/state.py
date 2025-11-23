from typing import TypedDict, List, Optional

class AgentState(TypedDict):
    input_rfp: str              # The raw requirement text
    current_draft: str          # The evolving proposal
    critique_history: List[str] # Log of all critiques
    score: int                  # Current quality score
    revision_count: int         # Safety counter (0-3)
    status: str                 # "working", "waiting_for_human", "done"
