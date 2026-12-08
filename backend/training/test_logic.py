from logic_checker import check_logic_error

print("\nNEUROFIX LOGIC TESTER")

actual = input("\nEnter actual output: ")
expected = input("Enter expected output: ")

result = check_logic_error(actual, expected)

print("\n================================")
print("       LOGIC ANALYSIS")
print("================================")

print("Result:", result["status"])
print("Message:", result["message"])

if result["status"] == "logic_error":
    print("Actual:", result["actual_output"])
    print("Expected:", result["expected_output"])

print("================================")