# PACKET BREAKER - Project Structure

## Architecture Overview

```
packet-breaker-ai/
├── frontend/              # Next.js App Router application
│   ├── app/              # Next.js App Router pages
│   │   ├── (auth)/       # Auth routes (login, signup)
│   │   ├── (chat)/       # Chat interface routes
│   │   ├── api/          # Next.js API routes (proxy to backend)
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   ├── ui/           # Shadcn/UI components
│   │   ├── chat/         # Chat-specific components
│   │   ├── tools/        # Tool-related components
│   │   └── settings/     # Settings panel components
│   ├── lib/              # Utility functions
│   │   ├── api/          # API client functions
│   │   ├── hooks/        # Custom React hooks
│   │   └── utils/        # Helper functions
│   ├── styles/           # Global styles
│   ├── public/           # Static assets
│   └── types/            # TypeScript types
│
├── backend/              # FastAPI application
│   ├── app/
│   │   ├── api/          # API route handlers
│   │   │   ├── v1/       # API version 1
│   │   │   │   ├── chat.py
│   │   │   │   ├── tools.py
│   │   │   │   └── auth.py
│   │   ├── core/         # Core configuration
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   ├── models/       # Database models
│   │   ├── services/     # Business logic
│   │   │   ├── ai/       # AI service layer
│   │   │   │   ├── provider.py      # OpenAI-compatible interface
│   │   │   │   ├── prompt_router.py # Prompt routing
│   │   │   │   ├── tool_caller.py   # Tool execution
│   │   │   │   └── memory.py        # Memory management
│   │   │   ├── code_executor.py     # Safe code execution
│   │   │   └── file_generator.py    # File generation
│   │   ├── tools/        # Tool definitions
│   │   │   ├── code_runner.py
│   │   │   ├── file_ops.py
│   │   │   └── system_commands.py
│   │   └── websocket/    # WebSocket handlers
│   │       └── chat.py
│   ├── tests/            # Test files
│   └── requirements.txt  # Python dependencies
│
├── shared/               # Shared types/utilities (if needed)
├── .gitignore
├── README.md
└── docker-compose.yml   # For future containerization
```

## Architecture Explanation

**Simple 3-Layer Architecture:**

1. **Frontend (Next.js)**: User interface
   - Handles UI/UX
   - Sends requests to backend
   - Receives streaming responses via WebSocket

2. **Backend (FastAPI)**: Business logic & AI
   - Receives chat messages
   - Routes to AI provider
   - Executes tools safely
   - Streams responses back

3. **AI Layer**: Model abstraction
   - OpenAI-compatible interface
   - Can swap models easily
   - Handles tool calling
   - Manages memory/context

**Data Flow:**
```
User → Frontend → Backend API → AI Provider → Tool Executor → Response → WebSocket Stream → Frontend → User
```
