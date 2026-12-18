README.md Claim Extraction & Verification
==========================================

File: README.md (34,200 bytes, tracked)
HEAD: 2548485 (integration/studio-v2-base)

CLAIMS EXTRACTED:

1. "Next.js 16 · React 19 · TypeScript" (Line 25)
   - package.json: "next": "15.2.4", "react": "19.0.0", "typescript": "5.7.2"
   - REALITY: Next.js 15.2.4 (not 16)
   - DELTA: Version mismatch
   - VERDICT: INACCURATE

2. "GitHub CI — main" badge (Line 23)
   - gh run list --branch main --limit 15: ALL 15 SUCCESS
   - REALITY: CI on main is GREEN
   - VERDICT: ACCURATE

3. Software catalogue: 7 primary products (Lines 92-98)
   - src/data/software.ts: SW-01 through SW-07 active, 2 research
   - REALITY: 7 active + 2 research
   - VERDICT: ACCURATE

4. KNOuX Clipboard AI: release-candidate (Line 98)
   - src/data/software.ts: status "release-candidate"
   - VERDICT: ACCURATE

5. Routes: /build, /signal, /command, /wordpress (Lines 139-170)
   - src/app/build/, src/app/signal/, src/app/command/, src/app/wordpress/ exist
   - VERDICT: ACCURATE

6. Contact: admin@knoux.store (Line 419)
   - SECURITY.md line 34, contact API uses this
   - VERDICT: ACCURATE

7. "No general reuse license declared" (Line 498)
   - No LICENSE file in repository root
   - VERDICT: ACCURATE

8. "English, Arabic and Urdu interface / guidance work" (Line 492)
   - src/lib/i18n/languages.ts: en, ar only
   - Urdu NOT found
   - DELTA: Urdu claim unverified
   - VERDICT: UNVERIFIED

9. "1426/1426 tests pass" (Implied by VERIFIED table)
   - npm test: 1426 pass, 0 fail (verified in studio-v2-progress.md)
   - VERDICT: ACCURATE

10. "Production deployment requires separate evidence" (Line 486)
    - Correct: CI badge ≠ production health
    - VERDICT: ACCURATE

SUMMARY: 8 ACCURATE, 1 INACCURATE, 1 UNVERIFIED