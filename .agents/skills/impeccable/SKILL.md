---
name: impeccable
description: Critique and polish Prized native mobile UI using Impeccable’s hierarchy, accessibility, platform, and interaction review guidance. Use for visual design review, usability audits, and improving existing screens.
license: Apache-2.0
metadata:
  source-version: 4.13.22
  edition: prized-static-review
---

# Impeccable native design review

This is Prized’s adapted documentation-only edition of [Impeccable](https://github.com/pbakaus/impeccable/tree/627cccb231eb9d83bd38ef8bcdbbae0fca7d3048), with local workflow changes and selected native references. Read the repository’s AGENTS.md and DESIGN.md first.

1. Inspect the actual route, neighboring screens, and its data and empty states. Identify the user’s task, first action, and any information that needs to be visible at a glance.
2. Use [iOS](reference/ios.md), [Android](reference/android.md), and [adaptation](reference/adapt.native.md) on the platforms in scope. Treat Prized as an operational app. Read [Operate](reference/operate.md) for hierarchy and density.
3. Apply the [craft floor](reference/craft-floor.md) where it fits Prized. Use the system type scale and approved Prized tokens. Check [the critique rubric](reference/critique-rubric.md) for discoverability, affordances, and task friction. Use the [native audit](reference/audit.native.md) for accessibility, theming, and responsiveness.
4. Review the changed flow on supported sizes and themes, with long names and real operational density from synthetic fixtures. Cite the screen or code, state the impact, propose a specific correction, and list device checks you could not perform.
5. Use the project’s existing inspection, testing, and preview tools. Treat examples referring to the upstream CLI or external tooling as background. Follow the current request’s implementation scope.

See [third-party notices](NOTICE.md) for source and license information.
