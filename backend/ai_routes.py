
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ai_engine import analyze_code

router = APIRouter(prefix="/ai", tags=["AI Intelligence"])

class AnalyzeRequest(BaseModel):
    code: str = Field(min_length=1, max_length=12000)
    error: str = Field(default="", max_length=5000)

@router.post("/analyze")
def ai_analyze(request: AnalyzeRequest):

    try:
        result = analyze_code(
            request.code,
            request.error
        )

        return {
            "success": True,
            "data": result
        }

    except RuntimeError as exc:

        raise HTTPException(
            status_code=503,
            detail=str(exc)
        )

    except Exception:

        raise HTTPException(
            status_code=500,
            detail="Unexpected AI analysis error."
        )