# Unified Mobile Design System (`project-mobile`)

## 1. Color & Multi-Palette Architecture (`src/config/theme.ts`)
- Preserves all **8 curated themes** (`veloria`, `rose`, `gold`, `emerald`, `plum`, `terracotta`, `teal`, `noir`) across both `light` and `dark` modes with automatic system color scheme support.
- Semantic roles:
  - Canvas & Surfaces: `bg` (canvas), `bg2` (subtle recessed surface), `card` (elevated surface), `muted` (control track / skeleton / chip base).
  - Ink & Hairlines: `fg` (primary ink), `mutedFg` (secondary ink), `border` (`StyleSheet.hairlineWidth` divider ink).
  - Interactive Accents: `primary`, `primaryStrong`, `primaryFg`, `accent`, `tintA`, `tintB`, `tintC`.
  - Brand Signature Gradient: `cta1` -> `cta2` -> `cta3` (reserved strictly for primary CTAs) and `deep` -> `plum` -> `accent` (reserved strictly for signature hero cards).

## 2. Typography Scale & Tabular Numerals (`TYPE`)
- `eyebrow`: `10.5px`, weight `700`, letterSpacing `1.0`, uppercase — section kickers & KPI labels.
- `h1`: `24px`, weight `800`, letterSpacing `-0.4`, lineHeight `30` — screen titles & hero headlines.
- `h2`: `18px`, weight `800`, letterSpacing `-0.3`, lineHeight `24` — header titles & section headings.
- `h3`: `15px`, weight `700`, letterSpacing `-0.15`, lineHeight `20` — card titles & list headers.
- `body`: `13.5px`, lineHeight `20` — readable descriptions and bios.
- `caption`: `12px`, lineHeight `16` — metadata & timestamps.
- `tabular`: `fontVariant: ['tabular-nums']` — enforced on prices, wallet balances, KPI metrics, queue token counts, and star ratings.

## 3. Spacing, Radii & Elevation Restraint
- **Spacing**: `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `xxl: 24`.
- **Radii**: `sm: 10`, `md: 14`, `lg: 18`, `xl: 24`, `pill: 999`.
- **Elevation**: Prefer crisp `StyleSheet.hairlineWidth` borders and soft ambient tint contrast (`card` vs `bg2` vs `muted`) instead of heavy stacked shadows. Reserve `GradCard` strictly for true hero highlights (Brand Splash, Auth hero, Live Queue Token banner, Wallet/Earnings balances, Membership tiers).

## 4. Status Bar Contrast Policy
- Global root sets theme-matched `<StatusBar style={isDark ? 'light' : 'dark'} />`.
- Screens with dark-plum top canvases (`SplashScreen`, `AuthScreen`) mount `<FocusStatusBar style="light" />`.
- Tab/stack screens restore `<FocusStatusBar style="auto" />` only when focused via `@react-navigation/native` `useIsFocused`.
