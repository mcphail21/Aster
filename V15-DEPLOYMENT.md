# ASTER V15 private beta — activation and release gate

Status: source code only until Cloudflare deployment and live testing. The web app remains in its existing personal/local model mode. Shared beta access is deliberately disabled by default.

## Activate the backend
1. Create or sign into Cloudflare: https://dash.cloudflare.com/
2. Workers & Pages > Create application > GitHub > mcphail21/Aster. Name: aster-beta. Production branch: main. Root directory: backend. Deploy command: npx wrangler deploy. No separate build command is needed. Start on the free plan; do not add paid usage without an explicit budget.
3. In Worker Settings > Variables and Secrets, add runtime encrypted secrets OPENROUTER_API_KEY (your restricted OpenRouter key) and BETA_CODES (JSON object mapping individual tester identifiers to independently generated random URL-safe strings of at least 32 characters, ideally 32 random bytes encoded base64url). Generate and share invitations privately. Never commit actual keys or invitations, or paste them into ChatGPT.
4. After configuring secrets, change ENABLED to "true" in backend/wrangler.toml and deploy. Test with one invitation first. Invalid or missing config fails closed. Rotate/revoke codes by replacing the BETA_CODES secret.
5. Set the public beta-config.json endpoint to the actual https://aster-beta.<account>.workers.dev URL and enabled to true only after live verification. The endpoint is public metadata, not a secret.
6. Open ASTER > model settings > ASTER Cloud private beta, accept the disclosure and enter the invitation. No personal OpenRouter key is required. Invitation is session-only. Direct personal API key mode remains available separately.

## Limits and privacy
Free router only, 40 upstream calls globally per UTC day, 8 per invitation per day, 3 per invitation per UTC minute. Every attempt including provider failures consumes a reservation; no refund. Quota transactions are atomic in one Durable Object. This is not a subscription system, not a general public login or content moderation system. Text only. No prompt storage or explicit logging in Worker code; platform logging, retention, third-party processing terms and data policy must be independently verified. Origin checks are not authentication. Invites are bearer credentials and should be revoked if lost. Do not log request headers or prompts. Do not publish actual secrets to Pages or GitHub. Review commercial terms, age safety, privacy, provider policy and abuse protection before opening beyond a small trusted adult beta.

## Native app
The ios directory is a native SwiftUI source scaffold, not a website wrapper, compiled binary or submitted app. It supports text beta chat, session-only history, consent, native sharing and speech. Set ASTERBackendURL in ios/project.yml to the verified endpoint. On macOS install Xcode and XcodeGen, run cd ios && xcodegen generate, then build using Xcode. Bundle ID is provisional; signing, icon, real-device build, TestFlight, full research integration and App Store review are not complete. Do not ship experimental arbitrary Python or automatic self-modification in this first public build.

## Tests
node selftest.mjs (repository root), node backend/selftest.mjs (Node 20+). Backend tests use mocked upstream and transactional storage, no real credits. Live Cloudflare storage, concurrent load, real inference, iPhone integration, security review and native compile remain release gates.
