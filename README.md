# Prized 3 for iPhone

An interactive Waterfront walkthrough with a Rosie tour, Today, Schedule, Team, and Profile. Use **246810** for the employee demo or **731604** for the manager demo. Try the two modes on the same installation so sample requests, schedule edits, and bounty approvals appear in both views. Unknown PINs can start a sample profile. Use sample PINs, never a real work PIN.

In manager mode, **Today → Manage the shift** puts **Edit positions** and the **Leader inbox** up front. Pick a teammate and station from the dropdowns, then type a start time. The end defaults to two hours later or the end of the shift, whichever comes first. Pick a day Noah works and enter 6:00 PM to see his 7:45 PM shift end fill in. Changing a position within a shift preserves assignments outside the selected times.

Rosie walks new teammates through their name, optional profile photo, and work area. A leader access request remains a demo request.

**Profile → Settings → Switch demo role** signs out of the walkthrough without deleting its data. **Restart Demo** clears the sample session and this device’s walkthrough activity and reopens Rosie’s tour.

The Supabase demo saves the anonymous session and Baton checklists. The profile, schedule, calendar, training, feed, Moolah, bounty, and manager tools are fictional records saved on the device for the walkthrough. The app marks connections that need owner setup, including real employee sign-in and role approval, live scheduling and calendar feeds, manager notifications, and private medical review. There is no production role grant from a demo PIN.

## Run and verify

```sh
npm ci
npm run typecheck
npm start
```

Press **w** for the browser walkthrough or **i** for the simulator on a Mac with Xcode. iPhone uses Expo Router’s native iOS tab bar and the system’s Liquid Glass appearance on iOS 26. The web walkthrough uses its own test navigation.

See [Supabase setup and table map](supabase/README.md) for the demo connection and the future employee schema. In a local environment, set the two public Supabase settings from [the example file](.env.example). The walkthrough also works with its bundled demo when both settings are blank.

## Build the IPA

Open [Build Prized IPA](https://github.com/JacobNuggetGuy/prized/actions/workflows/build-ipa.yml), select **Run workflow**, and choose `main`. The same verified two-job workflow builds the app on a hosted Mac, then checks the native handoff and packages the IPA on Ubuntu. The Intel runner is available if the Apple Silicon queue is delayed.

To connect the build to a Supabase demo project, use the two optional workflow inputs or the matching repository Actions variables. Use only a project URL and a publishable client key. After the run succeeds, download **Prized-iPhone-unsigned** under **Artifacts** and extract `Prized.ipa`. It needs to be signed by your sideloading tool before it installs. For TestFlight, use an approved Apple Developer team and an App Store Connect build.
