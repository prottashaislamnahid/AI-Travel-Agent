from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TravelQuery(BaseModel):
    """Input schema for travel planning requests."""
    query: str = Field(..., description="Natural language travel query from the user")
    budget_preference: Optional[str] = Field(
        None, description="Budget preference: low, medium, high, luxury"
    )
    num_travelers: Optional[int] = Field(
        None, description="Number of travelers"
    )


class ReasoningStep(BaseModel):
    """A single reasoning step in the chain."""
    step_number: int = Field(..., description="Step number in the reasoning chain")
    step_name: str = Field(..., description="Name of the reasoning step")
    reasoning: str = Field(..., description="The AI's reasoning output for this step")


class TravelPlan(BaseModel):
    """Complete travel plan response with reasoning chain."""
    query: str = Field(..., description="Original user query")
    reasoning_steps: list[ReasoningStep] = Field(
        default_factory=list, description="All reasoning steps taken"
    )
    final_itinerary: str = Field(..., description="The final day-wise itinerary")
    created_at: str = Field(
        default_factory=lambda: datetime.now().isoformat(),
        description="Timestamp of plan creation"
    )


class HealthResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    service: str = "AI Travel Agent"
    version: str = "1.0.0"
