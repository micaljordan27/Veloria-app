# Responsive Behaviour Specification (`project-mobile`)

## 1. Breakpoints (`src/hooks/responsive.ts`)
| Tier | Width Rule | `gridColumns` | `contentMaxWidth` | `formMaxWidth` | Special Adaptations |
| --- | --- | --- | --- | --- | --- |
| Compact Phone | `< 360px` (e.g. `320px`) | `2` | Full width | Full width | 2x2 Dashboard KPI grid, wrapped Invite stat cells, compact 6-tab bar (`9px`, `Home`), wrapped action buttons |
| Standard / Large Phone | `360px – 767px` | `2` | Full width | Full width | Edge-bleed horizontal carousels, 4-col compact KPI strip |
| Tablet | `768px – 1023px` | `3` | `740px` | `620px` | Centered columns, `580px` centered modal sheets with rounded bottom corners, taller detail covers (`240-360px`) |
| Wide Tablet | `>= 1024px` | `4` | `940px` | `620px` | 4-column product & portfolio grids computed dynamically via `getTileWidth()` |

## 2. System Navigation & Safe-Area Guarantees
- **Top Edge**: `ScreenHeader` adds `Math.max(insets.top, 8) + 8`; standalone tab/auth screens consume `screenTopPadding` (`Math.max(insets.top, 12) + 8`); `<FocusStatusBar />` matches dark-plum vs light/dark surfaces dynamically.
- **Bottom Edge**: Tab navigators compute `tabBarHeight = 54 + Math.max(insets.bottom, 8) + 4`; `StickyFooter` applies `Math.max(insets.bottom, 12)`; scroll views add `stickySpacerHeight` (`92 + bottomSafePadding`); chat composers add `Math.max(insets.bottom, 10)`; `BottomSheet` applies `insets.bottom` and `insets.top` clearance; `ToastOverlay` floats at `Math.max(insets.bottom, 16) + 72`.
- **Android Edge-to-Edge**: `app.json` explicitly configures `"edgeToEdgeEnabled": true`; `<Modal statusBarTranslucent />` spans behind status bars seamlessly without jumping layout bounds; `useHardwareBack` intercepts multi-step back navigation on Android.
