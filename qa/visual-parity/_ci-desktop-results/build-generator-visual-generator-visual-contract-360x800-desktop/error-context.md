# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-generator-visual.spec.ts >> generator visual contract 360x800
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
      - generic:
        - generic:
          - paragraph: Knoux Build Studio
      - navigation "Build surfaces" [ref=e99]:
        - button "BUILD" [ref=e100] [cursor=pointer]
        - button "PREVIEW" [pressed] [ref=e101] [cursor=pointer]
        - button "CODE" [ref=e102] [cursor=pointer]
        - button "REGISTRY" [ref=e103] [cursor=pointer]
      - generic [ref=e104]:
        - 'status "KNOuX indicator: error" [ref=e105]'
        - button "MENU — Open workspace navigation" [ref=e106] [cursor=pointer]: MENU
    - generic [ref=e107]:
      - text: ▸ ▸ ▸ ▸
      - main [ref=e108]:
        - region "Build workspace" [active] [ref=e110]:
          - generic [ref=e111]:
            - region "Project Preview" [ref=e112]:
              - generic [ref=e113]:
                - strong [ref=e114]: Project Preview
                - generic [ref=e115]: LIVE
                - combobox "Preview device" [ref=e116]:
                  - option "DESKTOP"
                  - option "LAPTOP" [selected]
                  - option "TABLET"
                  - option "MOBILE"
                - button "Refresh" [ref=e117] [cursor=pointer]
                - button "INSPECT" [disabled] [ref=e118]
              - generic [ref=e119]:
                - generic [ref=e121]:
                  - img "KNOuX Sentinel" [ref=e122]:
                    - generic [ref=e157]:
                      - generic [ref=e158]: K
                      - generic [ref=e159]: استجابة
                  - strong [ref=e188]: No runtime connected
                  - generic [ref=e189]: A real runtime URL is required before an iframe can be created.
                  - button "Bind Runtime" [ref=e190] [cursor=pointer]
                - status [ref=e191]: ERROR · last healthy state kept
            - complementary "Studio tools" [ref=e192]:
              - generic [ref=e193]:
                - generic [ref=e194]:
                  - generic [ref=e195]: Model / Runtime
                  - strong [ref=e196]: gemini / contract-thinking
                - generic [ref=e197]:
                  - generic [ref=e198]: Agent
                  - strong [ref=e199]: Default
                - generic [ref=e200]:
                  - generic [ref=e201]: Skills
                  - strong [ref=e202]: "0"
              - group "Studio panels" [ref=e203]:
                - button "Source Files" [pressed] [ref=e204] [cursor=pointer]
                - button "Console" [ref=e205] [cursor=pointer]
                - button "Artifacts" [ref=e206] [cursor=pointer]
                - button "Logs" [ref=e207] [cursor=pointer]
              - region "Generated files" [ref=e208]:
                - generic [ref=e209]:
                  - strong [ref=e210]: Generated Files
                  - generic [ref=e211]: 0 entries
                  - button "Export ZIP" [disabled] [ref=e212]
                - paragraph [ref=e213]: No files yet. A real plan or execution receipt will populate this grid with honest states.
              - region "Build prompt" [ref=e214]:
                - generic [ref=e215]:
                  - strong [ref=e216]: Build Prompt
                  - status [ref=e217]: ERROR
                - generic [ref=e218]:
                  - generic [ref=e219]: Describe what you want to build
                  - textbox "Describe what you want to build" [ref=e220]:
                    - /placeholder: Describe the product, the routes and what must actually work…
                    - text: Build a delivery portal
                  - generic [ref=e221]:
                    - button "+ Add Files" [disabled] [ref=e222]
                    - button "▦ Template" [ref=e223] [cursor=pointer]
                    - button "⛶ Screenshot" [disabled] [ref=e224]
                    - button "Generate / Plan" [ref=e225] [cursor=pointer]: ✦ Generate / Plan
            - region "Lumen Flow Engine" [ref=e227]:
              - generic [ref=e228]:
                - generic [ref=e229]: LUMEN FLOW ENGINE
                - generic [ref=e230]: ERROR
                - generic [ref=e231]: Progress indeterminate · total unavailable
              - generic [ref=e232]:
                - 'generic "Plan: error" [ref=e233]': Plan
                - 'generic "Files: idle" [ref=e235]': Files
                - 'generic "Build: indeterminate" [ref=e237]': Build
                - 'generic "Test: indeterminate" [ref=e239]': Test
                - 'generic "Verify: indeterminate" [ref=e241]': Verify
                - 'generic "Deploy: indeterminate" [ref=e243]': Deploy
              - generic "Execution timeline" [ref=e245]:
                - generic [ref=e246]:
                  - generic [ref=e247]: STATE
                  - strong [ref=e248]: error
                - generic [ref=e249]:
                  - generic [ref=e250]: WRITTEN
                  - strong [ref=e251]: "0"
                - generic [ref=e252]:
                  - generic [ref=e253]: RUNTIME
                  - strong [ref=e254]: NONE
                - generic [ref=e255]:
                  - generic [ref=e256]: PREVIEW
                  - strong [ref=e257]: AWAITING READINESS
                - generic [ref=e258]:
                  - generic [ref=e259]: ERROR
                  - strong [ref=e260]: PRESENT
          - generic [ref=e261]:
            - generic [ref=e262]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e263] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e264]:
      - generic [ref=e265]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e266]:
        - button "Activity · 11" [ref=e267] [cursor=pointer]
        - button "Commands" [ref=e268] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e269] [cursor=pointer]: Arrival ↺
  - alert [ref=e270]
```