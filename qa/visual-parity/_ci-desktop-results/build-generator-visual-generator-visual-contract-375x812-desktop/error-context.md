# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-generator-visual.spec.ts >> generator visual contract 375x812
- Location: e2e/build-generator-visual.spec.ts:31:39

# Error details

```
Test timeout of 120000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e3]:
    - generic:
      - generic:
        - generic [aria-hidden]:
          - generic: اقتراح
          - generic: أنا ماسك سياق الخطأ — اطلب مني إعادة المحاولة
        - generic [aria-hidden]:
          - generic: أحتاج منك
          - generic: الخطة جاهزة للمراجعة
        - button "فاعل التميمة" [ref=e5] [cursor=pointer]:
          - img "KNOuX Sentinel" [ref=e6]:
            - generic [ref=e47]:
              - generic [ref=e48]: K
              - generic [ref=e49]: استجابة
        - button "التفاصيل" [ref=e88] [cursor=pointer]
    - status [ref=e89]: "أحتاج منك: الخطة جاهزة للمراجعة"
    - banner [ref=e90]:
      - generic:
        - generic:
          - paragraph: Knoux Build Studio
      - navigation "Build surfaces" [ref=e98]:
        - button "BUILD" [ref=e99] [cursor=pointer]
        - button "PREVIEW" [pressed] [ref=e100] [cursor=pointer]
        - button "CODE" [ref=e101] [cursor=pointer]
        - button "REGISTRY" [ref=e102] [cursor=pointer]
      - generic [ref=e103]:
        - 'status "KNOuX indicator: error" [ref=e104]'
        - button "MENU — Open workspace navigation" [ref=e105] [cursor=pointer]: MENU
    - generic [ref=e106]:
      - text: ▸ ▸ ▸ ▸
      - main [ref=e107]:
        - region "Build workspace" [active] [ref=e109]:
          - generic [ref=e110]:
            - region "Project Preview" [ref=e111]:
              - generic [ref=e112]:
                - strong [ref=e113]: Project Preview
                - generic [ref=e114]: LIVE
                - combobox "Preview device" [ref=e115]:
                  - option "DESKTOP"
                  - option "LAPTOP" [selected]
                  - option "TABLET"
                  - option "MOBILE"
                - button "Refresh" [ref=e116] [cursor=pointer]
                - button "INSPECT" [disabled] [ref=e117]
              - generic [ref=e118]:
                - generic [ref=e120]:
                  - img "KNOuX Sentinel" [ref=e121]:
                    - generic [ref=e156]:
                      - generic [ref=e157]: K
                      - generic [ref=e158]: استجابة
                  - strong [ref=e187]: No runtime connected
                  - generic [ref=e188]: A real runtime URL is required before an iframe can be created.
                  - button "Bind Runtime" [ref=e189] [cursor=pointer]
                - status [ref=e190]: ERROR · last healthy state kept
            - complementary "Studio tools" [ref=e191]:
              - generic [ref=e192]:
                - generic [ref=e193]:
                  - generic [ref=e194]: Model / Runtime
                  - strong [ref=e195]: gemini / contract-thinking
                - generic [ref=e196]:
                  - generic [ref=e197]: Agent
                  - strong [ref=e198]: Default
                - generic [ref=e199]:
                  - generic [ref=e200]: Skills
                  - strong [ref=e201]: "0"
              - group "Studio panels" [ref=e202]:
                - button "Source Files" [pressed] [ref=e203] [cursor=pointer]
                - button "Console" [ref=e204] [cursor=pointer]
                - button "Artifacts" [ref=e205] [cursor=pointer]
                - button "Logs" [ref=e206] [cursor=pointer]
              - region "Generated files" [ref=e207]:
                - generic [ref=e208]:
                  - strong [ref=e209]: Generated Files
                  - generic [ref=e210]: 0 entries
                  - button "Export ZIP" [disabled] [ref=e211]
                - paragraph [ref=e212]: No files yet. A real plan or execution receipt will populate this grid with honest states.
              - region "Build prompt" [ref=e213]:
                - generic [ref=e214]:
                  - strong [ref=e215]: Build Prompt
                  - status [ref=e216]: ERROR
                - generic [ref=e217]:
                  - generic [ref=e218]: Describe what you want to build
                  - textbox "Describe what you want to build" [ref=e219]:
                    - /placeholder: Describe the product, the routes and what must actually work…
                    - text: Build a delivery portal
                  - generic [ref=e220]:
                    - button "+ Add Files" [disabled] [ref=e221]
                    - button "▦ Template" [ref=e222] [cursor=pointer]
                    - button "⛶ Screenshot" [disabled] [ref=e223]
                    - button "Generate / Plan" [ref=e224] [cursor=pointer]: ✦ Generate / Plan
            - region "Lumen Flow Engine" [ref=e226]:
              - generic [ref=e227]:
                - generic [ref=e228]: LUMEN FLOW ENGINE
                - generic [ref=e229]: ERROR
                - generic [ref=e230]: Progress indeterminate · total unavailable
              - generic [ref=e231]:
                - 'generic "Plan: error" [ref=e232]': Plan
                - 'generic "Files: idle" [ref=e234]': Files
                - 'generic "Build: indeterminate" [ref=e236]': Build
                - 'generic "Test: indeterminate" [ref=e238]': Test
                - 'generic "Verify: indeterminate" [ref=e240]': Verify
                - 'generic "Deploy: indeterminate" [ref=e242]': Deploy
              - generic "Execution timeline" [ref=e244]:
                - generic [ref=e245]:
                  - generic [ref=e246]: STATE
                  - strong [ref=e247]: error
                - generic [ref=e248]:
                  - generic [ref=e249]: WRITTEN
                  - strong [ref=e250]: "0"
                - generic [ref=e251]:
                  - generic [ref=e252]: RUNTIME
                  - strong [ref=e253]: NONE
                - generic [ref=e254]:
                  - generic [ref=e255]: PREVIEW
                  - strong [ref=e256]: AWAITING READINESS
                - generic [ref=e257]:
                  - generic [ref=e258]: ERROR
                  - strong [ref=e259]: PRESENT
          - generic [ref=e260]:
            - generic [ref=e261]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e262] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e263]:
      - generic [ref=e264]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e265]:
        - button "Activity · 11" [ref=e266] [cursor=pointer]
        - button "Commands" [ref=e267] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e268] [cursor=pointer]: Arrival ↺
  - alert [ref=e269]
```