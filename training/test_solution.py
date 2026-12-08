from solution_generator import generate_solution

code = """
numbers = [10, 20, 30]
print(numbers[10])
"""

result = generate_solution(
    code=code,
    error_type="IndexError",
    error_message="list index out of range",
    line_number=2
)

print("\nNEUROFIX SOLUTION GENERATOR")
print("===========================")

for key, value in result.items():
    print(f"\n{key}: {value}")