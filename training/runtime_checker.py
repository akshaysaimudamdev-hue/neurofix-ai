import ast
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from e2b_code_interpreter import Sandbox


# Load local backend environment variables.
# On deployment, E2B_API_KEY should be configured in the host dashboard.
ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT_DIR / "backend" / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=False)


def check_python_code(code):

    # Step 1: Syntax validation
    try:
        ast.parse(code)

    except SyntaxError as error:
        return {
            "status": "syntax_error",
            "error_type": "SyntaxError",
            "message": error.msg,
            "line": error.lineno,
            "output": ""
        }

    # Step 2: Check E2B API key
    if not os.getenv("E2B_API_KEY"):
        return {
            "status": "execution_error",
            "error_type": "ConfigurationError",
            "message": "E2B API key is not configured.",
            "line": None,
            "output": ""
        }

    sandbox = None

    try:
        # Step 3: Create an isolated E2B sandbox
        sandbox = Sandbox.create(
            timeout=60,
            allow_internet_access=False,
            network={"allow_public_traffic": False}
        )

        # Step 4: Execute Python code with a 3-second limit
        execution = sandbox.run_code(
            code,
            timeout=3
        )

        # Capture standard output and error
        actual_output = "".join(
            execution.logs.stdout
        ).strip()

        error_output = "".join(
            execution.logs.stderr
        ).strip()

        # Step 5: Detect runtime errors
        if execution.error:

            error = execution.error

            error_type = getattr(
                error, "name", "RuntimeError"
            )

            error_message = getattr(
                error, "value", "Python execution failed."
            )

            traceback_text = getattr(
                error, "traceback", ""
            )

            error_line = None

            if isinstance(traceback_text, str):
                matches = re.findall(
                    r'line (\d+)',
                    traceback_text
                )

                if matches:
                    error_line = int(matches[-1])

            return {
                "status": "runtime_error",
                "error_type": error_type,
                "message": error_message,
                "line": error_line,
                "output": actual_output
            }

        # Step 6: Successful execution
        return {
            "status": "no_bug",
            "error_type": None,
            "message": "Code executed successfully.",
            "line": None,
            "output": actual_output
        }

    except Exception as error:

        error_name = type(error).__name__
        error_message = str(error)

        # Handle execution timeout
        if "timeout" in error_name.lower() or "timeout" in error_message.lower():
            return {
                "status": "timeout",
                "error_type": "ExecutionTimeout",
                "message": "Execution exceeded the 3-second time limit.",
                "line": None,
                "output": ""
            }

        return {
            "status": "execution_error",
            "error_type": error_name,
            "message": error_message,
            "line": None,
            "output": ""
        }

    finally:

        # Step 7: Always destroy the sandbox
        if sandbox is not None:
            try:
                sandbox.kill()
            except Exception:
                pass


if __name__ == "__main__":

    print("\nNEUROFIX RUNTIME CHECKER")
    print("Enter Python code. Press Enter on an empty line to analyze.")
    print("Type 'exit' to quit.\n")

    while True:

        lines = []

        while True:

            try:
                line = input()

            except (KeyboardInterrupt, EOFError):
                print("\nExiting...")
                raise SystemExit(0)

            if line.lower().strip() == "exit" and not lines:
                raise SystemExit(0)

            if not line:
                break

            lines.append(line)

        if not lines:
            continue

        code = "\n".join(lines)

        result = check_python_code(code)

        print("\nResult:", result["status"])
        print("Error Type:", result["error_type"])
        print("Message:", result["message"])
        print("Line:", result["line"])
        print("Output:", result["output"])