
import ast
import joblib
import sys
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ai_routes import router as ai_router

# Project root directory
ROOT_DIR = Path(__file__).resolve().parent
# Add training folder to Python import path
TRAINING_DIR = ROOT_DIR / "training"
sys.path.insert(0, str(TRAINING_DIR))

# Import training modules AFTER setting sys.path
from runtime_checker import check_python_code
from logic_checker import check_logic_error
from solution_generator import generate_solution
from ruff_checker import analyze_with_ruff

# Model path
MODEL_PATH = ROOT_DIR / "models" / "neurofix_model.joblib"


# Initialize FastAPI
app = FastAPI(
    title="NeuroFix AI API",
    description="AI-powered Python code debugging system",
    version="1.2.0"
)
app.include_router(ai_router)

# Frontend connection
# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "https://neurofix-ai-frontend.vercel.app",
        "https://neurofix-compiler.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained ML model
if not MODEL_PATH.exists():
    raise RuntimeError("NeuroFix trained model not found.")

model = joblib.load(MODEL_PATH)


# Request format
class CodeRequest(BaseModel):
    code: str
    expected_output: str | None = None


@app.get("/")
def home():
    return {
        "message": "Welcome to NeuroFix AI API",
        "status": "running",
        "version": "1.2.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True
    }
@app.post("/analyze-quality")
def analyze_quality(request: CodeRequest):

    code = request.code

    if not code.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide Python code."
        )

    if len(code) > 10000:
        raise HTTPException(
            status_code=413,
            detail="Code exceeds the 10,000 character limit."
        )

    result = analyze_with_ruff(code)

    if not result["success"]:
        raise HTTPException(
            status_code=500,
            detail=result["message"]
        )

    return {
        "success": True,
        "total_issues": result["total"],
        "issues": result["errors"],
        "message": result["message"]
    }
@app.post("/check-syntax")
def check_syntax(request: CodeRequest):

    code = request.code

    if not code.strip():
        return {
            "valid": True,
            "errors": []
        }

    if len(code) > 10000:
        raise HTTPException(
            status_code=413,
            detail="Code exceeds the 10,000 character limit."
        )

    try:
        ast.parse(code)

        return {
            "valid": True,
            "errors": []
        }

    except SyntaxError as error:

        return {
            "valid": False,
            "errors": [
                {
                    "line": error.lineno,
                    "column": error.offset,
                    "message": error.msg,
                    "type": "SyntaxError"
                }
            ]
        }

@app.post("/analyze")
def analyze(request: CodeRequest):

    code = request.code

    if not code.strip():
        raise HTTPException(
            status_code=400,
            detail="Python code cannot be empty."
        )

    if len(code) > 10000:
        raise HTTPException(
            status_code=413,
            detail="Code exceeds the 10,000 character limit."
        )

    # STEP 1: Syntax checking
    try:
        ast.parse(code)

    except SyntaxError as error:

        solution = generate_solution(
            code=code,
            error_type="SyntaxError",
            error_message=error.msg,
            line_number=error.lineno
        )

        return {
            "result": "SYNTAX ERROR",
            "details": error.msg,
            "error_type": "SyntaxError",
            "error_message": error.msg,
            "line": error.lineno,
            "actual_output": "",
            "expected_output": request.expected_output,
            "logic_check": "not_checked",
            "solution": solution
        }

    # STEP 2: Runtime checking
    runtime = check_python_code(code)

    if runtime["status"] != "no_bug":

        error_type = runtime.get("error_type") or "RuntimeError"

        solution = generate_solution(
            code=code,
            error_type=error_type,
            error_message=runtime["message"],
            line_number=runtime.get("line")
        )

        return {
            "result": runtime["status"].upper().replace("_", " "),
            "details": runtime["message"],
            "error_type": error_type,
            "error_message": runtime["message"],
            "line": runtime.get("line"),
            "actual_output": runtime.get("output", ""),
            "expected_output": request.expected_output,
            "logic_check": "not_checked",
            "solution": solution
        }

    # STEP 3: Successful execution
    actual_output = runtime.get("output", "")

    # STEP 4: Expected output comparison
    logic_result = "not_checked"

    if request.expected_output is not None:

        logic = check_logic_error(
            actual_output,
            request.expected_output
        )

        logic_result = logic["status"]

    # STEP 5: Final result
    if logic_result == "logic_error":

        final_result = "POSSIBLE LOGIC ERROR"
        details = "Actual output does not match expected output."

    elif logic_result == "correct":

        final_result = "OUTPUT VERIFIED"
        details = "Actual output matches expected output."

    else:

        final_result = "NO EXECUTION ERROR"
        details = "Code executed successfully. No expected output was provided for verification."

    return {
        "result": final_result,
        "details": details,
        "error_type": None,
        "error_message": None,
        "line": None,
        "actual_output": actual_output,
        "expected_output": request.expected_output,
        "logic_check": logic_result,
        "solution": None
    }
