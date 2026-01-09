# PACKET BREAKER

An AI platform similar to ChatGPT with extended tool capabilities.

## Quick Start

### Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend will run at: http://localhost:8000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at: http://localhost:3000

## Project Structure

See `PROJECT_STRUCTURE.md` for detailed architecture.

## Development Status

- [x] Project structure
- [x] Backend initialization
- [ ] Frontend initialization
- [ ] Chat UI
- [ ] AI integration
- [ ] Tool calling
- [ ] Memory system
- [ ] Authentication
