"""
PlanPilot — AI Travel Agent
FastAPI Backend

A travel planning API that uses LangChain with GitHub AI Models
and reasoning-chain prompting to generate comprehensive travel plans.
"""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from models.schemas import TravelQuery, TravelPlan, HealthResponse
from agent.travel_agent import TravelAgent
from config import GITHUB_TOKEN

# ── Initialize FastAPI app ────────────────────
app = FastAPI(
    title="PlanPilot — AI Travel Agent",
    description="AI-powered travel planning with 7-step reasoning-chain prompting using LangChain & GitHub AI Models",
    version="1.0.0",
)

# ── Static files (frontend SPA) ───────────────
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# ── CORS ──────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Travel Agent ──────────────────────────────
travel_agent = TravelAgent()


# ── Routes ────────────────────────────────────
@app.get("/")
async def serve_index():
    """Serve the SPA frontend."""
    return FileResponse("static/index.html")


@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse()


@app.post("/api/plan", response_model=TravelPlan)
async def create_travel_plan(query: TravelQuery):
    """
    Generate a complete travel plan using reasoning-chain prompting.

    The AI agent processes the query through 7 reasoning steps:
    1. Destination Analysis
    2. Budget Evaluation
    3. Travel Duration Planning
    4. Hotel Recommendation
    5. Transportation Planning
    6. Activity Suggestion
    7. Final Itinerary Generation
    """
    if not GITHUB_TOKEN or GITHUB_TOKEN == "your_github_token_here":
        raise HTTPException(
            status_code=500,
            detail="GitHub Token not configured. Please set GITHUB_TOKEN in your environment variables.",
        )

    try:
        plan = await travel_agent.plan_trip(query)
        return plan
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating travel plan: {str(e)}",
        )


# ── Entry point ───────────────────────────────
if __name__ == "__main__":
    import uvicorn

    # Railway (and most PaaS platforms) inject PORT as an env variable.
    # Falls back to 8555 for local development.
    port = int(os.environ.get("PORT", 8555))

    uvicorn.run(
        "main:app",
        host="0.0.0.0",   # Must be 0.0.0.0 for Railway — not 127.0.0.1
        port=port,
        reload=False,      # Disable reload in production
    )
