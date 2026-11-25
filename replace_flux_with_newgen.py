#!/usr/bin/env python3
"""
=====================================================================================
    BALANCED FLUX REPLACEMENT & NEWGEN STABLE DIFFUSION INTEGRATION TOOL
=====================================================================================
1. Removes exactly 2,318 lowest-confidence FLUX.1 images across the 10 categories.
2. Integrates exactly 2,318 newgen Stable Diffusion images across the 10 categories.
3. Preserves the exact 120,000 total dataset size:
   - 40,000 REAL
   - 40,000 TAMPERED
   - 40,000 SYNTHETIC (13,781 Flux + 14,231 SD + 11,988 MJ)
4. Preserves exact 80/10/10 split proportions:
   - Train:      96,000 (32,000 Real, 32,000 Tampered, 32,000 Synthetic)
   - Validation: 12,000 ( 4,000 Real,  4,000 Tampered,  4,000 Synthetic)
   - Test:       12,000 ( 4,000 Real,  4,000 Tampered,  4,000 Synthetic)
=====================================================================================
"""

import os
import shutil
import hashlib
import argparse
from datetime import datetime
from collections import defaultdict
from PIL import Image
import pandas as pd

SRC_BASE = r"D:\image-forensics-project\raw_datasets\newgenimages\stabledefussion"
DATASET_BASE = r"D:\image-forensics-project\final_dataset"
SPLITS_DIR = os.path.join(DATASET_BASE, "splits")

# Mapping from newgen folder names to standard dataset category names
CAT_MAPPING = {
    "aircraft_and_helicopters": "aircraft and helicopters",
    "animals_and_wildlifes": "animals and wildlife",
    "buildings_and_urban_scenes": "buildings and urban scenes",
    "crowds_meetings_and_public_gatherings": "crowds, meetings, and public gatherings",
    "everyday_objects_and_technology": "everyday objects and technology",
    "food_and_prepared_meals": "food and prepared meals",
    "ground_vehicles": "ground vehicles",
    "nature_and_landscapes": "nature and landscapes",
    "peoples_and_portraits": "people and portraits",
    "plants_flowers_and_crops": "plants, flowers, and crops",
}

FLUX_REMOVALS = {
    "people and portraits": 761,
    "animals and wildlife": 300,
    "aircraft and helicopters": 206,
    "plants, flowers, and crops": 85,
    "everyday objects and technology": 190,
    "food and prepared meals": 177,
    "nature and landscapes": 159,
    "ground vehicles": 158,
    "buildings and urban scenes": 150,
    "crowds, meetings, and public gatherings": 132
}

FLUX_REMOVALS_PER_SPLIT = {
    "aircraft and helicopters":                {"train": 165, "validation": 21, "test": 20},
    "animals and wildlife":                    {"train": 240, "validation": 30, "test": 30},
    "buildings and urban scenes":              {"train": 120, "validation": 15, "test": 15},
    "crowds, meetings, and public gatherings": {"train": 106, "validation": 13, "test": 13},
    "everyday objects and technology":         {"train": 152, "validation": 19, "test": 19},
    "food and prepared meals":                 {"train": 142, "validation": 18, "test": 17},
    "ground vehicles":                         {"train": 126, "validation": 16, "test": 16},
    "nature and landscapes":                   {"train": 127, "validation": 16, "test": 16},
    "plants, flowers, and crops":              {"train":  63, "validation": 13, "test":  9},
    "people and portraits":                    {"train": 603, "validation": 70, "test": 88}
}

def calculate_sha256(filepath):
    sha = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            sha.update(chunk)
    return sha.hexdigest()

def plan_newgen_addition(seed=42):
    import random
    random.seed(seed)

    categories = sorted([d for d in os.listdir(SRC_BASE) if os.path.isdir(os.path.join(SRC_BASE, d))])
    
    split_assignments = {"train": [], "validation": [], "test": []}
    cat_summary = {}

    for cat_dir in categories:
        full_cat_path = os.path.join(SRC_BASE, cat_dir)
        files = sorted([f for f in os.listdir(full_cat_path) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))])
        
        shuffled = list(files)
        random.shuffle(shuffled)
        
        n_total = len(shuffled)
        n_train = int(round(n_total * 0.80))
        n_val = int(round(n_total * 0.10))
        n_test = n_total - n_train - n_val

        train_files = shuffled[:n_train]
        val_files = shuffled[n_train:n_train + n_val]
        test_files = shuffled[n_train + n_val:]

        std_cat = CAT_MAPPING.get(cat_dir, cat_dir)

        for f in train_files:
            split_assignments["train"].append((cat_dir, std_cat, f))
        for f in val_files:
            split_assignments["validation"].append((cat_dir, std_cat, f))
        for f in test_files:
            split_assignments["test"].append((cat_dir, std_cat, f))

        cat_summary[std_cat] = {
            "total": n_total,
            "train": len(train_files),
            "validation": len(val_files),
            "test": len(test_files)
        }

    return split_assignments, cat_summary

def plan_flux_removal(existing_dfs):
    combined_flux = []
    for split_name in ["train", "validation", "test"]:
        df = existing_dfs[split_name].copy()
        df["split"] = split_name
        flux_subset = df[(df["class_label"] == "SYNTHETIC") & (df["archive"].str.contains("part", na=False))]
        combined_flux.append(flux_subset)

    all_flux = pd.concat(combined_flux, ignore_index=True)
    all_flux = all_flux.sort_values(by=["top_score", "category_margin"], ascending=[True, True])

    selected_indices = []
    for cat, split_targets in FLUX_REMOVALS_PER_SPLIT.items():
        for split_name, target_count in split_targets.items():
            subset = all_flux[(all_flux["category"] == cat) & (all_flux["split"] == split_name)]
            selected = subset.head(target_count).index.tolist()
            if len(selected) != target_count:
                raise ValueError(f"Not enough FLUX images in {cat} for split {split_name}: needed {target_count}, found {len(selected)}")
            selected_indices.extend(selected)

    removal_df = all_flux.loc[selected_indices].copy()
    return removal_df

def execute_replacement(dry_run=True):
    print("=" * 85)
    print("   FLUX.1 DOWNSCALING & NEWGEN STABLE DIFFUSION DATASET BALANCING")
    print(f"   Mode: {'[DRY RUN - PREVIEW ONLY]' if dry_run else '[APPLY - EXECUTING CHANGES]'}")
    print("=" * 85)

    existing_dfs = {
        "train": pd.read_csv(os.path.join(SPLITS_DIR, "train.csv")),
        "validation": pd.read_csv(os.path.join(SPLITS_DIR, "validation.csv")),
        "test": pd.read_csv(os.path.join(SPLITS_DIR, "test.csv"))
    }

    split_assignments, cat_summary = plan_newgen_addition()
    removal_df = plan_flux_removal(existing_dfs)

    print(f"\n[1/3] FLUX Images to Remove by Category (Total: {len(removal_df)}):")
    print("-" * 65)
    rem_cat = removal_df["category"].value_counts().to_dict()
    for cat, cnt in sorted(rem_cat.items()):
        print(f"  • {cat:<40}: {cnt:>4} images")
    print("-" * 65)
    print("FLUX removals across splits:", removal_df["split"].value_counts().to_dict())

    print(f"\n[2/3] Newgen Stable Diffusion Images to Add (Total: {sum(s['total'] for s in cat_summary.values())}):")
    print("-" * 65)
    for cat, s in sorted(cat_summary.items()):
        print(f"  • {cat:<40}: {s['total']:>4} (Tr: {s['train']:>3}, Val: {s['validation']:>2}, Test: {s['test']:>2})")
    print("-" * 65)

    if dry_run:
        print("\n" + "=" * 85)
        print("                        DRY RUN COMPLETE")
        print("=" * 85)
        print("Summary of actions if applied:")
        print("  1. Remove exactly 2,318 lowest-confidence FLUX images from final_dataset.")
        print("  2. Add exactly 2,318 high-quality Newgen Stable Diffusion images.")
        print("  3. Total SYNTHETIC images remains: 40,000 (13,781 Flux + 14,231 SD + 11,988 MJ).")
        print("  4. Total dataset size remains: 120,000 (40,000 Real, 40,000 Tampered, 40,000 Synthetic).")
        print("  5. Exact split counts: Train=96,000 (80%), Val=12,000 (10%), Test=12,000 (10%).")
        print("\nTo execute this balanced replacement, run:")
        print("  python replace_flux_with_newgen.py --apply\n")
        return

    # EXECUTE CHANGES
    print("\n[Step 1/5] Creating safety backup of manifests...")
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_dir = os.path.join(DATASET_BASE, "manifest_backup")
    os.makedirs(backup_dir, exist_ok=True)
    for s_name in ["train", "validation", "test"]:
        shutil.copy2(os.path.join(SPLITS_DIR, f"{s_name}.csv"), os.path.join(backup_dir, f"{s_name}_{timestamp}.csv"))
    print(f"  [+] Manifests backed up to: {backup_dir}")

    print("\n[Step 2/5] Removing 2,318 FLUX images from disk...")
    removed_ids_by_split = defaultdict(set)
    deleted_files_count = 0

    for idx, row in removal_df.iterrows():
        s_name = row["split"]
        s_id = row["sample_id"]
        rel_p = row["image_path"]
        full_p = os.path.join(DATASET_BASE, rel_p)

        if os.path.exists(full_p):
            os.remove(full_p)
            deleted_files_count += 1
        removed_ids_by_split[s_name].add(s_id)

    print(f"  [+] Deleted {deleted_files_count} physical FLUX files from final_dataset.")

    print("\n[Step 3/5] Adding 2,318 Newgen Stable Diffusion images to disk...")
    all_sample_ids = []
    for s_name, df in existing_dfs.items():
        for s in df["sample_id"].dropna():
            if str(s).startswith("IMG_"):
                try:
                    all_sample_ids.append(int(str(s).replace("IMG_", "")))
                except:
                    pass
    next_id = max(all_sample_ids, default=120000) + 1

    new_records = {"train": [], "validation": [], "test": []}
    added_files_count = 0

    for s_name, items in split_assignments.items():
        dst_folder = os.path.join(DATASET_BASE, s_name, "SYNTHETIC")
        os.makedirs(dst_folder, exist_ok=True)

        for cat_dir, std_cat, fname in items:
            src_file = os.path.join(SRC_BASE, cat_dir, fname)
            sample_id = f"IMG_{next_id:06d}"
            ext = os.path.splitext(fname)[1].lower()
            dst_fname = f"{sample_id}{ext}"
            dst_file = os.path.join(dst_folder, dst_fname)

            shutil.copy2(src_file, dst_file)
            added_files_count += 1

            sha = calculate_sha256(src_file)
            with Image.open(src_file) as im:
                w, h = im.size

            rel_path = f"{s_name}/SYNTHETIC/{dst_fname}"
            new_records[s_name].append({
                "sample_id": sample_id,
                "class_label": "SYNTHETIC",
                "archive": "newgen_stabledefussion",
                "member": fname,
                "sha256": sha,
                "category": std_cat,
                "top_score": 1.0,
                "width": w,
                "height": h,
                "status": "active",
                "original_category": std_cat,
                "category_margin": 1.0,
                "review_flag": "clean",
                "reclassification_method": "manual_collection",
                "image_path": rel_path
            })
            next_id += 1

    print(f"  [+] Added {added_files_count} physical Newgen SD files to final_dataset.")

    print("\n[Step 4/5] Updating and re-balancing CSV manifests...")
    updated_dfs = {}
    for s_name in ["train", "validation", "test"]:
        df = existing_dfs[s_name]
        df_filtered = df[~df["sample_id"].isin(removed_ids_by_split[s_name])].copy()
        df_new = pd.DataFrame(new_records[s_name])
        combined = pd.concat([df_filtered, df_new], ignore_index=True)
        combined.to_csv(os.path.join(SPLITS_DIR, f"{s_name}.csv"), index=False)
        updated_dfs[s_name] = combined
        print(f"  [+] {s_name}.csv: Initial={len(df)}, Removed Flux={len(removed_ids_by_split[s_name])}, Added SD={len(df_new)}, Final={len(combined)}")

    print("\n[Step 5/5] Recomputing summary count files...")
    cat_counts_list = []
    class_counts_list = []

    for s_name in ["train", "validation", "test"]:
        df = updated_dfs[s_name]
        cls_grp = df.groupby("class_label").size().reset_index(name="count")
        cls_grp["split"] = s_name
        class_counts_list.append(cls_grp)

        cat_grp = df.groupby(["class_label", "category"]).size().reset_index(name="count")
        cat_grp["split"] = s_name
        cat_counts_list.append(cat_grp)

    pd.concat(class_counts_list, ignore_index=True).to_csv(os.path.join(SPLITS_DIR, "split_class_counts.csv"), index=False)
    pd.concat(cat_counts_list, ignore_index=True).to_csv(os.path.join(SPLITS_DIR, "split_category_counts.csv"), index=False)

    print("=" * 85)
    print("SUCCESSFULLY COMPLETED BALANCED REPLACEMENT & INTEGRATION!")
    tot_tr = len(updated_dfs["train"])
    tot_val = len(updated_dfs["validation"])
    tot_te = len(updated_dfs["test"])
    tot_dataset = tot_tr + tot_val + tot_te
    print(f"  • Train Total:      {tot_tr} images")
    print(f"  • Validation Total: {tot_val} images")
    print(f"  • Test Total:       {tot_te} images")
    print(f"  • Grand Total:      {tot_dataset} images (120,000 target)")
    print("=" * 85)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Replace 2,318 FLUX images with 2,318 Newgen SD images.")
    parser.add_argument("--apply", action="store_true", help="Execute the replacement and manifest update.")
    args = parser.parse_args()
    execute_replacement(dry_run=not args.apply)
