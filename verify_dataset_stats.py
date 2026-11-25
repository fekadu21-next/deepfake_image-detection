import os
import pandas as pd

DATASET_BASE = r"D:\image-forensics-project\final_dataset"
SPLITS_DIR = os.path.join(DATASET_BASE, "splits")

splits = ["train", "validation", "test"]
dfs = {s: pd.read_csv(os.path.join(SPLITS_DIR, f"{s}.csv")) for s in splits}

print("=" * 80)
print("1. OVERALL SPLIT AND CLASS SUMMARY")
print("=" * 80)
summary_rows = []
for s in splits:
    df = dfs[s]
    vc = df["class_label"].value_counts().to_dict()
    summary_rows.append({
        "Split": s.capitalize(),
        "REAL": vc.get("REAL", 0),
        "TAMPERED": vc.get("TAMPERED", 0),
        "SYNTHETIC": vc.get("SYNTHETIC", 0),
        "Total": len(df),
        "Percentage": f"{len(df) / 120000 * 100:.1f}%"
    })
sum_df = pd.DataFrame(summary_rows)
print(sum_df.to_string(index=False))
print("-" * 80)
print(f"Grand Total: {sum(r['Total'] for r in summary_rows):,} images")
print(f"Total REAL: {sum(r['REAL'] for r in summary_rows):,} | Total TAMPERED: {sum(r['TAMPERED'] for r in summary_rows):,} | Total SYNTHETIC: {sum(r['SYNTHETIC'] for r in summary_rows):,}")

print("\n" + "=" * 80)
print("2. SYNTHETIC GENERATOR BREAKDOWN")
print("=" * 80)
for s in splits:
    df = dfs[s]
    synth = df[df["class_label"] == "SYNTHETIC"]
    flux_count = len(synth[synth["archive"].str.contains("part", na=False)])
    sd_count = len(synth[synth["archive"].str.contains("sd|stabledefussion|diffusion", case=False, na=False)])
    mj_count = len(synth[synth["archive"].str.contains("mj|midjourney", case=False, na=False)])
    other = len(synth) - (flux_count + sd_count + mj_count)
    print(f"{s.capitalize():<12}: FLUX={flux_count:>5}, SD={sd_count:>5}, MJ={mj_count:>5}, Other={other:>2} | Total={len(synth)}")

all_synth = pd.concat([dfs[s][dfs[s]["class_label"] == "SYNTHETIC"] for s in splits])
total_flux = len(all_synth[all_synth["archive"].str.contains("part", na=False)])
total_sd = len(all_synth[all_synth["archive"].str.contains("sd|stabledefussion|diffusion", case=False, na=False)])
total_mj = len(all_synth[all_synth["archive"].str.contains("mj|midjourney", case=False, na=False)])
print("-" * 80)
print(f"Total Synthetic: FLUX={total_flux:,} ({total_flux/40000*100:.2f}%), SD={total_sd:,} ({total_sd/40000*100:.2f}%), MJ={total_mj:,} ({total_mj/40000*100:.2f}%) | Total={len(all_synth):,}")

print("\n" + "=" * 80)
print("3. CATEGORY BREAKDOWN PER CLASS & SPLIT")
print("=" * 80)
all_df = pd.concat([dfs[s].assign(split=s) for s in splits], ignore_index=True)
pvt = pd.pivot_table(all_df, index=["category", "class_label"], columns="split", values="sample_id", aggfunc="count", fill_value=0)
pvt = pvt[["train", "validation", "test"]]
pvt["Total"] = pvt.sum(axis=1)
print(pvt.to_string())

print("\n" + "=" * 80)
print("4. TOTAL CATEGORY SUMMARY ACROSS DATASET")
print("=" * 80)
cat_summary = all_df.groupby("category")["sample_id"].count().reset_index(name="Total Images")
cat_summary["Percentage"] = (cat_summary["Total Images"] / len(all_df) * 100).round(2).astype(str) + "%"
print(cat_summary.sort_values(by="Total Images", ascending=False).to_string(index=False))

print("\n" + "=" * 80)
print("5. DISK VERIFICATION (CHECKING FILES EXIST)")
print("=" * 80)
missing_files = 0
for s in splits:
    df = dfs[s]
    for rel_path in df["image_path"]:
        full_path = os.path.join(DATASET_BASE, rel_path)
        if not os.path.exists(full_path):
            missing_files += 1

print(f"Missing files on disk: {missing_files} (0 expected)")
print("=" * 80)
