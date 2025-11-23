from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from .state import AgentState
from .nodes import writer_node, red_team_node, judge_node

# Define the Human Node (Placeholder for the interrupt)
def human_node(state: AgentState) -> AgentState:
    """Waits for human approval."""
    return {"status": "done"}

# Define the routing logic
def route_after_judge(state: AgentState):
    score = state.get("score", 0)
    revision_count = state.get("revision_count", 0)
    
    if score >= 80 or revision_count > 3:
        return "human_node"
    else:
        return "writer_node"

# Build the Graph
workflow = StateGraph(AgentState)

workflow.add_node("writer_node", writer_node)
workflow.add_node("red_team_node", red_team_node)
workflow.add_node("judge_node", judge_node)
workflow.add_node("human_node", human_node)

workflow.set_entry_point("writer_node")

workflow.add_edge("writer_node", "red_team_node")
workflow.add_edge("red_team_node", "judge_node")

workflow.add_conditional_edges(
    "judge_node",
    route_after_judge,
    {
        "writer_node": "writer_node",
        "human_node": "human_node"
    }
)

workflow.add_edge("human_node", END)

# Setup Persistence
memory = MemorySaver()

# Compile the graph with interrupt before human_node
graph = workflow.compile(
    checkpointer=memory,
    interrupt_before=["human_node"]
)
