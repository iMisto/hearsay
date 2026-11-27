"""Download the embedding model into models/. Run once locally, and at build time on the host.

    uv run python -m scripts.fetch_models
"""

import urllib.request

from api import models

if __name__ == "__main__":
    models.MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for name in models.MODEL_FILES:
        target = models.MODEL_DIR / name
        if not target.exists():
            urllib.request.urlretrieve(models.MODEL_URL + name, target)
    dim = len(models.embed(["test"])[0])
    assert dim == models.EMBED_DIM, dim
    size = sum(f.stat().st_size for f in models.MODEL_DIR.iterdir())
    print(f"model ready in {models.MODEL_DIR}: {size / 1e6:.0f} MB")
