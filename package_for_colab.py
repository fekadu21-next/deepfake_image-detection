#!/usr/bin/env python3
"""
=====================================================================================
          ONE-CLICK PACKAGING TOOL FOR GOOGLE COLAB FREE GPU TRAINING
=====================================================================================
- Packages the preprocessed 224x224 dataset into a single optimized zip file.
- Packages the `src/` training module.
- Generates ready-to-upload files for Google Drive.
=====================================================================================
"""

import os
import zipfile
import time

SRC_DATASET = r"D:\image-forensics-project\final_dataset_224"
SRC_CODE = r"D:\image-forensics-project\src"
OUTPUT_DIR = r"D:\image-forensics-project\colab_package"

def zip_directory(dir_path, zip_file_path, desc="directory"):
    print(f"\n[+] Compressing {desc}: {dir_path} -> {zip_file_path}...")
    start = time.time()
    
    file_count = 0
    with zipfile.ZipFile(zip_file_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, _, files in os.walk(dir_path):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, dir_path)
                zf.write(full_path, rel_path)
                file_count += 1
                if file_count % 10000 == 0:
                    print(f"    Archived {file_count:,} files...")

    size_mb = os.path.getsize(zip_file_path) / (1024 * 1024)
    size_gb = size_mb / 1024
    elapsed = time.time() - start
    print(f"  [✓] Done! {file_count:,} files compressed in {elapsed/60:.2f} min. Archive Size: {size_gb:.2f} GB ({size_mb:.1f} MB)")

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print("=" * 80)
    print("   PACKAGING DATASET & SOURCE CODE FOR GOOGLE COLAB")
    print("=" * 80)

    # Check if preprocessed 224 dataset exists, else fallback to final_dataset
    dataset_to_zip = SRC_DATASET if os.path.exists(SRC_DATASET) else r"D:\image-forensics-project\final_dataset"
    print(f"Using dataset: {dataset_to_zip}")

    dataset_zip = os.path.join(OUTPUT_DIR, "dataset_120k_224.zip")
    src_zip = os.path.join(OUTPUT_DIR, "src.zip")

    # 1. Zip source code
    zip_directory(SRC_CODE, src_zip, desc="source code")

    # 2. Zip dataset
    zip_directory(dataset_to_zip, dataset_zip, desc="dataset")

    print("\n" + "=" * 80)
    print("PACKAGING COMPLETE! Ready for Google Drive & Colab")
    print("=" * 80)
    print(f"  1. Upload folder '{OUTPUT_DIR}' (or the zip files) to your Google Drive at:")
    print("     MyDrive/deepfake_project/")
    print(f"  2. Open 'train_in_colab.ipynb' in Google Colab, select T4 GPU, and click Run All!")
    print("=" * 80)

if __name__ == "__main__":
    main()
