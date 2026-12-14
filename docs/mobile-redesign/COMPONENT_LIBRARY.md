# Component Library (`project-mobile`)

All shared primitives reside in `src/components/ui/` (`index.tsx`, `layout.tsx`, `motion.tsx`).

## Core Layout & Navigation Primitives
- **`SafeScreen`**: Edge-aware root layout wrapper supporting `edges`, `scrollable`, `keyboardAvoiding`, `statusBarStyle`, `maxWidth`, and `footer`.
- **`ResponsiveContainer`**: Constrains content width cleanly on tablets (`740px` standard, `620px` forms, `940px` wide tablet grids) while staying `100%` fluid on phones.
- **`ScreenHeader`**: Top/side safe-area aware stack header with crisp `hairlineWidth` divider, spring-animated circular back button, single-line title + subtitle, and optional right slot.
- **`StickyFooter`**: Pinned bottom action bar compensating for `insets.bottom` + tablet `maxWidth`, paired with `layout.stickySpacerHeight` so scroll content never hides behind it.
- **`FocusStatusBar`**: Focus-scoped `<StatusBar>` manager compatible with both React Navigation stacks/tabs and standalone auth screens.

## Interactive, Motion & Form Primitives
- **`PressableScale`**: Spring-animated press feedback (`Animated.spring`, scale `0.975-0.985`).
- **`FadeInView`**: Subtle `240ms` cubic opacity + vertical entrance for steps, empty states, and receipts.
- **`PrimaryButton` & `OutlineButton`**: `>=44px` touch target height, single-line truncation guard, loading spinner state, spring press feedback.
- **`TextField`**: Focus-aware ring (`1.5px` `tokens.primary` border + tinted label feedback), error message helper, multiline alignment.
- **`SegmentedControl`**: Elevated active pill control on recessed `tokens.muted` track with optional badge counters.
- **`StepProgressBar`**: Segmented step indicator pill bar + caption for Onboarding & Booking Wizard.
- **`GroupedList` & `ListRow`**: Apple Settings / Stripe-style grouped inset rows with leading badge slot, `hairlineWidth` separators, right value/switch slot, and chevron disclosure.

## Overlays, Feedback & System States
- **`BottomSheet`**: `statusBarTranslucent`, drag handle pill, internal `KeyboardAvoidingView`, top & bottom safe-area guards, centered `580px` sheet geometry on tablets.
- **`ConfirmDialog`**: Intentional in-app confirmation modal for destructive or irreversible user actions.
- **`SkeletonBlock` / `SkeletonCard` / `SkeletonList`**: Pulsing loading placeholders.
- **`EmptyState` & `ErrorState`**: Structured recovery/guidance states with icon halo, readable copy, and action button.
- **`OfflineBanner` & `AppErrorBoundary`**: Global socket/network outage strip & root crash recovery UI.
- **`ToastOverlay`**: Safe-area offset (`insets.bottom + 72`) toast pill with semantic iconography.
