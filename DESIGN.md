# StreamRoll design

How the StreamRoll site looks as built, for agents making visual changes. The site is Next.js with Tailwind CSS v4; the tokens are in `app/globals.css` and the rest is Tailwind utility classes in `app/`. Every value below names the file it comes from. `DECISIONS.md` outranks this file: where they disagree, follow `DECISIONS.md` and fix this one.

## 1. Overview

A dark, quiet tool page under a cinematic video band. The home page opens on a full-width montage of real StreamRoll intros that dissolves into a near-black page, then a single centered column of form controls in neutral grays. Color comes from the intros themselves: the selected style lends its accent color to the picked tiles, the progress bar and the result buttons.

It is not a branded marketing page: no logo color, no hero headline on screen (the h1 is screen-reader only), no light theme (`color-scheme: only dark`), no decorative gradients outside the hero band.

## 2. Colors

| Name | Hex | Role | Source |
| --- | --- | --- | --- |
| `--color-background` | `#080808` | Page ground, hero scrims, theme color | `app/globals.css`, `app/layout.tsx` |
| `--color-foreground` | `#ededed` | Default body text | `app/globals.css` |
| `--color-neutral-500` | `#858585` | Dimmest text (footer, code-block language), raised from Tailwind's default to pass 4.5:1 | `app/globals.css` |
| white | `#ffffff` | Headings, primary button fill, active step, hover text | Tailwind `bg-white`, `text-white` |
| neutral-400 / 300 / 200 | Tailwind v4 defaults | Body and helper text (400), labels and secondary buttons (300), emphasis (200) | Tailwind classes across `app/` |
| neutral-950 / 900 / 800 / 700 | Tailwind v4 defaults | Input fill (900), tile fill (950), card borders (800), control borders (700) | `app/_components/home/classes.ts` and components |
| idle border | `#262626` | Unselected tiles, options and prompt blocks | `ThemeTile.tsx`, `ModelOption.tsx`, `GenModePicker.tsx`, `DurationPicker.tsx` |
| off track | `#404040` | Audio switch off, empty drop zones | `AdvancedSettings.tsx`, `TitleCardSource.tsx`, `AudioTrackPicker.tsx` |
| idle text | `#e5e7eb`, `#a3a3a3` | Unselected option labels | `ModelOption.tsx`, `DurationPicker.tsx`, `GenModePicker.tsx` |
| style accents | 24 values, e.g. cinematic `#F59E0B`, retro `#EC4899`, futuristic `#06B6D4`, prestige `#E50914`, nature `#22C55E` | Selected state for the chosen style | `lib/styles.ts` `STYLE_COLOR` |
| error | Tailwind red-950 / 800 / 300, step error `#7f1d1d` / `#fca5a5`, upload error `#ef4444` | Error boxes, failed step, bad upload | `Studio.tsx`, `StepIndicator.tsx`, `TitleCardSource.tsx` |
| warning | Tailwind amber-950 / 700 / 200 and amber-400 / 500 | No-credits notice, missing-key line, long name count | `NoCreditsNotice.tsx`, `KeyStatusLine.tsx`, `ServiceNameFields.tsx` |
| success | Tailwind green-400; saved key card `#14532d` border on `#052e1620` | Key active, saved state | `KeyStatusLine.tsx`, `ApiKeyForm.tsx` |
| edited prompt | `#3f3f00` border, `#1a1a00` header, `#facc15` label | A prompt the visitor changed | `EditablePromptBlock.tsx` |
| platform marks | Plex `#EBAF00`, Jellyfin `#00A4DC`, Emby `#52B54B` | "Works with" names and setup guide | `app/how-it-works/page.tsx`, `WorksWith.tsx` |
| app icon | `#2a4c8c` | Icon tile | `app/icon.svg` |

Accent rationing: the page itself is grayscale with white as the only fixed emphasis. The one accent at a time is the selected style's `STYLE_COLOR`, used only for selected borders, a `15` (8%) alpha tint behind selected options, the selected label, the done step, progress fill and the result-panel action buttons (black text on the accent).

## 3. Typography

Fonts: Geist and Geist Mono through `next/font/google` (`app/layout.tsx`), latin subset, exposed as `--font-geist-sans` and `--font-geist-mono`. Geist Mono is not preloaded and is used only for code samples and the API key field (`globals.css` marks it code-only). Fallback stack: `ui-sans-serif, system-ui, sans-serif`.

| Role | Font | Size | Weight | Line height | Where |
| --- | --- | --- | --- | --- | --- |
| Page title | Geist | `text-3xl` (1.875rem) | bold | Tailwind default | `/about`, `/how-it-works`, `/setup`, 404 |
| Section heading | Geist | `text-xl` / `text-lg` | semibold | default | `/about` privacy, `/how-it-works` `H2_CLASS` |
| Form section heading | Geist | `text-sm` | medium, neutral-300 | default | `DurationPicker.tsx`, `StylePicker.tsx`, `AdvancedSettings.tsx` |
| Wordmark | Geist | `text-lg` | bold, white | default | `SiteHeader.tsx` |
| Body (subpages) | Geist | 1rem | 400, neutral-400 | `leading-relaxed` | `max-w-[65ch]` paragraphs |
| UI text | Geist | `text-sm`; inputs `text-base` on phones, `text-sm` from `sm` | 400 to 600 | default | across `app/_components/` |
| Primary button | Geist | `text-base` | semibold | default | Generate in `Studio.tsx` |
| Duration label | Geist | `text-base` | bold | default | `DurationPicker.tsx` |
| Code | Geist Mono | `text-xs` | 400 | `leading-relaxed` | `app/how-it-works/CodeBlock.tsx` |

Headings use `text-wrap: balance`; paragraphs and list items `text-wrap: pretty` (`app/globals.css`). Counts use `tabular-nums`.

## 4. Layout

- **Column:** every page is one centered column, `max-w-2xl` (42rem) with `px-4`; prose inside it is capped at `max-w-[65ch]`. Header, footer and studio share that width (`SiteHeader.tsx`, `SiteFooter.tsx`, `Studio.tsx`).
- **Hero band:** full bleed, height `clamp(220px, 36vw, 500px)` (`HeroBand.tsx`); "Works with" overlaps it by `-mt-10`.
- **Spacing:** Tailwind's 4px scale. Studio sections sit `space-y-10` apart; tile grids `gap-2`; the footer `pt-6 pb-12`.
- **Grids:** style tiles `grid-cols-2`, `sm:grid-cols-3`, `lg:grid-cols-4` (`StylePicker.tsx`); How it works `grid-cols-2 sm:grid-cols-4` (`HowItWorks.tsx`); service name and tagline `sm:grid-cols-2` (`ServiceNameFields.tsx`).
- Breakpoints, phone and wide-screen behavior are in Responsive behavior below.

## 5. Responsive behavior

Mobile first: Tailwind v4 default breakpoints (`sm` 640px, `lg` 1024px) plus one arbitrary `min-[360px]`; `app/globals.css` has no breakpoint media queries of its own and there are no container queries or JS width checks.

- **Breakpoints:**
  - **360px** (`app/_components/home/AdvancedSettings.tsx:44`, `:62`): image and video model options go from one column to two.
  - **640px `sm`:** style tiles go from two to three across (`app/_components/home/StylePicker.tsx:30`, `:76`); video models go to three (`AdvancedSettings.tsx:62`); How it works goes from a 2 by 2 grid to four across and shows the connecting line between steps (`app/_components/home/HowItWorks.tsx:5`, `:14`); service name and tagline sit side by side (`app/_components/home/ServiceNameFields.tsx:7`); the duration buttons add the time estimate after the credit cost (`app/_components/home/DurationPicker.tsx:31`); the prompt textarea and the setup key input drop from 16px to 12px and 14px text (`app/_components/home/EditablePromptBlock.tsx:67`, `app/setup/page.tsx:154`). Inputs stay 16px below `sm` so iOS doesn't zoom.
  - **1024px `lg`:** style tiles go four across (`StylePicker.tsx:30`, `:76`).
  - The header doesn't collapse into a menu; its links wrap (`flex-wrap`, `app/_components/SiteHeader.tsx:19`).
- **Phone (390 px) and 320 px:** checked headless 2026-12-08 on a local production build (home, how-it-works, setup, about): no page scrolls sideways at either width. The how-it-works code blocks are wider than the screen and scroll inside their own focusable `overflow-x-auto` frame (`app/how-it-works/CodeBlock.tsx:54`). The hero band shrinks to its 220px floor (`clamp(220px, 36vw, 500px)`, `app/_components/home/HeroBand.tsx:6`) and the clips crop with `object-cover` (`VideoMontage.tsx:78`).
- **Wide (2560 px):** every page is one `max-w-2xl` (42rem) column (`SiteHeader.tsx:19`, `Studio.tsx:58`); the hero band and its film grain run edge to edge at its 500px cap, and the rest is empty margin. No sideways scroll at 1440 or 2560.
- **Touch:** controls use `min-h-11` (44px) or `w-11 h-11`, including header and footer links (`SiteHeader.tsx:24`, `:34`, `app/_components/SiteFooter.tsx:5`); checkboxes are 16px but sit inside a 44px-tall label (`app/_components/home/ApiKeyForm.tsx:88`). Measured at 390: header "About" is 38 by 44px and "r/PleX" 40 by 44px, short of 44 wide but full height. Links inside prose (credits, "Get started", "Runway API") keep their text height. Tailwind v4's `hover:` variant only applies under `(hover: hover)`, so touch screens don't get sticky hover states; there are no `pointer: coarse` rules.

## 6. Shapes and depth

- **Corners:** `rounded-lg` (0.5rem) on buttons, inputs, tiles, alerts and code blocks; `rounded-xl` on result media (`ResultPanel.tsx`); `rounded` (0.25rem) on secondary outline buttons; `rounded-full` on step circles, the audio switch and the progress track.
- **Borders:** 1px neutral-700 on controls, neutral-800 on cards, `#262626` on idle tiles; selected tiles and options take a 2px (tiles) or 1px (options) border in the style accent.
- **Shadows:** none.
- **Texture:** a fixed full-page SVG fractal-noise film grain at 3.2% opacity over the home page (`FilmGrain.tsx`); the hero has top and bottom `#080808` scrims and 64px side vignettes (`HeroBand.tsx`, kept per `DECISIONS.md`).

## 7. Components

Keyboard focus: one rule in `app/globals.css` (`@layer base`, `:focus-visible`) gives every control a 2px white outline at a 2px offset. Components move it only with utilities: the code block and prompt editor inset it (`focus-visible:-outline-offset-2`), the shuffle button sits inside its input (`focus-visible:outline-offset-0`), and drop zones ring their label (`has-[:focus-visible]:`). `transition-colors` fades the ring in over 175ms. Don't add per-component focus classes for the default ring. `e2e/a11y.spec.ts` R27 checks every home-page link and button.

### Buttons

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Primary (Generate, setup submit) | white fill, black semibold, `rounded-lg`, `py-3.5` | neutral-200 fill | `scale-[0.97]`, 75ms (`classes.ts` `PRESS`) | 2px white outline, 2px offset | 40% opacity, not-allowed cursor; while generating it stays full opacity and shows elapsed seconds |
| Accent action (result panel) | style accent fill, black semibold | not styled | `scale-[0.97]` | 2px white outline, 2px offset | not styled |
| Outline secondary (Surprise me, result actions) | neutral-300 text, neutral-700 border | white text, neutral-500 border | not styled | 2px white outline, 2px offset | 40% or 50% opacity |
| Text button (Start over, More themes, disclosure) | neutral-300 or 400 text | white | not styled | 2px white outline, 2px offset | not styled |
| Video pause/play | 44px square, neutral-950 fill, neutral-700 border | white icon | not styled | 2px white outline, 2px offset | n/a |
| Copy (code block) | neutral-400 `text-xs` | white | not styled | 2px white outline, 2px offset | n/a |
| Audio switch | 44x24 pill with a 44px-tall invisible `::before` hit area, `#404040` off, accent on, white knob | not styled | not styled | 2px white outline, 2px offset | 50% opacity |

### Selectable tiles and options

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Theme tile (`ThemeTile.tsx`) | 16:9 image, neutral-950 caption, `#262626` 1px border | description fades in over the image on `black/80` after 150ms | not styled | description shows at once, plus the white ring | 50% opacity |
| Theme tile, selected | 2px accent border, "✓" and bold white label | same | not styled | same | 50% opacity |
| Option card (model, duration, mode) | `#262626` border, `#e5e7eb` or `#a3a3a3` label | not styled | not styled | 2px white outline, 2px offset | 50% opacity |
| Option card, selected | accent border, 8% accent tint, accent label with "✓" | not styled | not styled | 2px white outline, 2px offset | 50% opacity |

### Inputs

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Text input (`INPUT_CLASS`) | neutral-900 fill, neutral-700 border, white text, neutral-500 placeholder | not styled | n/a | neutral-500 border plus 2px white outline, 2px offset | 50% opacity |
| Upload drop zone (`TitleCardSource.tsx`, `AudioTrackPicker.tsx`) | 2px dashed `#404040` border, `rounded-xl` | neutral-500 border (audio only; title card not styled) | n/a | 2px white outline via `has-[:focus-visible]` | n/a |
| Upload drop zone, done / error | accent at 38% border and 3% tint / `#ef4444` border | n/a | n/a | n/a | n/a |

### Links and nav

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Header nav | neutral-500 `text-sm`, 44px tall | white | not styled | 2px white outline, 2px offset | n/a |
| Header nav, current | white, underlined | white | not styled | 2px white outline, 2px offset | n/a |
| Footer link | underlined, neutral-700 decoration | white text and decoration | not styled | 2px white outline, 2px offset | n/a |
| Inline link | underlined, offset 2px | white | not styled | 2px white outline, 2px offset | n/a |
| Skip link | screen-reader only | n/a | n/a | white box, black text, `rounded-lg`, top left | n/a |

### Status and feedback

- **Step indicator** (`StepIndicator.tsx`): 24px circles; pending `#262626` with `#a3a3a3` "○", active white with "…", done accent with black "✓" and one 300ms pulse to 1.12 (`lib/pulseOnce.ts`), error `#7f1d1d` with `#fca5a5` "✕".
- **Progress bar** (`ProgressBar.tsx`): 6px `rounded-full` neutral-800 track, accent fill grown by `scaleX` over 300ms; unknown progress is a native indeterminate `<progress>` tinted with `accent-color`.
- **Error box**: red-950 fill, red-800 border, red-300 text, `rounded-lg`, `role="alert"`; a credits error adds an "Add credits at Runway" button (`DECISIONS.md`, 2026-11-27).
- **No-credits notice**: amber-950 fill, amber-700 border, amber-200 text above Generate (`NoCreditsNotice.tsx`).

## 8. Motion

- Tokens: `--ease-enter: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-exit: cubic-bezier(0.3, 0, 0.6, 0.6)`, default transition 175ms on the enter curve (`app/globals.css`).
- What animates: color transitions on hover (175ms); primary press squash to 0.97 in 75ms; disclosures grow open in 220ms on the enter curve and fold shut in 175ms (`Collapsible.tsx`); the theme-tile description fades in after a 150ms hover delay (200ms) and out in 100ms; pause/play icons crossfade in 150ms; hero clips crossfade over 700ms (`VideoMontage.tsx`); the progress fill scales over 300ms; a finished step pulses once (300ms).
- The hero montage plays muted, pauses when scrolled out of view, and has a visible pause button. Nothing animates on scroll.
- Reduced motion: `app/globals.css` sets every transition to 0s and turns off animations; the montage starts paused on its poster; `pulseOnce` checks the preference itself.

## 9. Do's and don'ts

From `DECISIONS.md`:

- **Do** keep the home hero video band with its scrims, side vignettes and film grain; it is the product shown as its own ident, so the gradient-scrim rule doesn't apply there (2026-11-18).
- **Do** warn above Generate with an amber line when the saved key has 0 credits; show nothing when the balance can't be read (2026-11-27).
- **Do** offer "Add credits at Runway" as the main button in the red error box for an out-of-credits error, with Try again and Start over beside it (2026-11-27).
- **Don't** index `/setup` or put it in the sitemap (2026-11-18).

From the code:

- One accent at a time, taken from the chosen style; don't add a brand color to the chrome.
- Keep the 42rem column; don't widen the studio for big screens.
- Gradients only in the hero band; elsewhere flat fills and 1px borders, no shadows.
- Every control at least 44px tall (`min-h-11`).
- Mono only for code and the API key.

## 10. Example prompts

1. "Add a new option group to `AdvancedSettings.tsx`: a `text-sm font-medium text-neutral-300` heading, then option cards in a `flex gap-2` row with `rounded-lg` 1px `#262626` borders; the selected one takes the style accent border, an `accentColor + "15"` tint, an accent label and a '✓'. Disable at 50% opacity while generating."
2. "Add a secondary action to the result panel: `min-h-11 px-4 rounded text-sm text-neutral-300 border border-neutral-700`, `hover:border-neutral-500`, no fill, beside the accent-filled primary action that uses black text and the `PRESS` squash."
3. "Add a new page: `max-w-2xl px-4` column, `text-3xl font-bold mb-3` title, `max-w-[65ch] text-neutral-400 leading-relaxed` paragraphs, `text-lg font-semibold text-white` section headings, and link it in both `SiteHeader.tsx` and `SiteFooter.tsx`."

## 11. Known gaps

- Prestige's accent `#E50914` fails contrast: as a selected label on its own 8% tint it is about 4.0:1, and black button text on it is about 4.4:1, both under 4.5:1 for `text-sm`.
- Pressed states exist only where `PRESS` is used; hover is not styled on option cards or accent buttons.
- Disabled is not styled on accent result buttons or text buttons.
- Tailwind neutral shades other than 500 are Tailwind v4 defaults, not set in this repo; their hex values are not listed here.
- The audio mixer (`app/_components/AudioMixer.tsx`) and the setup page's step layout are not described in detail.
