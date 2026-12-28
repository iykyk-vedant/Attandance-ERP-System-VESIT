# Maintaining OpenAttend

## Ownership and roadmap
The GitHub repository owner is the initial maintainer. GitHub issues and milestones track scoped work; the PRD and architecture documents define intended behavior, not evidence that a feature has shipped. Contributors claim an issue before coding. If already assigned, ask the assignee/maintainer before taking over. Maintainers review the current branch and open work before creating or assigning an issue. Keep one focused PR per issue; note explicit prerequisites and avoid duplicate work.

## Definition of done
- Linked issue and focused, understandable implementation; tests cover behavior and regressions.
- CI build/test checks pass at the reviewed commit, including applicable database and browser checks.
- Maintainer review and all actionable review threads resolved; no secrets, real student data or generated build artifacts in commits. Disclose material AI assistance and be able to explain and maintain the patch.
- Native PostgreSQL is the attendance source of truth. Preserve natural-key idempotency, audited corrections and authenticated role/allocation boundaries. Test denied access and duplicate/late events as applicable. Analytics is optional and must not silently replace official records.
- Update documentation and record migration/rollback considerations when behavior or schema changes. Do not change already-applied Flyway migrations.

## Releases
Use the Maven version in `backend/pom.xml` and matching Git tag `vMAJOR.MINOR.PATCH` for releases. While pre-1.0, increment the patch version for compatible fixes and the minor version for features or intentionally incompatible changes (document migration). Cut releases only from reviewed green main. Publish notes describing changes, known limitations, database migration and rollback; do not tag unverified changes. GitHub Releases are the published history. Merge does not imply deployment or readiness for real student data.

## Deployment and privacy
Only deploy demonstrators with synthetic data until institutional approval, securely provisioned accounts, secrets, role checks, HTTPS, database backup/restore and incident handling have been verified. Complete the readiness criteria in the [roadmap](ROADMAP.md) and follow the [security policy](../SECURITY.md). Never use actual student names, email, roll numbers, attendance history, credentials or medical proof in fixtures, logs, screenshots or public work. Reports containing identifiable records must be authorized and restricted; aggregate analytics must minimize personal data. Avoid direct emails or automatic notifications to real students from testing.
