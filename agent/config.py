"""Settings shared by every part of the handbook assistant."""

import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

# Folders and files (all relative to the project folder, one level above agent/)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = PROJECT_ROOT / "data" / "Student Handbook 2024.2025 Final. ENG.pdf"
CHROMA_PATH = PROJECT_ROOT / "chroma_db"
PAGE_NUMBERS_PATH = CHROMA_PATH / "printed_pages.json"  # PDF page -> page number printed in the book
FRONTEND_DIST = PROJECT_ROOT / "handbook-frontend" / "dist"  # built React app (npm run build)
COLLECTION_NAME = "university_handbook"

load_dotenv(PROJECT_ROOT / ".env")

# Azure deployment names (taken from .env when set there)
CHAT_MODEL = os.getenv("AZURE_OPENAI_CHAT_DEPLOYMENT", "gpt-4.1-mini-1")
EMBEDDING_MODEL = os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT", "text-embedding-3-large")

# How the PDF text is cut up and searched
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
RESULTS_PER_QUESTION = 6
HISTORY_TURNS = 4  # how many earlier question/answer pairs the chatbot remembers


def make_client():
    """Connect to Azure OpenAI. The endpoint ends in /openai/v1, so the plain OpenAI client is used."""
    return OpenAI(
        base_url=os.environ["AZURE_OPENAI_ENDPOINT"],
        api_key=os.environ["AZURE_OPENAI_API_KEY"],
        timeout=120,     # give up on a stuck request after 2 minutes
        max_retries=5,   # retry automatically if the connection drops
    )
