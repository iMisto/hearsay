"""The local embedding model: bge-small-en-v1.5 as ONNX, run with onnxruntime directly.

fastembed was dropped for size: with its dependencies the function did not fit Vercel's limit.
The files and the maths are the same ones fastembed uses (CLS vector, L2-normalised).
"""

from functools import lru_cache

import numpy as np

from .cards import ROOT

MODELS = ROOT / "models"
MODEL_DIR = MODELS / "bge-small-en-v1.5"
# Pinned, so every machine embeds with the same weights.
MODEL_URL = "https://huggingface.co/Qdrant/bge-small-en-v1.5-onnx-Q/resolve/aa8f8b060edb00e03bfdd08813a2949946c8ba55/"
MODEL_FILES = ("model_optimized.onnx", "tokenizer.json")
EMBED_DIM = 384
MAX_TOKENS = 512
BATCH = 32

# bge-small was trained with this instruction on queries only.
QUERY_PREFIX = "Represent this sentence for searching relevant passages: "


@lru_cache
def _load():
    import onnxruntime
    from tokenizers import Tokenizer

    tokenizer = Tokenizer.from_file(str(MODEL_DIR / "tokenizer.json"))
    tokenizer.enable_truncation(max_length=MAX_TOKENS)
    tokenizer.enable_padding(pad_id=0, pad_token="[PAD]")
    session = onnxruntime.InferenceSession(str(MODEL_DIR / "model_optimized.onnx"), providers=["CPUExecutionProvider"])
    return tokenizer, session, {i.name for i in session.get_inputs()}


def embed(texts: list[str]) -> list[list[float]]:
    tokenizer, session, wanted = _load()
    vectors = []
    for start in range(0, len(texts), BATCH):
        batch = tokenizer.encode_batch(texts[start:start + BATCH])
        feeds = {
            "input_ids": np.array([e.ids for e in batch], dtype=np.int64),
            "attention_mask": np.array([e.attention_mask for e in batch], dtype=np.int64),
            "token_type_ids": np.array([e.type_ids for e in batch], dtype=np.int64),
        }
        hidden = session.run(None, {k: v for k, v in feeds.items() if k in wanted})[0]
        cls = hidden[:, 0]
        vectors += (cls / np.linalg.norm(cls, axis=1, keepdims=True)).tolist()
    return vectors


def embed_query(question: str, prefix: bool = False) -> list[float]:
    return embed([QUERY_PREFIX + question if prefix else question])[0]
