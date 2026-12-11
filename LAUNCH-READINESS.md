# ASTER launch readiness — security review 01

Date: 11 December 2026. Scope: source review of worker.mjs, social.mjs, social-ui.mjs, account.mjs, feed.mjs, membership.mjs, wrangler.toml and existing tests. This is a partial internal review, not an independent penetration test, legal assessment, or production certification.

## Implemented in this review
- Replaced unrestricted inline-script permission on the social application with a fresh cryptographic nonce for its single bootstrap script. Script attributes are disallowed; same-origin module loading remains permitted for document extraction.
- Added no-referrer, HSTS (one year), frame-denial and limited permissions-policy headers to social responses. Retained no-store and nosniff. Inline styles remain permitted for the existing interface.
- Added automated checks for nonce consistency and rotation, security headers and cross-origin request rejection. See commits 80c1e13a0eb8674960b5f96b705e938bc5f611ba and 1756967549c3c3b26112f9936fb407a1054a2133. Verify both regression and mobile browser workflows against the exact release before deploying.

## Existing controls observed in reviewed source (not comprehensive assurance)
- HttpOnly, Secure, SameSite=Strict host-prefixed session cookie, hashed server-side session tokens, expiry and revocation checks.
- Same-origin JSON social POST requests; bounded request payloads; authenticated identity derived from session rather than submitted user ID.
- One-time email link flow, daily send and request limits, test-only mode, gated public registration, reserved owner identity.
- Profile visibility/blocking checks on feed views, owner-only moderation functions, account export/deletion and restrictions on operator deletion.
- Founder status derived on server; paid model configuration disabled unless explicitly enabled and bounded by server-side reservations and entitlement checks.
- No subscription billing writer yet. Group messages are not end-to-end encrypted.

## Release gates — remain closed until evidence is recorded
| Priority | Work | Acceptance evidence |
| --- | --- | --- |
| P0 | Authentication and account isolation | Test session revocation, invite abuse throttling, email recovery, forged identity, private profile/DM/group/Planner/memory access, deletion, concurrent requests and administrator authorisation. Review operator account recovery and MFA. |
| P0 | Browser and dependency security | Regression + mobile browser suite; live HTTPS header verification; dependency/version and secret-history scan; independent authorised security review; validate document parsing under nonce CSP. |
| P0 | Safety and privacy | Complete data inventory, retention/deletion policy, incident response, reporting/complaints processes, age and illegal-content risk assessment, UK legal/regulatory review, privacy notice and terms. Verify provider data handling. No claim of compliance based on this checklist. |
| P0 | Production reliability | Verify deployment access, staging, backups and restore test, emergency maintenance/kill switches, operational alerting, load and cost-abuse testing. |
| P0 before paid launch | Payments and AI | Test-mode billing, signature-verified webhooks, idempotency, entitlement changes, cancellation/refunds, budget controls and provider real-world testing. Confirm business and app-store obligations. |
| P1 | Public experience | Branded domain/email, accessible onboarding, supported-device testing, support routes and controlled independent adult beta. |

Keep public registration and customer-paid AI disabled during this phase. The existing 40-request shared free AI daily budget and 50-account email registration cap are beta constraints, not production capacity. No live credentials, paid services or external deployment settings were changed in this review.

## Next engineering increment
Authentication abuse resistance and cross-account isolation tests, followed by founder-only operational monitoring. Do not change billing or public registration flags as part of security hardening.
