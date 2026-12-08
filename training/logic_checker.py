def check_logic_error(actual_output, expected_output):

    actual = actual_output.strip()
    expected = expected_output.strip()

    if actual == expected:
        return {
            "status": "correct",
            "message": "Actual output matches expected output."
        }

    return {
        "status": "logic_error",
        "message": "Actual output does not match expected output.",
        "actual_output": actual,
        "expected_output": expected
    }