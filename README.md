# Prized 5 for iPhone

Prized is the Waterfront shift walkthrough. This review build gives the four tabs native iPhone navigation stacks while preserving Rosie and the Setup Board. Moolah, calendar, new post, and settings actions live in the tab headers. The Team feed and roster can render long lists without mounting every row.

| Role | Walkthrough PIN | Main entry |
| --- | --- | --- |
| Employee | **246810** | Schedule → Who’s working |
| Shift lead | **417206** | Today → Setup Board |
| Manager | **731604** | Today → Setup Board |

Other sample PINs open Rosie’s signup. **Profile → Settings → Switch demo role** keeps on-device data so the same roster can be reviewed as staff or as a leader. **Restart Demo** clears this walkthrough’s local state and connected demo checklist. Use fictional credentials and rosters for the review.

## Setup Board

Choose a day, department, and time window. Tap an open spot, search for a teammate, and set their assignment times. Edit or remove existing placements from the same sheet. The editor respects scheduled bounds and station capacity, and keeps time outside the edited interval in place. The board also shows unpositioned teammates and breaks. **By person** lists each teammate's shifts and assignments.

Managers and shift leads can edit positions in both departments and publish from the board. Edits stay in the draft until published. Employees see the published roster, including teammates with a shift and no position. In the manager role, **Roster tools** previews weekly or daily synthetic imports or accepts a local CSV with columns `name,date,department,start,end`. Before replacing a draft, match profiles and review the affected dates. The PDF and spreadsheet options use built-in samples.

The schedule, profiles, staff requests, and position changes are review data saved on this device. Supabase saves the anonymous demo session and Baton checklists when configured. Production staff authentication, scheduling integrations, and cross-device publishing still require Waterfront's approved setup.

## Run and build

```sh
npm ci
npm run typecheck
npm start
```

Use **w** for the browser walkthrough or **i** on a Mac with Xcode for the iOS Simulator. See [design standards and the v4 checklist](DESIGN.md) and [Supabase setup](supabase/README.md).

Open [Build Prized IPA](https://github.com/JacobNuggetGuy/prized/actions/workflows/build-ipa.yml) and run it on the desired ref. The existing macOS compile and Ubuntu verification jobs produce **Prized-iPhone-unsigned**. If using Supabase, provide its project URL and publishable key through the optional build inputs or matching Actions variables. Download the artifact and extract `Prized.ipa`. The IPA requires signing to install. App Store and TestFlight distribution require separate release authorization.
