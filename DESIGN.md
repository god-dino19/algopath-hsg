---
name: AlgoPath HSG
colors:
  surface: '#F8FAFC'
  surface-dim: '#E2E8F0'
  surface-bright: '#FFFFFF'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#F8FAFC'
  surface-container: '#F1F5F9'
  surface-container-high: '#E2E8F0'
  surface-container-highest: '#CBD5E1'
  on-surface: '#0F172A'
  on-surface-variant: '#475569'
  inverse-surface: '#0B1120'
  inverse-on-surface: '#F8FAFC'
  outline: '#64748B'
  outline-variant: '#E2E8F0'
  surface-tint: '#2563EB'
  primary: '#2563EB'
  on-primary: '#FFFFFF'
  primary-container: '#1E40AF'
  on-primary-container: '#EFF6FF'
  inverse-primary: '#60A5FA'
  secondary: '#10B981'
  on-secondary: '#FFFFFF'
  secondary-container: '#D1FAE5'
  on-secondary-container: '#065F46'
  tertiary: '#F59E0B'
  on-tertiary: '#FFFFFF'
  tertiary-container: '#FEF3C7'
  on-tertiary-container: '#92400E'
  error: '#F43F5E'
  on-error: '#FFFFFF'
  error-container: '#FFE4E6'
  on-error-container: '#9F1239'
  background: '#F8FAFC'
  on-background: '#0F172A'
typography:
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
  metric-lg:
    fontFamily: JetBrains Mono
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  metric-md:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system powers **AlgoPath HSG**, a Vietnamese C++ competitive programming platform tailored for high school informatics (HSG) students. The target audience consists of analytical, goal-oriented learners who spend long sessions solving algorithmic problems, tracking progress across topics, and reviewing test-case results.

The UI evokes focused clarity, precision, and quiet momentum. It pairs a **Minimalism** foundation—generous breathing room within high-density bento cards, restrained color usage, and crisp typographic hierarchy—with **Corporate / Modern** structural discipline. The subtle `#F8FAFC` dot-grid canvas establishes a technical, notebook-like workspace, while sharp `#FFFFFF` cards and monospaced metrics reinforce the engineering rigor of competitive programming.

## Colors

The palette is **light-first** (with full Dark Mode parity via `#0B1120` canvas and `#131C2E` surfaces), built for extended reading and code-adjacent study without eye strain.

- **Canvas & Surfaces:** The primary workspace uses a subtle `#F8FAFC` background with a faint dot-grid pattern (`22px` pitch). Elevated bento cards sit on crisp `#FFFFFF` surfaces, separated by `1.5px` `#E2E8F0` borders (in Dark Mode: `#0B1120` canvas, `#131C2E` surface, `rgba(255,255,255,0.09)` borders).
- **Typography & Neutrals:** High-contrast `#0F172A` slate anchors primary headings, body copy, and active metrics. Muted slate (`#475569` / `#64748B`) is used for secondary labels, timestamps, and metadata.
- **Semantic Accents:**
  - **Electric Cobalt (`#2563EB`):** Primary actions, active navigation states, focus rings, and key interactive links.
  - **Emerald (`#10B981`):** Completed lessons, accepted (`AC`) submissions, and mastery indicators.
  - **Amber (`#F59E0B`):** In-progress modules, partial scores, and pending review states.
  - **Rose (`#F43F5E`):** Daily streak indicators, wrong-answer (`WA`) / time-limit (`TLE`) badges, and mistake-tracking alerts.

## Typography

The type system pairs **Be Vietnam Pro** for all Vietnamese UI copy, headings, and navigation with **JetBrains Mono** for lesson IDs (e.g., `0-1`, `DP-04`), problem counters, time/memory limits, and dashboard metrics.

- **Vietnamese Diacritic Clarity:** Be Vietnam Pro provides clean, open counters and well-proportioned diacritics, keeping dense curriculum titles legible at `13px–16px`.
- **Tabular Precision:** Apply `font-variant-numeric: tabular-nums` to all `JetBrains Mono` metrics and counters so progress percentages, submission counts, and streak numbers align cleanly in bento cards and tables.
- **Responsive Scaling:** On mobile viewports, `headline-lg` (`32px`) remains within comfortable bounds, while `metric-lg` (`28px`) scales cleanly without overflowing narrow bento tiles.

## Layout & Spacing

The dashboard uses a **12-column fluid grid** (`max-w-6xl`, `1152px` container) optimized for a high-density bento layout.

- **Desktop (`>= 1280px`):** 12 columns with `1rem` (`16px`) gutters and `1.5rem` (`24px`) outer canvas margins. Bento cards span 3, 4, 6, 8, or 12 columns depending on information density (e.g., 8-column Hero + 4-column Goal/Streak stack, 4-column metric tiles, 12-column curriculum roadmap).
- **Tablet (`768px – 1279px`):** Reflows cleanly; side-by-side bento pairs stack into full-width rows when below `1024px`.
- **Mobile (`< 768px`):** Collapses to a single-column stack with `1rem` outer margins and `0.75rem`–`1rem` vertical gaps between cards.
- **Internal Card Rhythm:** Standard bento cards use `1.5rem` (`space-lg`) internal padding, while compact metric tiles and list items use `1rem`–`1.25rem` padding and `0.5rem` (`space-sm`) element gaps.

## Elevation & Depth

Visual hierarchy relies on **crisp low-contrast outlines** paired with **subtle ambient shadows** to separate elevated `#FFFFFF` bento cards from the `#F8FAFC` dot-grid canvas.

- **Card Surface:** Every primary bento card uses a `1.5px` solid `#E2E8F0` border and a soft, diffused shadow (`0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)`).
- **Interactive Hover:** Hovering an actionable card or lesson row slightly deepens the border to `#CBD5E1` and lifts the shadow (`0 4px 16px rgba(15, 23, 42, 0.06)`), without dramatic vertical translation.
- **Nested Containers:** Inner elements inside a card (such as stage groups, code snippets, test-case pills, or sub-progress bars) use flat `#F8FAFC` or `#F1F5F9` tonal fills with `1px` `#E2E8F0` borders and no drop shadow.

## Shapes

The design system uses a **Rounded** shape language (`0.5rem` base, `1rem` / `16px` for primary bento cards).

- **Bento Cards & Modals:** `16px` (`1rem`, `rounded-2xl`) border radius across all primary dashboard containers.
- **Buttons, Inputs & Inner Tiles:** `8px`–`12px` (`0.5rem`–`0.75rem`) border radius for crisp, technical alignment inside `16px` cards.
- **Status Chips & Lesson IDs:** `6px` (`0.375rem`) for compact monospaced badges (e.g., `AC`, `WA`, `0-1`), or full pill (`9999px`) for streak counters and status tags.

## Components

- **Top Navigation Bar:** Sticky `64px` (`h-16`) frosted glass bar (`bg-white/90 backdrop-blur-md`) with `1px` bottom border, brand mark on the left, segmented pill navigation (`Tổng quan`, `Lộ trình`, `Sổ tay lỗi sai`, `Phòng Lab`, `Cài đặt`) centered, and theme toggle + progress + streak pills on the right.
- **Buttons:** Primary buttons use `#2563EB` fill with `#FFFFFF` text (`Be Vietnam Pro`, `14px`, `600` weight) and `10px`–`12px` radius. Secondary buttons use `#FFFFFF` fill, `1.5px` `#E2E8F0` border, and `#0F172A` text.
- **Chips & Status Badges:** Compact, `JetBrains Mono` `11px–12px` labels with `6px` radius. Use tinted backgrounds at ~10% opacity with matching semantic text: Emerald (`#10B981`) for `Completed / AC`, Amber (`#F59E0B`) for `In Progress`, and Rose (`#F43F5E`) for `Streak / Mistake / WA`.
- **Bento Cards:** `#FFFFFF` background, `16px` radius, `1.5px` `#E2E8F0` border, subtle ambient shadow, and `20px–24px` padding.
- **Progress & Streak Trackers:** Linear progress bars use `6px`–`8px` height, `#F1F5F9` track, and `#10B981` or `#2563EB` fill. Daily streak check-ins use crisp rounded-lg (`8px`) cells with `#F43F5E` for active days and `#F8FAFC` for inactive days.
- **Curriculum Matrix Tiles:** `44px × 44px` (`w-11 h-11`) or `48px × 48px` (`w-12 h-12`) rounded-xl (`12px`) monospaced tiles with `1.5px` borders, color-coded by lesson status, and an elevated dark slate tooltip on hover.
