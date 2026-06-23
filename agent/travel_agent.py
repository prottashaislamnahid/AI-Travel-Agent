"""
AI Travel Agent - Main agent class that orchestrates the reasoning chain
to generate comprehensive travel plans from natural language queries.
"""

from models.schemas import TravelQuery, TravelPlan, ReasoningStep
from agent.chains import run_reasoning_chain


class TravelAgent:
    """
    AI Travel Agent that uses reasoning-chain prompting to plan trips.
    
    The agent processes travel queries through a 7-step reasoning chain:
    1. Destination Analysis
    2. Budget Evaluation
    3. Travel Duration Planning
    4. Hotel Recommendation
    5. Transportation Planning
    6. Activity Suggestion
    7. Final Itinerary Generation
    """

    def __init__(self):
        self.name = "AI Travel Agent"
        self.version = "1.0.0"

    async def plan_trip(self, travel_query: TravelQuery) -> TravelPlan:
        """
        Generate a complete travel plan using reasoning-chain prompting.
        
        Args:
            travel_query: The user's travel query with optional preferences.
            
        Returns:
            TravelPlan with all reasoning steps and final itinerary.
        """
        # Build the query string with any additional preferences
        query = travel_query.query
        if travel_query.budget_preference:
            query += f" (Budget preference: {travel_query.budget_preference})"
        if travel_query.num_travelers:
            query += f" (Number of travelers: {travel_query.num_travelers})"

        # Run the reasoning chain
        result = await run_reasoning_chain(query)

        # Build the response
        reasoning_steps = [
            ReasoningStep(
                step_number=step["step_number"],
                step_name=step["step_name"],
                reasoning=step["reasoning"],
            )
            for step in result["reasoning_steps"]
        ]

        travel_plan = TravelPlan(
            query=travel_query.query,
            reasoning_steps=reasoning_steps,
            final_itinerary=result["final_itinerary"],
        )

        return travel_plan
