#!/usr/bin/env python3
"""
=====================================================================================
          PRODUCTION TRAINING ENGINE: DEEPFAKE & FORENSICS DETECTION
=====================================================================================
- Model Architecture: EfficientNetV2-B2 with Fused-MBConv
- Framework: TensorFlow 2.x / Keras with Mixed Precision (FP16)
- Protocol: 2-Stage Training (4 Warmup + up to 16 Fine-Tuning Epochs = 20 Max)
- Callbacks: ModelCheckpoint (Best Weights), EarlyStopping, ReduceLROnPlateau
=====================================================================================
"""

import os
import argparse
import tensorflow as tf

from src.dataset import load_all_splits
from src.model import build_forensics_model, setup_finetuning
from src.utils import plot_training_history

def parse_args():
    parser = argparse.ArgumentParser(description="Train Forensics Detection Model (EfficientNetV2-B2)")
    parser.add_argument("--dataset_dir", type=str, default="final_dataset", help="Path to final_dataset directory")
    parser.add_argument("--checkpoint_dir", type=str, default="checkpoints", help="Directory to save model checkpoints")
    parser.add_argument("--results_dir", type=str, default="results", help="Directory to save training curves and logs")
    parser.add_argument("--batch_size", type=int, default=64, help="Batch size for training and evaluation")
    parser.add_argument("--img_size", type=int, default=224, help="Image resolution (height and width)")
    parser.add_argument("--stage1_epochs", type=int, default=4, help="Number of warmup epochs with frozen backbone")
    parser.add_argument("--stage2_epochs", type=int, default=16, help="Maximum fine-tuning epochs")
    parser.add_argument("--unfreeze_layers", type=int, default=50, help="Number of top backbone layers to unfreeze")
    parser.add_argument("--s1_lr", type=float, default=1e-3, help="Stage 1 learning rate")
    parser.add_argument("--s2_lr", type=float, default=5e-5, help="Stage 2 learning rate")
    return parser.parse_args()

def main():
    args = parse_args()
    os.makedirs(args.checkpoint_dir, exist_ok=True)
    os.makedirs(args.results_dir, exist_ok=True)

    print("=" * 80)
    print("   DEEPFAKE & SYNTHETIC IMAGE FORENSICS - TRAINING ENGINE")
    print("=" * 80)
    print(f"  • Dataset Directory:  {args.dataset_dir}")
    print(f"  • Checkpoint Save:    {args.checkpoint_dir}")
    print(f"  • Results Save:       {args.results_dir}")
    print(f"  • Image Dimensions:   ({args.img_size}, {args.img_size}, 3)")
    print(f"  • Batch Size:         {args.batch_size}")
    print(f"  • Stage 1 (Warmup):   {args.stage1_epochs} epochs (lr={args.s1_lr})")
    print(f"  • Stage 2 (FineTune): up to {args.stage2_epochs} epochs (lr={args.s2_lr})")
    print(f"  • Max Total Epochs:   {args.stage1_epochs + args.stage2_epochs} epochs")
    print("=" * 80)

    # 1. Load Data
    print("\n[Step 1/4] Building high-performance tf.data pipelines...")
    img_dims = (args.img_size, args.img_size)
    (train_ds, train_steps), (val_ds, val_steps), (test_ds, test_steps) = load_all_splits(
        dataset_root=args.dataset_dir,
        batch_size=args.batch_size,
        img_size=img_dims
    )

    # 2. Build Model
    print("\n[Step 2/4] Building EfficientNetV2-B2 with Mixed Precision...")
    model, base_model = build_forensics_model(
        input_shape=(args.img_size, args.img_size, 3),
        num_classes=3,
        learning_rate=args.s1_lr
    )
    model.summary()

    # Best model path
    best_model_path = os.path.join(args.checkpoint_dir, "best_model_effnetv2b2.keras")

    # Callbacks
    callbacks_stage1 = [
        tf.keras.callbacks.ModelCheckpoint(
            filepath=best_model_path,
            monitor="val_accuracy",
            mode="max",
            save_best_only=True,
            verbose=1
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.2,
            patience=2,
            min_lr=1e-6,
            verbose=1
        )
    ]

    # 3. Stage 1 Execution (Head Warm-up)
    print(f"\n[Step 3/4] >>> STARTING STAGE 1: Head Warm-up ({args.stage1_epochs} Epochs)...")
    history_s1 = model.fit(
        train_ds,
        steps_per_epoch=train_steps,
        validation_data=val_ds,
        validation_steps=val_steps,
        epochs=args.stage1_epochs,
        callbacks=callbacks_stage1,
        verbose=1
    )

    # 4. Stage 2 Setup (Deep Fine-Tuning)
    print(f"\n[Step 4/4] >>> PREPARING STAGE 2: Deep Fine-Tuning (Top {args.unfreeze_layers} layers unfrozen)...")
    model = setup_finetuning(
        model=model,
        base_model=base_model,
        unfreeze_layers=args.unfreeze_layers,
        learning_rate=args.s2_lr
    )

    callbacks_stage2 = [
        tf.keras.callbacks.ModelCheckpoint(
            filepath=best_model_path,
            monitor="val_accuracy",
            mode="max",
            save_best_only=True,
            verbose=1
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.2,
            patience=2,
            min_lr=1e-7,
            verbose=1
        ),
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=3,
            restore_best_weights=True,
            verbose=1
        )
    ]

    total_max_epochs = args.stage1_epochs + args.stage2_epochs
    print(f"\n>>> STARTING STAGE 2: Running up to {total_max_epochs} total epochs (with EarlyStopping)...")
    history_s2 = model.fit(
        train_ds,
        steps_per_epoch=train_steps,
        validation_data=val_ds,
        validation_steps=val_steps,
        initial_epoch=args.stage1_epochs,
        epochs=total_max_epochs,
        callbacks=callbacks_stage2,
        verbose=1
    )

    # 5. Save History & Plots
    print("\n[+] Training Complete! Generating training performance plots...")
    plot_training_history(history_s1, history_s2, output_dir=args.results_dir)

    # Save final model state
    final_model_path = os.path.join(args.checkpoint_dir, "final_model_effnetv2b2.keras")
    model.save(final_model_path)
    print(f"[+] Final model saved to: {final_model_path}")
    print(f"[+] Best checkpoint saved to: {best_model_path}")
    print("=" * 80)

if __name__ == "__main__":
    main()
