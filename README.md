# Reels to Notes (Local AI Pipeline)

A local AI-powered pipeline that converts short-form video content into structured notes using speech-to-text and LLM summarization.

This project intentionally avoids server-side scraping or automated downloading of third-party content.  
All media must be provided directly by the user.

---

## ✨ Overview

Reels to Notes is a privacy-first, local AI processing system that:

1. Accepts user-provided video files (mp4)
2. Transcribes audio using Faster-Whisper (local)
3. Summarizes content using a local LLM via Ollama
4. Generates a structured knowledge note
5. Optionally exports the result to Notion

No third-party scraping. No external LLM APIs. No paid services.

---

## 🧠 Architecture

User Upload (mp4)
↓
NestJS API Server
↓
Faster-Whisper (Python, local GPU/CPU)
↓
Ollama (Local LLM)
↓
Structured JSON Summary
↓
PostgreSQL Storage
↓
Notion Export (Optional)

---

## 🔐 Design Principles

- No server-side scraping of Instagram or other platforms
- No automated downloading of third-party content
- User-provided media only
- Local LLM (Ollama) to avoid external API data leakage
- API key protection for backend endpoints
- Automatic cleanup of uploaded media after processing (optional)

---

## 🚀 Features

- Upload mp4 video files
- Local speech-to-text transcription (Faster-Whisper)
- AI-generated structured notes including:
  - Suggested title
  - TL;DR
  - Key points
  - Action items
  - Terms
  - Outline
- Notion database export
- PostgreSQL persistence
- Personal API key protection

---

## 🛠 Tech Stack

Backend:

- NestJS
- TypeORM
- PostgreSQL

AI:

- Faster-Whisper (Python 3.11)
- Ollama (Local LLM)

Integration:

- Notion API

---

## ⚙️ Setup

### 1. Clone the project

```bash
git clone <repo-url>
cd reels-to-notes
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup PostgreSQL (Docker)

```bash
docker compose up -d
```

### 4. Install Ollama

```bash
ollama pull qwen2.5:7b
ollama serve
```

### 5. Python Environment (for transcription)

```bash
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install faster-whisper torch
```

### 6. Environment Variables (.env)

```bash
PORT=3000

API_KEY=your-api-key

DATABASE_URL=postgresql://

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b

NOTION_TOKEN=your-notion-token
NOTION_DATABASE_ID=your-database-id

UPLOAD_DIR=./uploads
```

### ▶ Running the Server

```bash
npm run start:dev
```

---

## 📤 Usage Flow

### 1. Create a note

```bash
POST /notes
{
  "title": "Reel Note",
  "sourceUrl": "https://www...",
  "text": ""
}
```

### 2. Upload mp4 file

```bash
POST /notes/{id}/upload-mp4
Multipart form:
file=@your-video.mp4
```

### 3. Transcribe and Summarize

```bash
POST /notes/{id}/transcribe-summarize-export
```

This will:

- Transcribe audio
- Generate structured summary
- Suggest improved title
- Save to database
- Export to Notion

---

## 🧾 Data Model Highlights

Each note contains:

- Original title
- Suggested title (AI-generated)
- Source URL (reference only)
- Transcript text
- Structured summary JSON
- Notion page ID
- Processing status
  > > > > > > > master
