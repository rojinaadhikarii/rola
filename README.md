# Rola — account profiles pilot

The existing editorial design, photo catalog, personalization, and centered red hearts are retained. The account addition provides email verification sign-in, a required profile before customization, account-scoped preferences, saved products and notes, and optional private profile pictures.

## Set up Supabase once

1. Open your Rola project in Supabase.
2. Open **SQL Editor → New query**. Paste the complete contents of `supabase/setup.sql` and choose **Run**. This creates the profile table, ownership policies, and a private avatar bucket. Do not make the bucket public.
3. Under **Authentication → Sign In / Providers**, enable Email and allow new-user signups.
4. Open Rola over HTTP using VS Code's Live Server extension (right-click `index.html` → **Open with Live Server**). Use the actual URL shown by Live Server, such as `http://127.0.0.1:5500/index.html`. A `file://` tab is not supported for sign-in.
5. Under **Authentication → URL Configuration**, put your exact app URL in **Site URL** and add it to **Redirect URLs**. If you use `localhost` instead of `127.0.0.1`, add that exact URL as well. Add the actual production URL before deployment.
6. The default email template sends a verification link. Follow it to return to Rola. If you deliberately configure an OTP template containing `{{ .Token }}`, the interface also accepts that code.
7. Supabase's default email service only sends to project-team email addresses and has restrictive test limits. Configure **custom SMTP** before inviting outside testers. Do not disable email verification as a workaround.

Project URL and the browser-safe publishable key are already configured in `app.js`. There is no secret/service-role key in this project. Private access is enforced through the SQL row and storage policies, not by hiding the public key.

## Try the experience

Choose **Find your edit**. Verify your email, create a named profile, and continue to the consultation. The profile photo is optional. Click hearts, save a note, sign out, and sign back in to verify saved account data. A second user should see their own empty profile/shelf, not another user's data. Explicitly test database/storage access with a second real user before opening the pilot.

## Profile photos

Only JPG, PNG and WebP up to 3 MB are accepted. The browser resizes the photo to at most 512 px and re-encodes it as JPEG before upload. Explicit photo-storage consent is required. The private bucket uses user-ID folders and short-lived signed display URLs. Photos can be replaced or removed. They are profile pictures only: there is no computer vision analysis or training use.

## Data behavior and current limits

Profile settings, saved product IDs, notes and hidden products are stored under the signed-in user's ID. Older anonymous local shelves are not automatically imported into an account. Supabase keeps the sign-in session on this browser until sign-out; use trusted devices. Account changes clear the visible profile and shelf. Concurrent edits from multiple devices use last-write-wins settings updates. Sync failures are shown and can be retried from **Your profile**. Before sign-out, unsynced changes are retried or explicitly discarded.

There is no in-app account deletion yet. Remove a photo through the profile interface; deleting the entire account requires an administrator to remove remaining storage objects through the Storage API and then delete the Auth user. No account-deletion promise is displayed in the product.

Product descriptions and prices remain editorial pilot data, not a clinically validated recommender or live commerce catalog. Images load from external brand/retailer hosts and may become unavailable; image fallbacks and official product links remain available.

## Verification

JavaScript syntax and automated DOM interaction checks passed for account gating, OTP sign-in, profile creation, consultation, shelf synchronization, photo consent, JPEG conversion, user-scoped upload paths, sign-out clearing, and second-account isolation. Tests used a simulated Supabase client and did not send emails or upload actual user photos. Live Supabase SQL, email delivery, redirect behavior, and real two-user row/storage policy checks must be verified after setup. The application has not been deployed by this change.

## References

- https://supabase.com/docs/guides/auth/auth-email-passwordless
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/storage/security/access-control
