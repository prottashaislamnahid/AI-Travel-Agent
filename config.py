import os
from dotenv import load_dotenv

load_dotenv()

# GitHub AI Models Configuration
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
MODEL_NAME = os.getenv("MODEL_NAME", "gpt-4o-mini")
GITHUB_MODELS_BASE_URL = "https://models.inference.ai.azure.com"

# Model Parameters
MODEL_TEMPERATURE = 0.7
MODEL_MAX_TOKENS = 4096
