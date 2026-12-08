import os
from dotenv import load_dotenv
from google import genai

load_dotenv(
    dotenv_path=os.path.join(
        os.path.dirname(__file__),
        ".env"
    ),
    override=True
)

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

if not API_KEY:
    raise RuntimeError("Gemini API key missing. Check backend/.env")

client = genai.Client(api_key=API_KEY)

import json
import time
from google.genai import errors


def analyze_code(code: str, error: str = ""):

    if not client:
        raise RuntimeError("Gemini API key is missing.")

    prompt = f"""
You are NeuroFix AI, an expert Python debugging assistant.

Analyze this Python code:

{code}

Reported error:
{error or "No error provided"}

Return valid JSON containing:
{{
    "error_type": "syntax_error/runtime_error/logic_error/no_bug",
    "root_cause": "Detailed explanation",
    "explanation": "Beginner-friendly explanation",
    "fixed_code": "Complete corrected Python code",
    "changes": ["Change 1"],
    "suggestions": ["Suggestion 1"],
    "test_cases": [
        {{
            "input": "Example input",
            "expected_output": "Expected output"
        }}
    ]
}}

Rules:
- Preserve original functionality.
- Do not invent errors.
- Return complete corrected code.
- Never claim code was tested unless executed.
- If intent is ambiguous, explain the assumption.
"""

    for attempt in range(3):

        try:

            response = client.models.generate_content(
                model=MODEL,
                contents=prompt,
                config={
                    "response_mime_type": "application/json"
                }
            )

            return json.loads(response.text)

        except errors.ServerError as exc:

            if attempt == 2:
                raise RuntimeError(
                    "Gemini is temporarily unavailable. "
                    "Please try again shortly."
                ) from exc

            time.sleep(2 ** attempt)

        except Exception as exc:
            raise RuntimeError(
                f"AI analysis failed: {str(exc)}"
            ) from exc