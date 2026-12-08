import pandas as pd
import joblib

from pathlib import Path

from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer

from sklearn.model_selection import train_test_split

from sklearn.svm import LinearSVC
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    ConfusionMatrixDisplay
)

import matplotlib.pyplot as plt


print("\n================================")
print("       NEUROFIX AI TRAINING")
print("================================")


# 1. LOAD DATASET

df = pd.read_csv("dataset/raw/python_bugs.csv")

df = df.dropna(subset=["code", "label"])

X = df["code"].astype(str)
y = df["label"].astype(str)

print("\nDataset loaded:", len(df))


# 2. SPLIT DATASET

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("Training examples:", len(X_train))
print("Testing examples:", len(X_test))


# 3. DEFINE MODELS

models = {

    "Linear SVM": LinearSVC(
        class_weight="balanced",
        random_state=42
    ),

    "Logistic Regression": LogisticRegression(
        max_iter=2000,
        class_weight="balanced"
    ),

    "Naive Bayes": MultinomialNB()

}


results = {}
trained_models = {}


# 4. TRAIN ALL MODELS

for name, classifier in models.items():

    print("\nTraining:", name)

    pipeline = Pipeline([

        (
            "tfidf",
            TfidfVectorizer(
                analyzer="char",
                ngram_range=(2, 5),
                max_features=5000
            )
        ),

        ("classifier", classifier)

    ])

    pipeline.fit(X_train, y_train)

    predictions = pipeline.predict(X_test)

    accuracy = accuracy_score(
        y_test,
        predictions
    )

    results[name] = accuracy

    trained_models[name] = pipeline

    print("Accuracy:", round(accuracy * 100, 2), "%")

    print("\nClassification Report:")

    print(
        classification_report(
            y_test,
            predictions,
            zero_division=0
        )
    )


# 5. SELECT BEST MODEL

best_name = max(
    results,
    key=results.get
)

best_model = trained_models[best_name]


# 6. SAVE MODEL

Path("models").mkdir(
    parents=True,
    exist_ok=True
)

joblib.dump(
    best_model,
    "models/neurofix_model.joblib"
)


# 7. DISPLAY RESULTS

print("\n================================")
print("       TRAINING RESULTS")
print("================================")

for name, accuracy in results.items():

    print(
        name,
        ":",
        round(accuracy * 100, 2),
        "%"
    )


print("\nBest baseline model:", best_name)

print("\nModel saved successfully!")

# 8. CONFUSION MATRIX

predictions = best_model.predict(X_test)

cm = confusion_matrix(
    y_test,
    predictions,
    labels=best_model.classes_
)

display = ConfusionMatrixDisplay(
    confusion_matrix=cm,
    display_labels=best_model.classes_
)

display.plot(
    xticks_rotation=45
)

plt.tight_layout()

plt.savefig(
    "models/confusion_matrix.png"
)

plt.show()

print("\nNeuroFix AI training completed!")