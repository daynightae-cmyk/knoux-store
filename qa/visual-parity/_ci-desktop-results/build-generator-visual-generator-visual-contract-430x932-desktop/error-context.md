# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-generator-visual.spec.ts >> generator visual contract 430x932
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
        - button "التفاصيل" [ref=e89] [cursor=pointer]
    - status [ref=e90]: "أحتاج منك: الخطة جاهزة للمراجعة"
    - banner [ref=e91]:
      - paragraph [ref=e100]: Knoux Build Studio
      - navigation "Build surfaces" [ref=e102]:
        - button "BUILD" [ref=e103] [cursor=pointer]
        - button "PREVIEW" [pressed] [ref=e104] [cursor=pointer]
        - button "CODE" [ref=e105] [cursor=pointer]
        - button "REGISTRY" [ref=e106] [cursor=pointer]
      - generic [ref=e107]:
        - 'status "KNOuX indicator: error" [ref=e108]'
        - button "MENU — Open workspace navigation" [ref=e109] [cursor=pointer]: MENU
    - generic [ref=e110]:
      - text: ▸ ▸ ▸ ▸
      - main [ref=e111]:
        - region "Build workspace" [active] [ref=e113]:
          - generic [ref=e114]:
            - region "Project Preview" [ref=e115]:
              - generic [ref=e116]:
                - strong [ref=e117]: Project Preview
                - generic [ref=e118]: LIVE
                - combobox "Preview device" [ref=e120]:
                  - option "DESKTOP"
                  - option "LAPTOP" [selected]
                  - option "TABLET"
                  - option "MOBILE"
                - button "Refresh" [ref=e121] [cursor=pointer]
                - button "INSPECT" [disabled] [ref=e122]
              - generic [ref=e123]:
                - generic [ref=e125]:
                  - img "KNOuX Sentinel" [ref=e126]:
                    - generic [ref=e161]:
                      - generic [ref=e162]: K
                      - generic [ref=e163]: استجابة
                  - strong [ref=e192]: No runtime connected
                  - generic [ref=e193]: A real runtime URL is required before an iframe can be created.
                  - button "Bind Runtime" [ref=e194] [cursor=pointer]
                - status [ref=e195]: ERROR · last healthy state kept
            - complementary "Studio tools" [ref=e196]:
              - generic [ref=e197]:
                - generic [ref=e198]:
                  - generic [ref=e199]: Model / Runtime
                  - strong [ref=e200]: gemini / contract-thinking
                - generic [ref=e201]:
                  - generic [ref=e202]: Agent
                  - strong [ref=e203]: Default
                - generic [ref=e204]:
                  - generic [ref=e205]: Skills
                  - strong [ref=e206]: "0"
              - group "Studio panels" [ref=e207]:
                - button "Source Files" [pressed] [ref=e208] [cursor=pointer]
                - button "Console" [ref=e209] [cursor=pointer]
                - button "Artifacts" [ref=e210] [cursor=pointer]
                - button "Logs" [ref=e211] [cursor=pointer]
              - region "Generated files" [ref=e213]:
                - generic [ref=e214]:
                  - strong [ref=e215]: Generated Files
                  - generic [ref=e216]: 0 entries
                  - button "Export ZIP" [disabled] [ref=e217]
                - paragraph [ref=e218]: No files yet. A real plan or execution receipt will populate this grid with honest states.
              - region "Build prompt" [ref=e219]:
                - generic [ref=e220]:
                  - strong [ref=e221]: Build Prompt
                  - status [ref=e222]: ERROR
                - generic [ref=e223]:
                  - generic [ref=e224]: Describe what you want to build
                  - textbox "Describe what you want to build" [ref=e225]:
                    - /placeholder: Describe the product, the routes and what must actually work…
                    - text: Build a delivery portal
                  - generic [ref=e226]:
                    - button "+ Add Files" [disabled] [ref=e227]
                    - button "▦ Template" [ref=e228] [cursor=pointer]
                    - button "⛶ Screenshot" [disabled] [ref=e229]
                    - button "Generate / Plan" [ref=e230] [cursor=pointer]: ✦ Generate / Plan
            - region "Lumen Flow Engine" [ref=e232]:
              - generic [ref=e233]:
                - generic [ref=e234]: LUMEN FLOW ENGINE
                - generic [ref=e235]: ERROR
                - generic [ref=e236]: Progress indeterminate · total unavailable
              - generic [ref=e237]:
                - 'generic "Plan: error" [ref=e238]': Plan
                - 'generic "Files: idle" [ref=e240]': Files
                - 'generic "Build: indeterminate" [ref=e242]': Build
                - 'generic "Test: indeterminate" [ref=e244]': Test
                - 'generic "Verify: indeterminate" [ref=e246]': Verify
                - 'generic "Deploy: indeterminate" [ref=e248]': Deploy
              - generic "Execution timeline" [ref=e250]:
                - generic [ref=e251]:
                  - generic [ref=e252]: STATE
                  - strong [ref=e253]: error
                - generic [ref=e254]:
                  - generic [ref=e255]: WRITTEN
                  - strong [ref=e256]: "0"
                - generic [ref=e257]:
                  - generic [ref=e258]: RUNTIME
                  - strong [ref=e259]: NONE
                - generic [ref=e260]:
                  - generic [ref=e261]: PREVIEW
                  - strong [ref=e262]: AWAITING READINESS
                - generic [ref=e263]:
                  - generic [ref=e264]: ERROR
                  - strong [ref=e265]: PRESENT
          - generic [ref=e266]:
            - generic [ref=e267]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e268] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e269]:
      - generic [ref=e270]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e271]:
        - button "Activity · 11" [ref=e272] [cursor=pointer]
        - button "Commands" [ref=e273] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e274] [cursor=pointer]: Arrival ↺
  - alert [ref=e275]
```