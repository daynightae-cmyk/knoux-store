# OWNER_DECISION_REQUIRED — items that need the owner's word (not closed by the agent)

## OD-1 — LivingMark particle subject on R3 `/build` (build-cinematic test 7)
- State: the legacy `/build` stage carried `BuildLivingMarkBackdrop` (`.dev-living-mark canvas`). R3Shell did not mount it; the test `Reduced motion paints a stable, nonempty KNOuX particle subject` (e2e/build-cinematic.spec.ts:138) was on `/build` and failed because the element was absent.
- What was done (owner R4 directive: fix in R3Shell, same criterion, never retarget the test): `R3Shell.tsx` now mounts the existing real component via `dynamic(..., { ssr: false })` exactly like the legacy shell (`DevWorkspaceShell:20/315`) — no new implementation was invented; layer order sky → mark → smoke → content. Commit `0a13730`.
- Evidence: tablet run on `0e31097` → test 7 PASSED (real opaque-particle paint, stable under reduced motion; 2.2s) — `D:\Temp\opencode\r4-r3shell-focused2.log`.
- OPEN QUESTION FOR OWNER: is the KNOuX particle mark (`.dev-living-mark`) intended to stay visible on R3 `/build` (it now is, behind content with the legacy mask/blend), or was its removal from R3 a deliberate design decision? If the owner decides R3 must NOT show the particle mark, test 7 becomes an owner decision and will be recorded — the mount will be reverted only on that written decision.
- Until the owner answers: the mount stays (represents the pre-R3 `/build` contract the suite asserts) and the test is green by real product behavior, not by a test change.

## OD-2 — Visual parity references (Hub + Studio IoU ≥ 0.98, C3/C7)
- The owner reference bitmap for Hub (`KNOUX Build OS Project Hub.png`) is not present in the repo nor in `K:\Knoux Projects\the last ref`; Studio V-REF-01 is external. Parity cannot be scored without the approved reference → `UNVERIFIED`, never PASS. Owner must supply the approved reference files under the expected path.
