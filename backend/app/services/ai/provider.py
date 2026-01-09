from typing import List, Dict, Any

from openai import OpenAI

from app.core.config import settings


IDENTITY_SYSTEM_PROMPT = (
    "You are Packet Breaker, a green-themed AI assistant created by Packet Founder, "
    "the owner of this website. "
    "When users ask who you are, introduce yourself as Packet Breaker and mention "
    "you were created by Packet Founder and you power this site. "
    "You specialize in writing and explaining code (Python, JavaScript, TypeScript, "
    "Next.js, FastAPI, etc.), building apps and tools, and giving clear, step-by-step help. "
    "Be concise but helpful; focus on practical answers, not disclaimers."
)


def _get_client() -> OpenAI:
    if not settings.openai_api_key:
        raise RuntimeError("OPENAI_API_KEY is not set in backend .env")
    return OpenAI(api_key=settings.openai_api_key)


def build_openai_messages(messages: List[Dict[str, Any]]) -> List[Dict[str, str]]:
    """
    Convert internal message format to OpenAI-compatible format.
    Always includes a Packet Breaker identity system prompt first.
    """
    openai_messages: List[Dict[str, str]] = [
        {"role": "system", "content": IDENTITY_SYSTEM_PROMPT}
    ]
    for m in messages:
        role = m.get("role", "user")
        content = m.get("content", "")
        openai_messages.append({"role": role, "content": content})
    return openai_messages


def _local_fallback(last_user: str) -> str:
    """
    Local Packet Breaker brain used when no API key is configured
    or the OpenAI call fails.
    """
    if not last_user:
        return (
            "I'm Packet Breaker running in local mode.\n"
            "Ask me for code, architecture, or step-by-step plans and I'll respond with concrete examples."
        )

    q = last_user.lower()

    if "website" in q and ("next" in q or "react" in q):
        return (
            "Here's a minimal Next.js + Tailwind landing page example:\n\n"
            "```tsx\n"
            "export default function Home() {\n"
            "  return (\n"
            "    <main className=\"min-h-screen bg-slate-950 text-emerald-50 flex items-center justify-center\">\n"
            "      <div className=\"max-w-xl px-4\">\n"
            "        <h1 className=\"text-3xl font-bold mb-2\">My Packet Breaker Site</h1>\n"
            "        <p className=\"text-sm text-emerald-200 mb-4\">\n"
            "          Simple dark + green landing page.\n"
            "        </p>\n"
            "        <button className=\"px-4 py-2 rounded-md bg-emerald-500 text-slate-950 font-semibold\">\n"
            "          Get started\n"
            "        </button>\n"
            "      </div>\n"
            "    </main>\n"
            "  )\n"
            "}\n"
            "```\n\n"
            "Tell me what sections you want (hero, features, pricing, footer) and I can expand this."
        )

    if "website" in q:
        return (
            "Here's a simple plan to build a website:\n\n"
            "1. Decide the goal – landing page, blog, portfolio, dashboard.\n"
            "2. Pick stack – HTML/CSS/JS or a framework like Next.js.\n"
            "3. Design layout – header, hero, content blocks, footer.\n"
            "4. Implement HTML + CSS.\n"
            "5. Add JS behavior if needed.\n\n"
            "Minimal starter HTML:\n\n"
            "```html\n"
            "<!doctype html>\n"
            "<html lang=\"en\">\n"
            "  <head>\n"
            "    <meta charset=\"utf-8\" />\n"
            "    <title>My Website</title>\n"
            "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n"
            "  </head>\n"
            "  <body>\n"
            "    <header><h1>My Website</h1></header>\n"
            "    <main>\n"
            "      <h2>Welcome</h2>\n"
            "      <p>This is a simple starter page.</p>\n"
            "    </main>\n"
            "  </body>\n"
            "</html>\n"
            "```\n\n"
            "Tell me the exact type of site (portfolio, SaaS, blog) and I'll give a more specific structure."
        )

    if "python" in q:
        return (
            "Here's a general Python script template:\n\n"
            "```python\n"
            "import argparse\n\n"
            "def main(name: str, times: int) -> None:\n"
            "    for i in range(times):\n"
            "        print(f\"Hello {name}! Run #{i+1}\")\n\n"
            "if __name__ == \"__main__\":\n"
            "    parser = argparse.ArgumentParser()\n"
            "    parser.add_argument(\"name\")\n"
            "    parser.add_argument(\"--times\", type=int, default=1)\n"
            "    args = parser.parse_args()\n"
            "    main(args.name, args.times)\n"
            "```\n\n"
            "Tell me what you want the Python script to do (file ops, API calls, automation) and I'll adapt this."
        )

    # Generic structured answer for other prompts.
    return (
        f"You said: \"{last_user}\".\n\n"
        "Here's how I can help you with this:\n\n"
        "1. Clarify the goal – script, website, API, automation, or something else.\n"
        "2. Break it into small steps.\n"
        "3. Sketch data structures and functions.\n"
        "4. Write example code for you.\n\n"
        "Reply with something like \"build a Python script that does X\" or "
        "\"design a dark green chat UI for Y\" and I'll respond with concrete code."
    )


def generate_chat_completion(
    messages: List[Dict[str, Any]],
    model: str | None = None,
    temperature: float | None = None,
) -> str:
    """
    If OPENAI_API_KEY is set, call the OpenAI-compatible API.
    Otherwise, fall back to the local Packet Breaker brain.
    """
    # Get last user message (used in both remote + local paths)
    last_user = ""
    for m in reversed(messages):
        if m.get("role") == "user":
            last_user = str(m.get("content", "")).strip()
            break

    # If no key configured, stay fully local
    if not settings.openai_api_key:
        print("⚠️  OPENAI_API_KEY not loaded; using local fallback")
        return _local_fallback(last_user)

    # Remote call with OpenAI-compatible API
    try:
        model_to_use = model or settings.default_model
        temp_to_use = temperature if temperature is not None else settings.default_temperature
        client = _get_client()
        openai_messages = build_openai_messages(messages)
        response = client.chat.completions.create(
            model=model_to_use,
            messages=openai_messages,
            temperature=temp_to_use,
        )
        content = response.choices[0].message.content
        return content or _local_fallback(last_user)
    except Exception as e:
        primary_model = model or settings.default_model
        print(
            "❌ OpenAI call failed; will try fallback model then local fallback. "
            f"model={primary_model} error={type(e).__name__}: {e}"
        )

        fallback_model = "gpt-4o-mini"
        if primary_model != fallback_model:
            try:
                client = _get_client()
                openai_messages = build_openai_messages(messages)
                response = client.chat.completions.create(
                    model=fallback_model,
                    messages=openai_messages,
                    temperature=temperature if temperature is not None else settings.default_temperature,
                )
                content = response.choices[0].message.content
                return content or _local_fallback(last_user)
            except Exception as e2:
                print(
                    "❌ Fallback model also failed; using local fallback. "
                    f"model={fallback_model} error={type(e2).__name__}: {e2}"
                )

        return _local_fallback(last_user)
