import os
import pandas as pd
import tensorflow as tf
from tensorflow.keras import layers

CLASS_MAPPING = {
    "REAL": 0,
    "TAMPERED": 1,
    "SYNTHETIC": 2
}
CLASS_NAMES = ["REAL", "TAMPERED", "SYNTHETIC"]
NUM_CLASSES = 3

def get_forensic_augmentations():
    """
    Forensic-safe data augmentation layers:
    Only geometric transformations that preserve pixel frequency artifacts.
    """
    return tf.keras.Sequential([
        layers.RandomFlip("horizontal"),
        layers.RandomRotation(0.028),    # +/- 10 degrees
        layers.RandomBrightness(0.10)    # +/- 10% brightness
    ], name="forensic_augmentation")

def parse_image_and_label(image_path, label, img_size=(224, 224)):
    """
    Loads, decodes, and resizes an image file using TensorFlow operations.
    """
    img_bytes = tf.io.read_file(image_path)
    img = tf.io.decode_image(img_bytes, channels=3, expand_animations=False)
    img = tf.image.resize(img, img_size, method="bilinear")
    img.set_shape([img_size[0], img_size[1], 3])
    one_hot_label = tf.one_hot(label, depth=NUM_CLASSES)
    return img, one_hot_label

def build_tf_dataset(csv_path, dataset_root, batch_size=64, img_size=(224, 224), is_training=False, shuffle_buffer=5000):
    """
    Creates an optimized tf.data.Dataset from a split CSV manifest.
    """
    df = pd.read_csv(csv_path)
    
    # CRITICAL: Shuffle dataframe rows so classes are uniformly mixed across all batches
    if is_training:
        df = df.sample(frac=1.0, random_state=42).reset_index(drop=True)
    
    # Resolve full image paths
    full_paths = [os.path.join(dataset_root, rel_path) for rel_path in df["image_path"]]
    labels = [CLASS_MAPPING[label] for label in df["class_label"]]

    ds = tf.data.Dataset.from_tensor_slices((full_paths, labels))
    
    if is_training:
        ds = ds.shuffle(buffer_size=shuffle_buffer, reshuffle_each_iteration=True)

    # Parallel parsing
    ds = ds.map(
        lambda p, l: parse_image_and_label(p, l, img_size=img_size),
        num_parallel_calls=tf.data.AUTOTUNE
    )

    # Apply forensic augmentations only during training
    if is_training:
        aug = get_forensic_augmentations()
        ds = ds.map(lambda x, y: (aug(x, training=True), y), num_parallel_calls=tf.data.AUTOTUNE)

    ds = ds.batch(batch_size, drop_remainder=is_training)
    ds = ds.prefetch(buffer_size=tf.data.AUTOTUNE)

    num_samples = len(df)
    steps = num_samples // batch_size if is_training else (num_samples + batch_size - 1) // batch_size
    return ds, steps, num_samples

def load_all_splits(dataset_root, batch_size=64, img_size=(224, 224)):
    """
    Loads train, validation, and test datasets from the splits directory.
    """
    splits_dir = os.path.join(dataset_root, "splits")
    train_csv = os.path.join(splits_dir, "train.csv")
    val_csv = os.path.join(splits_dir, "validation.csv")
    test_csv = os.path.join(splits_dir, "test.csv")

    for p in [train_csv, val_csv, test_csv]:
        if not os.path.exists(p):
            raise FileNotFoundError(f"Manifest not found: {p}")

    train_ds, train_steps, n_train = build_tf_dataset(train_csv, dataset_root, batch_size, img_size, is_training=True)
    val_ds, val_steps, n_val = build_tf_dataset(val_csv, dataset_root, batch_size, img_size, is_training=False)
    test_ds, test_steps, n_test = build_tf_dataset(test_csv, dataset_root, batch_size, img_size, is_training=False)

    print(f"[Dataset] Train samples: {n_train:,} ({train_steps} steps/epoch)")
    print(f"[Dataset] Val samples:   {n_val:,} ({val_steps} steps)")
    print(f"[Dataset] Test samples:  {n_test:,} ({test_steps} steps)")
    return (train_ds, train_steps), (val_ds, val_steps), (test_ds, test_steps)
