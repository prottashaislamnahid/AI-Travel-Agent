"""
Prompt templates for the AI Travel Agent reasoning chain.
Each prompt represents one step in the reasoning chain,
building upon the context from previous steps.
"""

# Step 1: Destination Analysis
DESTINATION_ANALYSIS_PROMPT = """You are an expert travel analyst. Analyze the following travel request and extract key destination information.

**User Travel Request:** {query}

Perform a thorough destination analysis:
1. Identify the exact destination(s) mentioned
2. Key attractions and highlights of the destination
3. Best time to visit and current season considerations
4. Cultural tips and important things to know
5. Safety considerations

Provide your analysis in a clear, structured format. Be specific and informative."""


# Step 2: Budget Evaluation
BUDGET_EVALUATION_PROMPT = """You are an expert travel budget planner. Based on the travel request and destination analysis, evaluate the budget requirements.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

Perform a detailed budget evaluation:
1. Identify the budget tier (low-budget, mid-range, or luxury) from the user's request
2. Estimate daily budget per person in local currency and USD
3. Break down expected costs:
   - Accommodation (per night)
   - Food (per day)
   - Transportation (local)
   - Activities and entrance fees
   - Miscellaneous expenses
4. Total estimated trip cost per person
5. Money-saving tips specific to this destination

Provide realistic cost estimates based on current market rates."""


# Step 3: Travel Duration Planning
DURATION_PLANNING_PROMPT = """You are an expert travel itinerary planner. Plan the optimal use of travel duration based on the request and previous analysis.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

**Budget Evaluation:**
{budget_evaluation}

Plan the travel duration:
1. Identify the number of travel days from the request
2. Suggest optimal day-wise time allocation
3. Consider travel time to/from destination
4. Balance between sightseeing, relaxation, and activities
5. Account for any seasonal or timing considerations

Provide a high-level day allocation plan."""


# Step 4: Hotel Recommendation
HOTEL_RECOMMENDATION_PROMPT = """You are an expert hotel and accommodation advisor. Recommend suitable accommodations based on all previous analysis.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

**Budget Evaluation:**
{budget_evaluation}

**Duration Planning:**
{duration_planning}

Recommend accommodations:
1. Suggest 3 specific hotel/accommodation options matching the budget
2. For each option provide:
   - Name and type (hotel, hostel, resort, guesthouse, etc.)
   - Approximate price per night
   - Location advantages
   - Key amenities
   - Why it's suitable for this trip
3. Provide your top recommendation with reasoning
4. Booking tips and best practices

Focus on real, well-known accommodations at the destination."""


# Step 5: Transportation Planning
TRANSPORTATION_PROMPT = """You are an expert transportation planner. Plan all transportation needs for this trip.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

**Budget Evaluation:**
{budget_evaluation}

**Duration Planning:**
{duration_planning}

**Hotel Recommendation:**
{hotel_recommendation}

Plan transportation:
1. How to reach the destination (flights, trains, buses, etc.)
   - Specific routes and options
   - Approximate costs for each option
   - Recommended option based on budget
2. Local transportation at the destination
   - Available options (taxi, bus, rental, rickshaw, etc.)
   - Estimated daily local transport cost
   - Tips for getting around
3. Return journey planning
4. Total transportation budget estimate

Provide practical, budget-appropriate transportation solutions."""


# Step 6: Activity Suggestion
ACTIVITY_SUGGESTION_PROMPT = """You are an expert travel activity curator. Suggest the best activities and experiences for this trip.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

**Budget Evaluation:**
{budget_evaluation}

**Duration Planning:**
{duration_planning}

**Hotel Recommendation:**
{hotel_recommendation}

**Transportation Planning:**
{transportation_planning}

Suggest activities and experiences:
1. Must-do activities at the destination (with estimated costs)
2. Hidden gems and local experiences
3. Activities matching the travel group type (friends, family, couple, solo)
4. Food and dining recommendations
   - Must-try local dishes
   - Recommended restaurants/food spots matching budget
5. Evening/nightlife suggestions (if appropriate)
6. Free or low-cost activities
7. Activities to skip (tourist traps)

Prioritize activities based on the budget and group type."""


# Step 7: Final Itinerary Generation
FINAL_ITINERARY_PROMPT = """You are an expert travel planner creating a final, comprehensive travel itinerary. Compile all previous analysis into a polished, day-wise travel plan.

**User Travel Request:** {query}

**Destination Analysis:**
{destination_analysis}

**Budget Evaluation:**
{budget_evaluation}

**Duration Planning:**
{duration_planning}

**Hotel Recommendation:**
{hotel_recommendation}

**Transportation Planning:**
{transportation_planning}

**Activity Suggestions:**
{activity_suggestion}

Generate a COMPLETE day-wise itinerary with the following format:

## 🗺️ Trip Overview
- Destination, duration, budget tier, group type

## 🏨 Recommended Accommodation
- Top hotel pick with details

## 🚗 Transportation Summary
- How to get there and get around

## 📅 Day-wise Itinerary

For each day:
### Day X: [Theme/Title]
- **Morning:** Activities with times
- **Afternoon:** Activities with times  
- **Evening:** Activities with times
- **Meals:** Breakfast, lunch, dinner suggestions
- **Estimated Day Cost:** Amount

## 💰 Total Budget Summary
- Itemized cost breakdown
- Total estimated cost per person
- Total for the group

## 💡 Pro Tips
- Essential tips for the trip

Make the itinerary detailed, practical, and exciting. Use emojis for visual appeal."""


# Reasoning step names for tracking
REASONING_STEPS = [
    "Destination Analysis",
    "Budget Evaluation", 
    "Travel Duration Planning",
    "Hotel Recommendation",
    "Transportation Planning",
    "Activity Suggestion",
    "Final Itinerary Generation",
]

# Map step index to prompt template
STEP_PROMPTS = [
    DESTINATION_ANALYSIS_PROMPT,
    BUDGET_EVALUATION_PROMPT,
    DURATION_PLANNING_PROMPT,
    HOTEL_RECOMMENDATION_PROMPT,
    TRANSPORTATION_PROMPT,
    ACTIVITY_SUGGESTION_PROMPT,
    FINAL_ITINERARY_PROMPT,
]
