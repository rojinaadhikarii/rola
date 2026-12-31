"""Local, stateless Rola styling assistant. Run with python server.py."""
from pathlib import Path
import re

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel, Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

ROOT = Path(__file__).resolve().parent
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])


class Product(BaseModel):
    id: str
    tags: list[str]
    rating: float = Field(ge=-1, le=1)
    saved: bool
    preference: int = Field(ge=0, le=2)
    penalty: int = Field(ge=0, le=1)


class Request(BaseModel):
    prompt: str = Field(min_length=1, max_length=600)
    skin: str = "any"
    products: list[Product] = Field(max_length=500)


# Append catalog vocabulary understood by the browser's slot and constraint parser.
INTENTS = [
    (r"barely there|low key|low maintenance|office|class|subdued|effortless|no[ -]makeup", "natural"),
    (r"date night|going out|statement|black tie|red carpet|festive", "glam"),
    (r"glass skin|lit from within|luminous|fresh faced|sun kissed", "dewy"),
    (r"shine free|velvet|non greasy|oil control", "matte"),
    (r"longer lashes|lengthen", "length mascara"),
    (r"fluffy brows|feathery brows", "brows"),
    (r"rosy|flushed|pinched cheeks", "blush"),
    (r"winged eyes|cat eye", "eyeliner"),
    (r"base makeup|even out my skin", "foundation"),
    (r"hide dark circles|cover blemishes", "concealer"),
    (r"weightless|lightweight|light coverage", "sheer"),
    (r"smudge proof|rain proof", "waterproof"),
]


@app.post("/api/look")
def recommend(request: Request):
    text = re.sub(r"(?<=[a-z])-(?=[a-z])", " ", request.prompt.lower())
    extra = []
    for pattern, words in INTENTS:
        match = re.search(r"\b(?:" + pattern + r")\b", text)
        if match:
            negative = re.search(r"\b(no|avoid|without|not)\s+$", text[:match.start()])
            extra.append(("avoid " if negative else "") + words)
    amount = re.search(r"(?:no more than|less than|spend|limit of|at most|around|up to)\s*\$?(\d+(?:\.\d+)?)", text)
    if amount:
        extra.append("$" + amount[1])

    skin = request.skin
    if re.search(r"\b(dry|dehydrated|flaky)\b", text):
        skin = "dry"
    if re.search(r"\b(oily|greasy|shiny)\b", text):
        skin = "oily"
    if "combination" in text or ("dry" in text and "oily" in text):
        skin = "mixed"
    style = " ".join([text, *extra])
    tip = ""
    if re.search(r"\b(glow\w*|dewy|radiant)\b", style) and not re.search(r"\b(no|avoid|not|without) (glow\w*|dewy|radiant)", style):
        tip = "For a soft glow, tap blush high on your cheeks and blend outward."
    elif re.search(r"\b(natural|everyday|minimal)\b", style):
        tip = "Start with sheer layers and build color where you want it."
    elif re.search(r"\b(glam|dramatic|bold)\b", style):
        tip = "Blend shadow along the upper lash line and soften the edges with a clean brush."

    # Use skin feel only as a small finish preference, never a suitability claim.
    finish = {"dry": "dewy", "oily": "matte"}.get(skin)
    if finish and not re.search(r"\b(matte|dewy|glow\w*|radiant|satin)\b", style):
        if re.search(r"\b(skin|complexion)\b", text) or text.strip() in ("dry", "oily"):
            extra.append(finish)
    scores = {}
    for product in request.products:
        score = product.preference + product.rating - product.penalty
        score += 0.15 if product.saved and product.rating >= 0 else 0
        score += 0.12 if finish in product.tags else 0
        scores[product.id] = round(score, 3)
    return {"keywords": " ".join(extra), "scores": scores, "skin": skin, "tip": tip}


@app.get("/")
@app.get("/index.html")
def home():
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    return HTMLResponse(page.replace("<head>", '<head><meta name="rola-engine" content="python">', 1))


@app.get("/{asset}")
def static_asset(asset: str):
    if asset not in {"app.js", "style.css", "catalog-additions.js", "selfie-shade.js", "barcode.js"}:
        raise HTTPException(404)
    return FileResponse(ROOT / asset)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, access_log=False)
