import os
import json
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix

def plot_training_history(history_s1, history_s2=None, output_dir="results"):
    """
    Plots training and validation loss, accuracy, precision, and recall.
    Concatenates Stage 1 and Stage 2 histories if provided.
    """
    os.makedirs(output_dir, exist_ok=True)
    
    # Combine metrics
    combined = {}
    metrics_keys = ["loss", "val_loss", "accuracy", "val_accuracy", "precision", "val_precision", "recall", "val_recall"]
    
    for k in metrics_keys:
        s1_vals = history_s1.history.get(k, [])
        s2_vals = history_s2.history.get(k, []) if history_s2 else []
        combined[k] = s1_vals + s2_vals

    epochs = range(1, len(combined["loss"]) + 1)
    split_epoch = len(history_s1.history.get("loss", []))

    fig, axes = plt.subplots(2, 2, figsize=(14, 10))

    # Loss
    axes[0, 0].plot(epochs, combined["loss"], label="Train Loss", color="royalblue")
    axes[0, 0].plot(epochs, combined["val_loss"], label="Val Loss", color="crimson")
    if history_s2:
        axes[0, 0].axvline(x=split_epoch, color="gray", linestyle="--", label="Fine-Tuning Start")
    axes[0, 0].set_title("Categorical Cross-Entropy Loss")
    axes[0, 0].set_xlabel("Epoch")
    axes[0, 0].set_ylabel("Loss")
    axes[0, 0].legend()
    axes[0, 0].grid(True, alpha=0.3)

    # Accuracy
    axes[0, 1].plot(epochs, combined["accuracy"], label="Train Accuracy", color="royalblue")
    axes[0, 1].plot(epochs, combined["val_accuracy"], label="Val Accuracy", color="crimson")
    if history_s2:
        axes[0, 1].axvline(x=split_epoch, color="gray", linestyle="--")
    axes[0, 1].set_title("Classification Accuracy")
    axes[0, 1].set_xlabel("Epoch")
    axes[0, 1].set_ylabel("Accuracy")
    axes[0, 1].legend()
    axes[0, 1].grid(True, alpha=0.3)

    # Precision
    axes[1, 0].plot(epochs, combined["precision"], label="Train Precision", color="royalblue")
    axes[1, 0].plot(epochs, combined["val_precision"], label="Val Precision", color="crimson")
    if history_s2:
        axes[1, 0].axvline(x=split_epoch, color="gray", linestyle="--")
    axes[1, 0].set_title("Precision")
    axes[1, 0].set_xlabel("Epoch")
    axes[1, 0].set_ylabel("Precision")
    axes[1, 0].legend()
    axes[1, 0].grid(True, alpha=0.3)

    # Recall
    axes[1, 1].plot(epochs, combined["recall"], label="Train Recall", color="royalblue")
    axes[1, 1].plot(epochs, combined["val_recall"], label="Val Recall", color="crimson")
    if history_s2:
        axes[1, 1].axvline(x=split_epoch, color="gray", linestyle="--")
    axes[1, 1].set_title("Recall")
    axes[1, 1].set_xlabel("Epoch")
    axes[1, 1].set_ylabel("Recall")
    axes[1, 1].legend()
    axes[1, 1].grid(True, alpha=0.3)

    plt.tight_layout()
    chart_path = os.path.join(output_dir, "training_curves.png")
    plt.savefig(chart_path, dpi=200)
    plt.close()
    print(f"[+] Training curves saved to: {chart_path}")

    # Save numeric log
    df = pd.DataFrame(combined)
    df.insert(0, "epoch", epochs)
    log_path = os.path.join(output_dir, "training_log.csv")
    df.to_csv(log_path, index=False)
    print(f"[+] Training log CSV saved to: {log_path}")

def plot_confusion_matrix(y_true, y_pred, class_names, output_dir="results"):
    """
    Plots a high-resolution normalized confusion matrix with raw counts.
    """
    os.makedirs(output_dir, exist_ok=True)
    cm = confusion_matrix(y_true, y_pred)
    cm_norm = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]

    fig, ax = plt.subplots(figsize=(8, 7))
    im = ax.imshow(cm_norm, interpolation='nearest', cmap=plt.cm.Blues)
    ax.figure.colorbar(im, ax=ax)

    ax.set(xticks=np.arange(cm.shape[1]),
           yticks=np.arange(cm.shape[0]),
           xticklabels=class_names, yticklabels=class_names,
           title="Normalized Confusion Matrix\n(Deepfake & Forensics Detection)",
           ylabel="True Label",
           xlabel="Predicted Label")

    plt.setp(ax.get_xticklabels(), rotation=45, ha="right", rotation_mode="anchor")

    thresh = cm_norm.max() / 2.
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            text_str = f"{cm_norm[i, j]:.2%}\n({cm[i, j]:,})"
            ax.text(j, i, text_str,
                    ha="center", va="center",
                    color="white" if cm_norm[i, j] > thresh else "black",
                    fontsize=10)

    fig.tight_layout()
    cm_path = os.path.join(output_dir, "confusion_matrix.png")
    plt.savefig(cm_path, dpi=200)
    plt.close()
    print(f"[+] Confusion matrix plot saved to: {cm_path}")
    return cm
