import tensorflow as tf
from tensorflow.keras import layers, models

def build_forensics_model(input_shape=(224, 224, 3), num_classes=3, learning_rate=1e-3, weight_decay=1e-4):
    """
    Builds the deepfake & image forensics detection model based on EfficientNetV2-B2.
    Uses mixed precision (FP16) for fast throughput on Nvidia GPU Tensor Cores.
    """
    # 1. Set Mixed Precision policy for 2.5x speedup and 50% VRAM savings
    try:
        tf.keras.mixed_precision.set_global_policy("mixed_float16")
    except Exception as e:
        print(f"[Warning] Could not set mixed_float16 policy: {e}")

    # 2. Input layer
    inputs = layers.Input(shape=input_shape, name="input_image")

    # 3. Built-in EfficientNetV2 scaling layer (scales inputs from [0, 255] to [-1, 1])
    x = tf.keras.applications.efficientnet_v2.preprocess_input(inputs)

    # 4. Pretrained EfficientNetV2-B2 Backbone (ImageNet weights)
    base_model = tf.keras.applications.EfficientNetV2B2(
        include_top=False,
        weights="imagenet",
        input_tensor=x
    )
    
    # Freeze the base backbone for Stage 1 (Head Warmup)
    base_model.trainable = False

    # 5. Global Feature Extraction
    features = layers.GlobalAveragePooling2D(name="global_avg_pool")(base_model.output)

    # 6. Forensic Classification Head
    x = layers.BatchNormalization(name="head_batchnorm_1")(features)
    x = layers.Dropout(0.3, name="head_dropout_1")(x)
    x = layers.Dense(256, activation="relu", name="head_dense_256")(x)
    x = layers.BatchNormalization(name="head_batchnorm_2")(x)
    x = layers.Dropout(0.2, name="head_dropout_2")(x)

    # 7. Final Output (float32 required for numerical stability under mixed precision)
    outputs = layers.Dense(
        num_classes,
        activation="softmax",
        dtype="float32",
        name="predictions"
    )(x)

    model = models.Model(inputs=inputs, outputs=outputs, name="Forensics_EfficientNetV2B2")

    # 8. Compile for Stage 1
    optimizer = tf.keras.optimizers.AdamW(learning_rate=learning_rate, weight_decay=weight_decay)
    loss = tf.keras.losses.CategoricalCrossentropy(label_smoothing=0.05)
    metrics = [
        tf.keras.metrics.CategoricalAccuracy(name="accuracy"),
        tf.keras.metrics.Precision(name="precision"),
        tf.keras.metrics.Recall(name="recall"),
        tf.keras.metrics.AUC(name="auc")
    ]

    model.compile(optimizer=optimizer, loss=loss, metrics=metrics)
    return model, base_model

def setup_finetuning(model, base_model, unfreeze_layers=50, learning_rate=5e-5, weight_decay=1e-4):
    """
    Prepares the model for Stage 2 (Deep Fine-Tuning):
    Unfreezes the top `unfreeze_layers` of the base model and recompiles with a lower learning rate.
    """
    base_model.trainable = True

    # Freeze bottom layers and unfreeze the top N layers
    if unfreeze_layers > 0:
        for layer in base_model.layers[:-unfreeze_layers]:
            layer.trainable = False
        for layer in base_model.layers[-unfreeze_layers:]:
            layer.trainable = True
    else:
        for layer in base_model.layers:
            layer.trainable = True

    # Recompile with small fine-tuning learning rate
    optimizer = tf.keras.optimizers.AdamW(learning_rate=learning_rate, weight_decay=weight_decay)
    loss = tf.keras.losses.CategoricalCrossentropy(label_smoothing=0.05)
    metrics = [
        tf.keras.metrics.CategoricalAccuracy(name="accuracy"),
        tf.keras.metrics.Precision(name="precision"),
        tf.keras.metrics.Recall(name="recall"),
        tf.keras.metrics.AUC(name="auc")
    ]

    model.compile(optimizer=optimizer, loss=loss, metrics=metrics)
    print(f"[+] Model recompiled for Fine-Tuning: top {unfreeze_layers} layers unfrozen (lr={learning_rate}).")
    return model
