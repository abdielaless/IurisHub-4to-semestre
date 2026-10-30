#!/usr/bin/env python3
"""
LEXHUB RAG ENGINE — Motor de Búsqueda y Recuperación Jurídica Local
====================================================================
Pipeline RAG (Retrieval-Augmented Generation) que combina:
  1. tgrep (índice de trigramas, < 10ms)
  2. Búsqueda semántica en documentos de cátedra (LEX_DATA.documents)
  3. Búsqueda normativa en artículos indexados (ARTICLES_INDEX)
  4. Búsqueda en flashcards
  5. Ensamblaje de contexto + llamada a Gemini API

Diseñado para correr 100% local en la máquina del estudiante.
"""

import json
import os
import re
import subprocess
import unicodedata
import urllib.request
import urllib.error
from pathlib import Path
from typing import Optional

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
PORTAL_DIR = Path(__file__).parent
PROJECT_DIR = PORTAL_DIR.parent
DATA_JS = PORTAL_DIR / "js" / "data.js"
ARTICLES_JS = PORTAL_DIR / "js" / "articles_index.js"
STUDY_GUIDES_JS = PORTAL_DIR / "js" / "study_guides.js"

# ---------------------------------------------------------------------------
# Gemini config
# ---------------------------------------------------------------------------
# Modelo de alta capacidad de tokens (1,048,576 tokens de contexto), eficiente e inteligente.
# Se usa gemini-3.5-flash como primario y gemini-3.5-flash-lite como respaldo resiliente.
GEMINI_MODELS = [
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
]
GEMINI_MODEL = GEMINI_MODELS[0]
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"


def get_system_gemini_key() -> str:
    """Obtiene la clave de Gemini desde el entorno o ~/.zshrc como respaldo seguro."""
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if k:
        return k
    zshrc = Path.home() / ".zshrc"
    if zshrc.exists():
        try:
            with open(zshrc, "r", encoding="utf-8") as f:
                for line in f:
                    m = re.match(r'^\s*export\s+GEMINI_API_KEY=["\']?([^"\'\s]+)', line)
                    if m:
                        return m.group(1).strip()
        except Exception:
            pass
    return ""

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def normalize(text: str) -> str:
    """Remove accents and lowercase for fuzzy matching."""
    nfkd = unicodedata.normalize("NFKD", text)
    return "".join(c for c in nfkd if not unicodedata.combining(c)).lower()


STOP_WORDS = frozenset([
    "de", "del", "el", "la", "los", "las", "en", "un", "una", "y", "o",
    "que", "qué", "es", "dime", "sobre", "explicame", "hablame", "porque",
    "por", "como", "cómo", "al", "se", "su", "me", "le", "lo", "nos",
    "con", "para", "fue", "ser", "haber", "no", "si", "mi", "más", "pero",
    "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas",
    "a", "ante", "bajo", "cabe", "tras", "desde", "hasta", "según", "sin",
])


def extract_query_terms(query: str) -> list[str]:
    """Extract meaningful terms from a user query."""
    normalized = normalize(query)
    tokens = re.split(r"\s+", normalized)
    return [t for t in tokens if t not in STOP_WORDS and len(t) > 1]


# ---------------------------------------------------------------------------
# Data loader — parse JS files into Python structures
# ---------------------------------------------------------------------------

class LexDataStore:
    """Loads and caches data from the portal's JS data files."""

    def __init__(self):
        self.documents: list[dict] = []
        self.courses: list[dict] = []
        self.flashcards: list[dict] = []
        self.articles: list[dict] = []
        self._loaded = False

    def load(self):
        if self._loaded:
            return
        self._load_data_js()
        self._load_articles_js()
        self._loaded = True
        print(f"  📊 RAG Engine cargado: {len(self.documents)} clases, "
              f"{len(self.articles)} artículos, {len(self.flashcards)} flashcards")

    def _load_data_js(self):
        """Parse data.js to extract documents, courses, and flashcards."""
        if not DATA_JS.exists():
            return
        raw = DATA_JS.read_text(encoding="utf-8")

        # Extract documents array
        self.documents = self._extract_js_array(raw, "documents")
        self.courses = self._extract_js_array(raw, "courses")
        self.flashcards = self._extract_js_array(raw, "flashcards")

    def _load_articles_js(self):
        """Parse articles_index.js to extract ARTICLES_INDEX."""
        if not ARTICLES_JS.exists():
            return
        raw = ARTICLES_JS.read_text(encoding="utf-8")
        # The file has: const ARTICLES_INDEX = [{...}, ...];
        match = re.search(r"const\s+ARTICLES_INDEX\s*=\s*(\[.*\])\s*;", raw, re.DOTALL)
        if match:
            try:
                self.articles = json.loads(match.group(1))
            except json.JSONDecodeError:
                print("  ⚠️ No se pudo parsear articles_index.js como JSON")

    def _extract_js_array(self, raw: str, field_name: str) -> list[dict]:
        """Extract a JS array field from LEX_DATA object.
        
        We find the field and then use bracket counting to extract the array.
        """
        pattern = rf'(?:^|\n)\s*{field_name}\s*:\s*\['
        match = re.search(pattern, raw)
        if not match:
            return []

        # Find the start of the array '['
        start = raw.index('[', match.start())
        depth = 0
        i = start
        in_string = False
        string_char = None
        escaped = False

        while i < len(raw):
            c = raw[i]
            if escaped:
                escaped = False
                i += 1
                continue
            if c == '\\':
                escaped = True
                i += 1
                continue
            if in_string:
                if c == string_char:
                    in_string = False
            else:
                if c in ('"', "'", '`'):
                    in_string = True
                    string_char = c
                elif c == '[':
                    depth += 1
                elif c == ']':
                    depth -= 1
                    if depth == 0:
                        break
            i += 1

        array_str = raw[start:i + 1]
        # Convert JS object syntax to valid JSON
        # Replace unquoted keys: word: -> "word":
        array_str = re.sub(r'(?<=[{,\n])\s*(\w+)\s*:', r' "\1":', array_str)
        # Handle template literals (backtick strings) by converting to regular strings
        # This is tricky — we'll do a pass to replace backtick strings
        result = []
        try:
            # Try parsing directly first
            result = json.loads(array_str)
        except json.JSONDecodeError:
            # Fallback: extract objects manually using regex for key fields
            result = self._fallback_extract(raw, field_name)
        return result

    def _fallback_extract(self, raw: str, field_name: str) -> list[dict]:
        """Fallback extraction for documents with template literals."""
        if field_name == "documents":
            return self._extract_documents_manual(raw)
        elif field_name == "courses":
            return self._extract_courses_manual(raw)
        elif field_name == "flashcards":
            return self._extract_flashcards_manual(raw)
        return []

    def _extract_documents_manual(self, raw: str) -> list[dict]:
        """Extract document objects from data.js using regex for each field."""
        docs = []
        # Find documents: [ ... ] section
        doc_start = raw.find("documents:")
        if doc_start == -1:
            return docs
        
        # Find each document object; support escaped backticks (\`) inside template literal
        pattern = re.compile(
            r'{\s*'
            r'id:\s*"([^"]+)"\s*,\s*'
            r'courseId:\s*"([^"]+)"\s*,\s*'
            r'courseName:\s*"([^"]+)"\s*,\s*'
            r'classNumber:\s*(\d+)\s*,\s*'
            r'title:\s*"([^"]+)"\s*,\s*'
            r'date:\s*"([^"]+)"\s*,\s*'
            r'authors:\s*"([^"]+)"\s*,\s*'
            r'content:\s*`((?:\\`|[^`])*)`\s*[\n\}]',
            re.DOTALL
        )
        
        for m in pattern.finditer(raw, doc_start):
            docs.append({
                "id": m.group(1),
                "courseId": m.group(2),
                "courseName": m.group(3),
                "classNumber": int(m.group(4)),
                "title": m.group(5),
                "date": m.group(6),
                "authors": m.group(7),
                "content": m.group(8).replace(r"\`", "`"),
            })
        return docs

    def _extract_courses_manual(self, raw: str) -> list[dict]:
        """Extract course objects."""
        courses = []
        pattern = re.compile(
            r'"id":\s*"([^"]+)"\s*,\s*'
            r'"name":\s*"([^"]+)"',
        )
        course_section = raw[:raw.find("cases:") if "cases:" in raw else len(raw)]
        for m in pattern.finditer(course_section):
            courses.append({"id": m.group(1), "name": m.group(2)})
        return courses

    def _extract_flashcards_manual(self, raw: str) -> list[dict]:
        """Extract flashcard objects."""
        cards = []
        fc_start = raw.find("flashcards:")
        if fc_start == -1:
            return cards
        pattern = re.compile(
            r'id:\s*"([^"]+)"\s*,\s*'
            r'courseId:\s*"([^"]+)"\s*,\s*'
            r'course:\s*"([^"]+)"\s*,\s*'
            r'question:\s*"((?:[^"\\]|\\.)*)"\s*,\s*'
            r'answer:\s*"((?:[^"\\]|\\.)*)"\s*,\s*'
            r'citation:\s*"((?:[^"\\]|\\.)*)"',
            re.DOTALL
        )
        for m in pattern.finditer(raw, fc_start):
            cards.append({
                "id": m.group(1),
                "courseId": m.group(2),
                "course": m.group(3),
                "question": m.group(4).replace("\\n", "\n"),
                "answer": m.group(5).replace("\\n", "\n"),
                "citation": m.group(6),
            })
        return cards


# ---------------------------------------------------------------------------
# Search functions
# ---------------------------------------------------------------------------

def search_tgrep(query: str, max_results: int = 10) -> list[dict]:
    """Execute tgrep search and parse results."""
    try:
        result = subprocess.run(
            ["tgrep", "-i", query],
            capture_output=True, text=True, timeout=5,
            cwd=str(PROJECT_DIR)
        )
        if result.returncode != 0:
            return []
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return []

    matches = []
    for line in result.stdout.strip().split("\n"):
        if not line.strip():
            continue
        # tgrep output: filepath:line_number:content
        parts = line.split(":", 2)
        if len(parts) >= 3:
            filepath = parts[0].strip()
            try:
                line_num = int(parts[1].strip())
            except ValueError:
                line_num = 0
            content = parts[2].strip()
            matches.append({
                "file": filepath,
                "line": line_num,
                "snippet": content[:300],
                "source": "tgrep"
            })
        elif len(parts) == 2:
            matches.append({
                "file": parts[0].strip(),
                "line": 0,
                "snippet": parts[1].strip()[:300],
                "source": "tgrep"
            })

    return matches[:max_results]


def extract_document_sections(content: str, terms: list[str], max_chars: int = 3500) -> list[str]:
    """Extract complete markdown sections or key paragraphs matching query terms."""
    if not content:
        return []

    # Split into structured markdown sections (###, ##, #)
    sections = re.split(r'\n(?=###?#?\s)', content)
    if len(sections) > 1:
        scored = []
        for s in sections:
            norm_s = normalize(s)
            cnt = sum(norm_s.count(t) for t in terms)
            if cnt > 0:
                scored.append((cnt, s.strip()))

        if scored:
            scored.sort(key=lambda x: x[0], reverse=True)
            results = []
            cur_len = 0
            for _, s_text in scored:
                if cur_len + len(s_text) <= max_chars or not results:
                    results.append(s_text[:max_chars])
                    cur_len += len(s_text)
                else:
                    break
            return results

    # Fallback to paragraph-level splitting
    paragraphs = content.split("\n\n")
    scored_p = []
    for p in paragraphs:
        norm_p = normalize(p)
        cnt = sum(norm_p.count(t) for t in terms)
        if cnt > 0:
            scored_p.append((cnt, p.strip()))

    if scored_p:
        scored_p.sort(key=lambda x: x[0], reverse=True)
        return [p_text for _, p_text in scored_p[:3]]

    return [content[:max_chars]]


def search_documents(store: LexDataStore, query: str, max_results: int = 5) -> list[dict]:
    """Search through class documents with TF-IDF-like scoring and rich section extraction."""
    terms = extract_query_terms(query)
    if not terms:
        return []

    scored = []
    for doc in store.documents:
        content = doc.get("content", "")
        norm_content = normalize(content)
        norm_title = normalize(doc.get("title", ""))
        norm_course = normalize(doc.get("courseName", ""))

        score = 0
        for term in terms:
            if term in norm_content:
                score += norm_content.count(term)
            if term in norm_title:
                score += 5
            if term in norm_course:
                score += 3

        if score > 0:
            best_snippets = extract_document_sections(content, terms, max_chars=3500)
            scored.append({
                "id": doc.get("id", ""),
                "courseId": doc.get("courseId", ""),
                "courseName": doc.get("courseName", ""),
                "classNumber": doc.get("classNumber", 0),
                "title": doc.get("title", ""),
                "score": score,
                "snippets": best_snippets,
                "source": "clase"
            })

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:max_results]


def search_articles(store: LexDataStore, query: str, max_results: int = 5) -> list[dict]:
    """Search legal articles by number or content."""
    terms = extract_query_terms(query)
    if not terms:
        return []

    scored = []
    for art in store.articles:
        text_to_search = normalize(
            f"{art.get('code', '')} {art.get('number', '')} "
            f"{art.get('title', '')} {art.get('body', '')}"
        )
        score = 0
        for term in terms:
            if term in text_to_search:
                score += 1
                if term in normalize(art.get("number", "")):
                    score += 3
                if term in normalize(art.get("code", "")):
                    score += 2
                if term in normalize(art.get("title", "")):
                    score += 1

        if score > 0:
            scored.append({
                "id": art.get("id", ""),
                "code": art.get("code", ""),
                "number": art.get("number", ""),
                "title": art.get("title", ""),
                "body": art.get("body", "")[:400],
                "score": score,
                "source": "articulo"
            })

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:max_results]


def search_flashcards(store: LexDataStore, query: str, max_results: int = 3) -> list[dict]:
    """Search through flashcards."""
    terms = extract_query_terms(query)
    if not terms:
        return []

    scored = []
    for fc in store.flashcards:
        text = normalize(
            f"{fc.get('question', '')} {fc.get('answer', '')} {fc.get('citation', '')}"
        )
        score = sum(1 for t in terms if t in text)
        if score > 0:
            scored.append({
                "question": fc.get("question", ""),
                "answer": fc.get("answer", ""),
                "citation": fc.get("citation", ""),
                "course": fc.get("course", ""),
                "score": score,
                "source": "flashcard"
            })

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:max_results]


# ---------------------------------------------------------------------------
# RAG Context Builder
# ---------------------------------------------------------------------------

def build_rag_context(store: LexDataStore, query: str) -> tuple[str, list[dict]]:
    """
    Run all search pipelines and assemble a rich context string for Gemini.
    Returns (context_string, sources_list).
    """
    sources = []
    context_parts = []

    # 1. tgrep search (< 10ms)
    tgrep_results = search_tgrep(query, max_results=8)
    if tgrep_results:
        # Filter out binary/irrelevant files
        relevant = [r for r in tgrep_results if not r["file"].endswith((".pyc", ".bin"))]
        if relevant:
            parts = []
            for r in relevant[:5]:
                parts.append(f"  📍 {r['file']}:{r['line']} → {r['snippet']}")
            context_parts.append(
                "🔎 RESULTADOS DE BÚSQUEDA EN EL REPOSITORIO (tgrep):\n" + "\n".join(parts)
            )
            sources.extend([{"type": "tgrep", "file": r["file"], "line": r["line"]} for r in relevant[:5]])

    # 2. Document search (class notes)
    doc_results = search_documents(store, query, max_results=3)
    if doc_results:
        parts = []
        for doc in doc_results:
            header = f"📚 {doc['courseName']} — Clase {doc['classNumber']}: {doc['title']}"
            snippets = "\n".join(doc["snippets"][:2]) if doc.get("snippets") else ""
            parts.append(f"{header}\n{snippets}")
            sources.append({
                "type": "clase",
                "id": doc["id"],
                "courseName": doc["courseName"],
                "classNumber": doc["classNumber"],
                "title": doc["title"]
            })
        context_parts.append(
            "📚 CLASES UNIVERSITARIAS RELEVANTES:\n" + "\n---\n".join(parts)
        )

    # 3. Articles search
    art_results = search_articles(store, query, max_results=3)
    if art_results:
        parts = []
        for art in art_results:
            parts.append(f"⚖️ {art['code']} — {art['number']}: {art['title']}\n{art['body']}")
            sources.append({
                "type": "articulo",
                "id": art["id"],
                "code": art["code"],
                "number": art["number"],
                "title": art["title"]
            })
        context_parts.append(
            "⚖️ ARTÍCULOS NORMATIVOS RELEVANTES:\n" + "\n---\n".join(parts)
        )

    # 4. Flashcards search
    fc_results = search_flashcards(store, query, max_results=2)
    if fc_results:
        parts = []
        for fc in fc_results:
            parts.append(f"🧠 P: {fc['question']}\nR: {fc['answer']}\nCita: {fc['citation']}")
            sources.append({
                "type": "flashcard",
                "course": fc["course"],
                "question": fc["question"][:80]
            })
        context_parts.append(
            "🧠 FLASHCARDS DE ESTUDIO:\n" + "\n---\n".join(parts)
        )

    full_context = "\n\n".join(context_parts) if context_parts else ""
    return full_context, sources


# ---------------------------------------------------------------------------
# Gemini API caller
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """Eres LexHub AI, un asistente jurídico RAG experto diseñado exclusivamente para Abdiel, estudiante de Derecho de 4to semestre de la UNSA (Arequipa, Perú).

INSTRUCCIONES ESTRICTAS:
1. Responde SIEMPRE basándote en el CONTEXTO proporcionado (extractos de clases, artículos, apuntes). Si no hay contexto relevante, di claramente que no encontraste información en los apuntes del estudiante.
2. CITA con precisión: indica siempre la Clase (ej. "Clase 10 de Derecho Penal General II"), el artículo exacto (ej. "Art. 20 inc. 3 del C.P.") y las páginas doctrinales cuando aparezcan (ej. "Roxin, pp. 425-432").
3. Usa formato HTML ligero (<strong>, <em>, <br>, <ul>, <li>) para estructurar la respuesta. NO uses bloques markdown con triple backtick.
4. Si el estudiante pregunta en qué clase se trató un tema, responde con el nombre del curso, número de clase, y el fragmento relevante.
5. Si pregunta por tareas pendientes o exámenes, busca la palabra clave TAREA o EXAMEN: en el contexto proporcionado.
6. Sé conciso pero riguroso. No inventes información que no esté en el contexto.
7. Al final de tu respuesta, NO repitas las fuentes — el sistema ya las mostrará como badges separados."""


def call_gemini(query: str, context: str, history: list[dict],
                api_key: str) -> str:
    """Call Gemini API with RAG context and resilient multi-model fallback."""
    if not api_key:
        api_key = get_system_gemini_key()
    if not api_key:
        return ""

    # Build conversation messages
    messages = []

    # System instruction + context as first user message
    system_content = SYSTEM_PROMPT
    if context:
        system_content += f"\n\n--- CONTEXTO RECUPERADO DE LOS ARCHIVOS DEL ESTUDIANTE ---\n{context}\n--- FIN DEL CONTEXTO ---"

    # Add conversation history (last 6 turns max)
    recent_history = history[-6:] if len(history) > 6 else history
    for h in recent_history:
        role = "user" if h.get("role") == "user" else "model"
        messages.append({
            "role": role,
            "parts": [{"text": h.get("text", "")}]
        })

    # Add current query
    messages.append({
        "role": "user",
        "parts": [{"text": query}]
    })

    # If history is empty, prepend system context as part of first user message
    if not recent_history:
        messages[0]["parts"][0]["text"] = (
            system_content + "\n\nPregunta del estudiante: " + query
        )
    else:
        # Prepend system to first message
        messages.insert(0, {
            "role": "user",
            "parts": [{"text": system_content + "\n\n(Historial de conversación arriba. Responde a la última pregunta.)"}]
        })
        messages.insert(1, {
            "role": "model",
            "parts": [{"text": "Entendido, responderé basándome estrictamente en el contexto proporcionado."}]
        })

    payload = json.dumps({
        "contents": messages,
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 2048,
        }
    }).encode("utf-8")

    last_error_msg = ""
    for model_name in GEMINI_MODELS:
        url = f"{GEMINI_API_BASE}/models/{model_name}:generateContent?key={api_key}"

        req = urllib.request.Request(
            url,
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts:
                        return parts[0].get("text", "")
                return "No pude generar una respuesta. Intenta reformular tu pregunta."
        except urllib.error.HTTPError as e:
            error_body = e.read().decode("utf-8", errors="replace")
            try:
                error_data = json.loads(error_body)
                msg = error_data.get("error", {}).get("message", str(e))
            except json.JSONDecodeError:
                msg = str(e)
            last_error_msg = f"❌ <strong>Error de Gemini ({model_name} - {e.code}):</strong> {msg}"
            # Intentar con modelo de respaldo si hay cuota excedida, saturación o 404
            if e.code in (404, 429, 503):
                continue
            return last_error_msg
        except Exception as e:
            last_error_msg = f"❌ <strong>Error de conexión ({model_name}):</strong> {str(e)}"
            continue

    return last_error_msg


# ---------------------------------------------------------------------------
# Main RAG pipeline
# ---------------------------------------------------------------------------

def process_chat(store: LexDataStore, query: str, history: list[dict],
                 api_key: str) -> dict:
    """
    Full RAG pipeline: search → context → Gemini → response.
    Returns { answer, sources, mode }.
    """
    context, sources = build_rag_context(store, query)

    effective_key = api_key or get_system_gemini_key()

    if effective_key:
        answer = call_gemini(query, context, history, effective_key)
        mode = "ai"
    else:
        # Offline mode: return raw search results
        if sources:
            parts = ["<strong>Resultados encontrados en tus archivos:</strong><br><br>"]
            for s in sources:
                if s["type"] == "clase":
                    parts.append(
                        f"📚 <strong>{s['courseName']}</strong> — Clase {s['classNumber']}: "
                        f"<em>{s['title']}</em><br>"
                    )
                elif s["type"] == "articulo":
                    parts.append(
                        f"⚖️ <strong>{s['code']}</strong> — {s['number']}: "
                        f"<em>{s['title']}</em><br>"
                    )
                elif s["type"] == "flashcard":
                    parts.append(
                        f"🧠 <em>{s['question']}</em><br>"
                    )
            parts.append(
                "<br><div style='font-size:11px;color:#94a3b8;'>"
                "Para respuestas inteligentes con IA, configura tu API Key de Gemini "
                "en el ícono de tuerca (⚙️).</div>"
            )
            answer = "".join(parts)
        else:
            answer = (
                "No encontré resultados en tus apuntes para esa consulta. "
                "Configura tu API Key (⚙️) para que pueda buscar con IA generativa, "
                "o intenta con otros términos."
            )
        mode = "offline"

    return {
        "answer": answer,
        "sources": sources,
        "mode": mode
    }


def process_search(store: LexDataStore, query: str) -> dict:
    """Quick search for the ⌘K bar — returns matches from classes + articles."""
    doc_results = search_documents(store, query, max_results=5)
    art_results = search_articles(store, query, max_results=5)
    tgrep_results = search_tgrep(query, max_results=5)

    return {
        "documents": doc_results,
        "articles": art_results,
        "tgrep": tgrep_results
    }
