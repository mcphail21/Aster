# ASTER social interaction design

The shared 24×24 SVG sprite `aster-interactions.svg` defines five original interaction marks. Use via `<svg aria-hidden="true"><use href="./aster-interactions.svg#spark"/></svg>` and give the enclosing control a descriptive accessible name.

| Symbol | Visible name | Meaning | Active colour |
|---|---|---|---|
| Four-point star and satellite | Spark | Like | Warm gold |
| Interconnected hexagonal dialogue nodes | Comment | Comment | Ice blue |
| Orbital arcs and central node | Relay | Repost | Violet |
| Synchronised crossed orbital paths with a shared star | Agree | Agree | Muted jade |
| Polarity — two stars on opposing elliptical orbits with a dotted separation axis | Disagree | Disagree | Muted coral |

Keep Agree and Disagree as plain-language labels. Introduce Spark and Relay with their conventional meanings in onboarding and accessible labels. Never rely only on colour: use pressed state, count and label. Allow one like independently of one opinion vote; allow switching/removing votes. A repost is separate. Use short animation only, respecting reduced-motion settings. Minimum target 44px. Do not equate majority opinion with factual correctness.

Preview: https://mcphail21.github.io/Aster/interaction-lab.html . The preview is an isolated local demonstration with example counts, not a live feed, does not persist or publish anything. Future native feed needs authenticated backend, moderation, post and vote persistence, reporting and permission checks. The user's native ASTER-only planner and external profile links are distinct features and not implemented by this design update.

Polarity was selected for Disagree. The detailed concept is simplified for small screens; active state uses a short energy pulse. Comment and Agree now use the previously proposed futuristic nodes and synchronised orbits. Echo has been renamed Comment. Spark and Relay are unchanged.
