"""
Reasoning Chain for the AI Travel Agent.
Uses LangChain's LCEL (LangChain Expression Language) to build
a sequential reasoning chain that processes travel queries step-by-step.
"""

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from config import GITHUB_TOKEN, MODEL_NAME, GITHUB_MODELS_BASE_URL, MODEL_TEMPERATURE, MODEL_MAX_TOKENS
from agent.prompts import STEP_PROMPTS, REASONING_STEPS


def get_llm() -> ChatOpenAI:
    """Create and return a ChatOpenAI instance configured for GitHub AI Models."""
    return ChatOpenAI(
        model=MODEL_NAME,
        api_key=GITHUB_TOKEN,
        base_url=GITHUB_MODELS_BASE_URL,
        temperature=MODEL_TEMPERATURE,
        max_tokens=MODEL_MAX_TOKENS,
    )


def create_chain_step(prompt_template: str):
    """Create a single reasoning chain step using LCEL."""
    llm = get_llm()
    prompt = ChatPromptTemplate.from_template(prompt_template)
    chain = prompt | llm | StrOutputParser()
    return chain


async def run_reasoning_chain(query: str) -> dict:
    """
    Execute the full 7-step reasoning chain sequentially.
    Each step builds upon the outputs of all previous steps.
    
    Args:
        query: The user's natural language travel request.
        
    Returns:
        Dictionary containing all reasoning steps and the final itinerary.
    """
    results = {}
    reasoning_steps = []

    # Context accumulator - maps variable names to their values
    context = {"query": query}

    # Variable name mapping for each step's output
    output_keys = [
        "destination_analysis",
        "budget_evaluation",
        "duration_planning",
        "hotel_recommendation",
        "transportation_planning",
        "activity_suggestion",
        "final_itinerary",
    ]

    for i, (prompt_template, step_name, output_key) in enumerate(
        zip(STEP_PROMPTS, REASONING_STEPS, output_keys)
    ):
        # Create chain for this step
        chain = create_chain_step(prompt_template)

        # Run the chain with accumulated context
        result = await chain.ainvoke(context)

        # Store the result
        context[output_key] = result
        reasoning_steps.append({
            "step_number": i + 1,
            "step_name": step_name,
            "reasoning": result,
        })

    return {
        "reasoning_steps": reasoning_steps,
        "final_itinerary": context["final_itinerary"],
    }
