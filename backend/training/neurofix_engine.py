import ast
import joblib
import sys
from pathlib import Path

from runtime_checker import check_python_code
from logic_checker import check_logic_error

# Load trained ML model
MODEL_PATH = Path("models/neurofix_model.joblib")

print("\n================================")
print("       NEUROFIX AI ENGINE")
print("================================")

if not MODEL_PATH.exists():
    print("ERROR: Model not found.")
    sys.exit(1)

model = joblib.load(MODEL_PATH)

print("ML Model loaded successfully!")
print("NeuroFix AI is ready!")


def analyze_code(code, expected_output=None):

    print("\nAnalyzing Python code...")

    # STEP 1: Syntax checking
    try:
        ast.parse(code)
        print("[1/4] Syntax check passed.")

    except SyntaxError as error:
        return {
            "result": "SYNTAX ERROR",
            "details": error.msg,
            "line": error.lineno,
            "ml_prediction": "Not evaluated"
        }

    # STEP 2: Runtime checking
    print("[2/4] Checking runtime...")

    runtime = check_python_code(code)

    if runtime["status"] != "no_bug":
        return {
            "result": runtime["status"].upper(),
            "details": runtime["message"],
            "ml_prediction": "Not evaluated"
        }

    print("[2/4] Runtime check passed.")

    # STEP 3: Machine learning prediction
    print("[3/4] Running ML classification...")

    prediction = model.predict([code])[0]

    # STEP 4: Expected output comparison
    logic_result = "Not checked"

    if expected_output is not None:

        print("[4/4] Comparing expected output...")

        logic = check_logic_error(
            runtime.get("output", ""),
            expected_output
        )

        logic_result = logic["status"]

    # Final report
    if logic_result == "logic_error":
        final_result = "POSSIBLE LOGIC ERROR"
        details = "Actual output does not match expected output."

    elif logic_result == "correct":
        final_result = "OUTPUT VERIFIED"
        details = "Actual output matches expected output."

    elif prediction == "logic_error":
        final_result = "POSSIBLE LOGIC ERROR"
        details = "ML model predicts a possible logic issue. Verify manually."

    else:
        final_result = "NO EXECUTION ERROR"
        details = "Code executed successfully."

    return {
        "result": final_result,
        "details": details,
        "output": runtime.get("output", ""),
        "ml_prediction": prediction,
        "logic_check": logic_result
    }


# MAIN PROGRAM
while True:

    print("\n--------------------------------")
    print("Enter Python code.")
    print("Press ENTER on an empty line to analyze.")
    print("Type 'exit' to stop.")

    lines = []

    while True:
        try:
            line = input()

        except (KeyboardInterrupt, EOFError):
            print("\nNeuroFix AI stopped.")
            sys.exit(0)

        if line.strip().lower() == "exit" and not lines:
            print("NeuroFix AI stopped.")
            sys.exit(0)

        if line == "":
            break

        lines.append(line)

    code = "\n".join(lines)

    if not code.strip():
        continue

    # Get optional expected output
    expected = input(
        "\nEnter expected output (press ENTER to skip): "
    )

    result = analyze_code(
        code,
        expected if expected.strip() else None
    )

    print("\n================================")
    print("       NEUROFIX AI REPORT")
    print("================================")

    print("Final Result:", result["result"])
    print("Details:", result["details"])
    print("ML Prediction:", result["ml_prediction"])
    print("Logic Check:", result.get("logic_check", "Not checked"))

    if result.get("line"):
        print("Line Number:", result["line"])

    if result.get("output"):
        print("Actual Output:", result["output"])

    print("================================")