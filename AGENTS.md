# Nightlink repository instructions

Follow RELEASE_PROCESS.md for every Nightlink release and downloadable candidate. Track changes and validation in GitHub before publication. Link release notes to the issue and changelog, and record the matching source commit and artifact checksum. Do not publish with unresolved release-blocking acceptance criteria. Separate simulated test results from physical-radio evidence.

Use factual, professional language in repository documentation, commits, issues, and release notes. Describe confirmed behavior and limitations without promotional language or unsupported claims.

## Non-negotiable offline-first engineering requirement

Read and follow [docs/OFFLINE_FIRST_ENGINEERING.md](docs/OFFLINE_FIRST_ENGINEERING.md) for every change that affects startup, transport, messaging, persistence, network access, or optional integrations. NightLink must start and support core local MeshCore BLE/USB radio and messaging workflows without internet, cloud authentication, external APIs, CoreScope, MQTT, or self-hosted services. Online enhancements must remain optional and fail gracefully. Include offline test evidence, or mark the offline checks explicitly unverified, in relevant pull requests, and distinguish simulated from hardware tests.

## Required visual standard

The owner approved the terminal interface (issue #131) as the default standard for every page and menu, including future work. It supersedes the rc.11 card standard as the default; the rc.11 card design remains available as the alternate interface (Settings > Interface: Cards). Read DESIGN_SYSTEM.md before changing interface presentation. In terminal mode use the terminal.css tokens and components: VGA 16-color palette, monospace type, bordered frames with titles on the border, blue title and status bars, bracketed hotkeys, visible keyboard focus, semantic status colors and text contrast of at least 4.5:1. In cards mode use nightlink-design.css tokens and the approved Radio Tools panel as the reference. Extend shared components rather than introducing a competing style. Check main, detached DM and startup-lock documents in both interfaces as applicable.

## AI-assisted development attribution

Nightlink is developed with AI assistance (Grok and Codex).

- Every commit that contains code, tests, documentation, or configuration produced or substantially modified with AI help **must** include the corresponding `Co-authored-by` trailer(s):
  - `Co-authored-by: Grok <grok@x.ai>`
  - `Co-authored-by: Codex <noreply@openai.com>`
- The human author remains the primary Author of the commit.
- Prefer one logical change per commit so attribution stays accurate.
- Do not strip or rewrite these trailers during rebase or squash merges when the work was AI-assisted.
