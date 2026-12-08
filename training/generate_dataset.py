import csv
import random
from pathlib import Path

random.seed(42)

examples = []

def add(code, label, explanation):
    examples.append({
        "code": code.strip(),
        "label": label,
        "explanation": explanation
    })


# =====================================
# 1. SYNTAX ERRORS
# =====================================

syntax_examples = [
    ("if x > 5\n    print(x)", "Missing colon"),
    ("for i in range(5)\n    print(i)", "Missing colon"),
    ("def greet()\n    print('Hello')", "Missing colon"),
    ("while x < 10\n    x += 1", "Missing colon"),
    ("class Student\n    pass", "Missing colon"),
    ("if True print('Hello')", "Invalid conditional syntax"),
    ("for item in items print(item)", "Invalid loop syntax"),
    ("def add(a, b)\n    return a + b", "Missing colon"),
    ("if x == 10\n    print('Ten')", "Missing colon"),
    ("try\n    print(x)\nexcept:\n    pass", "Missing colon"),
]

for code, explanation in syntax_examples:
    add(code, "syntax_error", explanation)

for i in range(10):
    add(
        f"if value_{i} > 10\n    print(value_{i})",
        "syntax_error",
        "Missing colon in conditional"
    )

for i in range(10):
    add(
        f"for number_{i} in range(5)\n    print(number_{i})",
        "syntax_error",
        "Missing colon in loop"
    )

for i in range(10):
    add(
        f"def calculate_{i}(x, y)\n    return x + y",
        "syntax_error",
        "Missing colon in function"
    )

for i in range(10):
    add(
        f"if x == {i}\n    print('Matched')",
        "syntax_error",
        "Missing colon in conditional"
    )


# =====================================
# 2. RUNTIME ERRORS
# =====================================

runtime_examples = [
    ("print(10 / 0)", "Division by zero"),
    ("numbers = [1, 2]\nprint(numbers[5])", "Index out of range"),
    ("print(unknown_variable)", "Undefined variable"),
    ("int('hello')", "Invalid integer conversion"),
    ("'age' + 20", "Type mismatch"),
    ("data = None\nprint(data.name)", "Attribute access on None"),
    ("my_dict = {}\nprint(my_dict['name'])", "Missing dictionary key"),
    ("items = [1, 2]\nitems.remove(5)", "Removing missing item"),
    ("open('missing_file.txt').read()", "File not found"),
    ("print(5 + 'hello')", "Unsupported operand types"),
]

for code, explanation in runtime_examples:
    add(code, "runtime_error", explanation)

for i in range(10):
    add(
        f"values = [1, 2, 3]\nprint(values[{i + 10}])",
        "runtime_error",
        "List index out of range"
    )

for i in range(10):
    add(
        f"result = {i} / 0\nprint(result)",
        "runtime_error",
        "Division by zero"
    )

for i in range(10):
    add(
        f"print(missing_variable_{i})",
        "runtime_error",
        "Undefined variable"
    )

for i in range(10):
    add(
        f"number = int('invalid_{i}')",
        "runtime_error",
        "Invalid integer conversion"
    )


# =====================================
# 3. LOGIC ERRORS
# =====================================

logic_examples = [
    ("age = 20\nif age > 18:\n    print('Minor')",
     "Incorrect condition"),
    ("total = 10\nprice = 20\nprint(total - price)",
     "Incorrect arithmetic"),
    ("numbers = [1, 2, 3]\nprint(numbers[0])",
     "Potentially incorrect index"),
    ("score = 80\nif score < 50:\n    print('Pass')",
     "Incorrect comparison"),
    ("a = 10\nb = 20\nprint(a)\nprint(b)",
     "Does not calculate intended sum"),
    ("length = 5\nwidth = 4\narea = length + width",
     "Incorrect area calculation"),
    ("marks = 90\nif marks >= 35:\n    print('Fail')",
     "Reversed result"),
    ("number = 8\nif number % 2 == 1:\n    print('Even')",
     "Incorrect parity condition"),
    ("numbers = [1, 2, 3]\nprint(len(numbers) - 1)",
     "Potentially incorrect length"),
    ("temperature = 35\nif temperature < 30:\n    print('Hot')",
     "Incorrect threshold"),
]

for code, explanation in logic_examples:
    add(code, "logic_error", explanation)

for i in range(10):
    add(
        f"a = {i + 5}\nb = 2\nprint(a - b)",
        "logic_error",
        "Incorrect operation when addition is intended"
    )

for i in range(10):
    add(
        f"score = {i + 20}\nif score < 35:\n    print('Pass')",
        "logic_error",
        "Potentially incorrect pass condition"
    )

for i in range(10):
    add(
        f"length = {i + 2}\nwidth = 5\narea = length + width",
        "logic_error",
        "Incorrect rectangle area calculation"
    )

for i in range(10):
    add(
        f"number = {i + 2}\nif number % 2 == 1:\n    print('Even')",
        "logic_error",
        "Incorrect even-number condition"
    )


# =====================================
# 4. VALID PYTHON CODE
# =====================================

valid_examples = [
    "print('Hello World')",
    "a = 10\nb = 20\nprint(a + b)",
    "for i in range(5):\n    print(i)",
    "def greet():\n    return 'Hello'",
    "numbers = [1, 2, 3]\nprint(numbers[0])",
    "x = 10\nif x > 5:\n    print('Greater')",
    "name = 'Akshay'\nprint(name)",
    "total = sum([1, 2, 3])\nprint(total)",
    "for i in range(3):\n    print(i * 2)",
    "def square(x):\n    return x * x",
]

for code in valid_examples:
    add(code, "no_bug", "Valid Python example")

for i in range(10):
    add(
        f"value = {i}\nprint(value + 5)",
        "no_bug",
        "Valid arithmetic operation"
    )

for i in range(10):
    add(
        f"for item_{i} in range(5):\n    print(item_{i})",
        "no_bug",
        "Valid loop"
    )

for i in range(10):
    add(
        f"def function_{i}(x):\n    return x + {i}",
        "no_bug",
        "Valid function"
    )

for i in range(10):
    add(
        f"numbers = [{i}, {i + 1}]\nprint(len(numbers))",
        "no_bug",
        "Valid list operation"
    )


# =====================================
# 5. SHUFFLE AND SAVE
# =====================================

random.shuffle(examples)

assert len(examples) == 200, f"Expected 200, got {len(examples)}"

output = Path("dataset/raw/python_bugs.csv")
output.parent.mkdir(parents=True, exist_ok=True)

with output.open("w", newline="", encoding="utf-8") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=["code", "label", "explanation"]
    )

    writer.writeheader()
    writer.writerows(examples)


print("\nNeuroFix AI dataset generated!")
print("Total examples:", len(examples))

for label in sorted(set(x["label"] for x in examples)):

    count = sum(
        x["label"] == label
        for x in examples
    )

    print(label, ":", count)

print("\nSaved:", output)