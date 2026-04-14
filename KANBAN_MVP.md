# GTD MVP Kanban

## Backlog
- [ ] F1: Expo bootstrap + Supabase env setup (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`)
- [ ] F2: Apply `supabase/schema.sql` in Supabase SQL editor
- [ ] F3: Add Auth flow (sign up / sign in / sign out)
- [ ] F4: Replace local-only store with Supabase sync
- [ ] F5: Add iPhone notification permission onboarding
- [ ] F6: Add swipe gestures for Sorting Wizard fast actions
- [ ] F7: Add pulsing animation for stalled project indicator

## In Progress
- [ ] P1: Validate Sorting Wizard edge cases (all branch combinations)
- [ ] P2: Improve Do Now timer UX (auto-countdown + completion sound)
- [ ] P3: Full hardcoded-text audit across all remaining UI files

## Review / Testing
- [ ] R1: iPhone device test - Inbox capture (100+ lines performance)
- [ ] R2: iPhone device test - Trigger List visibility during rapid typing
- [ ] R3: iPhone device test - Focus mode shows only `High Brain Power`
- [ ] R4: Verify project stagnation flag in weekly review
- [ ] R5: Language switch smoke test (`en`, `lv`, `ru`) without app restart

## Done
- [x] D1: 7 GTD module screens created (`Inbox`, `Someday`, `Calendar`, `Reference`, `WaitingFor`, `Projects`, `Today`)
- [x] D2: Sorting Wizard base routing implemented
- [x] D3: 2-minute Do Now flow added (`do_now`, instant completion without bucket storage)
- [x] D4: Trigger List categories added in Inbox
- [x] D5: `energy_level` added in app model and `supabase/schema.sql`
- [x] D6: Focus mode filtered to `High Brain Power` tasks
- [x] D7: Project engine (`first_action`, `next_action`, stagnation review) wired
- [x] D8: Daily/Weekly review notification scheduling added
- [x] D9: i18n infrastructure added with locale detection and manual override settings
- [x] D10: Translation files created (`en.json`, `lv.json`, `ru.json`)
- [x] D11: Inbox Guided Mode added (trigger carousel + first-session 100+ progress bar)
- [x] D12: Sorting Wizard project guard added (requires `outcome` + `first action`)
- [x] D13: Review engine UI actions added (move incomplete tasks, weekly completion stats)
- [x] D14: README progress table added and aligned with current state
