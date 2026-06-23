# ✈️ PlanPilot — AI Travel Agent

> An AI-powered travel planning agent built with **LangChain**, **FastAPI**, and **GitHub AI Models**.  
> Generates hyper-personalized, day-by-day itineraries through a **7-step chain-of-thought reasoning pipeline**.

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-0.3+-1C3C3C?style=flat)
![License](https://img.shields.io/badge/License-MIT-gold?style=flat)

---

## 📸 Overview

PlanPilot is a full-stack AI travel planning application that demonstrates production-level AI engineering. Instead of generating a trip plan in one shot, it breaks the problem into **7 sequential reasoning steps** — each building on the last — mirroring how a human expert travel consultant actually thinks.

**Key highlights for the AI Engineering portfolio:**
- Chain-of-thought prompting with LangChain LCEL pipelines
- 7-step sequential reasoning chain with context accumulation
- FastAPI async backend with Pydantic v2 validation
- Single-page application (SPA) frontend with hash-based routing
- Live weather forecasts (Open-Meteo API — no key required)
- Live currency conversion (ExchangeRate API — free tier)
- Multi-city trip planning support

---

## 🗂️ Project Structure

```
planpilot/
│
├── static/                    # Frontend (served by FastAPI)
│   ├── index.html             # SPA — all 7 pages in one file
│   ├── style.css              # Luxury dark editorial design
│   └── script.js              # Routing, AI planner, tools logic
│
├── agent/                     # AI backend
│   ├── __init__.py
│   ├── chains.py              # LangChain LCEL reasoning chain
│   ├── prompts.py             # All 7 prompt templates
│   └── travel_agent.py        # Agent orchestrator
│
├── models/                    # Data schemas
│   ├── __init__.py
│   └── schemas.py             # Pydantic v2 request/response models
│
├── main.py                    # FastAPI app entry point
├── config.py                  # Environment config
├── requirements.txt           # Python dependencies
├── .env                       # API keys (do not commit)
└── README.md
```

---

## 🧠 The 7-Step Reasoning Chain

Rather than a single prompt, PlanPilot decomposes travel planning into a **sequential chain** where each step receives full context from all previous steps:

```
Step 1 → Destination Analysis
         ↓ (context passed forward)
Step 2 → Budget Evaluation
         ↓
Step 3 → Travel Duration Planning
         ↓
Step 4 → Hotel Recommendation
         ↓
Step 5 → Transportation Planning
         ↓
Step 6 → Activity Suggestion
         ↓
Step 7 → Final Itinerary Generation
```

Each step is an independent LangChain LCEL chain (`prompt | llm | StrOutputParser`) that receives a growing context dictionary. The final itinerary is a synthesis of all 7 outputs.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **AI Model** | GPT-4o mini via GitHub AI Models |
| **AI Framework** | LangChain 0.3+ (LCEL) |
| **Backend** | FastAPI 0.115+ + Uvicorn |
| **Validation** | Pydantic v2 |
| **Frontend** | Vanilla JS SPA (no framework) |
| **Weather API** | Open-Meteo (free, no key needed) |
| **Currency API** | ExchangeRate-API (free tier) |
| **Markdown** | marked.js |

---

## ⚡ Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/planpilot.git
cd planpilot
```

### 2. Create a virtual environment

```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS / Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
GITHUB_TOKEN=your_github_token_here
MODEL_NAME=gpt-4o-mini
```

> **How to get a GitHub Token:**
> 1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
> 2. Generate a new token (classic) with no special scopes required
> 3. GitHub AI Models is available to all GitHub accounts via [github.com/marketplace/models](https://github.com/marketplace/models)

### 5. Run the server

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --host 127.0.0.1 --port 8555 --reload
```

### 6. Open the app

Visit [http://127.0.0.1:8555](http://127.0.0.1:8555) in your browser.

---

## 🌐 Pages

| Page | Route | Description |
|---|---|---|
| Home | `#home` | Hero, how it works, featured destinations |
| Plan a Trip | `#plan` | AI planner with 7-step stepper UI |
| Destinations | `#destinations` | Browse & filter 16+ destinations |
| Travel Tools | `#tools` | Weather forecast + currency converter |
| Pricing | `#pricing` | Free / Pro / Enterprise tiers |
| About | `#about` | Tech stack, architecture, portfolio info |
| Contact | `#contact` | Contact form |

---

## 🔌 API Reference

### `GET /api/health`

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "AI Travel Agent",
  "version": "1.0.0"
}
```

---

### `POST /api/plan`

Generate a complete travel plan.

**Request body:**
```json
{
  "query": "I want a 5-day trip to Istanbul with my partner",
  "budget_preference": "medium",
  "num_travelers": 2
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `query` | `string` | ✅ | Natural language travel request |
| `budget_preference` | `string` | ❌ | `low`, `medium`, or `luxury` |
| `num_travelers` | `integer` | ❌ | Number of travelers (1–20) |

**Response:**
```json
{
  "query": "I want a 5-day trip to Istanbul with my partner",
  "reasoning_steps": [
    {
      "step_number": 1,
      "step_name": "Destination Analysis",
      "reasoning": "..."
    }
  ],
  "final_itinerary": "## 🗺️ Trip Overview ...",
  "created_at": "2025-06-06T12:00:00"
}
```

---

## 🌤️ Weather Tool

Uses the **Open-Meteo API** — completely free with no API key required.

- Geocoding via `geocoding-api.open-meteo.com`
- 5-day forecast via `api.open-meteo.com`
- Shows: temperature, weather condition, wind speed, humidity
- Supports any city worldwide

---

## 💱 Currency Converter

Uses the **ExchangeRate-API** free tier (`open.er-api.com`).

- 50+ currencies supported
- Live exchange rates with local caching (avoids redundant calls)
- Swap button to reverse conversion instantly

> **Note:** Free tier allows 1,500 requests/month. For production use, upgrade to a paid plan or use a different provider.

---

## 🗺️ Multi-City Planning

Enable the **Multi-City Trip** toggle on the Plan page to add up to 5 cities. PlanPilot builds a combined query string (`City 1 → City 2 → City 3`) and passes it through the full 7-step reasoning chain, producing a unified multi-destination itinerary.

---

## 🎨 Frontend Architecture

The frontend is a **zero-dependency SPA** (no React, no Vue) built with vanilla JavaScript:

- **Routing:** Hash-based (`#home`, `#plan`, etc.) with `hashchange` events
- **Stepper UI:** One reasoning step shown at a time with prev/next navigation, progress bar, and clickable dot indicators
- **Lazy init:** Destinations grid and currency selects are populated only when those pages are first visited
- **No build step required** — drop files into `static/` and serve

---

## 📁 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GITHUB_TOKEN` | *(required)* | Your GitHub personal access token |
| `MODEL_NAME` | `gpt-4o-mini` | GitHub AI Models model name |

---

## 🚀 Deployment

### Local (development)
```bash
python main.py
# Runs on http://127.0.0.1:8555
```

### Production (with Uvicorn)
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
```

### Docker (optional)
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 🤝 Contributing

This is an AI Engineering portfolio project. Feel free to fork, star, or open issues.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Built as part of an **AI Engineering Portfolio** — demonstrating end-to-end AI application development with LangChain, chain-of-thought prompting, and production-grade full-stack deployment.

> ⭐ If you find this project useful, please give it a star on GitHub!
