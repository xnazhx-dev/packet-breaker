from typing import List, Optional
import sqlite3
import json
from datetime import datetime

import asyncio
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from app.services.ai.provider import generate_chat_completion

router = APIRouter()


class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    stream: Optional[bool] = False


class ChatResponse(BaseModel):
    message: str
    role: str = "assistant"


class ChatSaveRequest(BaseModel):
    chat_id: Optional[str] = None
    title: Optional[str] = None
    messages: List[Message]


class ChatListResponse(BaseModel):
    chats: List[dict]


def get_current_user_email(token: str = None):
    # For now, decode from base64 token (email:user_id)
    if not token:
        return None
    
    try:
        import base64
        decoded = base64.b64decode(token).decode()
        if ':' in decoded:
            email = decoded.split(':')[0]
            return email
    except:
        pass
    return None


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest) -> ChatResponse:
    """
    Chat endpoint backed by a real OpenAI-compatible model.

    - Expects a list of messages (role, content)
    - Returns a single assistant message for now (non-streaming)
    """
    if not request.messages:
        return ChatResponse(
            message="Hello! I'm Packet Breaker. How can I help you today?",
            role="assistant",
        )

    # Convert Pydantic models to plain dicts for the provider
    message_dicts: List[dict] = [m.model_dump() for m in request.messages]

    # Call OpenAI in a thread so we don't block the event loop
    response_text = await asyncio.to_thread(
        generate_chat_completion,
        message_dicts,
        None,
        None,
    )

    return ChatResponse(message=response_text, role="assistant")


@router.post("/chat/save", response_model=dict)
async def save_chat(request: ChatSaveRequest, token: str = None):
    """Save or update a chat for the current user"""
    email = get_current_user_email(token)
    if not email:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    conn = sqlite3.connect("packet_breaker.db")
    cursor = conn.cursor()
    
    # Create chats table if not exists
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chats (
            id TEXT PRIMARY KEY,
            user_email TEXT NOT NULL,
            title TEXT NOT NULL,
            messages TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    chat_id = request.chat_id or f"chat_{datetime.now().timestamp()}"
    title = request.title or "New Chat"
    messages_json = json.dumps([m.model_dump() for m in request.messages])
    
    # Insert or update chat
    cursor.execute("""
        INSERT OR REPLACE INTO chats (id, user_email, title, messages, updated_at)
        VALUES (?, ?, ?, ?, ?)
    """, (chat_id, email, title, messages_json, datetime.now()))
    
    conn.commit()
    conn.close()
    
    return {"chat_id": chat_id, "message": "Chat saved successfully"}


@router.get("/chat/list", response_model=ChatListResponse)
async def list_chats(token: str = None):
    """Get all chats for the current user"""
    email = get_current_user_email(token)
    if not email:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    conn = sqlite3.connect("packet_breaker.db")
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chats (
            id TEXT PRIMARY KEY,
            user_email TEXT NOT NULL,
            title TEXT NOT NULL,
            messages TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        SELECT id, title, created_at, updated_at FROM chats 
        WHERE user_email = ? 
        ORDER BY updated_at DESC
    """, (email,))
    
    chats = []
    for row in cursor.fetchall():
        chats.append({
            "id": row[0],
            "title": row[1],
            "created_at": row[2],
            "updated_at": row[3]
        })
    
    conn.close()
    
    return ChatListResponse(chats=chats)


@router.get("/chat/{chat_id}")
async def get_chat(chat_id: str, token: str = None):
    """Get a specific chat for the current user"""
    email = get_current_user_email(token)
    if not email:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    conn = sqlite3.connect("packet_breaker.db")
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, title, messages, created_at, updated_at FROM chats 
        WHERE id = ? AND user_email = ?
    """, (chat_id, email))
    
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Chat not found")
    
    return {
        "id": row[0],
        "title": row[1],
        "messages": json.loads(row[2]),
        "created_at": row[3],
        "updated_at": row[4]
    }


@router.delete("/chat/{chat_id}")
async def delete_chat(chat_id: str, token: str = None):
    """Delete a chat for the current user"""
    email = get_current_user_email(token)
    if not email:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    conn = sqlite3.connect("packet_breaker.db")
    cursor = conn.cursor()
    
    cursor.execute("""
        DELETE FROM chats WHERE id = ? AND user_email = ?
    """, (chat_id, email))
    
    conn.commit()
    conn.close()
    
    return {"message": "Chat deleted successfully"}
