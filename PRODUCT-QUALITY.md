# TRIN3OS product quality programme
Baseline: internal critical review, 12 December 2026. Scores are subjective assessments, not benchmark results. Target is above 9/10 (working goal 9.5/10) against documented acceptance criteria; no area is marked complete merely because code was committed. Review current source, automated tests, live deployment, actual device experience and independent evidence where appropriate. Do not open public registration or customer-paid AI until the launch-readiness gates pass.

| Order | Area | Baseline /10 | Acceptance gates | Status |
|---|---|---:|---|---|
| 1 | Brand identity | 8.5 | Preserve original T3/wordmark; consistent visible name, icon, colour and slogan; transparent hero; high-resolution approved master; actual phone/home-screen approval; domain and brand clearance before public launch | In progress: V36.2 typography, transparent AI emblem, canonical copy and brand guide; live approval outstanding |
| 2 | Product concept | 8.5 | Clearly explain three pillars and connected workflows; validate usefulness with independent beta users | Pending |
| 3 | Visual design | 7.5 | Consistent responsive screens, accessible contrast, tap sizes, no overlap/clipping, reduced motion, screenshots verified on real phones | Pending |
| 4 | Feature range | 7.5 | All advertised functions work end to end; remove misleading claims; prioritise useful complete workflows over feature count | Pending |
| 5 | Navigation and usability | 6.5 | Simplify routes and labels; predictable back behaviour; loading/errors/empty states; task-completion testing with unfamiliar users | Pending |
| 6 | Social functionality | 6 | Reliable messages/feed/groups, appropriate retention and pagination, consent, moderation and notifications | Pending |
| 7 | AI intelligence | 5.5 | Provider-independent evaluation of routing, memory, factual accuracy and permissions; real provider quality/cost validation before paid activation | Provider-independent work possible; paid integration deferred |
| 8 | Security and privacy readiness | 5 | Account recovery, threat model, abuse protections, privacy/retention, independent authorised review and live checks | Pending |
| 9 | Technical scalability | 3.5 | Split large modules, performance budgets, staged load tests, storage design, backups/restore and operational monitoring | Pending |
| 10 | Commercial readiness | 2.5 | Verified unit economics, tested payment/entitlement/cancellation flows, legal review and controlled release | Deferred paid launch |

## Release discipline
- Keep the original cinematic metallic emblem and wordmark as canonical artwork; do not substitute a new vector interpretation without approval.
- Keep legacy internal identifiers stable where changing them risks user data or sessions.
- V36.1 introduces a public, uncached /social/version.json containing only non-sensitive release metadata. Compare the deployed version against the intended release before asking the founder to test.
- Merge only after regression and mobile browser checks pass. Test runs use synthetic users and mocked providers; they do not prove production availability.
- A genuine higher-resolution master is outstanding; raster resampling is not native HD.
- No paid services, provider flags, subscriptions or signup limits are changed as part of brand work.

- V36.2 records the visual standards in BRAND-GUIDE.md. The score is provisional until the deployed interface is checked; domain, business email, legal clearance and native-resolution master remain outstanding.
