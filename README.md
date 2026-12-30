# Prized 6 for iPhone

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

## Requests, bounties, and rewards

Time and date fields open the system wheel on iPhone. The Setup Board opens time windows inline. The browser uses editable text fields and Android uses the system picker.

Availability requests use two weeks of notice, six day confirmations, and at least three days with five or more available hours. The walkthrough assumes Friday evening starts at 5 PM. Saturday stays open 6 AM–10:30 PM. Managers and shift leads can publish available meeting times. A booking fills the opening immediately, and teams can use the leader inbox to review time-off, availability, and other requests. The four supplied Google Forms open externally.

Any signed-in teammate can post a bounty. Posting reserves 1–100 Moolah from the author’s balance. Another teammate can claim it and earn the reward once by submitting an after photo. The walkthrough supports the camera, photo library, and sample photos. Existing bounties that were previously submitted for review retain the manager approval action.

Equipped tags, wallpaper, and fonts appear on teammate profiles in the walkthrough, and custom tags are unique in the demo’s local data. Staff can opt in to a birthday shout-out in Settings and decide separately whether it includes their age. Demo data includes a sample birthday. QR redemption and merchandise links await the operator’s official flow.

## Run and build

```sh
npm ci
npm run typecheck
npm start
```

Use **w** for the browser walkthrough or **i** on a Mac with Xcode for the iOS Simulator. See [design standards and the v4 checklist](DESIGN.md) and [Supabase setup](supabase/README.md).

Open [Build Prized IPA](https://github.com/JacobNuggetGuy/prized/actions/workflows/build-ipa.yml) and run it on the desired ref. The existing macOS compile and Ubuntu verification jobs produce **Prized-iPhone-unsigned**. If using Supabase, provide its project URL and publishable key through the optional build inputs or matching Actions variables. Download the artifact and extract `Prized.ipa`. The IPA requires signing to install. App Store and TestFlight distribution require separate release authorization.
