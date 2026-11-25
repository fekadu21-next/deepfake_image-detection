#!/usr/bin/env python3
"""
=====================================================================================
          HIGH-SPEED MULTI-CORE DATASET PREPROCESSING & 224x224 RESIZING
=====================================================================================
- Converts all 120,000 images to exact (224, 224, 3) RGB format using high-quality LANCZOS.
- Squeezes dataset size from 41.5 GB down to ~2.8 GB for lightning-fast Colab transfer.
- Uses 8 parallel CPU processes for maximum throughput.
- Creates `final_dataset_224` while keeping original `final_dataset` safe and untouched.
=====================================================================================
"""

import os
import shutil
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image
import pandas as pd

SRC_DIR = r"D:\image-forensics-project\final_dataset"
DST_DIR = r"D:\image-forensics-project\final_dataset_224"
SPLITS_DIR = os.path.join(SRC_DIR, "splits")
TARGET_SIZE = (224, 224)

def process_single_image(args):
    src_path, dst_path = args
    try:
        os.makedirs(os.path.dirname(dst_path), exist_ok=True)
        with Image.open(src_path) as img:
            # Convert RGBA, Grayscale, or CMYK to standard 3-channel RGB
            if img.mode != "RGB":
                img = img.convert("RGB")
            # High-quality Lanczos resampling
            resized = img.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
            # Save as optimized JPEG
            resized.save(dst_path, "JPEG", quality=92, optimize=True)
        return True, None
    except Exception as e:
        return False, str(e)

def main():
    start_time = time.time()
    print("=" * 80)
    print("   MULTI-CORE DATASET RESIZING TO 224x224 (8 CPU PROCESSES)")
    print("=" * 80)
    print(f"  • Source Directory: {SRC_DIR}")
    print(f"  • Target Directory: {DST_DIR}")
    print(f"  • Target Dimensions: {TARGET_SIZE[0]} x {TARGET_SIZE[1]} x 3")
    print("=" * 80)

    # 1. Prepare Target Directory & Copy Splits
    dst_splits_dir = os.path.join(DST_DIR, "splits")
    os.makedirs(dst_splits_dir, exist_ok=True)

    splits = ["train", "validation", "test"]
    tasks = []

    print("\n[Step 1/3] Reading manifests and mapping file paths...")
    for s in splits:
        src_csv = os.path.join(SPLITS_DIR, f"{s}.csv")
        dst_csv = os.path.join(dst_splits_dir, f"{s}.csv")
        df = pd.read_csv(src_csv)

        # Update width and height in new manifest
        df["width"] = TARGET_SIZE[0]
        df["height"] = TARGET_SIZE[1]
        
        # Ensure image paths point to .jpg extensions in target
        new_paths = []
        for rel_path in df["image_path"]:
            base_rel, _ = os.path.splitext(rel_path)
            new_rel = f"{base_rel}.jpg"
            new_paths.append(new_rel)
            
            src_full = os.path.join(SRC_DIR, rel_path)
            dst_full = os.path.join(DST_DIR, new_rel)
            tasks.append((src_full, dst_full))

        df["image_path"] = new_paths
        df.to_csv(dst_csv, index=False)
        print(f"  [+] {s}.csv: {len(df):,} image tasks mapped.")

    total_tasks = len(tasks)
    print(f"\n[Step 2/3] Total images to resize: {total_tasks:,}")
    print(f"[Step 3/3] Launching parallel processing across {os.cpu_count()} CPU cores...")

    num_workers = min(os.cpu_count() or 4, 8)
    completed = 0
    failed = 0
    chunksize = 200

    with ProcessPoolExecutor(max_workers=num_workers) as executor:
        for success, err in executor.map(process_single_image, tasks, chunksize=chunksize):
            completed += 1
            if not success:
                failed += 1
            if completed % 10000 == 0 or completed == total_tasks:
                elapsed = time.time() - start_time
                fps = completed / elapsed if elapsed > 0 else 0
                eta_sec = (total_tasks - completed) / fps if fps > 0 else 0
                print(f"  Progress: {completed:,} / {total_tasks:,} ({completed/total_tasks*100:.1f}%) | Speed: {fps:.1f} img/s | ETA: {eta_sec/60:.1f} min")

    elapsed_total = time.time() - start_time
    print("\n" + "=" * 80)
    print("RESIZING & PREPROCESSING COMPLETE!")
    print(f"  • Successfully processed: {completed - failed:,} images")
    print(f"  • Failures: {failed}")
    print(f"  • Total time: {elapsed_total / 60:.2f} minutes ({completed/elapsed_total:.1f} img/sec)")
    print(f"  • Output location: {DST_DIR}")
    print("=" * 80)

if __name__ == "__main__":
    main()
