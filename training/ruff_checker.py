
import json
import subprocess
import sys


def analyze_with_ruff(code):

    try:
        result = subprocess.run(
            [
                sys.executable,
                "-m",
                "ruff",
                "check",
                "--output-format=json",
                "--stdin-filename",
                "neurofix_input.py",
                "-"
            ],
            input=code,
            capture_output=True,
            text=True,
            timeout=5
        )

        try:
            diagnostics = json.loads(result.stdout or "[]")
        except json.JSONDecodeError:
            return {
                "success": False,
                "errors": [],
                "message": "Unable to parse Ruff output."
            }

        errors = []

        for item in diagnostics:
            location = item.get("location") or {}
            end_location = item.get("end_location") or {}

            errors.append({
                "code": item.get("code"),
                "message": item.get("message"),
                "line": location.get("row"),
                "column": location.get("column"),
                "end_line": end_location.get("row"),
                "end_column": end_location.get("column"),
                "severity": "warning",
                "source": "Ruff"
            })

        return {
            "success": True,
            "errors": errors,
            "total": len(errors),
            "message": "Code analysis completed."
        }

    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "errors": [],
            "message": "Ruff analysis timed out."
        }

    except Exception as error:
        return {
            "success": False,
            "errors": [],
            "message": str(error)
        }


if __name__ == "__main__":

    sample_code = """
import os

def calculate():
    unused_variable = 100
    result = unknown_number + 10
    return result
"""

    output = analyze_with_ruff(sample_code)

    print(json.dumps(output, indent=4))
