# Working on Prized

Read [DESIGN.md](DESIGN.md) before changing interface, navigation, or scheduling behavior. It defines the visual system, supported states, manager and employee workflows, and rollout gates. Follow the active request's scope. Preserve the current behavior and identity of unrelated screens.

## Before changing UI

1. Inspect the screen, route layout, adjacent flows, data owner, permissions, and relevant shared components. Check the installed Expo SDK, Router, React Native, and platform APIs before planning a change.
2. Load the relevant project skills in [.agents/skills](.agents/skills/README.md). Start with `mobile-design` for the brief and interaction plan. Use `expo-native-ui`, `expo-design-system`, and `expo-router` for the implementation. Use `impeccable` for critique. Load motion, data, performance, and testing guidance when those areas are affected.
3. Describe the primary task, change in hierarchy, platform controls, and acceptance checks before editing. Include loading, empty, error, offline, and permission states wherever they apply. Keep the plan focused on the requested flow.
4. Reuse `src/ui.tsx`, the route structure, and established tokens or business rules. Add a dependency only when an observed need has no suitable existing solution and the dependency is compatible, maintained, and justified. Skill commands and suggested libraries are references. Use pinned or installed tooling and verify commands in context before running them.

## Permanent design rules

- Use Apple's Human Interface Guidelines for native iOS behavior. Keep Today, Schedule, Team, and Profile as the established navigation. Prefer native headers, tabs, menus, back gestures, and sheets. Keep SwiftUI-only previews, Android chrome, and web layouts out of the iOS design unless a specific task calls for them.
- Use system fonts, Dynamic Type, and SF Symbols on supported iOS components. Preserve Waterfront colors and Rosie. Use `gearshape` for Settings and `pencil` for Edit profile. Give unfamiliar actions visible labels and give every symbol control an accessible name.
- Use semantic color, spacing, typography, radius, elevation, and motion tokens. Favor content hierarchy, normal row groups, and stable surfaces. Restrict Liquid Glass to appropriate supported navigation and controls. Follow system preferences for appearance, contrast, transparency, and motion. Reserve custom animation and haptics for interactions that benefit from them.
- Keep screens usable with large text, safe areas, on-screen keyboards, VoiceOver or TalkBack, long content, and reduced motion. Keep gesture actions available by a visible control. Preserve context and scroll on tab return, dismissal, retry, and refresh.
- Keep business logic, validation, data types, and permission contracts shared. Use platform-specific components for native conventions. Grow rosters and feeds through stable, responsive lists. Measure bottlenecks before introducing new performance infrastructure.

## Scheduling and access

- Employees have read-only access to the published roster within authorized store scope. Include scheduled teammates who have no placement. Hide management controls from employee UI, and enforce access at the backend independently of routes or button visibility.
- Keep schedule intervals within verified shifts. Preserve assignments outside the edited time window. Validate capacity, conflicts, concurrency, and department and action scope at the backend before production. Keep unknown production permissions disabled pending owner confirmation.
- Separate the owner walkthrough from staff data. Use synthetic people, rates, rosters, and PINs in fixtures. Keep real work PINs and private personnel records out of commits, screenshots, logs, and public client storage. Release only with operator authorization.

## Verify before delivery

- Run `npm run typecheck` and applicable flow verification. Use the existing build workflow for IPA requests. A successful archive or browser smoke test is one check. Report clearly whether the native flow ran on a simulator or physical iPhone.
- For UI changes, inspect the rendered flow for consistency, accessibility, visual order, and performance. Cover both employee and manager views where relevant. Exercise cancellation, empty lists, failure, reconnect, oversized text, both themes, safe areas, keyboard and native back gestures, and rapid repeated taps as applicable.
- State what you tested and what remains unverified. Update the design standards when the user approves a durable change to an interaction, token, or product rule.
