# Phase 1 carry-forward notes

**Date:** 2026-08-10
**Source:** final whole-branch review of the mobile UI foundation phase, plus its fix wave
**Audience:** whoever writes the Phase 2 (charts), Phase 3 (weight logging), and Phase 4 (screen migration) plans

Phase 1 shipped clean — 97 tests passing, `tsc --noEmit` at its 4 pre-existing errors, Android bundle building. These are the things it deliberately did not resolve, recorded so they are decided rather than rediscovered.

## Parked decision: typography has two sources of truth

`src/theme/tokens.ts` defines a `TYPE` ramp — `displayLg` 28, `displayMd` 20, `stat` 32, `body` 15, `label` 11, `caption` 12. Only `TYPE.stat` is consumed, by `StatTile`. Every other piece of type in the primitives is sized by a Tailwind class (`text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`).

`tailwind.config.js` extends only `colors` and `fontFamily`, never `fontSize`. So `TYPE` is unreachable from any `className`, and the two ramps disagree: `TYPE.body` 15 vs `text-base` 16; `TYPE.displayMd` 20 vs `text-lg` 18; `TYPE.label` 11 has no class equivalent at all.

This was left as-is on purpose. Both available fixes — extending Tailwind's `fontSize` from the token values, or trimming `TYPE` and letting Tailwind own sizing — change rendered text size on screens that Phase 4 rewrites anyway, so resolving it during Phase 1 risked silent visual regressions for no gain.

**Phase 4 must settle this before the first screen migration**, otherwise each migrated screen makes an independent choice between `style={{ fontSize: TYPE.x }}` and `className="text-x"` and they will not line up.

## Known limitations in the primitives

**`Screen`'s `style` prop proves arrival, not precedence.** `Screen` applies the caller's `style` to its root `SafeAreaView`, which has no internal style object — it styles via NativeWind `className`, and `react-native-safe-area-context` applies inset padding to that root itself. So a caller's `padding` is not guaranteed to beat either the class or the insets. `Card`, `EmptyState`, and `Sheet` do compose caller-last over a real internal object and have tests proving override. If Phase 4 needs `Screen`'s `style` to win against `flex-1 bg-bg` or the safe-area insets, that needs an explicit test and possibly a different target element.

**`Screen` renders `SafeAreaView` with all edges and has no `edges` prop.** Screens inside the tab navigator will double-inset at the bottom against the tab bar. Expect this on the first migrated tab screen.

**`Screen`'s `onRefresh` is typed `() => Promise<void>`.** `app/(tabs)/index.tsx` currently hand-rolls its `RefreshControl` around an async `load()`. Any screen whose refresh handler returns `void` needs a wrapper; widening to `() => void | Promise<void>` costs nothing.

**`Sheet` now mounts its children whether open or closed.** Phase 1 removed an early `return null` because it preempted `Modal` and defeated the slide-out animation. The consequence is that effectful children — autofocus, data fetches, timers — run while the sheet is closed. Phase 3's weight-entry sheet is the first place this bites; gate effects on `visible` in the child.

**`Sheet` has no tap-outside-to-dismiss and no dialog semantics.** The scrim is not pressable, and there is no `accessibilityViewIsModal` / `accessibilityRole="dialog"`, so VoiceOver focus can escape to content behind it. Worth adding before Phase 3 consumes it.

**`Card` composes the caller's `style` after its pressed-feedback entry**, so a caller passing `opacity` or `transform` silently disables press feedback. Consistent with "caller wins", but undocumented.

**`style` was added to four primitives only** — `Card`, `Screen`, `EmptyState`, `Sheet`. `StatTile`, `Chip`, `Button`, and `SectionHeader` do not accept it, because which element the style should land on needs more thought for each. Phase 4 will likely need at least `StatTile` (grid sizing) and `Chip` (row gaps).

**`StatTile` has no `onPress`** while its underlying `Card` does; Home's tiles will plausibly want to route to a detail view. **`Chip` has no `disabled`** while `Button` does; an unavailable filter has no representation. **`StatTile` has no width control** — in the 2×2 or 1×3 grid Home implies, sizing comes entirely from the parent's flex. Prototype one Home row against the real component before committing Phase 4's layout approach.

## Colour notes

**No radius token exists.** There are four raw radii across the set — `Card` 12, `Button` 12, `Chip` 999, `Sheet` 20. Adding a `RADIUS` token was deliberately deferred; Phase 2 adds charts, which will want a fifth, and that is the natural moment.

**`STATUS.good` and `STATUS.bad` are a red/green pair.** They measure deutan ΔE 6.5 — inside the warn band, legal *only because* the ▲/▼ glyph provides secondary encoding. Any new use of `STATUS` must keep a non-colour channel. Do not let a future component convey good/bad by colour alone.

**The doc comment in `tokens.ts` records contrast as "good 4.74:1, bad 4.61:1" against `#222222`;** both recompute to ≈4.80:1. Conservative, so nothing fails, but correct it when the file is next touched.

**Adding a colour to `CHART_COLORS` requires re-running the dataviz validator** against surface `#222222` first. The palette Phase 1 replaced failed on carbs↔fats normal-vision separation (ΔE 14.6, below the 15 floor).

## Test-suite notes

**`pressableStyleOf` in `src/test-utils/styleHelpers.ts` matches on `typeof props.style === 'function'`.** This couples the five pressed-state tests to expressing press feedback via the `({ pressed }) => …` callback form. Moving any primitive to Animated or Reanimated means rewriting those tests, not updating them.

**Three tests assert style arrival without proving precedence** — the `Card` pressable case and both `Screen` cases. Cheap to strengthen for `Card` by passing a conflicting `backgroundColor`; genuinely hard for `Screen`, per the limitation above.

**`react-test-renderer` is now a declared dev dependency** alongside `test-renderer`. They are different packages: RNTL 14 requires `test-renderer`, while `Screen`/`Sheet`/`styleHelpers` use `react-test-renderer` directly because RNTL 14 exposes no `UNSAFE_*` type queries. Do not "clean up" either one.
