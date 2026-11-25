#!/usr/bin/env python3
"""
=====================================================================================
          TEST SET EVALUATION & FORENSIC METRICS ENGINE
=====================================================================================
- Loads best trained model
- Evaluates on the 12,000-image holdout Test Split
- Computes Accuracy, Class-wise Precision, Recall, F1-Score, and Confusion Matrix
=====================================================================================
"""

import os
import argparse
import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.metrics import classification_report

from src.dataset import build_tf_dataset, CLASS_NAMES
from src.utils import plot_confusion_matrix

def parse_args():
    parser = argparse.ArgumentParser(description="Evaluate Trained Forensics Model on Test Set")
    parser.add_argument("--model_path", type=str, default="checkpoints/best_model_effnetv2b2.keras", help="Path to trained .keras model")
    parser.add_argument("--dataset_dir", type=str, default="final_dataset", help="Path to final_dataset directory")
    parser.add_argument("--results_dir", type=str, default="results", help="Directory to save evaluation reports")
    parser.add_argument("--batch_size", type=int, default=64, help="Batch size for evaluation")
    parser.add_argument("--img_size", type=int, default=224, help="Image resolution")
    return parser.parse_args()

def main():
    args = parse_args()
    os.makedirs(args.results_dir, exist_ok=True)

    print("=" * 80)
    print("   DEEPFAKE & SYNTHETIC IMAGE FORENSICS - TEST EVALUATION")
    print("=" * 80)
    print(f"  • Model:       {args.model_path}")
    print(f"  • Dataset:     {args.dataset_dir}")
    print(f"  • Results:     {args.results_dir}")
    print("=" * 80)

    if not os.path.exists(args.model_path):
        raise FileNotFoundError(f"Model file not found: {args.model_path}")

    # 1. Load Model
    print("\n[Step 1/3] Loading trained model weights...")
    model = tf.keras.models.load_model(args.model_path)
    print("  [+] Model successfully loaded.")

    # 2. Load Test Split
    print("\n[Step 2/3] Loading holdout Test Split (12,000 images)...")
    test_csv = os.path.join(args.dataset_dir, "splits", "test.csv")
    test_ds, test_steps, n_test = build_tf_dataset(
        csv_path=test_csv,
        dataset_root=args.dataset_dir,
        batch_size=args.batch_size,
        img_size=(args.img_size, args.img_size),
        is_training=False
    )

    # 3. Predict & Compute Metrics
    print("\n[Step 3/3] Generating predictions on the test set...")
    y_true_list = []
    y_pred_probs = []

    for images, labels in test_ds:
        preds = model(images, training=False)
        y_pred_probs.append(preds.numpy())
        y_true_list.append(np.argmax(labels.numpy(), axis=1))

    y_true = np.concatenate(y_true_list)
    y_pred_probs = np.concatenate(y_pred_probs)
    y_pred = np.argmax(y_pred_probs, axis=1)

    # Overall Accuracy
    accuracy = (y_true == y_pred).mean()
    print("\n" + "=" * 80)
    print(f"OVERALL TEST ACCURACY: {accuracy * 100:.2f}% ({np.sum(y_true == y_pred):,} / {len(y_true):,} correct)")
    print("=" * 80)

    # Classification Report
    report_dict = classification_report(y_true, y_pred, target_names=CLASS_NAMES, output_dict=True)
    report_text = classification_report(y_true, y_pred, target_names=CLASS_NAMES, digits=4)
    print("\n" + report_text)

    # Save Classification Report CSV
    report_df = pd.DataFrame(report_dict).transpose()
    report_csv = os.path.join(args.results_dir, "classification_report.csv")
    report_df.to_csv(report_csv)
    print(f"[+] Classification report CSV saved to: {report_csv}")

    # Plot & Save Confusion Matrix
    plot_confusion_matrix(y_true, y_pred, class_names=CLASS_NAMES, output_dir=args.results_dir)
    print("=" * 80)
    print("EVALUATION FINISHED SUCCESSFULLY!")
    print("=" * 80)

if __name__ == "__main__":
    main()
