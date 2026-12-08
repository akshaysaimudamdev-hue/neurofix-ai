import re


def generate_solution(code, error_type, error_message, line_number=None):

    lines = code.splitlines()

    error_line = ""

    if line_number and 1 <= line_number <= len(lines):
        error_line = lines[line_number - 1].strip()

    solution = {
        "available": True,
        "title": "",
        "explanation": "",
        "suggestion": "",
        "suggested_code": None
    }

    # 1. INDEX ERROR
    if error_type == "IndexError":

        solution["title"] = "Fix List Index Out of Range"

        solution["explanation"] = (
            "Your program is trying to access a list position "
            "that does not exist."
        )

        solution["suggestion"] = (
            "Check the list length before accessing an element. "
            "Remember that Python list indexes start at 0."
        )

        solution["suggested_code"] = (
            "# Check the index before accessing the list\n"
            "if 0 <= index < len(numbers):\n"
            "    print(numbers[index])\n"
            "else:\n"
            "    print('Index out of range')"
        )

    # 2. ZERO DIVISION ERROR
    elif error_type == "ZeroDivisionError":

        solution["title"] = "Prevent Division by Zero"

        solution["explanation"] = (
            "Your program is attempting to divide a number by zero. "
            "Python does not allow division by zero."
        )

        solution["suggestion"] = (
            "Check whether the denominator is zero before performing "
            "the division."
        )

        solution["suggested_code"] = (
            "if denominator != 0:\n"
            "    result = numerator / denominator\n"
            "    print(result)\n"
            "else:\n"
            "    print('Cannot divide by zero')"
        )

    # 3. NAME ERROR
    elif error_type == "NameError":

        match = re.search(
            r"name '([^']+)' is not defined",
            error_message
        )

        variable = match.group(1) if match else "variable"

        solution["title"] = "Fix Undefined Variable"

        solution["explanation"] = (
            f"Python cannot find a variable named '{variable}'. "
            "It may not have been declared or may contain a spelling mistake."
        )

        solution["suggestion"] = (
            f"Check the spelling of '{variable}' and make sure it is "
            "defined before you use it."
        )

        solution["suggested_code"] = (
            f"# Define the variable before using it\n"
            f"{variable} = 10\n"
            f"print({variable})"
        )

    # 4. TYPE ERROR
    elif error_type == "TypeError":

        solution["title"] = "Fix Incompatible Data Types"

        solution["explanation"] = (
            "Your program is performing an operation on incompatible "
            "data types."
        )

        solution["suggestion"] = (
            "Check the types of the variables. Convert them to compatible "
            "types before performing the operation."
        )

        solution["suggested_code"] = (
            "# Convert values to compatible types\n"
            "number = 10\n"
            "text = '20'\n"
            "result = number + int(text)\n"
            "print(result)"
        )

    # 5. KEY ERROR
    elif error_type == "KeyError":

        solution["title"] = "Fix Missing Dictionary Key"

        solution["explanation"] = (
            "Your program is trying to access a dictionary key "
            "that does not exist."
        )

        solution["suggestion"] = (
            "Use the get() method or check whether the key exists "
            "before accessing it."
        )

        solution["suggested_code"] = (
            "student = {'name': 'Akshay'}\n"
            "value = student.get('age', 'Key not found')\n"
            "print(value)"
        )

    # 6. ATTRIBUTE ERROR
    elif error_type == "AttributeError":

        solution["title"] = "Fix Invalid Object Attribute"

        solution["explanation"] = (
            "Your program is accessing an attribute or method "
            "that does not exist on this object."
        )

        solution["suggestion"] = (
            "Verify the object's data type and check the spelling "
            "of the attribute or method."
        )

        solution["suggested_code"] = (
            "# Check available attributes and methods\n"
            "print(type(your_variable))\n"
            "print(dir(your_variable))"
        )

    # 7. SYNTAX ERROR
    elif error_type == "SyntaxError":

        solution["title"] = "Fix Python Syntax"

        solution["explanation"] = (
            "Python found invalid syntax in your program."
        )

        solution["suggestion"] = (
            "Check brackets, quotation marks, colons, indentation "
            "and Python statement structure."
        )

        solution["suggested_code"] = None

    # 8. EXECUTION TIMEOUT
    elif error_type == "ExecutionTimeout":

        solution["title"] = "Fix Execution Timeout"

        solution["explanation"] = (
            "Your program did not finish within the allowed execution time."
        )

        solution["suggestion"] = (
            "Check for infinite loops, missing loop exit conditions "
            "and unnecessarily expensive operations."
        )

        solution["suggested_code"] = None

    # UNKNOWN ERROR
    else:

        solution["available"] = False
        solution["title"] = "No Automatic Suggestion Available"

        solution["explanation"] = (
            "NeuroFix could not generate a reliable correction "
            "for this error."
        )

        solution["suggestion"] = (
            "Review the error message and inspect the affected line."
        )

    return solution
