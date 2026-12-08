import ast
import joblib
from pathlib import Path

# Load trained model
MODEL_PATH = Path("models/neurofix_model.joblib")

print("\n================================")
print("       NEUROFIX AI TESTER")
print("================================")

if not MODEL_PATH.exists():
    print("ERROR: Trained model not found.")
    print("Run: python training/train.py")
    exit()

model = joblib.load(MODEL_PATH)

print("Model loaded successfully!")
print("\nInstructions:")
print("1. Enter your Python code.")
print("2. Press ENTER on an empty line to analyze.")
print("3. Type 'exit' to stop.")

while True:

    lines = []

    print("\n--------------------------------")
    print("Enter Python code:")

    # Read multiline input
    while True:

        try:
            line = input()

        except (KeyboardInterrupt, EOFError):
            print("\n\nNeuroFix AI stopped.")
            exit()

        if line.lower().strip() == "exit" and not lines:
            print("NeuroFix AI stopped.")
            exit()

        if line == "":
            break

        lines.append(line)

    code = "\n".join(lines)

    if not code.strip():
        continue

    print("\nAnalyzing code...")
    print("Checking Python syntax...")

    # Step 1: Check Python syntax using AST
    try:

        ast.parse(code)
        print("Syntax check completed!")

        # Step 2: Predict using trained ML model
        print("Running ML prediction...")
        prediction = model.predict([code])[0]

        explanations = {
            "syntax_error": "Possible syntax error.",
            "runtime_error": "Possible runtime error.",
            "logic_error": "Possible logical issue.",
            "no_bug": "No issue predicted by the ML model."
        }

        print("\n================================")
        print("       ANALYSIS RESULT")
        print("================================")

        print("Prediction:", prediction)
        print("Explanation:", explanations.get(
            prediction, "Unknown prediction."
        ))

    except SyntaxError as error:

        print("\n================================")
        print("       ANALYSIS RESULT")
        print("================================")

        print("Prediction: syntax_error")
        print("Explanation:", error.msg)
        print("Line number:", error.lineno)

    print("--------------------------------")