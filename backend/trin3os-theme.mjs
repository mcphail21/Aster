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

/* V34: screen geometry measured against the four-phone reference.
   Real navigation and live data are kept; no mockup content is baked into the UI. */
:root{--t3-edge:#6c8797;--t3-rim:linear-gradient(135deg,#bbd3df,#345467 40%,#1d3e51 66%,#63cfff);--t3-glass:linear-gradient(160deg,#26363e 0%,#10191f 24%,#071017 58%,#081923 100%);}
body:has(#app:not([hidden])) main{padding-top:4px;max-width:800px}
body:has(#app:not([hidden])) #status:empty{display:none}
body:has(#app:not([hidden])) main>.atlas-header{height:48px!important;min-height:48px!important;max-height:48px!important;margin:0 0 4px!important;border:0!important;box-shadow:none!important;background:#000!important}
body:has(#app:not([hidden])) .atlas-header .atlas-round{top:3px!important;width:36px;height:36px;min-height:36px;padding:7px}
body:has(#app:not([hidden])) #homeProfileMenu{left:1px;padding:0!important;width:34px;height:34px;min-height:34px}
#homeSearch{right:35px}#homeInbox{left:auto;right:0}
body:has(#app:not([hidden])) .t3-header-wordmark{width:clamp(108px,36vw,220px);max-width:calc(100% - 148px)}
body.refine-home #home .atlas-scroll{padding:0 2px;display:flex;flex-direction:column;min-height:0}
body.refine-home #home .atlas-hero{flex:none}
#home .atlas-hero-copy{display:flex;flex-direction:column;align-items:center;padding:0 2px 10px}
#home .t3-home-emblem{width:min(72%,300px);height:clamp(125px,23dvh,230px);aspect-ratio:auto;object-fit:contain;margin:0 auto}
#home .t3-home-wordmark{width:min(63%,255px);margin:0 auto 6px!important}
#home .t3-hero-tagline{font-size:14px;line-height:1.3;margin:4px 0 12px}
#home .t3-membership{min-height:56px;border-radius:11px;box-shadow:0 0 11px #00b4ff65,inset 0 1px 1px #d5edff99,inset 0 -2px 8px #007ac999!important;background:radial-gradient(ellipse at 50% 0,#0a6eaa66,transparent 58%),var(--t3-glass)}
#home .t3-membership-icon{font-size:26px}
#home .t3-quick-grid{width:100%;gap:10px;margin-top:13px}
#home .t3-quick-grid button:not([hidden]){min-height:clamp(60px,11dvh,90px);gap:7px;border-radius:11px;background:var(--t3-glass);font-size:13px;box-shadow:inset 0 1px 0 #e0f6ff55,inset 0 -2px 7px #0084c477!important}
#home .t3-quick-grid button svg{width:27px;height:27px}
#home .t3-quick-grid #t3Home{background:radial-gradient(ellipse at 50% 0,#00aaff45,transparent 70%),linear-gradient(145deg,#0c3952,#04111e);box-shadow:0 0 12px #00b4ff77,inset 0 -2px 10px #009cff!important}
#home .t3-quick-grid #t3Home svg{color:#36cbff;filter:drop-shadow(0 0 4px #00b4ff)}
#home .t3-quick-grid button span{text-align:center}
#home #homePlanSummary,#home #homeRadianceCrest,#home #homeAsk,#home #homeMessages,#home .atlas-feed-heading,#home #homePreview{display:none!important}
body.refine-home #home #proactiveHome:not([hidden]){flex:none}
.refine-nav{width:min(calc(100% - 16px),780px);bottom:0;border:1px solid #273d4a;border-radius:22px 22px 0 0;padding:5px 5px calc(5px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#09141b,#020507);box-shadow:0 -2px 10px #008fff20}
body[data-membership-style] .refine-nav .chrome-primary{border:0!important;box-shadow:none!important}
.refine-nav .chrome-primary button{min-height:50px;gap:4px;background:transparent!important;box-shadow:none!important;font-size:10px}
.refine-nav .chrome-primary button[aria-pressed=true],body[data-membership-style] .refine-nav .chrome-primary button[aria-pressed=true]{background:transparent!important;box-shadow:none!important;color:#00b4ff}
.refine-nav .chrome-primary button[aria-pressed=true] svg{filter:drop-shadow(0 0 5px #00b4ff)!important;color:#00b4ff!important}
.refine-nav .chrome-primary button[data-tab=personal] svg{display:block;width:23px;height:23px}
.refine-nav .chrome-primary button[data-tab=personal]{flex-direction:column;gap:4px}
.refine-nav .chrome-primary button[data-tab=personal] span{font-size:10px}
#t3Hub{overflow:visible;min-height:50px}
#t3Hub .t3-nav-emblem{position:absolute;top:-14px;width:57px;height:57px;border:1.5px solid #25bdff;box-shadow:0 0 11px #00b4ffb0,inset 0 0 5px #00b4ff;object-fit:contain}
#feed .feed-heading{margin:2px 0 4px}
#feed .feed-heading h2{font-size:22px}
#feed .feed-orbits{gap:5px;padding:3px 0 7px}
#feed .feed-orbits button{min-width:44px;min-height:38px;padding:7px 11px;border-radius:20px}
#feed .quick-post{min-height:49px;margin:5px 0 9px;padding:2px 7px}
#feed .quick-post #composePost{min-height:44px;text-align:left;justify-content:flex-start}
#feed #feedOptions{margin:3px 0 8px;padding:4px 2px;border:0}
#feed #feedOptions>summary{color:#a3b8c5;font-size:12px}
#feed .feed-post{margin:8px 0;padding:12px;border-radius:13px}
#feed .feed-avatar{width:35px;height:35px}
#feed .feed-interactions button{min-height:40px}
body[data-screen=personal] main>.atlas-header{display:none!important}
body[data-screen=personal].atlas-on-home #app:not([hidden]){padding-bottom:calc(84px + env(safe-area-inset-bottom))}
body[data-screen=personal] #personal{margin-top:0;padding-top:0}
#personal .personal-toolbar{display:grid;grid-template-columns:32px 32px minmax(0,1fr) 32px 32px;min-height:48px;gap:3px;padding:3px 0 7px}
#personal .personal-toolbar>button,#personal .personal-toolbar .ai-options>summary{min-width:32px;min-height:44px;width:32px;padding:0}
#personal .personal-toolbar h3{display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;font-size:15px}
.t3-ai-wordmark{width:min(79%,145px);height:auto;display:block}
#personal .personal-toolbar h3 b{color:#00b4ff;font-size:14px}
#personal .personal-toolbar #aiRadianceCrest{display:none!important}
.t3-ai-overview{text-align:center;padding:5px 0 7px}
.t3-ai-overview h2{font-size:19px;line-height:1.3;margin:6px 0 3px}
.t3-ai-overview p{font-size:12px;letter-spacing:.07em;margin:0 0 8px;color:#9ab1c0}
.t3-ai-hero{grid-template-columns:1fr 1.2fr;gap:8px;max-width:560px;margin:0 auto}
.t3-ai-hero>img{width:100%;max-height:175px}
.t3-ai-status{padding:5px 8px;gap:0;border-radius:10px}
.t3-ai-status>div{padding:6px 3px 7px;position:relative}
.t3-ai-status>div::after{content:"";height:2px;width:100%;background:linear-gradient(90deg,#0c3d57,#00b4ff,#253f50);border-radius:2px;opacity:.8}
.t3-ai-status strong{font-size:10px}
.t3-ai-status span{font-size:12px}
#personal:has(#personalHistory:not([hidden])) #t3AIOverview,#personal:has(#personalSettings:not([hidden])) #t3AIOverview,#personal:has(#intelligenceTools:not([hidden])) #t3AIOverview{display:none}
#personal .ai-welcome{padding:3px 0 9px}
.t3-welcome-message{position:relative;margin:3px 0 0 41px;max-width:calc(100% - 45px);border-radius:13px;padding:10px}
.t3-welcome-message::before{content:"";position:absolute;left:-38px;top:0;width:31px;height:31px;border-radius:50%;border:1px solid #00b4ff;background:#000 url("${emblemArt}") center/contain no-repeat}
#personalForm{position:relative;inset:auto;max-height:58dvh;overflow-y:auto;flex:none;padding:4px 6px;border-radius:15px;margin:5px 0 1px}
#personalForm #intelligenceRequest{border:0;background:#060b10;margin:0 0 6px;padding:0 5px 5px;border-radius:9px}
#intelligenceRequest>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:36px;border:0;padding:4px 2px;color:#dbe8f2}
#intelligenceRequest>summary::-webkit-details-marker{display:none}
#intelligenceRequest>summary>strong{min-width:0;flex:1;font-size:12px;border:1px solid #486477;border-radius:18px;padding:7px 10px;background:#0c1a24;color:#d4edff;text-align:center;overflow-wrap:anywhere}
#personalForm .atlas-composer-row{border:1px solid #507285;border-radius:24px;padding:3px 4px;background:linear-gradient(#15232c,#060b10)}
#personalForm .atlas-composer-row textarea{font-size:14px}
#personalForm .atlas-send{width:40px;min-width:40px;height:40px;min-height:40px}
body.t3-founder-screen main>.atlas-header{display:none!important}
body.t3-founder-screen #account>:not(#moderation){display:none!important}
body.t3-founder-screen #operatorDetails{border:0;margin:0;padding:3px 0;background:#000}
body.t3-founder-screen #operatorDetails>summary{display:none}
.t3-founder-top{display:flex;align-items:center;justify-content:space-between;min-height:45px;margin:0 0 6px;gap:8px}
.t3-founder-top h2{font-size:17px;text-align:center;margin:0}
.t3-founder-top button{min-height:44px;min-width:40px;width:40px;background:transparent!important;border:0;font-size:20px;padding:4px}
.t3-founder-header{padding:10px 4px;gap:15px;border:0;border-radius:0;background:linear-gradient(130deg,transparent 65%,#0b507655 66%,#00aaff44 70%,transparent 71%)}
#t3FounderAvatar{display:grid;place-items:center;width:92px;height:92px;flex:0 0 92px;overflow:hidden;border-radius:50%;border:2px solid #20bfff;box-shadow:0 0 9px #00b4ff66;font-size:32px;background:#102231}
#t3FounderAvatar img{width:100%;height:100%;object-fit:cover;border:0;border-radius:0}
.t3-founder-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #3d5b6b;border-radius:11px;background:var(--t3-glass);padding:11px 0;margin:6px 0 12px}
.t3-founder-stats>div{text-align:center;border-right:1px solid #314652;padding:0 3px}
.t3-founder-stats>div:last-child{border:0}
.t3-founder-stats strong,.t3-founder-stats small{display:block}
.t3-founder-stats strong{font-size:17px}
.t3-founder-stats small{font-size:11px}
.t3-founder-tabs{display:grid;grid-template-columns:1.2fr 1fr 1fr;border:1px solid #44616f;border-radius:22px;overflow:hidden;background:#101d26;margin:10px 0 13px}
#operatorDetails .t3-founder-tabs button{border:0;border-radius:22px;padding:7px 3px;font-size:12px;min-height:38px;background:transparent}
#operatorDetails .t3-founder-tabs button[aria-pressed=true]{background:linear-gradient(#137eac,#065379);box-shadow:inset 0 0 7px #6bdcff!important}
.t3-founder-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#operatorDetails .t3-founder-tiles button{position:relative;min-height:88px;text-align:left;padding:12px 8px 9px;display:flex;flex-direction:column;gap:5px;border:1px solid #708f9f;border-radius:12px;box-shadow:inset 0 1px 0 #d1ebff55,inset 0 -2px 6px #008bcb77!important}
.t3-founder-tiles button>span{font-size:25px;line-height:1;color:#00b4ff}
.t3-founder-tiles button>strong{font-size:13px;color:#fff}
.t3-founder-tiles button>small{font-size:10px;color:#c1d1d9;line-height:1.3}
.t3-founder-tiles button::after{content:"›";position:absolute;right:8px;top:41%;color:#b2deef;font-size:18px}
.t3-founder-mode{display:flex;align-items:center;gap:9px;border:1px solid #00b4ff;border-radius:12px;background:var(--t3-glass);margin:14px 0;padding:12px;box-shadow:0 0 10px #009fff55,inset 0 0 6px #00b4ff55}
.t3-founder-mode>span:first-child{font-size:24px;color:#f4d28a}
.t3-founder-mode strong,.t3-founder-mode small{display:block}
.t3-founder-mode small{font-size:11px}
.t3-founder-on{margin-left:auto;font-size:11px;background:#075e83;border:1px solid #25c6ff;border-radius:20px;padding:5px 8px;color:#fff}
@media(max-width:350px){#home .t3-quick-grid{gap:6px}#home .t3-quick-grid button:not([hidden]){font-size:12px}.t3-founder-header{gap:8px}#t3FounderAvatar{width:68px;height:68px;flex-basis:68px}}
@media(max-height:620px){#home .t3-home-emblem{height:clamp(110px,25dvh,155px)}#home .t3-quick-grid button:not([hidden]){min-height:60px}#home .t3-quick-grid{margin-top:9px;gap:7px}}

/* V34.1: one grid owns header geometry. No absolute left/right offsets or mismatched min widths. */
body:has(#app:not([hidden])) main>.atlas-header{
 display:grid;grid-template-columns:44px 44px minmax(0,1fr) 44px 44px;
 grid-template-rows:48px;column-gap:0;align-items:center;justify-items:center;
 box-sizing:border-box;width:100%;height:48px!important;min-height:48px!important;max-height:48px!important;
 padding:0!important;aspect-ratio:auto;overflow:visible;
}
body[data-membership-style]:not([data-membership-style="free"]) main:has(#app:not([hidden]))>.atlas-header{border:0!important;box-shadow:none!important}
body:has(#app:not([hidden])) main>.atlas-header>.atlas-round,
body:not(.refine-home) main:has(#app:not([hidden]))>.atlas-header>.atlas-round{
 position:relative!important;inset:auto!important;box-sizing:border-box!important;display:grid;place-items:center;
 width:44px!important;height:44px!important;min-width:44px!important;max-width:44px!important;min-height:44px!important;max-height:44px!important;
 margin:0;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;
}
body:has(#app:not([hidden])) main>.atlas-header>#homeProfileMenu{grid-column:1;grid-row:1;overflow:visible}
body:has(#app:not([hidden])) main>.atlas-header>#homeSearch{grid-column:4;grid-row:1}
body:has(#app:not([hidden])) main>.atlas-header>#homeInbox{grid-column:5;grid-row:1}
body:has(#app:not([hidden])) main>.atlas-header>.atlas-accessible-brand,
body:not(.refine-home) main:has(#app:not([hidden]))>.atlas-header>.atlas-accessible-brand{
 grid-column:3;grid-row:1;position:relative!important;inset:auto!important;
 width:100%;min-width:0;height:100%;overflow:visible;clip-path:none;
 display:flex;align-items:center;justify-content:center;margin:0;padding:0!important;
}
body:has(#app:not([hidden])) main>.atlas-header .t3-header-wordmark{width:min(100%,166px);max-width:100%;height:auto;max-height:30px;object-fit:contain;display:block}
body:has(#app:not([hidden])) #homeProfileMenu #headerAvatar{
 box-sizing:border-box!important;width:34px!important;height:34px!important;min-width:34px!important;max-width:34px!important;min-height:34px!important;max-height:34px!important;
 aspect-ratio:1/1;border-radius:50%!important;display:block;overflow:hidden;border:1px solid #00b4ff;line-height:32px;text-align:center;flex:none;
 outline:0!important;box-shadow:0 0 7px var(--ring-glow,#00b4ff55)!important;
}
body:has(#app:not([hidden])) #headerAvatar img{display:block;width:100%!important;height:100%!important;max-width:none;max-height:none;object-fit:cover;object-position:center;border-radius:50%}
body:has(#app:not([hidden])) main>.atlas-header>.atlas-round>svg{width:22px;height:22px;display:block}
body:has(#app:not([hidden])) #homeInbox .notice-badge{right:0;top:0}
body[data-screen=personal] #app>.chrome-nav{display:block!important}
body[data-screen=personal] #personalForm{margin-bottom:0;flex-shrink:0}
body[data-screen=personal] #personalScroll{min-height:0;flex:1 1 0}
@media(max-height:440px){
 body[data-screen=personal].atlas-on-home #app:not([hidden]){padding-bottom:calc(84px + env(safe-area-inset-bottom))}
 body[data-screen=personal] #personal:not([hidden]){min-height:300px}
}

/* V34.2: the branded centre tab is the active AI destination. */
#t3Hub[aria-pressed=true] .t3-nav-emblem{border-color:#b1efff;box-shadow:0 0 15px #00b4ff,inset 0 0 8px #00b4ff99}
.refine-nav .chrome-primary button[data-tab=inbox] span{font-size:10px;white-space:nowrap}
@media(max-width:350px){.refine-nav .chrome-primary button[data-tab=inbox] span{font-size:9px}}

/* V34.3 — preserve the original T3 artwork, soften its rectangular crop into the black canvas.
   Screen blending removes dark image matte; edge masks fade only the outermost artwork pixels.
   The atmosphere is behind the emblem, not a border or a card. */
#home .t3-home-brand{
 position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;
 width:100%;min-width:0;overflow:visible;background:#000;
}
#home .t3-home-brand::before{
 content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
 background:
 radial-gradient(ellipse 30% 18% at 50% 76%,#007ec52e,transparent 95%),
 radial-gradient(ellipse 32% 15% at 24% 65%,#07395a55,transparent 100%),
 radial-gradient(ellipse 30% 18% at 76% 72%,#09456844,transparent 100%),
 radial-gradient(ellipse 44% 48% at 50% 44%,#05294244,transparent 90%);
}
#home .t3-home-brand .t3-home-emblem{
 position:relative;z-index:1;display:block;
 width:auto;max-width:min(88%,320px);height:clamp(125px,23dvh,230px);
 object-fit:contain;aspect-ratio:224/179;margin:0 auto;
 mix-blend-mode:screen;filter:none;
 -webkit-mask-image:linear-gradient(to right,transparent 0%,#000 5%,#000 95%,transparent 100%),linear-gradient(to bottom,transparent 0%,#000 5%,#000 98%,transparent 100%);
 -webkit-mask-composite:source-in;
 mask-image:linear-gradient(to right,transparent 0%,#000 5%,#000 95%,transparent 100%),linear-gradient(to bottom,transparent 0%,#000 5%,#000 98%,transparent 100%);
 mask-composite:intersect;
}
#home .t3-home-brand .t3-home-wordmark{
 position:relative;z-index:1;width:min(63%,255px);margin:0 auto 6px!important;
 mix-blend-mode:screen;background:transparent;box-shadow:none;
}
#home .t3-home-brand .t3-home-wordmark img{
 width:100%;height:auto;display:block;
 -webkit-mask-image:linear-gradient(to bottom,transparent,#000 5%,#000 94%,transparent);
 mask-image:linear-gradient(to bottom,transparent,#000 5%,#000 94%,transparent);
}
@media(max-height:620px){#home .t3-home-brand .t3-home-emblem{height:clamp(110px,25dvh,155px)}}

/* V34.4: compact home composer occupies the space immediately above the persistent nav. */
#home .t3-home-ai-form{display:flex;align-items:center;gap:9px;flex:none;min-width:0;margin:6px 2px 14px;padding:5px 7px 5px 9px;border:1px solid #527e96;border-radius:26px;background:linear-gradient(155deg,#172833,#070b10);box-shadow:inset 0 1px 0 #c7e9ff22,0 0 12px #00aaff25}
#home .t3-home-ai-icon{width:30px;height:30px;flex:0 0 30px;border-radius:50%;border:1px solid #36b9f2;object-fit:contain}
#home .t3-home-ai-form input{flex:1;min-width:0;width:0;height:40px;min-height:40px;margin:0;padding:0 2px;border:0;background:transparent;box-shadow:none;font-size:16px;color:#f1f6fb}
#home .t3-home-ai-form input:focus{outline:none}
#home .t3-home-ai-form:focus-within{border-color:#00b4ff;box-shadow:0 0 13px #00b4ff66}
#home .t3-home-ai-form .atlas-send{width:42px;height:42px;min-width:42px;min-height:42px;flex:0 0 42px;padding:9px;border-radius:50%;background:linear-gradient(#11baff,#08749e);border:1px solid #77d8ff;box-shadow:0 0 9px #00b4ff55}
#home .t3-home-ai-form .atlas-send svg{width:24px;height:24px}
body[data-screen=home].atlas-on-home #app:not([hidden]){padding-bottom:calc(84px + env(safe-area-inset-bottom))}
@media(max-width:350px){#home .t3-home-ai-form{gap:5px;padding-left:6px}#home .t3-home-ai-icon{width:26px;height:26px;flex-basis:26px}}

/* V35: lightweight, local cinematic atmosphere. Decorative layers never receive input,
   do not affect layout, and animate only opacity. No images, network or canvas loop. */
body{isolation:isolate;background:#000}
#t3Atmosphere{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;user-select:none;background:radial-gradient(ellipse at 50% 26%,#04101c 0,transparent 52%),#000}
#t3Atmosphere>span{position:absolute;inset:0;pointer-events:none;opacity:.48;background-repeat:no-repeat}
#t3Atmosphere>span:nth-child(1){background-image:radial-gradient(circle at 8% 11%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 73% 7%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 38% 23%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 91% 26%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 15% 42%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 83% 48%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 5% 69%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 57% 76%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 95% 89%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 26% 91%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 45% 52%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 70% 63%, #639cc361 0 0.55px, transparent 1.25px);opacity:.54}
#t3Atmosphere>span:nth-child(2){background-image:radial-gradient(circle at 22% 6%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 89% 13%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 5% 30%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 68% 34%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 31% 47%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 96% 59%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 17% 74%, #c1dfff82 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 62% 91%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 42% 12%, #639cc361 0 0.55px, transparent 1.25px),
 radial-gradient(circle at 77% 83%, #c1dfff82 0 0.55px, transparent 1.25px);opacity:.35}
#t3Atmosphere>span:nth-child(3){background-image:radial-gradient(circle at 14% 21%, #94d8ff9c 0 0.9px, transparent 1.65px),
 radial-gradient(circle at 86% 34%, #94d8ff9c 0 0.9px, transparent 1.65px),
 radial-gradient(circle at 32% 59%, #94d8ff9c 0 0.9px, transparent 1.65px),
 radial-gradient(circle at 91% 72%, #94d8ff9c 0 0.9px, transparent 1.65px),
 radial-gradient(circle at 7% 87%, #94d8ff9c 0 0.9px, transparent 1.65px),
 radial-gradient(circle at 55% 4%, #94d8ff9c 0 0.9px, transparent 1.65px);opacity:.40}
#app>section:not(.atlas-home):not(#conversation):not(#directChat){background:transparent}
body.refine-home #home .atlas-hero,body.refine-home[data-membership-style] #home .atlas-hero{background:transparent}
#home .t3-home-brand{background:transparent}
#home .t3-home-brand::before{opacity:.85}
#personalScroll .personal-toolbar{background:#000}
@keyframes t3Starlight{0%,100%{opacity:.26}45%{opacity:.76}70%{opacity:.39}}
@keyframes t3HaloBreath{0%,100%{opacity:.70}50%{opacity:1}}
@keyframes t3NavLight{0%,100%{opacity:.91}50%{opacity:1}}
@media(prefers-reduced-motion:no-preference){
 body:not(.t3-motion-off):not(.t3-page-hidden) #t3Atmosphere>span:nth-child(1){animation:t3Starlight 11s ease-in-out infinite}
 body:not(.t3-motion-off):not(.t3-page-hidden) #t3Atmosphere>span:nth-child(2){animation:t3Starlight 17s ease-in-out -5s infinite}
 body:not(.t3-motion-off):not(.t3-page-hidden) #t3Atmosphere>span:nth-child(3){animation:t3Starlight 23s ease-in-out -11s infinite}
 body:not(.t3-motion-off):not(.t3-page-hidden) #home .t3-home-brand::before{animation:t3HaloBreath 8s ease-in-out infinite}
 body:not(.t3-motion-off):not(.t3-page-hidden) #t3Hub .t3-nav-emblem{animation:t3NavLight 6s ease-in-out infinite}
 body:not(.t3-motion-off) #home .t3-quick-grid button,body:not(.t3-motion-off) .chrome-primary button,body:not(.t3-motion-off) #home .atlas-send,body:not(.t3-motion-off) #personalForm .atlas-send{transition:transform .14s ease,background-color .14s ease}
 body:not(.t3-motion-off) #home .t3-quick-grid button:active,body:not(.t3-motion-off) .chrome-primary button:active,body:not(.t3-motion-off) #home .atlas-send:active,body:not(.t3-motion-off) #personalForm .atlas-send:active{transform:scale(.97)}
}
body.t3-motion-off #t3Atmosphere>span,body.t3-motion-off #home .t3-home-brand::before,body.t3-motion-off #t3Hub .t3-nav-emblem{animation:none!important}
@media(prefers-reduced-motion:reduce){#t3Atmosphere>span,#home .t3-home-brand::before,#t3Hub .t3-nav-emblem{animation:none!important}}

/* V35.1: the message composer is only a message composer; optional controls live in a dialog. */
#personalForm{padding:4px 5px;max-height:58dvh;border-radius:27px;background:linear-gradient(145deg,#11232e,#040a10);border:1px solid #477b96}
body[data-membership-style]:not([data-membership-style="free"]) #personalForm{box-shadow:0 0 10px var(--member-glow)!important}
#personalForm .atlas-composer-row{border:0;background:transparent;padding:0;gap:5px}
#personalForm .atlas-composer-row textarea{min-height:40px;font-size:16px}
#personalForm .atlas-composer-row .atlas-tool{flex-shrink:0}
#personal #aiOptions[open] button:nth-of-type(4){top:168px}
#personal #aiOptions[open] button{width:154px;white-space:nowrap;font-size:13px}
#intelligenceRequest.t3-request-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(calc(100% - 28px),440px);max-width:calc(100% - 28px);max-height:min(78dvh,650px);overflow-y:auto;overscroll-behavior:contain;padding:15px;background:#071019;color:#e6eff7;border:1px solid #54869e;border-radius:18px;box-shadow:0 0 25px #008bca44}
#intelligenceRequest:not([open]){display:none!important}
#intelligenceRequest::backdrop{background:#000b}
#intelligenceRequest .t3-request-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 15px}
#intelligenceRequest .t3-request-head h3{font-size:19px;margin:0 0 3px;color:#fff}
#intelligenceRequest #t3RequestClose{min-height:44px;padding:8px 16px;border-radius:22px;color:#93deff}
#intelligenceRequest label{font-size:14px;line-height:1.45;margin:10px 0}
#intelligenceRequest select,#intelligenceRequest input:not([type=checkbox]){min-height:44px;font-size:16px}
#intelligenceRequest input[type=checkbox]{width:20px;height:20px;vertical-align:middle}
#intelligenceRequest small,#intelligenceRequest .t3-request-note{font-size:12px;line-height:1.5;color:#a8becb}
#intelligenceRequest .t3-request-extra{padding:10px;border:1px solid #344e5d;border-radius:12px;background:#0a161e}
#intelligenceRequest .t3-request-extra>summary{display:list-item;min-height:32px;cursor:pointer;font-size:14px;color:#d5e9f4;padding:3px 0}
#intelligenceRequest .t3-request-extra>summary::-webkit-details-marker{display:initial}
#intelligenceRequest #advancedAIStatus[data-available=false]{display:none}
#intelligenceRequest .t3-request-note{margin:12px 0 0}

/* V35.2 — a single slow planet track preserves spacing and upright, tappable social links.
   Each decorative ring and its satellite rotate together at their own pace. */
#profileOrbit{overflow:hidden}
#profileOrbit .orbit-avatar{z-index:3}
#profileOrbit .t3-orbit-track{position:absolute;inset:0;z-index:2;pointer-events:none;transform-origin:50% 50%}
#profileOrbit .t3-orbit-track .t3-orbit-spokes{z-index:-1;pointer-events:none}
#profileOrbit .t3-orbit-track .orbit-node{pointer-events:auto;min-width:44px;min-height:44px;touch-action:manipulation;transform-origin:50% 50%}
#profileOrbit .t3-orbit-track .orbit-node span{pointer-events:none}
#profileOrbit .t3-orbit-ring,#profileOrbit .t3-orbit-dotted{transform-box:view-box;transform-origin:50% 50%}
#profileOrbit.orbit-no-links .t3-orbit-track{display:none}
#t3OrbitPause{display:block;margin:-4px auto 8px;min-height:44px;padding:5px 13px;border:1px solid #304b5c;border-radius:22px;background:#071019;color:#a9c8da;font-size:12px}
#t3OrbitPause[hidden],body.t3-motion-off #t3OrbitPause{display:none!important}
@keyframes t3OrbitClockwise{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes t3OrbitUpright{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(-360deg)}}
@media(prefers-reduced-motion:no-preference){
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-track{animation:t3OrbitClockwise 120s linear infinite}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-track .orbit-node{animation:t3OrbitUpright 120s linear infinite}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-dotted{animation:t3OrbitClockwise 140s linear infinite}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-ring:nth-of-type(1){animation:t3OrbitClockwise 64s linear infinite}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-ring:nth-of-type(2){animation:t3OrbitClockwise 84s linear infinite reverse}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-ring:nth-of-type(3){animation:t3OrbitClockwise 104s linear infinite}
 body:not(.t3-motion-off) #profileOrbit .t3-orbit-ring:nth-of-type(4){animation:t3OrbitClockwise 124s linear infinite reverse}
}
#profileOrbit.t3-orbit-paused *,#profileOrbit.t3-orbit-touch *,#profileOrbit:has(.orbit-node:focus-visible) *,body.t3-page-hidden #profileOrbit *{animation-play-state:paused!important}
@media(hover:hover) and (pointer:fine){#profileOrbit:hover *{animation-play-state:paused!important}}
body.t3-motion-off #profileOrbit *{animation:none!important}
@media(prefers-reduced-motion:reduce){#profileOrbit *{animation:none!important}#t3OrbitPause{display:none!important}}

/* V35.3 — living group constellation, crisp metallic hero and cinematic atmosphere. */
#groupButtons{overflow:hidden}
#groupButtons .t3-group-track{position:absolute;inset:0;z-index:2;pointer-events:none;transform-origin:50% 46%}
#groupButtons .group-orbit-centre{z-index:3}
#groupButtons .t3-group-track .group-tile{pointer-events:auto;touch-action:manipulation;min-width:44px;min-height:44px;transform-origin:50% 50%}
#groupButtons .t3-group-ring,#groupButtons .t3-group-dotted{transform-box:view-box;transform-origin:50% 46%}
#groupButtons .group-tile-name{pointer-events:none}
#t3GroupPause{display:block;margin:2px auto 8px;min-height:44px;padding:5px 13px;border:1px solid #304b5c;border-radius:22px;background:#071019;color:#a9c8da;font-size:12px}
#t3GroupPause[hidden],body.t3-motion-off #t3GroupPause{display:none!important}
#groupButtons.t3-orbit-paused *,#groupButtons.t3-orbit-touch *,#groupButtons:has(.group-tile:focus-visible) *,body.t3-page-hidden #groupButtons *{animation-play-state:paused!important}
@media(hover:hover) and (pointer:fine){#groupButtons:hover *{animation-play-state:paused!important}}
#home .t3-home-brand{--t3-hero-height:clamp(125px,23dvh,230px)}
#home .t3-home-brand .t3-home-emblem{height:var(--t3-hero-height)}
#home .t3-blade-shine,#home .t3-hero-pulse{position:absolute;top:0;left:50%;width:min(88%,320px,calc(var(--t3-hero-height) * 224 / 179));height:var(--t3-hero-height);transform:translateX(-50%);pointer-events:none}
#home .t3-blade-shine{z-index:2;overflow:hidden;mix-blend-mode:screen}
#home .t3-blade-sweep{opacity:0}
#home .t3-hero-pulse{z-index:0;background:radial-gradient(ellipse at 50% 52%,transparent 40%,#009dff50 51%,#007bff30 56%,transparent 72%);opacity:.55}
#t3Atmosphere .t3-nebula{position:absolute;inset:-14%;pointer-events:none;background:radial-gradient(ellipse at 20% 38%,#0a4c7830,transparent 37%),radial-gradient(ellipse at 80% 68%,#045c8a25,transparent 38%);opacity:.65}
#t3Atmosphere .t3-meteor{position:absolute;top:16%;left:72%;width:90px;height:1px;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,#4fbcff77,#e7faff);box-shadow:0 0 5px #5ac7ff;transform:rotate(-38deg)}
#t3Atmosphere .t3-meteor:last-child{top:43%;left:7%;width:65px}
#t3Atmosphere>span{inset:-4%}
@keyframes t3Starlight{0%,100%{opacity:.36;transform:translate3d(-4px,0,0)}45%{opacity:.83;transform:translate3d(5px,-7px,0)}70%{opacity:.49;transform:translate3d(2px,-3px,0)}}
@keyframes t3BladeSweep{0%,13%{opacity:0;transform:translateX(-30px) rotate(22deg)}23%{opacity:.72}39%{opacity:.62;transform:translateX(330px) rotate(22deg)}40%,100%{opacity:0;transform:translateX(330px) rotate(22deg)}}
@keyframes t3HeroPulse{0%,100%{opacity:.36}50%{opacity:.95}}
@keyframes t3NebulaDrift{0%,100%{transform:translate3d(-2%,1%,0);opacity:.45}50%{transform:translate3d(3%,-3%,0);opacity:.8}}
@keyframes t3Meteor{0%,76%{opacity:0;transform:translate3d(40px,-35px,0) rotate(-38deg)}78%{opacity:.85}84%{opacity:.65}89%,100%{opacity:0;transform:translate3d(-220px,180px,0) rotate(-38deg)}}
@media(prefers-reduced-motion:no-preference){
 body:not(.t3-motion-off) #groupButtons .t3-group-track{animation:t3OrbitClockwise 120s linear infinite}
 body:not(.t3-motion-off) #groupButtons .t3-group-track .group-tile{animation:t3OrbitUpright 120s linear infinite}
 body:not(.t3-motion-off) #groupButtons .t3-group-dotted{animation:t3OrbitClockwise 140s linear infinite}
 body:not(.t3-motion-off) #groupButtons .t3-group-ring:nth-of-type(1){animation:t3OrbitClockwise 64s linear infinite}
 body:not(.t3-motion-off) #groupButtons .t3-group-ring:nth-of-type(2){animation:t3OrbitClockwise 84s linear infinite reverse}
 body:not(.t3-motion-off) #groupButtons .t3-group-ring:nth-of-type(3){animation:t3OrbitClockwise 104s linear infinite}
 body:not(.t3-motion-off) #home .t3-blade-sweep{animation:t3BladeSweep 9s ease-in-out infinite}
 body:not(.t3-motion-off) #home .t3-hero-pulse{animation:t3HeroPulse 5s ease-in-out infinite}
 body:not(.t3-motion-off) #t3Atmosphere .t3-nebula{animation:t3NebulaDrift 32s ease-in-out infinite}
 body:not(.t3-motion-off) #t3Atmosphere .t3-meteor{animation:t3Meteor 19s linear -13s infinite}
 body:not(.t3-motion-off) #t3Atmosphere .t3-meteor:last-child{animation-duration:29s;animation-delay:-5s}
}
body.t3-page-hidden #t3Atmosphere *,body.t3-page-hidden #home .t3-blade-sweep,body.t3-page-hidden #home .t3-hero-pulse{animation-play-state:paused!important}
body.t3-motion-off #groupButtons *,body.t3-motion-off #home .t3-blade-sweep,body.t3-motion-off #home .t3-hero-pulse,body.t3-motion-off #t3Atmosphere i{animation:none!important}
@media(prefers-reduced-motion:reduce){#groupButtons *,#home .t3-blade-sweep,#home .t3-hero-pulse,#t3Atmosphere i{animation:none!important}#t3GroupPause{display:none!important}}
/* Keep the two bottom tiles clear of the homepage message bar on shorter phone viewports. */
@media(max-height:760px){#home .t3-home-brand{--t3-hero-height:clamp(105px,20dvh,165px)}#home .t3-quick-grid button:not([hidden]){min-height:clamp(56px,9dvh,72px)}#home .t3-quick-grid{margin-top:9px;gap:7px}}

/* V35.4 — use the original approved photoreal metallic emblem, not a vector redraw.
   A second copy of exactly the same pixels receives the traveling reflection.
   The original silhouette, bevels, reflections and perspective remain unchanged. */
#home .t3-home-brand .t3-home-emblem{filter:contrast(1.035) saturate(1.04)}
#home .t3-home-brand .t3-blade-shine{
 display:block;object-fit:contain;aspect-ratio:224/179;
 transform:translateX(-50%);filter:brightness(1.55) contrast(1.06);
 -webkit-mask-image:linear-gradient(110deg,transparent 39%,#000 48%,#000 51%,transparent 60%);
 mask-image:linear-gradient(110deg,transparent 39%,#000 48%,#000 51%,transparent 60%);
 -webkit-mask-size:300% 100%;mask-size:300% 100%;
 -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
 -webkit-mask-position:100% 0;mask-position:100% 0;
 opacity:0;
}
@keyframes t3BladeSweep{
 0%,12%{opacity:0;-webkit-mask-position:100% 0;mask-position:100% 0}
 18%{opacity:.42}
 42%{opacity:.42;-webkit-mask-position:0% 0;mask-position:0% 0}
 46%,100%{opacity:0;-webkit-mask-position:0% 0;mask-position:0% 0}
}
#home .t3-hero-pulse{background:radial-gradient(ellipse at 50% 52%,transparent 42%,#00aaff45 53%,#007bff20 60%,transparent 74%)}

/* V35.5 — both hero assets are transparent, including their animated reflections.
   Never rely on a blend mode to conceal a rectangular black matte. */
#home #t3HomeBrand{isolation:auto;background:transparent!important;border:0;box-shadow:none}
#home #t3HomeBrand::before{background:radial-gradient(ellipse at 50% 39%,#065c9440,transparent 56%),radial-gradient(ellipse at 50% 72%,#004a7428,transparent 60%)}
#home #t3HomeBrand .t3-home-emblem,
#home #t3HomeBrand .t3-blade-shine{
 width:min(88%,320px,calc(var(--t3-hero-height) * 224 / 179));height:var(--t3-hero-height);
 object-fit:contain;aspect-ratio:224/179;background:transparent;border:0;box-shadow:none;
}
#home #t3HomeBrand .t3-home-emblem{
 mix-blend-mode:normal;filter:drop-shadow(0 0 7px #009dff20);
 -webkit-mask-image:none;mask-image:none;
}
#home #t3HomeBrand .t3-home-wordmark{position:relative;isolation:auto;mix-blend-mode:normal;background:transparent;border:0;box-shadow:none}
#home #t3HomeBrand #t3HomeWordmark{
 -webkit-mask-image:none;mask-image:none;
 background:transparent;filter:drop-shadow(0 0 6px #009dff20);
}
#home #t3HomeBrand .t3-blade-shine,#home #t3HomeBrand .t3-wordmark-sweep{
 z-index:2;pointer-events:none;mix-blend-mode:screen;filter:brightness(1.7) contrast(1.04);
 -webkit-mask-image:linear-gradient(110deg,transparent 40%,#000 48%,#000 52%,transparent 60%);
 mask-image:linear-gradient(110deg,transparent 40%,#000 48%,#000 52%,transparent 60%);
 -webkit-mask-size:300% 100%;mask-size:300% 100%;
 -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
 -webkit-mask-position:100% 0;mask-position:100% 0;opacity:0;
}
#home #t3HomeBrand .t3-wordmark-sweep{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#home #t3HomeBrand[data-art-ready=pending] .t3-home-emblem,
#home #t3HomeBrand[data-art-ready=pending] .t3-home-wordmark,
#home #t3HomeBrand[data-art-ready=pending] .t3-blade-shine{visibility:hidden}
#home #t3HomeBrand[data-art-ready=fallback] .t3-home-emblem,
#home #t3HomeBrand[data-art-ready=fallback] .t3-home-wordmark{mix-blend-mode:screen}
#home #t3HomeBrand[data-art-ready=fallback] .t3-blade-shine,
#home #t3HomeBrand[data-art-ready=fallback] .t3-wordmark-sweep{display:none}
@keyframes t3BladeSweep{
 0%,12%{opacity:0;-webkit-mask-position:100% 0;mask-position:100% 0}
 19%{opacity:.60}
 42%{opacity:.60;-webkit-mask-position:0% 0;mask-position:0% 0}
 47%,100%{opacity:0;-webkit-mask-position:0% 0;mask-position:0% 0}
}
@media(prefers-reduced-motion:no-preference){
 body:not(.t3-motion-off) #home .t3-wordmark-sweep{animation:t3BladeSweep 9s ease-in-out -1.1s infinite}
}
body.t3-page-hidden #home .t3-wordmark-sweep{animation-play-state:paused!important}
body.t3-motion-off #home .t3-wordmark-sweep{animation:none!important}
@media(prefers-reduced-motion:reduce){#home .t3-wordmark-sweep{animation:none!important}}

/* V35.6: shared shoulders and linked arms convey connection, not a generic contact icon. */
#groupButtons .group-orbit-centre{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1%;line-height:1.1;text-align:center}
#groupButtons .t3-group-unity{position:static;display:block;width:65%;height:49%;overflow:visible;flex:none;pointer-events:none;filter:drop-shadow(0 0 3px #36baff80)}
#groupButtons .t3-unity-head{fill:#d5efff;stroke:#fff;stroke-width:.55}
#groupButtons .t3-unity-bodies,#groupButtons .t3-unity-arms,#groupButtons .t3-unity-friends{fill:none;stroke-linecap:round;stroke-linejoin:round}
#groupButtons .t3-unity-bodies{stroke:#8cc9f4;stroke-width:3.6}
#groupButtons .t3-unity-arms{stroke:#e9f7ff;stroke-width:3.8}
#groupButtons .t3-unity-friends{stroke:#8fcbf8;stroke-width:2.6}
#groupButtons .t3-group-centre-label{font-size:clamp(10px,3.1vw,15px);font-weight:700;color:#e8f5ff;white-space:nowrap}
#groupButtons.group-orbit-empty-state .t3-group-centre-label{font-size:11px}
/* V36.2: shared brand typography, using native system fonts for fast, private rendering.
   Preserve the geometry of the approved cinematic hero, rings and navigation. */
:root{
 --t3-font:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
 --t3-text:#f3f7fb;--t3-text-muted:#b6c9d6;--t3-focus:#7cdeff;
 --t3-weight-body:400;--t3-weight-label:600;--t3-weight-heading:700;
 --t3-leading-body:1.5;--t3-leading-heading:1.25;
}
body{font-family:var(--t3-font);font-weight:var(--t3-weight-body);color:var(--t3-text)}
button,input,textarea,select,summary{font-family:var(--t3-font)}
#app>section>h2,#login h1,#login h2,#app .feed-heading h2,#profileHeading,#drawerTitle{
 font-weight:var(--t3-weight-heading);line-height:var(--t3-leading-heading);letter-spacing:-.018em;
}
#app>section>h3,#profileDrawer .drawer-links h3,#app .plan-explainer h3{
 font-weight:var(--t3-weight-label);line-height:var(--t3-leading-heading);letter-spacing:0;
}
#app .feed-body,#personalTurns .answer,#conversation .message p,#directChat .message p{
 line-height:var(--t3-leading-body);overflow-wrap:anywhere;
}
#app :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),textarea,select),
#login :is(input:not([type=checkbox]):not([type=radio]),textarea,select),
#postComposer :is(input,textarea,select),#eventEditor :is(input,textarea,select),#textEntryDialog :is(input,textarea,select){font-size:16px}
#app :is(button,input,textarea,select,summary,a):focus-visible,
#profileDrawer :is(button,summary,a):focus-visible,#login :is(button,input,a):focus-visible{
 outline:2px solid var(--t3-focus);outline-offset:2px;
}
#personal #t3AIEmblem{background:transparent;border:0;box-shadow:none;filter:drop-shadow(0 0 7px #009dff26);mix-blend-mode:screen}
#app .t3-membership small{color:var(--t3-text-muted)}

`;
