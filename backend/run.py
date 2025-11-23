import asyncio
from app.graph import graph
from app.state import AgentState

async def main():
    print("Starting RFP Red Team Agent...")
    
    initial_state = {
        "input_rfp": "We need a cloud-based CRM system with AI capabilities for a sales team of 50 people. Budget is $50k/year.",
        "revision_count": 0,
        "critique_history": [],
        "current_draft": "",
        "score": 0,
        "status": "working"
    }
    
    thread = {"configurable": {"thread_id": "1"}}
    
    # Run until interrupt
    async for event in graph.astream(initial_state, thread, stream_mode="values"):
        print(f"\n--- State Update ---")
        print(f"Node: {event.get('status', 'unknown')}")
        if 'current_draft' in event:
            print(f"Draft Length: {len(event['current_draft'])}")
        if 'score' in event:
            print(f"Score: {event['score']}")
            
    print("\nGraph paused. Waiting for human approval...")
    
    # Simulate Human Approval (Resume)
    # In a real app, this would happen via a separate API call
    # graph.invoke(None, thread) # This would resume from the interrupt

if __name__ == "__main__":
    asyncio.run(main())
