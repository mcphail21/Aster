# ASTER membership strategy (proposed, not on sale)

Decision: retain a useful free social platform; reserve all chargeable OpenAI inference for verified paid subscriptions or a separately budgeted owner-only test. Three paid tiers are proposed. Launch Premium first; add Pro and Max only after measured usage and feature validation.

| Tier | UK monthly price incl. VAT when applicable | Target monthly provider spend | Provisional maximum provider spend |
|---|---:|---:|---:|
| Free | £0 | £0 paid inference | £0 |
| Premium | £9.99 | £2 | £3 |
| Pro | £19.99 | £5 | £7 |
| Max | £39.99 | £10 | £15 |

All tiers: profiles, feed, social messaging, groups, Planner, privacy controls, basic attachment analysis within capacity. Free uses free OpenRouter models only. Premium: automatic economical OpenAI routing, bounded advanced reasoning, image/document understanding and ordinary web research when ready, enhanced memory. Pro: larger allocations, stronger reasoning for research/coding, longer context, document creation, image generation and voice when ready. Max: highest allocations, strongest model on difficult requests, larger project workflows and research, more voice/image capacity when ready. No unlimited paid inference or feature advertised as available before release validation. Core social features and privacy are not paywalled.

Provisional model routing (subject to actual API availability, pricing and live benchmark): Premium economy GPT-6 Luna, selective Terra/Sol; Pro Luna/Terra/Sol with more advanced budget; Max Luna/Terra/Sol and limited Astra. Use standard service only. All model choices server-controlled, never arbitrary model IDs from clients. Separate provider spend ceilings for voice, images, search and text, all counted within overall ceiling.

## Activation gates
- Actual billing entitlement must come from verified server-side subscription lifecycle, not client requests or complimentary beta flags. Complimentary beta remains free inference only by default.
- Atomic global and per-account cost reservation before upstream call; bound input, output/reasoning and tool calls; reserve conservative worst case, reconcile verified usage; no chargeable retry without reservation; fail closed on unknown prices/usage or missing billing state. Include currency buffer, taxes and separate free infrastructure capacity.
- Provider key server-only, dedicated project, explicit activation, initial funded balance without auto-recharge; provider alerts are not hard caps. No secrets in repo or UI.
- Usage meter, renewal date, and clear fallback to free AI after allowance; no automatic overage. Consent and provider disclosure before sharing. No additional payment without explicit agreement.
- UK consumer price includes VAT when applicable. Budget for payment fees, VAT, free users, hosting, moderation, support, refunds and app-store commission. No guarantee of profit.
- Current beta limits and complimentary Premium are unchanged. No checkout, paid provider calls, new entitlement or paid features enabled by this plan.

Pricing references checked 2026-12-11: https://developers.openai.com/api/docs/pricing ; https://stripe.com/gb/pricing ; https://www.gov.uk/register-for-vat ; https://developer.apple.com/app-store/small-business-program/
