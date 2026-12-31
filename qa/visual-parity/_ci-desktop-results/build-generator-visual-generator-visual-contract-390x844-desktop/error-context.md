# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: build-generator-visual.spec.ts >> generator visual contract 390x844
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
      - generic [ref=e92]:
        - generic:
          - paragraph: Knoux Build Studio
      - navigation "Build surfaces" [ref=e100]:
        - button "BUILD" [ref=e101] [cursor=pointer]
        - button "PREVIEW" [pressed] [ref=e102] [cursor=pointer]
        - button "CODE" [ref=e103] [cursor=pointer]
        - button "REGISTRY" [ref=e104] [cursor=pointer]
      - generic [ref=e105]:
        - 'status "KNOuX indicator: error" [ref=e106]'
        - button "MENU — Open workspace navigation" [ref=e107] [cursor=pointer]: MENU
    - generic [ref=e108]:
      - text: ▸ ▸ ▸ ▸
      - main [ref=e109]:
        - region "Build workspace" [active] [ref=e111]:
          - generic [ref=e112]:
            - region "Project Preview" [ref=e113]:
              - generic [ref=e114]:
                - strong [ref=e115]: Project Preview
                - generic [ref=e116]: LIVE
                - combobox "Preview device" [ref=e117]:
                  - option "DESKTOP"
                  - option "LAPTOP" [selected]
                  - option "TABLET"
                  - option "MOBILE"
                - button "Refresh" [ref=e118] [cursor=pointer]
                - button "INSPECT" [disabled] [ref=e119]
              - generic [ref=e120]:
                - generic [ref=e122]:
                  - img "KNOuX Sentinel" [ref=e123]:
                    - generic [ref=e158]:
                      - generic [ref=e159]: K
                      - generic [ref=e160]: استجابة
                  - strong [ref=e189]: No runtime connected
                  - generic [ref=e190]: A real runtime URL is required before an iframe can be created.
                  - button "Bind Runtime" [ref=e191] [cursor=pointer]
                - status [ref=e192]: ERROR · last healthy state kept
            - complementary "Studio tools" [ref=e193]:
              - generic [ref=e194]:
                - generic [ref=e195]:
                  - generic [ref=e196]: Model / Runtime
                  - strong [ref=e197]: gemini / contract-thinking
                - generic [ref=e198]:
                  - generic [ref=e199]: Agent
                  - strong [ref=e200]: Default
                - generic [ref=e201]:
                  - generic [ref=e202]: Skills
                  - strong [ref=e203]: "0"
              - group "Studio panels" [ref=e204]:
                - button "Source Files" [pressed] [ref=e205] [cursor=pointer]
                - button "Console" [ref=e206] [cursor=pointer]
                - button "Artifacts" [ref=e207] [cursor=pointer]
                - button "Logs" [ref=e208] [cursor=pointer]
              - region "Generated files" [ref=e210]:
                - generic [ref=e211]:
                  - strong [ref=e212]: Generated Files
                  - generic [ref=e213]: 0 entries
                  - button "Export ZIP" [disabled] [ref=e214]
                - paragraph [ref=e215]: No files yet. A real plan or execution receipt will populate this grid with honest states.
              - region "Build prompt" [ref=e216]:
                - generic [ref=e217]:
                  - strong [ref=e218]: Build Prompt
                  - status [ref=e219]: ERROR
                - generic [ref=e220]:
                  - generic [ref=e221]: Describe what you want to build
                  - textbox "Describe what you want to build" [ref=e222]:
                    - /placeholder: Describe the product, the routes and what must actually work…
                    - text: Build a delivery portal
                  - generic [ref=e223]:
                    - button "+ Add Files" [disabled] [ref=e224]
                    - button "▦ Template" [ref=e225] [cursor=pointer]
                    - button "⛶ Screenshot" [disabled] [ref=e226]
                    - button "Generate / Plan" [ref=e227] [cursor=pointer]: ✦ Generate / Plan
            - region "Lumen Flow Engine" [ref=e229]:
              - generic [ref=e230]:
                - generic [ref=e231]: LUMEN FLOW ENGINE
                - generic [ref=e232]: ERROR
                - generic [ref=e233]: Progress indeterminate · total unavailable
              - generic [ref=e234]:
                - 'generic "Plan: error" [ref=e235]': Plan
                - 'generic "Files: idle" [ref=e237]': Files
                - 'generic "Build: indeterminate" [ref=e239]': Build
                - 'generic "Test: indeterminate" [ref=e241]': Test
                - 'generic "Verify: indeterminate" [ref=e243]': Verify
                - 'generic "Deploy: indeterminate" [ref=e245]': Deploy
              - generic "Execution timeline" [ref=e247]:
                - generic [ref=e248]:
                  - generic [ref=e249]: STATE
                  - strong [ref=e250]: error
                - generic [ref=e251]:
                  - generic [ref=e252]: WRITTEN
                  - strong [ref=e253]: "0"
                - generic [ref=e254]:
                  - generic [ref=e255]: RUNTIME
                  - strong [ref=e256]: NONE
                - generic [ref=e257]:
                  - generic [ref=e258]: PREVIEW
                  - strong [ref=e259]: AWAITING READINESS
                - generic [ref=e260]:
                  - generic [ref=e261]: ERROR
                  - strong [ref=e262]: PRESENT
          - generic [ref=e263]:
            - generic [ref=e264]: Project, provider and environment details require an account.
            - link "SIGN IN TO INSPECT ↗" [ref=e265] [cursor=pointer]:
              - /url: /login?next=%2Fbuild
    - contentinfo "Workspace status" [ref=e266]:
      - generic [ref=e267]: NO RUNTIME REPORTED · VERIFICATION NOT RUN
      - generic [ref=e268]:
        - button "Activity · 11" [ref=e269] [cursor=pointer]
        - button "Commands" [ref=e270] [cursor=pointer]
        - button "Replay the KNOUX ARRIVAL" [ref=e271] [cursor=pointer]: Arrival ↺
  - alert [ref=e272]
```