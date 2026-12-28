# Institution deployment design (planned)

## Decision

OpenAttend will support independent, self-hosted college installations from the same source. One institution per deployment/database is the initial boundary. PostgreSQL stays the authoritative record; Apache Beam remains optional analytics, not part of attendance writes. Do not introduce shared multi-tenant hosting, new infrastructure, or a package namespace refactor for this release.

VESIT is the original reference/demo, not a mandatory institutional identity. The existing application still has institution-specific assumptions; this is a roadmap, not a claim of production readiness.

## Configuration and delivery order

| Issue | Deliverable | Dependency |
|---|---|---|
| [#33](https://github.com/iykyk-vedant/OpenAttend/issues/33) | Validated institution profile and configuration contract | Coordinate #15 and #26 |
| [#34](https://github.com/iykyk-vedant/OpenAttend/issues/34) | Clean install, opt-in fictional demo, safe administrator initialization | #33 and #15 |
| [#35](https://github.com/iykyk-vedant/OpenAttend/issues/35) | Academic structure, calendar and configurable roster mapping | #33, #1, #2, #4 |
| [#36](https://github.com/iykyk-vedant/OpenAttend/issues/36) | Shared, validated attendance and leave policy | #33; coordinate #5, #6, #10, #11, #12 |
| [#37](https://github.com/iykyk-vedant/OpenAttend/issues/37) | Institution branding in UI, PWA and printable reports | #33; coordinate #3, #7, #9 |
| [#38](https://github.com/iykyk-vedant/OpenAttend/issues/38) | Guided install and two-institution acceptance | #33-37, #15, #27, #28 and reliability prerequisites |

Profile storage/ownership must be reviewed in #33. #34 owns safe institution email-domain login/import behavior and clean bootstrap compatible with existing migrations. #35 owns term-scoped identifiers and institution-local business dates; #36 owns policy effective dates, exact thresholds and impossible recovery behavior. Existing role-based access and attendance calculations must not be weakened. Keep secrets outside public settings; only expose display metadata needed by the UI. Avoid duplicate configuration in API, UI and reports.

## Release acceptance

- An administrator can launch a clean instance with no source edits, establish secure admin access, enter institution identity and email-domain settings, configure academic structure and policies, and import a roster.
- Two disposable installations using entirely fictional records exercise different domains, branding, rosters and policies. Verify login, marking, correction, reporting, restart, backup and recovery. No data, credentials or notifications cross installations.
- An existing installation upgrades without destructive migrations or seed-data changes. Preserve attendance history and document migration/rollback.
- Required CI passes, exact-head Codespace verification is recorded, and the maintainer reviews readiness before use with real data.

See the [live milestone](https://github.com/iykyk-vedant/OpenAttend/milestone/7) and the [engineering roadmap](ROADMAP.md) for current status. Contributors should claim one ready issue and coordinate dependent PRs.
