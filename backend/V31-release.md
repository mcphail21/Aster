# V31 advanced intelligence release gate

## Implemented in the V31.2 candidate
- Automatic, Quick, Detailed and Think free model routing, bounded retries, 12,000-character personal answers and explicit truncation notices.
- Bounded relevant same-thread history; optional cross-chat recall, off by default, excludes Planner-private turns and retrieves only selected user statements.
- Deterministic memory suggestions (explicit remember requests and limited preference phrases); accept or dismiss individually, no automatic saving. Existing saved notes remain editable and removable.
- Live public-topic lookup from Wikipedia and Europe PMC with explicit per-request search consent, separate public topic, numbered source records saved with answers. Europe PMC records are bibliographic metadata, not full-paper evidence. Not general internet browsing.
- Existing local time/Planner tools and one-time revision-checked Planner and memory review actions. No autonomous external actions.
- Owner-only paid reasoning fallback preview, disabled by default.

## Model evaluation
Run the manually dispatched GitHub Actions workflow **ASTER live free-model benchmark** with a dedicated free OpenRouter key stored as the GitHub Actions secret ASTER_BENCHMARK_KEY. Confirm with RUN FREE BENCHMARK. The script sends 36 synthetic requests (12 cases across three explicitly free model IDs), stops on HTTP 429, and logs accuracy and latency. No production conversations or paid models are used. Run results have not yet been obtained with a live key; mock tests establish routing behavior, not model quality.

## Paid fallback activation (do not enable until explicitly authorised)
Keep ASTER_PAID_ENABLED unset or false. No change to billing, credit balance or deployment secrets is required for free operation. To enable a controlled owner-only preview later:
1. Create a separate OpenRouter inference key with a finite **lifetime** credit limit (no automatic reset), not the free key or a management key.
2. Set ASTER_PAID_ROUTER_KEY as a Worker secret, ASTER_PAID_MODEL to google/gemma-4-31b-it or nvidia/nemotron-3-ultra-550b-a55b, and ASTER_PAID_LIMIT_USD between 0.20 and 10, then explicitly set ASTER_PAID_ENABLED=true.
3. The app checks the key's current limit and remaining credit before making any paid request; no paid call if the check fails. Maximum provider prompt/completion prices are $1/$4 per million tokens, request price zero, and one paid fallback at most after eligible free failures, with explicit approval on that Think request. Local reservations consume $0.20 of the approved lifetime budget per attempt, maximum five attempts per UTC day; they are conservative accounting, not a bill or measured token cost. Provider billing and price availability still need live verification.
4. Keep the OpenRouter key's actual cap in place. Never expose keys in the app, repository, logs or chat. Revoke/disable immediately if unexpected use appears.
5. This is not an unlimited AI membership or public paid plan.

## Release gates still outstanding
- Live benchmark and real provider quality/latency validation; compare models on harder realistic tasks before calling one superior.
- General web search provider and more authoritative source coverage beyond the current two sources.
- Verify final mobile browser workflows and deployed Cloudflare version; physical iPhone checks remain required.
- Live capped paid fallback test only after explicit approval and funding; do not bypass provider limits.
- Scale storage, quotas, retention, security and moderation before public distribution (later roadmap stages).

References: https://openrouter.ai/collections/free-models/ ; https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key ; https://openrouter.ai/blog/tutorials/how-to-get-the-lowest-cost-llm-inference-on-openrouter/
