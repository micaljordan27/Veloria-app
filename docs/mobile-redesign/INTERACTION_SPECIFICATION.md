# Interaction & Motion Specification (`project-mobile`)

## 1. Motion Principles
- Motion reinforces spatial transitions, press acknowledgment, and asynchronous feedback without delaying user actions.
- All animations run via React Native `Animated` with `useNativeDriver: true` where possible (scale, opacity, translateY) for locked 60fps performance across iOS and Android without extra native binary dependencies.

## 2. Standard Interaction Patterns
1. **Splash Entrance (`SplashScreen`)**: Gentle spring scale (`0.92 -> 1.0`) + fade (`0 -> 1`, 380ms) on brand crest & typography.
2. **Tactile Press (`PressableScale`)**: Primary CTAs (`0.975`), outline buttons (`0.978`), cards (`0.985`), and action tiles (`0.96`) spring smoothly on press-in (`speed: 42, bounciness: 4`) and rebound cleanly on release.
3. **Step Transitions (`FadeInView`)**: Step switches in `AuthScreen`, `OnboardingScreen`, `BookingWizardScreen`, and `PaymentModal` confirmation enter with a subtle `6px` upward drift and `240ms` cubic ease-out fade.
4. **Loading Pulsing (`SkeletonBlock`)**: Continuous `750ms` opacity loop (`0.45 <-> 0.90`) matching `tokens.muted`.
5. **Input Focus Ring (`TextField`)**: Focusing switches border to `tokens.primary` (`1.5px`) and elevates field label ink cleanly.
6. **Pull-to-Refresh & Scroll-to-Top**: Primary customer & artist feeds implement `RefreshControl` and `useScrollToTop`.
7. **Keyboard Discipline**: Every chat, search, form, and `BottomSheet` wraps inputs cleanly with `KEYBOARD_BEHAVIOR` (`padding` iOS / `height` Android), `keyboardShouldPersistTaps="handled"`, and auto-scroll on sent messages.
8. **Destructive Guardrails (`ConfirmDialog`)**: Irreversible actions (`Log out`, `Cancel Booking`, `Cancel Order`, `Leave Queue`, delete catalog/staff/package items) present an intentional confirmation dialog before committing.
