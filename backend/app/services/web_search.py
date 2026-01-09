from __future__ import annotations

import re
from typing import List, Dict

import httpx


DDG_SEARCH_URL = "https://duckduckgo.com/html/"


async def search_web(query: str, max_results: int = 5) -> List[Dict[str, str]]:
  """
  Very lightweight web search using DuckDuckGo's HTML endpoint.
  No API key required.

  Returns a list of {title, url} dicts.
  """
  if not query.strip():
    return []

  try:
    async with httpx.AsyncClient(timeout=6.0, headers={"User-Agent": "PacketBreaker/0.1"}) as client:
      resp = await client.get(DDG_SEARCH_URL, params={"q": query})
      resp.raise_for_status()
  except Exception:
    return []

  html = resp.text

  # Very simple parsing: find result links in the HTML.
  # This is intentionally loose and may need tuning in the future.
  pattern = re.compile(r'<a rel="nofollow" class="result__a" href="(?P<url>[^"]+)".*?>(?P<title>.*?)</a>', re.I | re.S)
  results: List[Dict[str, str]] = []

  for match in pattern.finditer(html):
    url = match.group("url")
    # Strip HTML tags from title
    raw_title = match.group("title")
    title = re.sub(r"<.*?>", "", raw_title)
    results.append({"title": title.strip(), "url": url})
    if len(results) >= max_results:
      break

  return results

