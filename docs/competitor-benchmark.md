# Higher-education attendance benchmark and design direction

Research date: 29 December 2026 (IST). Public vendor documentation and published screenshots were reviewed. This is not a hands-on authenticated vendor comparison; neither performance nor accessibility claims have been independently measured.

## What established systems do well

| Product | Documented strength | OpenAttend decision |
|---|---|---|
| [Ellucian Central Workspace](https://www.ellucian.com/products/platform/central-workspace) | Role-specific task cards, schedule, alerts, progress summaries, common desktop/mobile navigation | Primary visual reference: compact, action-first hierarchy, not vendor branding. [Student screen](https://www.ellucian.com/files/2025-08/row_26_experience_everyone_benefits_from_the_ellucian_experience_students_2x.webp), [faculty screen](https://www.ellucian.com/files/2025-08/row_28_everyone_benefits_from_the_ellucian_experience_faculty_stylize_image_.webp), [responsive reference](https://www.ellucian.com/assets/emea-ap/ellucian-platform-pathways-maximise-innovation-flexibility.pdf#page=16). |
| [Oracle PeopleSoft Campus Solutions](https://docs.oracle.com/en/applications/peoplesoft/campus-solutions/9.2.039/student-records/using-attendance-rosters.html) | Class-meeting roster generated from enrollment and schedule, session identity, configurable attendance classification and institutional roles | Explicit course/term/session identity, canonical enrollment and policy. Preserve historical records; do not adopt dense enterprise menus. [Policy prerequisites](https://docs.oracle.com/en/applications/peoplesoft/campus-solutions/9.2.039/student-records/prerequisites-setting-attendance-tracking.html). |
| [Digii / CollPoll](https://digiicampus.com/smart-attendance-management/) | Faculty online/offline marking, late submissions, exceptions, monthly student history, cohort reporting | Visible capture vs sync state, month/subject history, authorized exception resolution. [Workflow details](https://digiicampus.com/blog/maximize-academic-efficiency-with-collpolls-attendance-management-system/), [mobile screen](https://digiicampus.com/wp-content/uploads/2024/11/1-8.webp). |
| [MasterSoft](https://www.iitms.co.in/college-erp/) | Faculty schedule, mobile roll call, student diary, practical batches and reporting | Today/next lecture agenda, attendance summary and consistent mobile navigation. [Faculty app](https://www.mastersoft.ai/product/faculty-management-app), [student diary](https://www.iitms.co.in/studentdiary.html). |
| [Frappe Education](https://docs.frappe.io/education/student-portal) | Calendar/history, group-based roster, configurable daily/class attendance and leave | Student history and contextual leave action; grouped selection; authorized leave and reversible attendance adjustments. [Roster](https://docs.frappe.io/education/student-attendance-tool), [leave](https://docs.frappe.io/education/student-leave-application). GPLv3 code/assets are not copied into this MIT repository. |
| [Academia by Serosoft](https://www.academiaerp.com/modules/attendance-management-system/) | Integrated courses, timetable, mobile attendance, reports, bulk uploads and notifications | Mobile-first marking and scoped reports, configurable policies, safe historical import. [Academics](https://www.academiaerp.com/academics/), [student app](https://www.academiaerp.com/modules/student-portal-and-app/). |

## Design contract for contributor work

OpenAttend is an attendance-focused ERP with original branding. Retain its teal palette, light/dark modes, shared components and real backend data. Do not copy vendor code, images, text or exact layouts. No framework rewrite or extra infrastructure for this phase.

- **Student:** lead with current overall status, numerator/denominator, policy threshold and next action; subject and theory/practical breakdown, explanatory safe skip/recovery values, history and leave. Mobile agenda/list rather than compressed desktop calendar.
- **Faculty:** Today/next lecture, assigned roster, session identity, absent-first marking, visible counts, explicit submit and outcome. Preserve input while awaiting sync; distinguish unmarked, local draft, pending, confirmed, conflict and failed states.
- **Administrator/class teacher:** actionable exceptions (unmarked/late sessions and pending corrections), cohort filters, data freshness, roster import and accurate downloadable reports. Avoid showing missing records as absent.
- **Responsive:** desktop sidebar and compact cards; bottom mobile role navigation with all visible actions reachable; one-column cards when needed, local scrolling for wide tables, readable labels, 44px primary touch targets, keyboard focus, reduced motion, accessible modal flows and no information conveyed by color alone. Prefer original assets and real data, not decorative feature banners on mobile. Verify 375px, tablet and desktop.
- **Safety:** never request real data for a demo; no biometric/geolocation/face recognition or automatic punishment. Keep personal discrepancy/leave information role-scoped. Treat vendor feature claims as hypotheses, not guarantees.

## Work map (do not duplicate active PRs)

- Existing #3/#4/#13/#14 (marking, proxy, offline): next action and explicit save outcome after canonical authorization/idempotency. Preserve capture vs synchronization timestamp and don't silently lose an offline submission at a cutoff. Keep original contributor ownership.
- Existing #5/#12/#36 (correction/leave/policy): verified boundary semantics, reasons, authorization and immutable history. Configurable thresholds; no unmarked/unknown data counted as absences.
- Existing #6/#7 (reports): cohort/date/subject filters, exact threshold, clear report provenance, screen preview plus correct printed/exported result.
- Existing #9/#10 (student experience): attendance ring plus denominator, subject history, threshold explanation and recovery; distinguish no lectures from zero attendance. Do not promise unmeasured latency.
- Existing #29 (accessibility) and #37 (branding): audit actual role flows and apply institution profile after #33. Centralized responsive styles are a foundation, not a complete redesign.
- [#40](https://github.com/iykyk-vedant/OpenAttend/issues/40) common responsive shell and keyboard navigation; no data/feature changes.
- [#41](https://github.com/iykyk-vedant/OpenAttend/issues/41) Today agenda/calendar; [#42](https://github.com/iykyk-vedant/OpenAttend/issues/42) unmarked/late session operations; [#43](https://github.com/iykyk-vedant/OpenAttend/issues/43) safe attendance CSV import; [#44](https://github.com/iykyk-vedant/OpenAttend/issues/44) repeated-absence guidance. Each is dependency-blocked until canonical data and policy are ready.

**Our differentiation:** practical attendance-first workflows, a small self-hosted deployment for any college, transparent recovery math and offline status, safe imports, and a welcoming contributor experience. Optional Beam analytics remains independent of the core write path. Broader fees, payroll, biometric hardware and multi-tenant hosting remain outside this release.


## Browser regression harness

Use a disposable Codespace and a temporary Playwright install, not the live site. The test serves only the local static frontend over loopback and intercepts API calls with fictional fixture responses. It checks responsive overflow, role navigation, keyboard focus, faculty roster and sign-out behavior; it does not verify server authentication, real data or offline persistence.

```bash
mkdir -p /tmp/openattend-ui
npm install --prefix /tmp/openattend-ui playwright@1.66.1 --no-audit --no-fund
/tmp/openattend-ui/node_modules/.bin/playwright install --with-deps chromium
cp backend/scripts/ui-layout-check.mjs /tmp/openattend-ui/check.mjs
node /tmp/openattend-ui/check.mjs "$PWD/backend/src/main/resources/static"
```
