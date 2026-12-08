
import ast
import subprocess
import sys
import tempfile
import os
import re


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

    file_path = None

    try:
        # Step 2: Create temporary Python file
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".py",
            delete=False,
            encoding="utf-8"
        ) as temp_file:

            temp_file.write(code)
            file_path = temp_file.name

        # Step 3: Execute Python code
        result = subprocess.run(
            [sys.executable, file_path],
            capture_output=True,
            text=True,
            timeout=3
        )

        actual_output = result.stdout.strip()

        # Step 4: Detect runtime errors
        if result.returncode != 0:

            error_traceback = result.stderr.strip()

            error_line = None
            error_type = "RuntimeError"
            error_message = error_traceback

            # Extract line number from traceback
            pattern = rf'File "{re.escape(file_path)}", line (\d+)'

            matches = re.findall(pattern, error_traceback)

            if matches:
                error_line = int(matches[-1])

            # Extract actual exception type and message
            last_line = error_traceback.splitlines()[-1]

            if ":" in last_line:
                error_type, error_message = last_line.split(":", 1)
                error_type = error_type.strip()
                error_message = error_message.strip()

            return {
                "status": "runtime_error",
                "error_type": error_type,
                "message": error_message,
                "line": error_line,
                "output": actual_output
            }

        # Step 5: Successful execution
        return {
            "status": "no_bug",
            "error_type": None,
            "message": "Code executed successfully.",
            "line": None,
            "output": actual_output
        }

    except subprocess.TimeoutExpired as error:

        partial_output = error.stdout or ""

        if isinstance(partial_output, bytes):
            partial_output = partial_output.decode(
                "utf-8",
                errors="replace"
            )

        return {
            "status": "timeout",
            "error_type": "ExecutionTimeout",
            "message": "Execution exceeded the 3-second time limit.",
            "line": None,
            "output": partial_output.strip()
        }

    except Exception as error:

        return {
            "status": "execution_error",
            "error_type": type(error).__name__,
            "message": str(error),
            "line": None,
            "output": ""
        }

    finally:

        if file_path and os.path.exists(file_path):
            os.remove(file_path)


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
                sys.exit(0)

            if line.lower().strip() == "exit" and not lines:
                sys.exit(0)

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
