# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: production-recovery.spec.ts >> Growth uses the full content track and preserves progressive keyboard choices
- Location: e2e/production-recovery.spec.ts:25:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.goal-fieldset')
Expected: 3
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" locator('.goal-fieldset') with timeout 15000ms
  - waiting for locator('.goal-fieldset')
    29 × locator resolved to 0 elements
       - unexpected value "0"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content" [ref=e2] [cursor=pointer]:
    - /url: "#main-content"
  - banner "Site header" [ref=e3]:
    - link "KNOuX r KNOuX home" [ref=e4] [cursor=pointer]:
      - /url: /
      - text: KNOuX
      - generic [ref=e6]: r
      - generic [ref=e7]: KNOuX home
    - generic [ref=e8]:
      - generic [ref=e9]:
        - generic [ref=e10]: Language
        - combobox "Language" [ref=e11] [cursor=pointer]:
          - option "English" [selected]
          - option "العربية"
          - option "اردو"
      - button "Replay film" [ref=e12] [cursor=pointer]:
        - generic [aria-hidden] [ref=e13]: ↻
      - button "MENU — Open navigation" [ref=e14] [cursor=pointer]:
        - text: MENU
        - generic [ref=e15]: Open navigation
  - main [ref=e16]:
    - region "Growth OS introduction" [ref=e17]:
      - generic [ref=e18]:
        - generic [ref=e19]:
          - generic [ref=e20]: 04 / KNOuX GROWTH OS
          - heading [level=1] [ref=e21]:
            - text: Turn attention into
            - emphasis [ref=e22]: a clear next move.
          - paragraph [ref=e23]: Strategy, creative and campaigns. One managed workflow, built around your business and reviewed with you before any advertising spend.
          - generic [ref=e24]:
            - link "Start a growth brief ↗" [ref=e25] [cursor=pointer]:
              - /url: "#growth-brief"
            - link "Explore the studio" [ref=e26] [cursor=pointer]:
              - /url: /command/creative
          - paragraph [ref=e27]: KNOuX service fees and client-paid media spend are scoped separately. No guaranteed returns.
          - generic "Service operating map" [ref=e28]:
            - generic [ref=e29]:
              - text: 01 / Brief
              - generic [ref=e30]: Managed service
            - generic [ref=e31]:
              - text: 02 / Create
              - generic [ref=e32]: Managed service
            - generic [ref=e33]:
              - text: 03 / Review
              - generic [ref=e34]: Human approval
            - generic [ref=e35]:
              - text: 04 / Measure
              - generic [ref=e36]: Verified sources
        - generic [ref=e37]:
          - heading "INTERACTIVE DEMO / READ-ONLY PRODUCT GLIMPSE" [level=2] [ref=e38]
          - group "Public preview placement" [ref=e39]:
            - button "Instagram Feed" [pressed] [ref=e40] [cursor=pointer]
            - button "Instagram Story / Reel" [ref=e41] [cursor=pointer]
            - button "Facebook Feed" [ref=e42] [cursor=pointer]
            - button "TikTok" [ref=e43] [cursor=pointer]
            - button "YouTube" [ref=e44] [cursor=pointer]
            - button "Google Search" [ref=e45] [cursor=pointer]
            - button "Google Display" [ref=e46] [cursor=pointer]
            - button "WhatsApp Business" [ref=e47] [cursor=pointer]
          - article "Instagram Feed design preview" [ref=e49]:
            - generic [ref=e50]:
              - generic [ref=e51]: S
              - generic [ref=e52]:
                - strong [ref=e53]: SwimFit Academy
                - generic [ref=e54]: DESIGN PREVIEW · NOT PUBLISHED
              - generic [aria-hidden] [ref=e55]: ···
            - paragraph [ref=e56]: Demo copy. Two trial sessions at Khalifa City. We do not promise a level. We start where your child actually is.
            - generic [ref=e57]:
              - generic [ref=e60]: EMPTY ASSET SLOT
              - generic [ref=e61]: No approved media selected
            - generic [ref=e62]:
              - generic [ref=e63]: example.invalid
              - heading "Autumn junior intake is open" [level=3] [ref=e64]
              - generic [ref=e65]: Send a message
          - paragraph [ref=e66]: Demonstration client data. Local layout approximation, not a published ad or a connected platform. No performance claims.
      - navigation "Growth workspaces" [ref=e67]:
        - link "Clients & brands Client profiles and brand rules" [ref=e68] [cursor=pointer]:
          - /url: /command/clients
          - strong [ref=e69]: Clients & brands
          - generic [ref=e70]: Client profiles and brand rules
        - link "Campaign production Drafts, previews and approvals" [ref=e71] [cursor=pointer]:
          - /url: /command/campaigns
          - strong [ref=e72]: Campaign production
          - generic [ref=e73]: Drafts, previews and approvals
        - link "Platform connections Account and connector status" [ref=e74] [cursor=pointer]:
          - /url: /command/connections
          - strong [ref=e75]: Platform connections
          - generic [ref=e76]: Account and connector status
      - generic [ref=e77]:
        - heading "The work behind the growth." [level=2] [ref=e78]
        - article [ref=e79]:
          - heading "A measurable plan" [level=3] [ref=e80]
          - paragraph [ref=e81]: Define audience, channels, conversion actions and the scope of delivery.
        - article [ref=e82]:
          - heading "Creative that stays connected" [level=3] [ref=e83]
          - paragraph [ref=e84]: Review copy and placement together, with brand rules beside the work.
        - article [ref=e85]:
          - heading "Decisions with evidence" [level=3] [ref=e86]
          - paragraph [ref=e87]: Approve a defined plan. Report verified sources and keep missing metrics visible.
      - region "Growth qualification brief" [ref=e88]:
        - generic [ref=e89]:
          - generic [ref=e90]: START WITH YOUR BUSINESS
          - heading "A useful brief. A real conversation." [level=2] [ref=e91]
          - paragraph [ref=e92]: Tell us what you need. Review the exact request before sending. This is an inquiry, not a quote or an advertising purchase.
          - generic [ref=e93]: Your details are used only to respond to this inquiry.
          - complementary "Request summary" [ref=e94]:
            - generic [ref=e95]:
              - generic [ref=e96]: Request summary
              - generic [ref=e97]: 0 / 8
            - generic [ref=e98]:
              - generic [ref=e99]:
                - term [ref=e100]: Your name
                - definition [ref=e101]: —
              - generic [ref=e102]:
                - term [ref=e103]: Business name
                - definition [ref=e104]: —
              - generic [ref=e105]:
                - term [ref=e106]: Market / country
                - definition [ref=e107]: —
              - generic [ref=e108]:
                - term [ref=e109]: Target geography
                - definition [ref=e110]: —
              - generic [ref=e111]:
                - term [ref=e112]: Current platforms
                - definition [ref=e113]: —
              - generic [ref=e114]:
                - term [ref=e115]: Monthly media budget · client-paid
                - definition [ref=e116]: —
        - generic [ref=e117]:
          - group "01 / The business Who is asking, and where answers should go." [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e120]: 01 / The business
              - generic [ref=e121]: Who is asking, and where answers should go.
            - generic [ref=e122]:
              - generic [ref=e123]:
                - text: Your name
                - textbox "Your name" [required] [ref=e124]
              - generic [ref=e125]:
                - text: Email
                - textbox "Email" [required] [ref=e126]
              - generic [ref=e127]:
                - text: Business name
                - textbox "Business name" [required] [ref=e128]
          - group "02 / The market Where the customers are and what they already use." [ref=e129]:
            - generic [ref=e130]:
              - generic [ref=e131]: 02 / The market
              - generic [ref=e132]: Where the customers are and what they already use.
            - generic [ref=e133]:
              - generic [ref=e134]:
                - text: Business category
                - textbox "Business category" [required] [ref=e135]
              - generic [ref=e136]:
                - text: Market / country
                - textbox "Market / country" [required] [ref=e137]
              - generic [ref=e138]:
                - text: Target geography
                - textbox "Target geography" [required] [ref=e139]
              - generic [ref=e140]:
                - text: Target languages
                - textbox "Target languages" [required] [ref=e141]
              - generic [ref=e142]:
                - text: Current platforms
                - textbox "Current platforms" [required] [ref=e143]
          - group "03 / The scope What the brief is for. Every answer stays editable." [ref=e144]:
            - generic [ref=e145]:
              - generic [ref=e146]: 03 / The scope
              - generic [ref=e147]: What the brief is for. Every answer stays editable.
            - generic [ref=e148]:
              - generic [ref=e149]:
                - text: Business goal
                - combobox "Business goal" [ref=e150]:
                  - option "Leads" [selected]
                  - option "Sales"
                  - option "Calls"
                  - option "WhatsApp"
                  - option "Bookings"
                  - option "Brand"
              - generic [ref=e151]:
                - text: Monthly media budget · client-paid
                - combobox "Monthly media budget · client-paid" [ref=e152]:
                  - option "To be scoped" [selected]
                  - option "AED under 5,000"
                  - option "AED 5,000–15,000"
                  - option "AED 15,000–50,000"
                  - option "AED 50,000+"
              - generic [ref=e153]:
                - text: Landing page / creative needed?
                - combobox "Landing page / creative needed?" [ref=e154]:
                  - option "Both" [selected]
                  - option "Landing page"
                  - option "Creative assets"
                  - option "Already available"
          - generic [ref=e156]:
            - text: Website
            - textbox [ref=e157]
          - generic [ref=e158]:
            - checkbox "I consent to KNOuX using these details to respond to this inquiry." [required] [ref=e159]
            - text: I consent to KNOuX using these details to respond to this inquiry.
          - button "Review exact request ↗" [ref=e160] [cursor=pointer]
          - status
    - navigation "growth sections" [ref=e161]:
      - generic [ref=e162]:
        - generic [ref=e163]: INDEX
        - link [ref=e164] [cursor=pointer]:
          - /url: ""
          - emphasis [ref=e165]: GR
          - text: Overview
        - link [ref=e166] [cursor=pointer]:
          - /url: /command
          - emphasis [ref=e167]: GR-OPS
          - text: Command Center
        - link [ref=e168] [cursor=pointer]:
          - /url: /growth/google-ads
          - emphasis [ref=e169]: GR-01
          - text: Google Ads
        - link [ref=e170] [cursor=pointer]:
          - /url: /growth/meta-ads
          - emphasis [ref=e171]: GR-02
          - text: Meta Ads
        - link [ref=e172] [cursor=pointer]:
          - /url: /growth/social
          - emphasis [ref=e173]: GR-03
          - text: Social
        - link [ref=e174] [cursor=pointer]:
          - /url: /growth/content
          - emphasis [ref=e175]: GR-04
          - text: Content
        - link [ref=e176] [cursor=pointer]:
          - /url: /growth/seo
          - emphasis [ref=e177]: GR-05
          - text: SEO
    - region "growth process architecture" [ref=e179]:
      - generic [ref=e180]:
        - generic [ref=e181]:
          - generic [ref=e182]: GROWTH / THE CONNECTED WORK
          - heading "A signal becomes a system." [level=2] [ref=e183]
        - paragraph [ref=e184]: The operating sequence, from a business objective to measured improvement. This describes the architecture; campaign metrics appear only in the authenticated Command workspace.
      - list [ref=e185]:
        - listitem [ref=e186]:
          - link "01 Strategy Define the objective and constraints." [ref=e187] [cursor=pointer]:
            - /url: "#flow"
            - generic [ref=e188]: "01"
            - strong [ref=e189]: Strategy
            - paragraph [ref=e190]: Define the objective and constraints.
            - generic [aria-hidden] [ref=e191]: ↗
        - listitem [ref=e192]:
          - link "02 Content Build the editorial substance." [ref=e193] [cursor=pointer]:
            - /url: /growth/content
            - generic [ref=e194]: "02"
            - strong [ref=e195]: Content
            - paragraph [ref=e196]: Build the editorial substance.
            - generic [aria-hidden] [ref=e197]: ↗
        - listitem [ref=e198]:
          - link "03 Creative Shape the message for its medium." [ref=e199] [cursor=pointer]:
            - /url: /creative/campaign-creative
            - generic [ref=e200]: "03"
            - strong [ref=e201]: Creative
            - paragraph [ref=e202]: Shape the message for its medium.
            - generic [aria-hidden] [ref=e203]: ↗
        - listitem [ref=e204]:
          - link "04 Distribution Connect publishing and community." [ref=e205] [cursor=pointer]:
            - /url: /growth/social
            - generic [ref=e206]: "04"
            - strong [ref=e207]: Distribution
            - paragraph [ref=e208]: Connect publishing and community.
            - generic [aria-hidden] [ref=e209]: ↗
        - listitem [ref=e210]:
          - link "05 Campaign Configure the paid acquisition layer." [ref=e211] [cursor=pointer]:
            - /url: /growth/meta-ads
            - generic [ref=e212]: "05"
            - strong [ref=e213]: Campaign
            - paragraph [ref=e214]: Configure the paid acquisition layer.
            - generic [aria-hidden] [ref=e215]: ↗
        - listitem [ref=e216]:
          - link "06 Analytics Inspect attributed, scoped evidence." [ref=e217] [cursor=pointer]:
            - /url: /command/analytics
            - generic [ref=e218]: "06"
            - strong [ref=e219]: Analytics
            - paragraph [ref=e220]: Inspect attributed, scoped evidence.
            - generic [aria-hidden] [ref=e221]: ↗
        - listitem [ref=e222]:
          - link "07 Optimization Use measured results to choose the next action." [ref=e223] [cursor=pointer]:
            - /url: /command/intelligence
            - generic [ref=e224]: "07"
            - strong [ref=e225]: Optimization
            - paragraph [ref=e226]: Use measured results to choose the next action.
            - generic [aria-hidden] [ref=e227]: ↗
    - generic [ref=e228]:
      - generic [ref=e230]:
        - generic [ref=e231]:
          - generic [ref=e232]: CHANNELS
          - heading "Five channels, one method." [level=2] [ref=e233]: Five channels,one method.
        - paragraph [ref=e234]: Each channel is a distinct discipline with its own prerequisites and outputs. The method underneath them is shared.
      - generic [ref=e235]:
        - generic [ref=e236]: BUSINESSOBJECTIVE
        - group "Growth channels" [ref=e239]:
          - button "GR-01 Google Advertising" [pressed] [ref=e240] [cursor=pointer]:
            - generic [ref=e241]: GR-01
            - strong [ref=e242]: Google Advertising
          - button "GR-02 Meta Advertising" [ref=e243] [cursor=pointer]:
            - generic [ref=e244]: GR-02
            - strong [ref=e245]: Meta Advertising
          - button "GR-03 Social Media" [ref=e246] [cursor=pointer]:
            - generic [ref=e247]: GR-03
            - strong [ref=e248]: Social Media
          - button "GR-04 Content Systems" [ref=e249] [cursor=pointer]:
            - generic [ref=e250]: GR-04
            - strong [ref=e251]: Content Systems
          - button "GR-05 SEO & Discoverability" [ref=e252] [cursor=pointer]:
            - generic [ref=e253]: GR-05
            - strong [ref=e254]: SEO & Discoverability
        - generic [ref=e255]:
          - generic [ref=e256]: ACTIVE SIGNAL / 01
          - heading "Google Advertising" [level=3] [ref=e257]
          - paragraph [ref=e258]: Search and shopping campaigns structured around commercial intent, with the negative list treated as a first-class part of the build rather than a cleanup task. Performance Max is used only where the asset structure genuinely supports it.
          - generic [ref=e259]:
            - generic [ref=e260]:
              - term [ref=e261]: INPUT
              - definition [ref=e262]: A website that can receive and record the traffic
            - generic [ref=e263]:
              - term [ref=e264]: OUTPUT
              - definition [ref=e265]: Account and campaign structure
          - link "OPEN CHANNEL" [ref=e266] [cursor=pointer]:
            - /url: /growth/google-ads
            - text: OPEN CHANNEL
            - generic [aria-hidden] [ref=e267]: ↗
    - generic [ref=e268]:
      - generic [ref=e270]:
        - generic [ref=e271]:
          - generic [ref=e272]: ENTRY
          - heading "Three questions before anything else." [level=2] [ref=e273]: Three questionsbefore anything else.
        - paragraph [ref=e274]: Answering these narrows the work to real service modules. It does not produce a quote, a plan or a projection.
      - generic [ref=e276]:
        - generic [aria-hidden] [ref=e277]:
          - generic [ref=e278]:
            - generic [ref=e279]: 01 · SOURCE
            - strong [ref=e280]: —
          - generic [ref=e281]:
            - generic [ref=e282]: 02 · SUCCESS
            - strong [ref=e283]: —
          - generic [ref=e284]:
            - generic [ref=e285]: 03 · REACH
            - strong [ref=e286]: —
          - generic [ref=e287]:
            - generic [ref=e288]: OUT · SCOPE
            - strong [ref=e289]: —
        - generic [ref=e290]:
          - group "01 What do you want to grow?" [ref=e291]:
            - generic [ref=e292]:
              - generic [ref=e293]: "01"
              - text: What do you want to grow?
            - paragraph [ref=e294]: Start from what exists.
            - group "What do you want to grow?" [ref=e295]:
              - button "Brand A name or offer that has to become recognisable in a specific market." [ref=e296] [cursor=pointer]:
                - generic [ref=e298]: Brand
                - generic [ref=e299]: A name or offer that has to become recognisable in a specific market.
              - button "Website A site that needs qualified attention rather than raw volume." [ref=e300] [cursor=pointer]:
                - generic [ref=e302]: Website
                - generic [ref=e303]: A site that needs qualified attention rather than raw volume.
              - button "Store A catalogue that needs demand pointed at it and the purchase path measured." [ref=e304] [cursor=pointer]:
                - generic [ref=e306]: Store
                - generic [ref=e307]: A catalogue that needs demand pointed at it and the purchase path measured.
              - button "Application A product where the goal is installs or signups rather than page views." [ref=e308] [cursor=pointer]:
                - generic [ref=e310]: Application
                - generic [ref=e311]: A product where the goal is installs or signups rather than page views.
              - button "Local Business A business whose customers are physically nearby." [ref=e312] [cursor=pointer]:
                - generic [ref=e314]: Local Business
                - generic [ref=e315]: A business whose customers are physically nearby.
              - button "New Product A launch that needs an audience before it has a sales history." [ref=e316] [cursor=pointer]:
                - generic [ref=e318]: New Product
                - generic [ref=e319]: A launch that needs an audience before it has a sales history.
          - group "02 What is your objective?" [ref=e320]:
            - generic [ref=e321]:
              - generic [ref=e322]: "02"
              - text: What is your objective?
            - paragraph [ref=e323]: "Patch 01 first: a target opens this panel."
            - group "What is your objective?" [ref=e324]:
              - button "Sales Completed purchases." [disabled] [ref=e325]:
                - generic [ref=e327]: Sales
                - generic [ref=e328]: Completed purchases.
              - button "Leads Qualified enquiries, with a definition agreed before campaigns start." [disabled] [ref=e329]:
                - generic [ref=e331]: Leads
                - generic [ref=e332]: Qualified enquiries, with a definition agreed before campaigns start.
              - button "Messages Inbound conversations that need a response." [disabled] [ref=e333]:
                - generic [ref=e335]: Messages
                - generic [ref=e336]: Inbound conversations that need a response.
              - button "Traffic Qualified visits to something that matters." [disabled] [ref=e337]:
                - generic [ref=e339]: Traffic
                - generic [ref=e340]: Qualified visits to something that matters.
              - button "Awareness Reach and recall in a defined audience." [disabled] [ref=e341]:
                - generic [ref=e343]: Awareness
                - generic [ref=e344]: Reach and recall in a defined audience.
              - button "App Installs Product adoption on a specific platform." [disabled] [ref=e345]:
                - generic [ref=e347]: App Installs
                - generic [ref=e348]: Product adoption on a specific platform.
          - group "03 Where should we reach people?" [ref=e349]:
            - generic [ref=e350]:
              - generic [ref=e351]: "03"
              - text: Where should we reach people?
            - paragraph [ref=e352]: "Patch 02 first: an objective opens this panel."
            - group "Where should we reach people?" [ref=e353]:
              - button "Google Search Paid search and shopping, plus organic search work." [disabled] [ref=e354]:
                - generic [ref=e356]: Google Search
                - generic [ref=e357]: Paid search and shopping, plus organic search work.
              - button "YouTube Handled as a destination for video assets produced for social and campaign work." [disabled] [ref=e358]:
                - generic [ref=e360]: YouTube
                - generic [ref=e361]: Handled as a destination for video assets produced for social and campaign work.
              - button "Instagram Organic short-form production and paid placement through Meta." [disabled] [ref=e362]:
                - generic [ref=e364]: Instagram
                - generic [ref=e365]: Organic short-form production and paid placement through Meta.
              - button "Facebook Paid placement through Meta, including retargeting audiences." [disabled] [ref=e366]:
                - generic [ref=e368]: Facebook
                - generic [ref=e369]: Paid placement through Meta, including retargeting audiences.
              - button "TikTok Short-form production for organic distribution." [disabled] [ref=e370]:
                - generic [ref=e372]: TikTok
                - generic [ref=e373]: Short-form production for organic distribution.
              - button "Organic Search Technical and content work rather than paid placement." [disabled] [ref=e374]:
                - generic [ref=e376]: Organic Search
                - generic [ref=e377]: Technical and content work rather than paid placement.
          - region "Modules in scope" [ref=e378]:
            - generic [ref=e379]: OUT · MODULES IN SCOPE
            - paragraph [ref=e380]: Patch a socket on the left. The modules those answers resolve to appear here, drawn from the same registry the channel pages use.
            - paragraph [ref=e381]:
              - generic [ref=e382]: Step 1 of 3
              - generic [ref=e383]: No cost, forecast or result is produced from these answers
    - generic [ref=e385]:
      - generic [ref=e386]:
        - generic [ref=e387]: CAMPAIGN BUDGET
        - heading "A figure changes the conversation, not the promise." [level=3] [ref=e388]
        - paragraph [ref=e389]: Entering an intended budget tells KNOuX how much scope a project has to work with. It is used to understand what can be configured properly and to carry the figure into the enquiry. It is not used to produce a forecast, a benchmark, a cost-per-result estimate or a return projection, and no such projection appears anywhere on this site.
        - generic [ref=e390]:
          - generic [ref=e391] [cursor=pointer]:
            - radio "Media / ad spend" [checked] [ref=e392]
            - text: Media / ad spend
          - generic [ref=e393] [cursor=pointer]:
            - radio "Project build cost" [ref=e394]
            - text: Project build cost
      - generic [ref=e395]:
        - generic [ref=e396]:
          - generic [ref=e397]: SCOPE FADER
          - combobox "Budget currency" [ref=e398]:
            - option "AED" [selected]
            - option "USD"
            - option "SAR"
            - option "EGP"
        - generic [ref=e399]:
          - generic [ref=e413]:
            - slider "Intended budget amount" [ref=e414] [cursor=pointer]: "0"
            - generic [aria-hidden] [ref=e415]:
              - generic [ref=e416]: "0"
              - generic [ref=e417]: 5k
              - generic [ref=e418]: 15k
              - generic [ref=e419]: 50k
              - generic [ref=e420]: 100k
          - status [ref=e421]: —
        - generic [ref=e422]:
          - paragraph [ref=e423]: "Move the fader to see the scope band it implies. A figure is optional: an enquiry without one is still a valid starting point."
          - list [ref=e424]:
            - listitem [ref=e425]:
              - generic [ref=e426]: Under 5,000
              - generic [ref=e427]: Usually enough to establish a focused single channel with correct measurement.
            - listitem [ref=e428]:
              - generic [ref=e429]: 5,000 to 15,000
              - generic [ref=e430]: Allows a second channel and a creative production line alongside measurement.
            - listitem [ref=e431]:
              - generic [ref=e432]: 15,000 to 50,000
              - generic [ref=e433]: Suits multi-channel work where creative and audience testing are the constraint rather than budget.
            - listitem [ref=e434]:
              - generic [ref=e435]: Over 50,000
              - generic [ref=e436]: Indicates a scope where strategy, tracking and production are all required before spend is committed.
    - generic [ref=e437]:
      - generic [ref=e438]:
        - generic [ref=e439]:
          - generic [ref=e440]: SERVICE MODULES
          - heading "What is actually offered." [level=2] [ref=e441]: What isactually offered.
        - paragraph [ref=e442]: Every module KNOuX intends to deliver, described by the work involved. Anything not on this list is not offered.
      - group [ref=e443]:
        - generic "VIEW SERVICE MODULE REGISTRY +" [ref=e444] [cursor=pointer]
    - generic [ref=e445]:
      - complementary [ref=e446]:
        - generic [ref=e447]:
          - generic [ref=e448]: ACROSS DIVISIONS
          - heading "Need a landing experience to send the traffic to?" [level=2] [ref=e449]
          - paragraph [ref=e450]: A campaign that lands on a generic page wastes the work that produced it. KNOuX Web builds the destination and KNOuX Creative produces the assets it needs.
        - link "KNOuX Web" [ref=e451] [cursor=pointer]:
          - /url: /web
          - text: KNOuX Web
          - generic [aria-hidden] [ref=e452]: ↗
      - generic [ref=e454]:
        - generic [ref=e455]:
          - generic [ref=e456]: Next division
          - link "Creative" [ref=e457] [cursor=pointer]:
            - /url: /creative
        - generic [aria-hidden] [ref=e458]: ↗
  - contentinfo [ref=e459]:
    - generic [ref=e460]:
      - paragraph [ref=e461]: The work continues
      - link [ref=e462] [cursor=pointer]:
        - /url: /contact
        - text: Let's make
        - emphasis [ref=e463]: what comes next.
        - generic [aria-hidden] [ref=e464]: ↗
    - navigation "The Thread — eight wings" [ref=e466]:
      - generic [ref=e467]:
        - generic [ref=e468]: THE THREAD / FLOOR PLAN
        - generic [ref=e469]: 08 WINGS
      - generic [ref=e470]:
        - link "01 Software" [ref=e471] [cursor=pointer]:
          - /url: /products
          - generic [ref=e473]: "01"
          - generic [ref=e474]: Software
        - link "02 WordPress" [ref=e475] [cursor=pointer]:
          - /url: /wordpress
          - generic [ref=e477]: "02"
          - generic [ref=e478]: WordPress
        - link "03 Web" [ref=e479] [cursor=pointer]:
          - /url: /web
          - generic [ref=e481]: "03"
          - generic [ref=e482]: Web
        - link "04 Growth" [ref=e483] [cursor=pointer]:
          - /url: ""
          - generic [ref=e485]: "04"
          - generic [ref=e486]: Growth
        - link "05 Creative" [ref=e487] [cursor=pointer]:
          - /url: /creative
          - generic [ref=e489]: "05"
          - generic [ref=e490]: Creative
        - link "06 Solutions" [ref=e491] [cursor=pointer]:
          - /url: /solutions
          - generic [ref=e493]: "06"
          - generic [ref=e494]: Solutions
        - link "07 Labs" [ref=e495] [cursor=pointer]:
          - /url: /labs
          - generic [ref=e497]: "07"
          - generic [ref=e498]: Labs
        - link "08 Institution" [ref=e499] [cursor=pointer]:
          - /url: /about
          - generic [ref=e501]: "08"
          - generic [ref=e502]: Institution
    - generic [ref=e503]:
      - generic [ref=e504]:
        - generic [ref=e505]: Divisions
        - list [ref=e506]:
          - listitem [ref=e507]:
            - link "01 Software" [ref=e508] [cursor=pointer]:
              - /url: /products
              - generic [ref=e509]: "01"
              - text: Software
          - listitem [ref=e510]:
            - link "02 WordPress" [ref=e511] [cursor=pointer]:
              - /url: /wordpress
              - generic [ref=e512]: "02"
              - text: WordPress
          - listitem [ref=e513]:
            - link "03 Web" [ref=e514] [cursor=pointer]:
              - /url: /web
              - generic [ref=e515]: "03"
              - text: Web
          - listitem [ref=e516]:
            - link "04 Growth" [ref=e517] [cursor=pointer]:
              - /url: ""
              - generic [ref=e518]: "04"
              - text: Growth
          - listitem [ref=e519]:
            - link "05 Creative" [ref=e520] [cursor=pointer]:
              - /url: /creative
              - generic [ref=e521]: "05"
              - text: Creative
          - listitem [ref=e522]:
            - link "06 Solutions" [ref=e523] [cursor=pointer]:
              - /url: /solutions
              - generic [ref=e524]: "06"
              - text: Solutions
          - listitem [ref=e525]:
            - link "07 Labs" [ref=e526] [cursor=pointer]:
              - /url: /labs
              - generic [ref=e527]: "07"
              - text: Labs
          - listitem [ref=e528]:
            - link "08 Institution" [ref=e529] [cursor=pointer]:
              - /url: /about
              - generic [ref=e530]: "08"
              - text: Institution
      - generic [ref=e531]:
        - generic [ref=e532]: Growth channels
        - list [ref=e533]:
          - listitem [ref=e534]:
            - link "Google Advertising" [ref=e535] [cursor=pointer]:
              - /url: /growth/google-ads
          - listitem [ref=e536]:
            - link "Meta Advertising" [ref=e537] [cursor=pointer]:
              - /url: /growth/meta-ads
          - listitem [ref=e538]:
            - link "Social Media" [ref=e539] [cursor=pointer]:
              - /url: /growth/social
          - listitem [ref=e540]:
            - link "Content Systems" [ref=e541] [cursor=pointer]:
              - /url: /growth/content
          - listitem [ref=e542]:
            - link "SEO & Discoverability" [ref=e543] [cursor=pointer]:
              - /url: /growth/seo
          - listitem [ref=e544]:
            - link "Growth overview" [ref=e545] [cursor=pointer]:
              - /url: ""
      - generic [ref=e546]:
        - generic [ref=e547]: WordPress
        - list [ref=e548]:
          - listitem [ref=e549]:
            - link "Ecosystem overview" [ref=e550] [cursor=pointer]:
              - /url: /wordpress
          - listitem [ref=e551]:
            - link "Themes" [ref=e552] [cursor=pointer]:
              - /url: /wordpress/themes
          - listitem [ref=e553]:
            - link "Plugins" [ref=e554] [cursor=pointer]:
              - /url: /wordpress/plugins
          - listitem [ref=e555]:
            - link "Blocks" [ref=e556] [cursor=pointer]:
              - /url: /wordpress/blocks
          - listitem [ref=e557]:
            - link "Starter Sites" [ref=e558] [cursor=pointer]:
              - /url: /wordpress/starter-sites
          - listitem [ref=e559]:
            - link "Solutions" [ref=e560] [cursor=pointer]:
              - /url: /wordpress/solutions
      - generic [ref=e561]:
        - generic [ref=e562]: Institution
        - list [ref=e563]:
          - listitem [ref=e564]:
            - link "Labs" [ref=e565] [cursor=pointer]:
              - /url: /labs
          - listitem [ref=e566]:
            - link "Work" [ref=e567] [cursor=pointer]:
              - /url: /work
          - listitem [ref=e568]:
            - link "Engineering" [ref=e569] [cursor=pointer]:
              - /url: /engineering
          - listitem [ref=e570]:
            - link "About" [ref=e571] [cursor=pointer]:
              - /url: /about
          - listitem [ref=e572]:
            - link "Contact" [ref=e573] [cursor=pointer]:
              - /url: /contact
    - generic [ref=e574]:
      - link "KNOuX®" [ref=e575] [cursor=pointer]:
        - /url: /
      - navigation "Footer navigation" [ref=e576]:
        - link "Signal" [ref=e577] [cursor=pointer]:
          - /url: /signal
        - link "Software" [ref=e578] [cursor=pointer]:
          - /url: /products
        - link "WordPress" [ref=e579] [cursor=pointer]:
          - /url: /wordpress
        - link "Web" [ref=e580] [cursor=pointer]:
          - /url: /web
        - link "Growth" [ref=e581] [cursor=pointer]:
          - /url: ""
        - link "Creative" [ref=e582] [cursor=pointer]:
          - /url: /creative
        - link "Solutions" [ref=e583] [cursor=pointer]:
          - /url: /solutions
        - link "Build" [ref=e584] [cursor=pointer]:
          - /url: /build
      - generic [ref=e585]: Engineering digital systems
  - generic:
    - button "Open the document hub" [ref=e586] [cursor=pointer]
    - generic [aria-hidden]: Documents
  - button "Open Sentinel guide" [ref=e591] [cursor=pointer]
  - alert [ref=e717]
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * Switch the site language through whichever language picker is actually on
  5   |  * screen. On command surfaces the site header is hidden below 900px and the
  6   |  * command bar's own picker is the visible authority; elsewhere it is the
  7   |  * header's picker. See growth-studio.spec.ts for the same helper.
  8   |  */
  9   | async function chooseLanguage(page: import('@playwright/test').Page, value: 'en' | 'ar' | 'ur') {
  10  |   const candidates = [
  11  |     page.getByRole('dialog', { name: 'WordPress Studio' }).getByRole('combobox', { name: /Language/ }),
  12  |     page.locator('.site-header select'),
  13  |     page.locator('header[class*="commandBar"] select'),
  14  |   ];
  15  |   for (const candidate of candidates) {
  16  |     if ((await candidate.count()) > 0 && (await candidate.first().isVisible())) {
  17  |       await candidate.first().selectOption(value);
  18  |       return;
  19  |     }
  20  |   }
  21  |   throw new Error('no visible site language picker on this surface');
  22  | }
  23  | 
  24  | 
  25  | test('Growth uses the full content track and preserves progressive keyboard choices', async ({ page }) => {
  26  |   await page.goto('/growth');
  27  |   const fields = page.locator('.goal-fieldset');
> 28  |   await expect(fields).toHaveCount(3);
      |                        ^ Error: expect(locator).toHaveCount(expected) failed
  29  |   const first = fields.first().getByRole('button').first();
  30  |   await first.focus();
  31  |   await first.press('Enter');
  32  |   await expect(first).toHaveAttribute('aria-pressed', 'true');
  33  |   await expect(fields.nth(1).getByRole('button').first()).toBeEnabled();
  34  |   await fields.nth(1).getByRole('button').first().click();
  35  |   await expect(fields.nth(2).getByRole('button').first()).toBeEnabled();
  36  |   const width = page.viewportSize()!.width;
  37  |   const grid = await fields.first().locator('.option-grid').boundingBox();
  38  |   expect(grid!.width).toBeGreaterThan(width > 1000 ? width * .6 : width * .7);
  39  |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  40  |   await expect(page.locator('.store-starfield')).toHaveCount(1);
  41  | });
  42  | 
  43  | test('Signal is a primary destination and translates the usable search surface', async ({ page }) => {
  44  |   await page.goto('/signal');
  45  |   if (page.viewportSize()!.width <= 1100) await page.getByRole('button', { name: 'Open navigation' }).click();
  46  |   await expect(page.getByRole('navigation', { name: page.viewportSize()!.width <= 1100 ? 'Site navigation' : 'Divisions', exact: true }).getByRole('link', { name: /Signal/i })).toBeVisible();
  47  |   if (page.viewportSize()!.width <= 1100) await page.getByRole('button', { name: 'Close navigation' }).click();
  48  |   /**
  49  |    * One language authority governs the site: the header picker. The per-route
  50  |    * controls PR #46 shipped (`Switch to Arabic` on the Signal hero, `Switch
  51  |    * studio to Arabic` on the WordPress studio, a bare `العربية` button on the
  52  |    * Growth hero) were removed by the post-merge recovery because they could
  53  |    * disagree with the site-wide system. Switching through the header and
  54  |    * asserting document-level direction measures the unified behaviour.
  55  |    */
  56  |   await chooseLanguage(page, 'ar');
  57  |   await expect(page.getByRole('textbox', { name: 'رقم الهاتف' })).toHaveAttribute('placeholder', 'ابحث عن رقم هاتف');
  58  |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  59  |   await chooseLanguage(page, 'en');
  60  |   await expect(page.getByRole('textbox', { name: 'Phone number' })).toBeVisible();
  61  |   await expect(page.locator('.store-starfield')).toHaveCount(1);
  62  | });
  63  | 
  64  | test('WordPress studio changes official selection, sizes the screenshot and carries the request', async ({ page }) => {
  65  |   await page.goto('/wordpress');
  66  |   await page.locator('[data-enter-studio]').click();
  67  |   const studio = page.getByRole('dialog', { name: 'WordPress Studio' });
  68  |   // The cockpit themes panel is expanded on desktop; on tablet/mobile it
  69  |   // collapses into the mobile dock's "Themes" entry, which opens the theme
  70  |   // sheet. The old test targeted a "Themes" dialog and a combobox that the
  71  |   // current cockpit no longer renders; the sheet is named "Choose a theme"
  72  |   // and lists theme buttons instead.
  73  |   // The Studio is dynamically imported, so its panels and the mobile dock do
  74  |   // not exist at the instant the entry control settles. Wait for the Themes
  75  |   // surface before deciding whether this is the wide catalogue or the mobile
  76  |   // sheet; zero immediately after the click is not evidence of an outage.
  77  |   const themesPanel = studio.getByRole('complementary', { name: 'Themes' });
  78  |   let choices = themesPanel.locator('button[data-cockpit-theme]');
  79  |   const themesDock = studio.getByRole('button', { name: /^Themes/ });
  80  |   // The visible Themes control depends on viewport: the wide panel renders its
  81  |   // choices, while tablet/mobile render only the dock entry because the panel
  82  |   // itself is hidden. Do not require the hidden panel.
  83  |   await expect.poll(async () => (
  84  |     (await choices.first().isVisible().catch(() => false))
  85  |     || (await themesDock.first().isVisible().catch(() => false))
  86  |   ), { timeout: 20_000 }).toBe(true);
  87  | 
  88  |   if (!(await choices.first().isVisible().catch(() => false))) {
  89  |     if (await themesDock.first().isVisible().catch(() => false)) {
  90  |       await themesDock.first().click();
  91  |       const themesSheet = page.getByRole('dialog', { name: 'Choose a theme' });
  92  |       await expect(themesSheet).toBeVisible();
  93  |       choices = themesSheet.locator('button[data-cockpit-theme]');
  94  |       const sheetStatus = themesSheet.getByRole('status').filter({
  95  |         hasText: /unavailable|could not be reached|No matching entries/i,
  96  |       });
  97  |       await expect.poll(async () => (await choices.count()) + (await sheetStatus.count()), {
  98  |         timeout: 20_000,
  99  |       }).toBeGreaterThan(0);
  100 |       if ((await choices.count()) === 0) {
  101 |         await expect(sheetStatus.first()).toBeVisible();
  102 |         await expect(studio.getByRole('link', { name: 'Compose a site request' })).toBeVisible();
  103 |         return;
  104 |       }
  105 |     } else {
  106 |       // A live upstream failure is a legitimate state, not a fixture
  107 |       // substitute. The expanded panel reports it in its own status.
  108 |       await expect(themesPanel).toBeVisible();
  109 |       const panelStatus = themesPanel.getByRole('status').filter({
  110 |         hasText: /unavailable|could not be reached|No matching entries/i,
  111 |       });
  112 |       await expect(panelStatus.first()).toBeVisible();
  113 |       await expect(studio.getByRole('link', { name: 'Compose a site request' })).toBeVisible();
  114 |       return;
  115 |     }
  116 |   }
  117 |   const first = choices.first();
  118 |   const name = await first.locator('strong').textContent();
  119 |   await first.click();
  120 |   const request = studio.getByRole('link', { name: 'Compose a site request' });
  121 |   expect(new URLSearchParams((await request.getAttribute('href'))!.split('?')[1]).get('items')).toContain(name!);
  122 |   await studio.getByRole('button', { name: 'Studio journeys' }).click();
  123 |   await page.getByRole('dialog', { name: 'Studio journeys' }).getByRole('button', { name: 'Live Responsive Canvas' }).click();
  124 |   const mobile = studio.getByRole('switch', { name: 'Mobile', exact: true });
  125 |   const frame = studio.locator('[data-device=mobile]');
  126 |   await expect(mobile).toBeChecked();
  127 |   await expect(frame).toBeVisible();
  128 |   await mobile.click();
```