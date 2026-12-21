# Kosh UI v2: "Midnight Ledger" Redesign Plan

This plan replaces MASTER_PLAN section 4 (design system) for everything visual. Data model, API and screens stay as they are.

## 1. Why v1 was not enough

v1 ("Graphite & Signal") was correct but flat: one solid canvas, bordered white cards, almost no depth, no motion beyond fades, no landing page. It read as a competent admin template, not as a product someone would choose. The brief for v2 is to impress on first sight while keeping the numbers easy to read.

## 2. Research summary

- Bento grids are still the standard dashboard layout in 2026, but they only work when tile sizes encode importance. Equal tiles flatten the hierarchy. ([muz.li](https://www.muz.li/blog/best-dashboard-design-examples-inspirations-for-2026), [wavespace](https://www.wavespace.agency/blog/ui-design-trends))
- Glassmorphism has moved from decoration to a functional layer (Apple's Liquid Glass): translucency should mark surfaces that float above content, such as navigation, overlays and the hero object, not every card. ([daisyUI trends 2026](https://trends.daisyui.com/ui-design-trends-2026/), [abp.io](https://abp.io/community/articles/ui-ux-trends-that-will-shape-2026-bx4c2kow))
- Dark, cinematic finance UIs (Revolut Business) work when number legibility comes first: high contrast figures, tabular digits, quiet chrome. ([adminlte fintech examples](https://adminlte.io/blog/fintech-dashboard-design-examples/))
- Fintech landing pages that convert show the real product UI in the hero, state one hard fact up front and put trust signals near the main action. ([saasframe fintech](https://www.saasframe.io/landing-page-examples/fintech), [designrevision](https://designrevision.com/blog/fintech-saas-landing-pages.md))
- Motion physics: short, interruptible, ease-out motion that explains change (numbers counting to their value, bars growing from zero) instead of decorative scroll reveals.

Skills applied: ui-ux-pro-max (priorities: contrast, touch targets, skeletons over spinners, chart legends and tooltips), design-taste (Operate mode for the app, Persuade mode for the landing page; anti-slop bans), taste-skill (software page: the app's own UI as live HTML in the hero, one effect, one dealt moment, hover micro-animations, no violet, no three identical feature cards, sharp-to-soft radius for fintech). `/impeccable` is not installed in this environment; its rules are already folded into design-taste's anti-slop catalogue.

## 3. Design read and dials

- App: "Operate" mode for a personal finance cockpit. Variance 5, motion 5, density 6.
- Landing: "Persuade" mode for a free personal finance app. Variance 7, motion 6, density 4.
- Scene sentence: someone checking their money in the evening on a laptop or phone, in a dim room, wanting calm and certainty. That is why dark is the default theme. Light theme stays fully supported for daytime.

## 4. Visual language

### 4.1 The backdrop (the one "effect")
A slow aurora behind the whole app and landing page: three large blurred colour fields (signal lime, deep teal, a little ember) drifting over 40 to 60 seconds on a near-black ink canvas with a faint dot grid. It sits on a fixed layer, uses only `transform` animation, and stops under `prefers-reduced-motion`. It is what gives glass something to refract.

### 4.2 Glass, used where it means "floating"
| Surface | Treatment |
|---|---|
| Sidebar (floating, inset from the window edge), top bar, landing nav | real glass: `backdrop-filter: blur(20px) saturate(150%)`, translucent tint, 1px inner highlight |
| Modals, popovers, toasts, the bell panel | real glass, stronger tint, deep shadow |
| Hero balance card, account cards, the landing app frame | "lit glass": gradient tint plus a specular sheen and a pointer-following spotlight |
| Ordinary content cards (tables, lists, charts) | "frosted" panel: semi-opaque surface, subtle top highlight, no blur (cheaper to render, keeps text crisp) |

Rule: text on glass always sits on a tint dense enough for 4.5:1 contrast. Glass is never stacked on glass more than once.

### 4.3 Colour (OKLCH, no violet)
- Ink canvas `oklch(0.14 0.012 210)`; surfaces are white at 4 to 9 percent over it.
- Signal lime `oklch(0.89 0.19 122)` stays the one accent (primary buttons, active nav, positive trend, chart income).
- Supporting data hues: teal `oklch(0.75 0.12 190)`, ember `oklch(0.74 0.15 45)`, sky `oklch(0.72 0.11 235)`, sand `oklch(0.84 0.07 85)`. Used only in charts and account cards.
- Income teal-green, expense coral, warning amber, all re-checked for contrast on both themes.

### 4.4 Type
- Display: **Bricolage Grotesque** (headings, hero figures, landing headline). Characterful, not the Inter/Space Grotesk reflex.
- UI and body: **IBM Plex Sans**. Figures: **IBM Plex Mono** for dates, card digits and small numeric labels; big money figures use Bricolage with tabular numerals.
- Scale gains a true display step: 56 to 72px on the landing hero, 44px for the dashboard balance.

### 4.5 Shape and depth
- Radius: 10 (controls), 16 (cards), 22 (hero objects, modals). No card above 22.
- Depth comes from light, not borders: inner top highlight + soft tinted shadow. No "1px border plus 24px blur shadow" ghost cards.

### 4.6 Effects layer (shared, every page inherits it)
| Effect | Where | How |
|---|---|---|
| Layered elevation | cards, popovers, modals | 3 to 5 stacked shadows (contact, short, long ambient) instead of one blur, so surfaces sit on the page like real objects |
| Ambient colour shadow | hovered cards, primary buttons, modals | a faint lime or teal tinted shadow under the object, as if lit by the aurora |
| Inner glow | cards and glass | top-edge highlight plus a soft accent glow rising from the bottom edge |
| Light-catching edge | `.lit-glass` hero objects | gradient border, bright at the top-left and fading, drawn with a masked pseudo-element |
| Border beam | one hero object per screen (`.border-beam`) | a lime-to-teal arc orbiting the border every 6s |
| Shine sweep | primary and accent buttons | a diagonal light sweep crosses the button on hover |
| Sunken wells | inputs, segmented controls, icon tiles | inset shadows make them read as pressed into the surface |
| Focus halo | every focusable control | outline plus a soft accent halo |
| Row highlight | tables | an accent-tinted gradient wash from the left on hover |
| Themed scrollbars | everywhere | thin, rounded, token-coloured |

## 5. Motion system
| Motion | Where | Spec |
|---|---|---|
| Page entrance | every page on mount | content blocks rise 12px and fade, staggered 45ms, once |
| Count-up | balance, stat figures, goal amounts | 900ms ease-out from 0, tabular digits so width never jumps |
| Grow-in | chart bars, progress bars, rings | scale from 0 on mount, 700ms |
| Spotlight | bento tiles, account cards, landing cards | radial highlight follows the pointer inside the card |
| Hover lift | linked cards and rows | 2px lift, highlight brightens |
| Press | buttons | scale 0.97 |
| Skeleton | every async block | shimmer sweep shaped like the final content, on glass |
| Overlays | modals, popovers, toasts, drawer | scale 0.96 + fade + blur-in, 200 to 260ms |
| Backdrop | aurora | 40 to 60s drift loop, paused off-screen and under reduced motion |
Nothing moves because the page scrolled. Everything collapses to instant under `prefers-reduced-motion`.

## 6. Screens

### 6.1 Landing page (`/welcome`, new)
Signed-out visitors to `/` land here instead of the sign-in form.
1. Glass nav: wordmark, Features, How it works, Security, Sign in, "Try the live demo".
2. Hero (one screen): headline naming the product and the buyer, one hard fact, two actions ("Create free account", "Explore the live demo" which signs into the demo account). The visual is the real Kosh dashboard as live HTML inside a glass app frame, numbers counting up, floating over the aurora, with two smaller glass fragments (a bill reminder, a budget alert) overlapping its edges.
3. Feature bento (asymmetric, sizes by importance): live fragments, not icon cards: account card stack, category breakdown bars, bill reminder list, budget progress, CSV export row.
4. How it works: three real steps (add accounts, record or import, watch the picture form).
5. The dealt moment: a full-width "cash flow" type band where twelve monthly bars grow in when the section first appears and the year's net figure counts up.
6. Security: concrete facts (bcrypt-hashed passwords, only the last four card digits stored, your data exportable as CSV, self-hosted).
7. Closing call to action and footer.

### 6.2 App shell
Floating glass sidebar inset 12px from the window, glass top bar with page title and the bell, aurora visible between panels. Mobile: glass bottom sheet drawer.

### 6.3 Dashboard (bento)
- Hero tile (2 columns): lit-glass balance card, count-up balance, 30-day balance sparkline, month net pill, mini account chips.
- Stat tiles with sparklines: income, spending (vs last month), bills due.
- Cash flow chart with gradient bars; category breakdown as a donut with a ranked legend; goals as progress rings; recent transactions; upcoming bills timeline.

### 6.4 Other pages
- Accounts: lit-glass physical cards with sheen and spotlight, chip and contactless marks, balance count-up, a net-worth composition bar on top.
- Transactions: frosted table, sticky glass filter bar, category colour dots, day-grouped rows.
- Bills: a 14-day timeline strip at the top, urgency groups below, pay modal in glass.
- Expenses: gradient-filled bar chart, donut plus ranked list, month switcher in glass.
- Goals: progress rings for savings, segmented meters for budgets, completed goals celebrated with a lime glow ring.

## 7. Demo data
The demo account is the showcase, so it must look lived in: 6 accounts, about 14 months of transactions (~650), a gently rising income line with a bonus month, seasonal spikes (Diwali, a Goa trip), a current month already well populated, three savings goals (one completed), four budgets (one over, one near, two on track), bills with this month's history and a realistic upcoming week. The backend creates the demo user on startup when it does not exist, so "Explore the live demo" always works.

## 8. Quality gates
- Contrast 4.5:1 for text on every glass tint in both themes.
- 60fps: blur only on the handful of floating surfaces; content cards are not blurred.
- Every page at 375, 768, 1024, 1440; no horizontal scroll.
- Reduced motion: aurora still, numbers render final values, no entrance animation.
- Backend tests and the production build stay green.
