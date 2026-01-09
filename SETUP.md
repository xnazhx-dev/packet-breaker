# PACKET BREAKER - Setup Instructions

## Step 1: Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
```bash
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Start the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```

Backend will be running at: **http://localhost:8000**

Test it: Open http://localhost:8000/health in your browser

---

## Step 2: Frontend Setup

1. Open a NEW terminal window (keep backend running)

2. Navigate to frontend directory:
```bash
cd frontend
```

3. Install dependencies:
```bash
npm install
```

4. Start the frontend server:
```bash
npm run dev
```

Frontend will be running at: **http://localhost:3000**

---

## Step 3: Test the Connection

1. Open http://localhost:3000 in your browser
2. You should see the Packet Breaker chat interface
3. Type a message and press Enter
4. You should receive a fake AI response (this confirms frontend ↔ backend connection works)

---

## Troubleshooting

**Backend won't start:**
- Make sure Python 3.8+ is installed
- Check if port 8000 is already in use
- Verify virtual environment is activated

**Frontend won't start:**
- Make sure Node.js 18+ is installed
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is already in use

**Frontend can't connect to backend:**
- Make sure backend is running on port 8000
- Check browser console for CORS errors
- Verify `NEXT_PUBLIC_API_URL` in `.env.local` (if created) matches backend URL

---

## Next Steps

After confirming everything works:
1. ✅ Basic chat interface (DONE)
2. ⏭️ Streaming AI responses
3. ⏭️ Real AI integration
4. ⏭️ Tool calling system
