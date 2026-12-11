# V19 account registration (closed preview)

Registration and passwordless email sign-in are disabled by default. The old adult invitation beta remains available. New email users are Free; no charges, subscriptions or premium access are created.

## Operator setup (do not enable public registration yet)
1. Configure a transactional email provider account (Resend) and verify a sender domain. Use an address you control; configure delivery authentication and disable email link tracking for authentication messages.
2. Set Cloudflare Worker secret RESEND_API_KEY, and AUTH_FROM_EMAIL to the approved sender (never commit credentials).
3. Deploy the latest backend after the regression suite passes. Check real delivery, link redemption and email sign-in on iPhone and Android in a restricted staging environment.
4. Only after review, set PUBLIC_REGISTRATION_ENABLED=true in the intended environment. This enables both registration and email account sign-in. Setting it false disables both and invalidates access by email accounts; existing invitation accounts remain available. Do not use a production flag to run public tests before review.

## Current guardrails
- Email ownership confirmed by a random, single-use, 15-minute link; token hash stored instead of the token; no user passwords.
- Registered usernames are lowercase, 3–24 characters, starting with a letter, and reserved names and existing beta names cannot be registered. Accounts are created only after redemption.
- Email addresses are normalised and hashed for lookup; provider receives the address and link for delivery. Email hashes are still personal data.
- Up to 50 registered accounts; 30 email sends and 100 start attempts per UTC day, eight attempts per IP and three per email. Existing AI limits (8/user, 40 globally, 3/minute) and social beta limits remain.
- Secure, HttpOnly, SameSite=Strict session cookies; existing three-session and 30-day lifetime limits retained.
- Registration requires adult/privacy acknowledgement; not age verification. New profiles default to non-public.
- Passwordless recovery works only while the user controls the original email address. Existing invite accounts are not automatically converted.

## Public launch blockers
Real email delivery, staging security review, abuse and bot prevention beyond the small beta, privacy notice and retention/deletion workflows, account recovery/change-email support, moderation and reporting operations, scaled storage and AI cost controls, subscriptions, and deployment verification. The existing social capacity is intentionally small. Do not market as a public production service yet.
