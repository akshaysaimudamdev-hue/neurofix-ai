import pandas as pd
import ast
from pathlib import Path

# Load dataset
file_path = Path("dataset/raw/python_bugs.csv")

df = pd.read_csv(file_path)

print("\n========== NEUROFIX AI ==========")
print("DATASET VALIDATION")
print("================================")

# 1. Check total examples
print("\nTotal examples:", len(df))

# 2. Check missing values
print("\nMissing values:")
print(df.isnull().sum())

# 3. Check duplicate code
duplicates = df[df.duplicated(subset=["code"], keep=False)]

print("\nDuplicate code examples:", len(duplicates))

if not duplicates.empty:
    print(duplicates[["code", "label"]].to_string(index=False))

# 4. Check class distribution
print("\nClass distribution:")
print(df["label"].value_counts())

# 5. Validate Python syntax
syntax_mismatches = []

for index, row in df.iterrows():

    code = str(row["code"])
    label = row["label"]

    try:
        ast.parse(code)
        syntax_valid = True

    except SyntaxError:
        syntax_valid = False

    if label == "syntax_error" and syntax_valid:
        syntax_mismatches.append(
            (index, label, "Expected syntax error but code parses")
        )

    elif label != "syntax_error" and not syntax_valid:
        syntax_mismatches.append(
            (index, label, "Non-syntax example contains syntax error")
        )

print("\nSyntax mismatches:", len(syntax_mismatches))

for mismatch in syntax_mismatches:
    print(mismatch)

# 6. Check allowed labels
allowed_labels = {
    "syntax_error",
    "runtime_error",
    "logic_error",
    "no_bug"
}

invalid_labels = df[~df["label"].isin(allowed_labels)]

print("\nInvalid labels:", len(invalid_labels))

# 7. Check empty code
empty_code = df[
    df["code"].isna() |
    (df["code"].astype(str).str.strip() == "")
]

print("Empty code examples:", len(empty_code))

# 8. Save validation report
report = {
    "total_examples": len(df),
    "duplicate_examples": len(duplicates),
    "syntax_mismatches": len(syntax_mismatches),
    "invalid_labels": len(invalid_labels),
    "empty_examples": len(empty_code)
}

Path("dataset/processed").mkdir(
    parents=True,
    exist_ok=True
)

pd.DataFrame([report]).to_csv(
    "dataset/processed/validation_report.csv",
    index=False
)

print("\nValidation report saved!")

print("\n========== VALIDATION COMPLETE ==========")