# Rola

[Open the public pilot](https://rola.rojinaadhikari2025.chatgpt.site/)

Rola helps people explore beauty and skincare products based on their preferences, priorities, and budget.

## Features

- Personalized product discovery across skincare, makeup, hair, body, and fragrance
- Email sign-in and personal profiles
- Saved products, preferences, and notes
- Optional private profile photos
- Product photos and official brand links

## Built with

HTML, CSS, JavaScript, and Supabase.

## Try the experience

Choose **Find my recommendations** or **Looks** as a guest. Sign in to save preferences, ratings and favorites. The hosted site uses browser matching. The optional Python service runs locally.

The public build includes index.html, style.css, app.js, catalog-additions.js, barcode.js and selfie-shade.js. Hosting is separate from GitHub. Supabase email redirects should include https://rola.rojinaadhikari2025.chatgpt.site/ for signed-in flows.

## Catalog review

The December 31, 2026 snapshot includes 243 products. See [catalog-audit.csv](catalog-audit.csv) for the URLs, HTTP results, reported USD offers and availability. A listed price means an offer on the brand page matched the estimate. Sizes, shades, promotions and inventory may vary. Of the 243 entries, 131 matched an offer, 28 were updated, 15 need variant review and 69 lack a verified price. The app excludes 16 unavailable listings from new recommendations while retaining them for owners and saved collections.

Run `node --test test_catalog.mjs test_barcode.mjs` for local consistency checks. These tests do not fetch current prices.

## Profile photos

Only JPG, PNG and WebP up to 3 MB are accepted. The browser resizes the photo to at most 512 px and re-encodes it as JPEG before upload. Explicit photo-storage consent is required. The private bucket uses user-ID folders and short-lived signed display URLs. Photos can be replaced or removed. They are profile pictures only: there is no computer vision analysis or training use.

## Data behavior and current limits

Profile settings, saved product IDs, notes and hidden products are stored under the signed-in user's ID. Older anonymous local shelves are not automatically imported into an account. Supabase keeps the sign-in session on this browser until sign-out; use trusted devices. Account changes clear the visible profile and shelf. Concurrent edits from multiple devices use last-write-wins settings updates. Sync failures are shown and can be retried from **Your profile**. Before sign-out, unsynced changes are retried or explicitly discarded.

There is no in-app account deletion yet. Remove a photo through the profile interface; deleting the entire account requires an administrator to remove remaining storage objects through the Storage API and then delete the Auth user. No account-deletion promise is displayed in the product.

Product descriptions and prices remain editorial pilot data, not a clinically validated recommender or live commerce catalog. Images load from external brand/retailer hosts and may become unavailable; image fallbacks and official product links remain available.

## Verification

JavaScript syntax and automated DOM interaction checks passed for account gating, OTP sign-in, profile creation, consultation, shelf synchronization, photo consent, JPEG conversion, user-scoped upload paths, sign-out clearing, and second-account isolation. Tests used a simulated Supabase client and did not send emails or upload actual user photos. Live Supabase SQL, email delivery, redirect behavior, and real two-user row/storage policy checks must be verified after setup.

## References

- https://supabase.com/docs/guides/auth/auth-email-passwordless
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/storage/security/access-control

## Local Python chat

Run these commands from the project directory with Python 3.11 or newer.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

Open http://127.0.0.1:8000/ and use **Describe your look**. On later runs, only the last command is needed. Stop the server with Ctrl+C. Run tests with `.venv/bin/python -m unittest`.

FastAPI serves the website and handles POST /api/look on the same local origin. The browser sends the current message, skin feel, visible makeup product IDs and tags, and preference scores. The server uses rules to interpret styling language, rank products and suggest tips. It keeps no chat history. The browser maintains follow-up context, filters exclusions and finds a combination within the total budget. Prices are estimates.

Opening the site through a static server uses browser matching alone. If Python becomes unavailable on an already loaded page, the chat falls back to browser matching. Neither mode needs an AI API key. Supabase accounts and external product photos still need internet access.

## Shopping tools

- **Explore → Compare products** searches the catalog and compares two products of the same type. Shared features, cost, ratings and feedback influence the suggested alternative. Similarity is based on catalog descriptions. Check formulas, sizes and shades with the brand.
- **Your shelf → My products** separates ownership from ratings. Edit older entries to mark them owned. Love boosts related products, Okay is neutral, and Not for me excludes the exact catalog item. Written notes are excluded from scoring.
- **Looks → Describe your look** prioritizes owned items at zero new cost. Select **Use only products I own** to exclude purchases. Custom makeup products need a recognized product type. Untagged custom products have limited finish matching.
- **Track price** saves the estimated price at the start of tracking. In-app alerts appear in the navigation and under Your shelf → Price alerts when you reload with a lower catalog price. There is no live retailer feed, email or background polling.
- **Scan barcode** reads UPC-A and EAN-13 with a local decoder or the browser’s barcode detector. The initial lookup covers a few packages from the catalog. Sign in to link unknown codes to catalog products. Check the product and size before buying.
- **Virtual try-on** uses face tracking with illustrative cheek and lip colors. Camera features require permission and localhost or HTTPS. The face model downloads on demand. Video frames remain on the device.

Run the barcode tests with `node --test test_barcode.mjs` on Node 22.7+.
