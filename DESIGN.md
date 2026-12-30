# Prized design standards

Prized is the Waterfront team's daily shift app. Staff should be able to find their next position, check who is working, and return to the floor within a few taps. Leaders should be able to spot open stations and update a placement without losing their date, department, or time window.

The product keeps its Waterfront burgundy, warm neutrals, Rosie, four-tab navigation, and approachable language. Native navigation carries the interface. Expressive styling is reserved for the shift summary, onboarding, and recognition. Schedule and roster screens use compact rows, clear headings, and consistent time formatting.

## v5 iPhone navigation

Each tab owns an Expo Router stack. Use UIKit large titles and toolbar actions for the root screens. Let iOS handle the adjusted scroll insets, title collapse, tab reselection, and Liquid Glass tab minimization. On other platforms, keep the same route hierarchy and use the available stack header. Keep supporting content within the scroll view and avoid duplicating the title or toolbar.

Present short tools in native sheets with a title and Done or Cancel in the navigation header. The regular sheets offer half-height and full-height detents. Keep the position editor's deeper initial detent for its fields. Use a pushed page for destinations such as the Setup Board and published roster.

iOS uses semantic UIKit labels, grouped surfaces, fills, and separators. Waterfront cream and burgundy retain their own light, dark, and contrast-aware variants. Use fill changes for press feedback and keep hairlines inside grouped rows. Prefer UIKit segmented controls for short, readable choices. Use a wrapping control for longer labels at accessibility text sizes. Show times and coverage in tabular digits. Play success haptics after a checklist or local roster publish is confirmed.

The Team feed, directory, and roster use virtualized lists with stable row keys. Test scroll position after a return and test tab reselection separately. Use the browser to verify route wiring and content. Confirm title collapse, tab minimization, sheet drag and detents, native haptics, and accessibility settings on an iPhone.

## v3 baseline

| Area | Prized v3 today |
| --- | --- |
| Framework | Expo SDK 55, React Native 0.83.10, React 19.2, TypeScript, and Expo Router 55. The entry point is `expo-router/entry`. |
| Navigation | `app/_layout.tsx` protects sign-in and authenticated routes, applies the theme, and presents a form-sheet group. `app/(main)/_layout.ios.tsx` uses Expo Router NativeTabs. The shared fallback uses a custom React Navigation bottom tab bar. The four tabs are Today, Schedule, Team, and Profile. |
| Interface | `src/ui.tsx`, `src/sheet.tsx`, and `src/v2/components.tsx` provide shared rows, forms, buttons, and screen scaffolding. Colors are already grouped in `usePalette`. Spacing, radii, and type overrides remain scattered. `src/icons.tsx` uses SVG paths. The iOS tabs use template PNGs. |
| Interaction | React Native Animated and Expo Haptics power the current Rosie flows. Photo selection uses Expo ImagePicker and FileSystem. The project also uses safe-area-context, native screens, and Expo StatusBar. |
| Data | `src/v2/state.tsx` holds per-device demo data in AsyncStorage. `src/demo-backend.ts` uses Supabase anonymous sessions and syncs the demo Baton checklist. Expo SecureStore persists native demo sessions. The schema groundwork lives in `supabase/`. |
| Build | GitHub Actions compiles and verifies the unsigned iPhone IPA. The Expo web export supports walkthrough and regression checks. iOS Simulator and physical-device checks are separate. |

### UX audit and priorities

| Priority | Finding | Next change |
| --- | --- | --- |
| First | The employee roster currently builds its rows from assigned position blocks. A scheduled teammate with zero placements is absent. | Build the roster from scheduled shifts and attach placements. Distinguish working, unassigned, filtered out, and off shift. See `src/v2/schedule-views.tsx`. |
| First | The v3 editor handles one teammate and one position interval. The recording shows station capacity, vacancy filling, and multiple placements in one shift window. | Add a board that starts with the selected shift window and open stations, with a by-person view backed by the same assignments. |
| First | The manager demo PIN and in-app state decide access to sample edits. Production authority by store, department, and action is still open. | Keep fixtures isolated. Before rollout, verify read, edit, publish, and import authority at the backend and test denied requests directly. |
| Next | Most sheets fill the screen and share a custom close header. Profile uses the same sun-like glyph for Settings and Edit profile. | Use native push headers for destinations, a native sheet for short tasks, and separate `gearshape` and `pencil` symbols on iOS. |
| Next | Repeated cards, heavy outlines, and chips compete with important content. The roster maps nested lists inside a scroll view, and there is no shared pull-to-refresh pattern. | Start with the Schedule and Profile routes. Use grouped rows, semantic spacing, and a virtualized list where measured roster size warrants it. Add refresh to live data surfaces with state preservation. |
| Needs device review | Safe-area behavior, keyboard transitions, sheet detents, native back gestures, and VoiceOver have not been observed in this source audit. | Check these on a compact iPhone and a current physical iPhone before the owner build is approved. |

## Manager recording and planned scheduling experience

The approximately 54-second recording is a workflow reference. Keep its station vocabulary, views, time controls, and placement sequence where the recording supports them. Use the Prized visual system throughout. The walkthrough build uses synthetic people, photos, ratings, and roster files.

| Approx. time | Shown in the recording | Prized design direction |
| --- | --- | --- |
| 0:00–0:18 | Setup Board with a date and week strip, FOH/BOH selector, upload status, time window, filled-slot count, and Edit/Reset actions. Stations are grouped under Drive Thru, Front Counter, and Misc. The board also shows unpositioned teammates and a Breaks pool. | Put date, department, time window, and coverage in a compact board header. Group stations in an accessible vertical list on compact phones. Use columns on wide layouts when rows still scan comfortably. Keep unpositioned teammates and breaks easy for authorized leaders to find. |
| 0:18–0:24 | An open station spot opens a searchable person picker with an option to show both departments. The assignment detail shows the teammate's scheduled shift, time bounds, a Whole shift action, a leaders-only station rating, and removal. Shorter placements can leave part of a spot available. | Tap an open slot to open a native sheet. Show eligible teammates, overlaps with the time window, and availability. Keep interval editing, authorized ratings, and removal in clear locations. Confirm the Whole shift action's intended bounds with Waterfront before matching it. Segment a shared station slot by time where needed. |
| 0:24–0:30 | By person shows the selected day, department, placement count, teammates' shift times, and people with no placement. | Provide a day view grouped by teammate. Display shift hours and station intervals in time order. Label unassigned shifts explicitly. Selecting a teammate should preserve the board's context when navigating back. |
| 0:30–0:34 | Roster tools show weekly spreadsheet/CSV upload, daily roster PDF upload, profile matching, an unmatched-name warning, and roster deletion. The interface says a daily upload replaces that day's roster and clears its placements. | Put import and mapping in manager-only Roster tools. Use a native document picker and synthetic fixtures for the owner walkthrough. Before a live import commits, preview the affected days, validation errors, unmatched profiles, and placements that would change. Require confirmation for replacement or deletion. |
| 0:34–0:54 | Time-window menu includes Lunch 11–2, Afternoon 2–4, Dinner 4–6, another Dinner 6–8, and Closing 8–10, plus edit and add actions. Coverage and unpositioned lists vary by time slot. | Preserve distinct time ranges even when display names repeat. Let authorized managers edit or add windows. Keep selected date, area, filter, and scroll position through edits and refreshes. Treat recorded slots as examples until Waterfront approves defaults. |

FOH labels visible in the video include Order Taker, Expo, Window, Drinks, Desserts, and DT Bagger under Drive Thru. Front Counter shows FC Bagger, Runner, Mobile/Drinks, and Register. Misc. shows Dining Room, Lemonades, and Breaker/Stocker or Stocking, depending on the window. The recording shows an FOH/BOH selector. Waterfront confirmed Drive thru order taking and Lemonades for FOH. The confirmed BOH stations are Grilled/Mac, Nuggets/Strips, Secondary, Primary, Breading, Second Breader, Machines, Buns, Specials, Primary Fries, Secondary Fries, Prep, and Truck. Demo station capacities are representative. The operator can verify the production capacities by area and time window.

### Access and flow

- Employees open **Schedule → Who’s working** to see the published roster across permitted departments. Show teammates, shift times, and positions by window, including people who have a shift without a placement. Employees must have read access only. Their screen has no add, move, rate, import, reset, or edit actions. Keep draft setups, ratings, and restricted personnel information out of employee responses.
- Managers and shift leads open the board directly from **Today → Setup Board** or **Schedule**. Use **Board**, **By person**, and **Roster tools** for the operations shown in the recording. Offer an accessible visible action for each supported gesture.
- Waterfront confirmed managers and shift leads can edit positions across departments. In v4 review mode, both can edit and publish their drafts and use sample station ratings. Roster import and clearing the whole day are manager-only review actions. Operator approval still governs production sign-in, roster import, ratings, and publishing policy. Model production capabilities as store-scoped and enforce them on the server.
- Use a native searchable sheet for a slot's candidates and a native picker or accessible time fields for an interval. Keep draft selections after failed saves. Show scheduled bounds before confirming. If a teammate starts at 6:00 PM and clocks out at 7:45 PM, 7:45 PM is the latest end. Preserve valid neighboring placements when shortening or splitting an interval.
- In production, validate the selected person's shift hours, conflicts, slot capacity, store timezone, and write authority on the server. Make retries safe and handle concurrent edits with an explicit conflict and refreshed state. For reset, clear the stated scope only and confirm exactly what it affects.
- Distinguish draft from published roster revisions. For the first rollout, keep the last verified published schedule available offline with its update time. Keep unsent editor input locally and pause manager writes until the connection returns.

## Design tokens

Use semantic keys in shared components and resolve them through the current appearance. The following values are the starting standard for the next implementation. Local themes may adjust brand accents and presentation surfaces when those variants meet the same contrast rules.

| Color role | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F8F5EF` | `#181318` | Warm base under native chrome |
| `surface` | `#FFFDF8` | `#241B22` | Grouped lists, sheets, and fields |
| `surfaceMuted` | `#EFE8DF` | `#30252C` | Selected background or quiet inset |
| `textPrimary` | `#242229` | `#F8EDF0` | Titles, content, and input values |
| `textSecondary` | `#605B65` | `#C4B1B9` | Supporting labels and timestamps |
| `accent` | `#A21F46` | `#FF9DB6` | Prized burgundy family, focus, or primary action |
| `onAccent` | `#FFF8F6` | `#351019` | Text and symbols on accent |
| `accentWash` | `#F7E2E8` | `#482432` | Rosie and selected surfaces |
| `separator` | `#E8DFD6` | `#40313A` | Decorative hairlines |
| `controlOutline` | `#81737C` | `#8A7683` | Borders and focus boundaries that carry meaning |
| `success` | `#22634A` | `#93DCB8` | Saved or published, with a label |
| `warning` | `#784605` | `#FFC36A` | Import conflicts, offline, and stale data |
| `destructive` | `#A32D3B` | `#FFADB5` | Remove and reset actions |

Text on the base and standard surface meets a 4.5:1 contrast target for body text. Large text and meaningful control boundaries target at least 3:1. Validate actual composed states, including tinted, disabled, glass, and theme variants. Status always has text or a recognizable symbol as well as color.

| Token family | Defaults and use |
| --- | --- |
| Spacing | 4, 8, 12, 16, 20, 24, and 32 points. Use 16-point compact content insets, 20 for regular layouts, 12 inside grouped rows, and 24 between sections. Let list rows expand with content. |
| Radii | 8 for small inset states, 12 for controls, 16 for grouped content, 22 for rare standalone branded surfaces. Use the platform's own sheet or tab shape. Capsules are for status marks or system tabs where appropriate. |
| Elevation | Flat at rest. Use a separator or semantic surface change to group content. Use the native sheet or popover's elevation. Reserve a single soft elevation level for a floating control when native treatment is unavailable. |
| Touch | iOS targets at least 44 × 44 pt. Android targets at least 48 × 48 dp. Preserve clear focus and spacing between nearby controls. |
| Motion | Native transitions use system physics. For content motion, use restrained opacity or 4–8 pt offset, approximately 140 ms for feedback and 220–280 ms for a section transition. A starting spring for a user-driven element is stiffness 290, damping 26, mass 0.9. Tune on device. Reduce Motion uses immediate changes or a short fade where a transition aids orientation. |

### Type and symbols

Use iOS system text styles with Dynamic Type. On Android, use platform text styles with system font scaling. The figures below are reference sizes at default settings in points. Avoid fixed-height text containers and allow wrapping, especially for names, station labels, and buttons. Use tabular digits for time columns and coverage counts.

| Role | Default size / line | Weight and use |
| --- | --- | --- |
| Large title | 34 / 41 | Bold, native root screen title |
| Title | 28 / 34 | Bold, sheet or major heading where needed |
| Section title | 22 / 28 | Semibold or bold, one per functional group |
| Headline | 17 / 22 | Semibold, primary row title |
| Body | 17 / 22 | Regular, instructions and content |
| Subhead | 15 / 20 | Regular, secondary row content |
| Footnote | 13 / 18 | Regular, timestamp or supporting state |
| Caption | 12 / 16 | Regular, short metadata or numeric legend |

Use SF Symbols for iOS system actions when the installed API supports them. Use `gearshape` for Settings, `pencil` for Edit profile, `calendar` for Schedule, and standard navigation symbols in native chrome. Confirm names and availability against the supported iOS deployment range. Keep a visible label for unfamiliar actions and an accessible name for each symbol-only action. Reserve custom art for Rosie, the Prized mark, and recognizably branded tab assets. Use corresponding native Android or existing fallback symbols on Android.

## Navigation, interaction, and page patterns

- Retain Today, Schedule, Team, and Profile. Open details with native stack navigation and edge swipe-back. Use a sheet for a short focused task such as filling a station. Use a pushed screen for long workflows such as roster import and matching.
- Let iOS 26 render Liquid Glass through supported native navigation and control surfaces. Keep content rows, schedules, staff records, and form fields legible on stable surfaces. Use native opaque fallbacks and respect Reduce Transparency and Increase Contrast. Check menus against both themes and busy backgrounds.
- Use native menus for low-frequency contextual actions when available on the installed SDK. Provide a visible menu or action as well as long press or swipe. Keep system back and dismissal gestures available. Confirm or support undo for destructive actions, and protect unfinished editor input when dismissing.
- Reserve haptics for meaningful selection changes, confirmed saves, and exceptional feedback. Skip repetitive taps and avoid redundant haptics on controls that already provide system feedback. Feedback must be visible and accessible.
- Place bottom actions above the keyboard and safe area. Use normal focus order and return-key actions. Keep text visible during keyboard transitions. Preserve date, department, window, selection, drafts, and scroll position when switching tabs, returning from a detail, or refreshing a list.
- **Today** leads with the next shift, or today's manager workload for leaders. Put roster and station edits within reach. **Schedule** leads with day and shift details. **Team** uses simple row groups for the feed and directory. **Profile** has one settings affordance and a clear Edit profile action. Use existing routes for secondary tools.
- Keep PIN entry and Rosie’s three steps for name, optional photo, and work area. Show one decision per page and preserve Back edits. Share system photos through the existing picker. Surface demo role switching in Settings using fictional credentials.
- Keep business logic and contracts shared in TypeScript. Use iOS files for native tab controls and platform branches for gestures and presentation only when needed. Android should use its native back behavior, system font scale, navigation bar insets, and Material control conventions. The web walkthrough remains an additional test target.

## Complete states and performance

| State | What the user sees and can do |
| --- | --- |
| Initial loading | A brief skeleton with the same geometry as the roster or feed when data is genuinely pending. Use static placeholders with Reduce Motion. Avoid hiding navigation that is ready. |
| Refreshing | Standard pull-to-refresh on live roster, Today, or Team when useful. Retain content and the current scroll position. Indicate that data is refreshing, and announce completion once if needed. |
| Empty | Be specific. “No shifts scheduled for Tuesday” and “No matches in this time window” describe separate cases. Clear filters or choose another day without losing the current context. |
| Offline or stale | Show the last verified data and timestamp where access permits. Offer Retry when possible. Preserve manual input and make editing availability clear. |
| Invalid input | Explain the exact field or condition and suggest a valid value. Focus the first invalid field when appropriate. Keep all filled fields. |
| Save pending, saved, or failed | Prevent double submission. Show the action as pending until confirmed, then announce the result. An error offers Retry and retains input. Present a conflict with the updated assignment and a path to revise. |
| Unauthorized | Hide unavailable controls and enforce permissions at the server. Explain direct-link denials without leaking hidden information or disrupting ordinary roster reads. |
| Permissions and media | Explain the benefit before asking for OS access. Allow initials after cancellation or unavailable photos. Thumbnails have fixed placement, useful placeholders, and failure handling. |

Use FlatList or SectionList for rosters, search results, or feeds that can grow. Give items stable IDs and avoid nesting same-axis virtualized lists inside a general scroll view. Index shifts and positions per day before rendering. Defer nonessential work during gestures. Profile before introducing memoization, alternative list libraries, or shared state changes. Size and cache thumbnails where appropriate, respect sign-out and scope changes, and clear restricted caches when access is revoked.

## Delivery roadmap

| Stage | Owner-visible outcome | Evidence to move forward |
| --- | --- | --- |
| Next build, owner walkthrough | Current four tabs gain native visual refinements and a sample Setup Board. Managers can fill, split, and remove placements. Employees can read the same published fixture roster. The roster import review uses synthetic files. | Compare workflows with the recording. Check station and time bounds, empty slots, breaks, long names, stale data, cancellation, and rejected writes. Verify native gestures, keyboard, Dynamic Type, Reduce Motion, VoiceOver, and light/dark on iPhone. |
| Internal pilot, after operator approval | Verified staff accounts, department-scoped management, published rosters, reviewed imports, and an audit trail. Demonstration mode stays separate with fixtures. | Confirm normal shift windows and capacities, who can import, publish, and rate, and what employee data can be displayed. Use the approved manager and shift lead rule for position edits. Agree on an identity and recovery method. Use synthetic PINs for demos. Provision staff identities through an approved secure flow. Keep real work PINs out of chat, source, app bundles, logs, spreadsheets, and client-visible databases. |
| Production iOS, after release authorization | A signed owner-approved release with clear account help and reliable shift lookup. | Verify physical devices, migration and recovery, server permissions, data retention, support contacts, signing and distribution. Keep the existing working GitHub Actions build path until a scoped release change is approved. |
| Later releases | Android parity, approved schedule/calendar imports, and optional notifications or other workplace integrations that save time. | Choose features with the operator from observed staff needs. Validate providers, role scope, notification consent, and Android-native behavior before rollout. |

### Premium readiness checklist for v4

Implementation status covers the changed surfaces. Browser and package checks are recorded separately from on-device acceptance. Check native behavior with VoiceOver, Dynamic Type, Reduce Motion, and real keyboard input before public distribution.

| Item | v4 status |
| --- | --- |
| Consistent spacing and corner radii | Implemented shared spacing and radius tokens and reused them across the scheduling screens and common controls. |
| System typography and SF Symbols | Implemented system text roles, iOS symbols, and separate Settings and Edit profile icons. Android and web use the vector fallback. |
| Intentional color palette | Implemented semantic feedback colors and contrast-aware control outlines in light and dark. |
| Clear visual hierarchy | Implemented station/time context at the top, grouped sections, and the next shift as the focal point on Today. |
| Fewer unnecessary cards and borders | Implemented flatter grouped rows and removed repeated outlines and decorative shift-card rings. |
| Interactive swipe-back gestures | Implemented via the iOS native stack for Setup Board and Who’s working. Physical gesture check pending. |
| Native context menus and sheets | Implemented Profile context actions, an iOS time-window action sheet, and native station and time editing sheets. Physical check pending. |
| Subtle haptic feedback | Implemented on valid person selection and successful assignment saves on iOS. Physical check pending. |
| Natural spring animations | Existing Rosie spring transitions retained. Board transitions use native navigation physics. Physical motion check pending. |
| Smooth keyboard transitions | Implemented interactive keyboard dismissal and viewport-aware time fields. Physical focus and keyboard transitions pending. |
| Skeleton loading states where appropriate | Implemented a static launch skeleton. Edits and refresh keep existing content visible. |
| Thoughtfully designed empty states | Implemented no-shift, pending position, no search results, and no matching roster filter states. |
| Immediate feedback when pressing controls | Implemented pressed states, confirmation announcements, inline validation, and explicit save and publish states. |
| Proper dark and light modes | Implemented semantic palette values on the scheduling and common controls. Native appearance review pending. |
| Scroll-position preservation | Assignment sheets keep the mounted board and its selected day, area, window, and list state when dismissed. |
| Accessible text sizing and controls | Implemented system font scaling, labeled controls, status feedback, flexible inputs, and 44-point targets on the changed flows. VoiceOver and large Dynamic Type pending. |
| Responsive lists and scrolling | Implemented virtualized board and roster lists with stable keys and interval-aware rows. Large-fixture physical profiling pending. |
| Image caching | Profile photos and attachments keep stable local files. iOS uses selective caching for stable HTTPS image URLs. Production image access, cache eviction, and throughput checks are pending. |
| Minimal unnecessary re-renders | Board lane and roster calculations are memoized. A measured native render and frame-rate baseline is pending. |
| Graceful network failures | Existing demo sessions keep their on-device roster available when cloud refresh fails. Today offers Retry and native pull-to-refresh. Setup Board data stays local in the review build. |
| Platform-specific components | Implemented iOS symbols, native tabs, sheets, and menus, with shared data logic and non-iOS fallbacks. |

## References

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)
- [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Apple accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [SF Symbols](https://developer.apple.com/sf-symbols/)
- [Expo Router native tabs for SDK 55](https://docs.expo.dev/versions/v55.0.0/sdk/router/native-tabs/)

## iPhone request and roster controls

Open date and time wheels from their labeled fields. iPhone uses the system spinner with a separate Done action to commit the value. Android uses the system dialog and the browser accepts formatted input. Keep time text tabular and use the shift's assigned date and Waterfront time zone for schedule policy checks. On the Setup Board, show time windows inline and give assigned rows a stronger visual treatment than open slots.

Profile customization belongs on profile surfaces. Use a soft wallpaper tint behind the page and a stronger contrast-tested color in the name panel. Keep the core navigation and staff tools in the common theme. Birthday recognition is opt-in, with a separate age setting.
