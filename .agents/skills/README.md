# Prized agent skills

These project-scoped skills live in Codex's repository `.agents/skills/` directory. Upstream source revisions are pinned below. The installation contains documentation, licenses, and the diagrams used by the performance guide. It adds no executable scripts, hooks, plugins, runtime packages, or global settings.

| Skill | Future use |
| --- | --- |
| [expo-native-ui](expo-native-ui/SKILL.md) | iOS controls, semantic styling, SF Symbols, safe areas, and native materials |
| [expo-design-system](expo-design-system/SKILL.md) | Token usage, shared UI conventions, and audits of repeated styling |
| [expo-router](expo-router/SKILL.md) | NativeTabs, native headers, stacks, sheets, and navigation state |
| [expo-animation](expo-animation/SKILL.md) | Haptics, timing, springs, gesture handoffs, and reduced motion |
| [expo-data-fetching](expo-data-fetching/SKILL.md) | Refresh, offline, errors, retries, and preserving useful data |
| [mobile-design](mobile-design/SKILL.md) | Mobile workflow planning, Apple and Android conventions, accessibility, and complete states |
| [impeccable](impeccable/SKILL.md) | Native design critique, usability audit, and adaptation |
| [react-native-best-practices](react-native-best-practices/SKILL.md) | List profiling, rendering, performance, and media |
| [react-navigation](react-navigation/SKILL.md) | Navigation fundamentals and behavior beneath Expo Router |
| [react-native-testing](react-native-testing/SKILL.md) | Accessible queries, user events, async assertions, and component and flow tests |

## Provenance and compatibility

- Expo guidance comes from commit [759923e](https://github.com/expo/skills/tree/759923e0f388dbdab41d014a47fbf87a74bf6621). The local copies have an SDK 55 compatibility note. Native UI guidance removes a newer toolkit prerequisite and the unrelated WebGPU recipe. Expo UI's separate package-specific skill and discovery CLI were reviewed and excluded because Prized does not use that package.
- Mobile Design comes from commit [fac8ab4](https://github.com/RubenGlez/mobile-design/tree/fac8ab400594e278c1580e8e8e8c7deece1f161a). The skill and its references are installed with the MIT license.
- Impeccable is a documentation-only adaptation of commit [627cccb](https://github.com/pbakaus/impeccable/tree/627cccb231eb9d83bd38ef8bcdbbae0fca7d3048), version 4.13.22. It preserves the native review material and adapts the workflow to run directly from the repository. The upstream launcher's executable download, edit hooks, browser tooling, and role configuration are excluded. Apache and applicable MIT notices are included.
- Callstack material comes from commit [59e9d17](https://github.com/callstackincubator/agent-skills/tree/59e9d17446a248b21d86f078fcd0bd2d36db1ca4). The component-testing skill is the repository's vendored React Native Testing Library guide and carries its source license. The performance guide links to the upstream upgrade reference. The agent-device CLI, scripts, framework-migration skills, and TV guidance are outside this install.

Read [the project standards](../../AGENTS.md) first. Examples may refer to newer SDKs, optional packages, or non-Codex tools. Check the installed API and the task's scope before applying any example. Audit updates at the new revision before copying any additional files.
