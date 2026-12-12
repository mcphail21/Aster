import {emblemArt} from './trin3os-brand.mjs';
export const cinematicCSS = `
/* T3 cinematic visual system — no external fonts, scripts or requests. */
:root{--t3-black:#000;--t3-panel:#091117;--t3-blue:#00b4ff;--t3-silver:#c0c7d1;--t3-line:#466170;--t3-glass:linear-gradient(155deg,#22343e 0%,#101b21 24%,#050b0f 58%,#0a1c28 100%);}
body{background:#000;color:#f3f7fb;font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif}
main{padding-inline:12px}
main:has(#app:not([hidden]))>.atlas-header,.refine-home main:has(#app:not([hidden]))>.atlas-header{height:62px;min-height:62px;max-height:62px;aspect-ratio:auto;background:#000;margin:0 0 8px;border-radius:0;box-shadow:none}
.atlas-header .reference-header-art,.atlas-header .atlas-tagline{display:none!important}
.atlas-header .atlas-accessible-brand,body:not(.refine-home) main:has(#app:not([hidden]))>.atlas-header .atlas-accessible-brand{top:0;height:100%;justify-content:center}
.atlas-header .atlas-accessible-brand .atlas-logo-vector{position:absolute;width:1px!important;height:1px!important;clip-path:inset(50%);overflow:hidden}
.t3-header-wordmark{width:clamp(120px,40vw,230px);height:auto;display:block;object-fit:contain}
.atlas-header .atlas-round,body:not(.refine-home) main:has(#app:not([hidden]))>.atlas-header .atlas-round{top:9px;width:40px;height:40px;min-height:40px;border:0;background:transparent;box-shadow:none}
#homeProfileMenu,body:not(.refine-home) main:has(#app:not([hidden]))>.atlas-header #homeProfileMenu{border:1px solid #00b4ff;box-shadow:0 0 8px #00b4ff55;background:#060f17}
#homeSearch{right:0}#homeInbox{right:42px}
.refine-nav{background:linear-gradient(180deg,#0a141b,#000);border:1px solid #416070;border-radius:18px 18px 0 0;box-shadow:0 -3px 16px #00aaff29;padding:4px 7px calc(5px + env(safe-area-inset-bottom))}
.refine-nav .chrome-primary{gap:4px}
.refine-nav .chrome-primary button{position:relative;color:#d4dce3;border-radius:12px;min-height:54px}
.refine-nav .chrome-primary button[aria-pressed=true]{color:#00c5ff;background:#071d2a!important;box-shadow:0 0 10px #00afff35,inset 0 -1px 0 #00b4ff!important}
.refine-nav .chrome-primary button[data-tab=personal] svg{display:none}
.refine-nav .chrome-primary button[data-tab=personal]{flex-direction:column-reverse;gap:1px}
.refine-nav .chrome-primary button[data-tab=personal] span{font-size:9px}
.t3-nav-emblem{width:38px;height:38px;object-fit:contain;background:#000;border:1px solid #35baff;border-radius:50%;box-shadow:0 0 10px #00b4ff99}
body.refine-home #home .atlas-hero,body.refine-home[data-membership-style] #home .atlas-hero{border:0!important;background:#000;box-shadow:none!important;overflow:visible;border-radius:0}
.refine-home .atlas-hero>.reference-hero-art{display:none}
.refine-home .atlas-hero-copy{margin:0;padding:0 1px 9px;background:transparent;text-align:center}
.t3-home-emblem{display:block;width:min(75%,285px);height:auto;aspect-ratio:224/179;object-fit:contain;margin:1px auto 0;filter:drop-shadow(0 0 9px #008fff2b)}
.t3-home-wordmark{margin:0 auto 5px!important;line-height:1;width:min(85%,310px)}
.t3-home-wordmark img{display:block;width:100%;height:auto}
#home .t3-hero-tagline{font-size:14px;line-height:1.35;margin:6px 0 12px;color:#e7edf2}
#home .t3-membership{display:flex;align-items:center;text-align:left;gap:10px;width:100%;padding:10px 12px;min-height:54px;background:var(--t3-glass);border:1px solid #00b4ff;border-radius:12px;box-shadow:0 0 12px #00b4ff55,inset 0 1px 0 #d5edff55,inset 0 -2px 7px #007ac999;color:#fff}
.t3-membership-icon{font-size:24px;color:#f5d98d}
.t3-membership strong,.t3-membership small{display:block}
.t3-membership strong{font-size:13px;letter-spacing:.04em}
.t3-membership small{font-size:10px;color:#bfcbd4}
.t3-membership>span:last-child{margin-left:auto;font-size:22px}
#home .home-ask{margin:8px 0 2px;background:#091219;border-color:#3e596b;min-height:44px;padding:7px 10px;font-size:13px}
#home .t3-quick-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:9px}
#home .t3-quick-grid button:not([hidden]){grid-column:span 2;flex-direction:column;justify-content:center;min-height:65px;gap:5px;padding:7px 3px;font-size:12px;border:1px solid #829aa8;background:var(--t3-glass);box-shadow:inset 0 1px 0 #e5f4ff44,inset 0 -2px 7px #0084c477!important;border-radius:12px;color:#f3f7fa}
#home .t3-quick-grid button svg{width:24px;height:24px;color:#c7eaff}
#home .t3-quick-grid #homePlanner,#home .t3-quick-grid #focusAI{grid-column:span 3;grid-row:2}
#home .t3-quick-grid #homePlanner{grid-column:1/span 3}
#home .t3-quick-grid #focusAI{grid-column:4/span 3}
#home .t3-quick-grid #homeMessages{grid-column:1/-1;min-height:44px;flex-direction:row}
#home .t3-quick-grid #t3Home{border-color:#00b4ff;background:linear-gradient(145deg,#124361,#04111e);box-shadow:0 0 10px #00b4ff55,inset 0 -3px 9px #007aff!important}
#app>section:not(.atlas-home):not(#conversation):not(#directChat){background:#000;color:#f1f5f8}
#feed .feed-heading h2{font-size:23px;color:white}
#feed .feed-orbits{padding:5px 0 10px;gap:6px;scrollbar-width:none}
#feed .feed-orbits button{flex:0 0 auto;min-width:58px;min-height:44px;display:flex;flex-direction:row;justify-content:center;align-items:center;gap:0;padding:7px 12px;border:1px solid #536c7b;border-radius:22px;background:linear-gradient(#16252d,#070b10)}
#feed .feed-orbits button>span{display:none}
#feed .feed-orbits button small{white-space:nowrap;font-size:12px;color:#e9eef3}
#feed .feed-orbits button[aria-pressed=true]{background:linear-gradient(#13557a,#006caa);border-color:#38c5ff;box-shadow:0 0 9px #00afff66!important}
#feed .quick-post{border:1px solid #4a6473;border-radius:16px;background:var(--t3-glass);padding:3px 7px;margin:7px 0 10px}
#feed .quick-post button{background:transparent;border:0;color:#e0e8ed}
.feed-post{border:1px solid #4c6470!important;background:linear-gradient(145deg,#151e24,#090e12 65%,#05090b)!important;border-radius:15px!important;box-shadow:inset 0 1px 0 #dae8ef24}
.feed-post .feed-body{color:#f0f4f6;line-height:1.45}
.feed-post .feed-interactions{border-color:#33434d}
#personal .personal-toolbar{background:#000}
#personal .personal-toolbar h3{font-weight:750;color:#eaf4ff;letter-spacing:.08em;flex:1 1 auto}
#personal .ai-welcome{text-align:center;padding:8px 1px 13px}
.t3-ai-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;margin:0 0 10px}
.t3-ai-hero>img{display:block;width:100%;height:auto;object-fit:contain}
.t3-ai-status{display:grid;gap:4px;text-align:left;padding:8px;border:1px solid #426578;background:var(--t3-glass);border-radius:11px}
.t3-ai-status>div{display:grid;gap:3px;padding:6px 4px;border-bottom:1px solid #375361}
.t3-ai-status>div:last-child{border:0}
.t3-ai-status span{font-size:12px;color:#e4f1f6;font-weight:700}
.t3-ai-status strong{font-size:11px;color:#82d6ff;overflow-wrap:anywhere}
.t3-welcome-message{margin:12px 6px 0;text-align:left;width:max-content;max-width:90%;padding:10px 13px;border:1px solid #435e70;border-radius:13px;background:#0b161f;color:#eaf5ff;font-size:14px;line-height:1.4}
#personal .ai-welcome h2{font-size:19px;margin:8px 0 3px}
#personal .ai-welcome p{margin:3px 0 8px}
#personalTurns .personal-message{margin:8px 0 8px auto;max-width:88%;background:linear-gradient(145deg,#07537d,#08314c);border:1px solid #36a9e6;border-radius:14px 14px 4px 14px;padding:10px}
#personalTurns .personal-message.ai{margin-right:auto;margin-left:0;max-width:96%;border:1px solid #456072;background:linear-gradient(#101c25,#071016);border-radius:14px 14px 14px 4px;padding:10px}
#personalTurns .personal-message.ai>strong::before{content:"";display:inline-block;width:25px;height:25px;vertical-align:middle;margin-right:6px;border-radius:50%;border:1px solid #299de5;background:#000 url("${emblemArt}") center/contain no-repeat}
#personalForm{background:var(--t3-glass);border-color:#2cbcff;border-radius:16px;box-shadow:0 0 13px #00b4ff44}
#personalForm .atlas-send{background:linear-gradient(#0bbfff,#0074a6);border-radius:50%;border:1px solid #62d9ff;box-shadow:0 0 10px #00b4ff88}
#personalThinking .thinking-planet{background:#000 url("${emblemArt}") center/contain no-repeat;border:1px solid #00b4ff;border-radius:50%;box-shadow:0 0 9px #00b4ff}
#personalThinking .thinking-planet>*{visibility:hidden}
#operatorDetails{padding:12px;border:1px solid #456777;border-radius:14px;background:#050a0d;margin-top:14px}
#operatorDetails>summary{font-size:18px;color:#fff;padding:4px 0 10px}
.t3-founder-header{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:linear-gradient(130deg,#0a1219,#061e2d 65%,#0c344c);border:1px solid #3b657e;margin:5px 0 10px}
.t3-founder-header img{width:66px;height:66px;object-fit:contain;border:1px solid #00b4ff;background:#000;border-radius:50%}
.t3-founder-header>div{min-width:0;display:grid;gap:4px;overflow-wrap:anywhere}
.t3-founder-header strong{font-size:18px;color:#fff}
.t3-founder-badge{display:inline-block;color:#e4f5ff;border:1px solid #00b4ff;border-radius:18px;padding:5px 8px;font-size:10px;font-weight:700;width:max-content;max-width:100%;box-shadow:0 0 8px #00b4ff55}
#operatorDetails .founder-metric{background:var(--t3-glass);border-color:#56717f;border-radius:12px;box-shadow:inset 0 -2px 5px #0089c34d}
#operatorDetails .founder-metric strong{color:#e8f8ff}
#operatorDetails .founder-metric small{color:#b7c9d2}
#operatorDetails button{border-color:#627c8a;background:var(--t3-glass)}
#profileDrawer{background:#020609;border-color:#536e7e}
#profileDrawer .drawer-profile{background:var(--t3-glass)}
#app button:focus-visible{outline:2px solid #7cdeff;outline-offset:2px}
@media(max-width:350px){main{padding-inline:8px}.t3-header-wordmark{width:112px}.t3-ai-status{padding:4px}.t3-ai-status strong{font-size:10px}#home .t3-quick-grid{gap:5px}.t3-home-emblem{width:68%}}
@media(prefers-reduced-motion:no-preference){#personalThinking .thinking-planet{animation:t3Pulse 2s ease-in-out infinite}@keyframes t3Pulse{50%{box-shadow:0 0 22px #00b4ffcc}}}
@media(prefers-reduced-motion:reduce){#personalThinking .thinking-planet{animation:none!important}}
`;
