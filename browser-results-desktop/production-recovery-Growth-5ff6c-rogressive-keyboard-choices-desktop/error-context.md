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
    31 × locator resolved to 0 elements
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
    - navigation "Divisions" [ref=e8]:
      - link "Signal" [ref=e9] [cursor=pointer]:
        - /url: /signal
      - link "Software" [ref=e10] [cursor=pointer]:
        - /url: /products
      - link "WordPress" [ref=e11] [cursor=pointer]:
        - /url: /wordpress
      - link "Web" [ref=e12] [cursor=pointer]:
        - /url: /web
      - link "Growth" [ref=e13] [cursor=pointer]:
        - /url: ""
      - link "Creative" [ref=e14] [cursor=pointer]:
        - /url: /creative
      - link "Solutions" [ref=e15] [cursor=pointer]:
        - /url: /solutions
      - link "Build" [ref=e16] [cursor=pointer]:
        - /url: /build
    - generic [ref=e17]:
      - button "Activate the KNOuX awakening — KAWAKEN" [ref=e18] [cursor=pointer]:
        - generic [aria-hidden] [ref=e19]: K
        - generic [aria-hidden] [ref=e20]: AWAKEN
      - generic [ref=e21]:
        - generic [ref=e22]: Language
        - combobox "Language" [ref=e23] [cursor=pointer]:
          - option "English" [selected]
          - option "العربية"
          - option "اردو"
      - button "Replay film" [ref=e24] [cursor=pointer]:
        - generic [aria-hidden] [ref=e25]: ↻
        - generic [aria-hidden] [ref=e26]: Replay film
      - link "ACCESS" [ref=e27] [cursor=pointer]:
        - /url: /account
      - button "SEARCH ⌘K Open search" [ref=e28] [cursor=pointer]:
        - generic [ref=e29]: SEARCH
        - generic [ref=e30]: ⌘K
        - generic [ref=e31]: Open search
  - main [ref=e32]:
    - region "Growth OS introduction" [ref=e33]:
      - generic [ref=e34]:
        - generic [ref=e35]:
          - generic [ref=e36]: 04 / KNOuX GROWTH OS
          - heading [level=1] [ref=e37]:
            - text: Turn attention into
            - emphasis [ref=e38]: a clear next move.
          - paragraph [ref=e39]: Strategy, creative and campaigns. One managed workflow, built around your business and reviewed with you before any advertising spend.
          - generic [ref=e40]:
            - link "Start a growth brief ↗" [ref=e41] [cursor=pointer]:
              - /url: "#growth-brief"
            - link "Explore the studio" [ref=e42] [cursor=pointer]:
              - /url: /command/creative
          - paragraph [ref=e43]: KNOuX service fees and client-paid media spend are scoped separately. No guaranteed returns.
          - generic "Service operating map" [ref=e44]:
            - generic [ref=e45]:
              - text: 01 / Brief
              - generic [ref=e46]: Managed service
            - generic [ref=e47]:
              - text: 02 / Create
              - generic [ref=e48]: Managed service
            - generic [ref=e49]:
              - text: 03 / Review
              - generic [ref=e50]: Human approval
            - generic [ref=e51]:
              - text: 04 / Measure
              - generic [ref=e52]: Verified sources
        - generic [ref=e53]:
          - heading "INTERACTIVE DEMO / READ-ONLY PRODUCT GLIMPSE" [level=2] [ref=e54]
          - group "Public preview placement" [ref=e55]:
            - button "Instagram Feed" [pressed] [ref=e56] [cursor=pointer]
            - button "Instagram Story / Reel" [ref=e57] [cursor=pointer]
            - button "Facebook Feed" [ref=e58] [cursor=pointer]
            - button "TikTok" [ref=e59] [cursor=pointer]
            - button "YouTube" [ref=e60] [cursor=pointer]
            - button "Google Search" [ref=e61] [cursor=pointer]
            - button "Google Display" [ref=e62] [cursor=pointer]
            - button "WhatsApp Business" [ref=e63] [cursor=pointer]
          - article "Instagram Feed design preview" [ref=e65]:
            - generic [ref=e66]:
              - generic [ref=e67]: S
              - generic [ref=e68]:
                - strong [ref=e69]: SwimFit Academy
                - generic [ref=e70]: DESIGN PREVIEW · NOT PUBLISHED
              - generic [aria-hidden] [ref=e71]: ···
            - paragraph [ref=e72]: Demo copy. Two trial sessions at Khalifa City. We do not promise a level. We start where your child actually is.
            - generic [ref=e73]:
              - generic [ref=e76]: EMPTY ASSET SLOT
              - generic [ref=e77]: No approved media selected
            - generic [ref=e78]:
              - generic [ref=e79]: example.invalid
              - heading "Autumn junior intake is open" [level=3] [ref=e80]
              - generic [ref=e81]: Send a message
          - paragraph [ref=e82]: Demonstration client data. Local layout approximation, not a published ad or a connected platform. No performance claims.
      - navigation "Growth workspaces" [ref=e83]:
        - link "Clients & brands Client profiles and brand rules" [ref=e84] [cursor=pointer]:
          - /url: /command/clients
          - strong [ref=e85]: Clients & brands
          - generic [ref=e86]: Client profiles and brand rules
        - link "Campaign production Drafts, previews and approvals" [ref=e87] [cursor=pointer]:
          - /url: /command/campaigns
          - strong [ref=e88]: Campaign production
          - generic [ref=e89]: Drafts, previews and approvals
        - link "Platform connections Account and connector status" [ref=e90] [cursor=pointer]:
          - /url: /command/connections
          - strong [ref=e91]: Platform connections
          - generic [ref=e92]: Account and connector status
      - generic [ref=e93]:
        - heading "The work behind the growth." [level=2] [ref=e94]
        - article [ref=e95]:
          - heading "A measurable plan" [level=3] [ref=e96]
          - paragraph [ref=e97]: Define audience, channels, conversion actions and the scope of delivery.
        - article [ref=e98]:
          - heading "Creative that stays connected" [level=3] [ref=e99]
          - paragraph [ref=e100]: Review copy and placement together, with brand rules beside the work.
        - article [ref=e101]:
          - heading "Decisions with evidence" [level=3] [ref=e102]
          - paragraph [ref=e103]: Approve a defined plan. Report verified sources and keep missing metrics visible.
      - region "Growth qualification brief" [ref=e104]:
        - generic [ref=e105]:
          - generic [ref=e106]: START WITH YOUR BUSINESS
          - heading "A useful brief. A real conversation." [level=2] [ref=e107]
          - paragraph [ref=e108]: Tell us what you need. Review the exact request before sending. This is an inquiry, not a quote or an advertising purchase.
          - generic [ref=e109]: Your details are used only to respond to this inquiry.
          - complementary "Request summary" [ref=e110]:
            - generic [ref=e111]:
              - generic [ref=e112]: Request summary
              - generic [ref=e113]: 0 / 8
            - generic [ref=e114]:
              - generic [ref=e115]:
                - term [ref=e116]: Your name
                - definition [ref=e117]: —
              - generic [ref=e118]:
                - term [ref=e119]: Business name
                - definition [ref=e120]: —
              - generic [ref=e121]:
                - term [ref=e122]: Market / country
                - definition [ref=e123]: —
              - generic [ref=e124]:
                - term [ref=e125]: Target geography
                - definition [ref=e126]: —
              - generic [ref=e127]:
                - term [ref=e128]: Current platforms
                - definition [ref=e129]: —
              - generic [ref=e130]:
                - term [ref=e131]: Monthly media budget · client-paid
                - definition [ref=e132]: —
        - generic [ref=e133]:
          - group "01 / The business Who is asking, and where answers should go." [ref=e134]:
            - generic [ref=e135]:
              - generic [ref=e136]: 01 / The business
              - generic [ref=e137]: Who is asking, and where answers should go.
            - generic [ref=e138]:
              - generic [ref=e139]:
                - text: Your name
                - textbox "Your name" [required] [ref=e140]
              - generic [ref=e141]:
                - text: Email
                - textbox "Email" [required] [ref=e142]
              - generic [ref=e143]:
                - text: Business name
                - textbox "Business name" [required] [ref=e144]
          - group "02 / The market Where the customers are and what they already use." [ref=e145]:
            - generic [ref=e146]:
              - generic [ref=e147]: 02 / The market
              - generic [ref=e148]: Where the customers are and what they already use.
            - generic [ref=e149]:
              - generic [ref=e150]:
                - text: Business category
                - textbox "Business category" [required] [ref=e151]
              - generic [ref=e152]:
                - text: Market / country
                - textbox "Market / country" [required] [ref=e153]
              - generic [ref=e154]:
                - text: Target geography
                - textbox "Target geography" [required] [ref=e155]
              - generic [ref=e156]:
                - text: Target languages
                - textbox "Target languages" [required] [ref=e157]
              - generic [ref=e158]:
                - text: Current platforms
                - textbox "Current platforms" [required] [ref=e159]
          - group "03 / The scope What the brief is for. Every answer stays editable." [ref=e160]:
            - generic [ref=e161]:
              - generic [ref=e162]: 03 / The scope
              - generic [ref=e163]: What the brief is for. Every answer stays editable.
            - generic [ref=e164]:
              - generic [ref=e165]:
                - text: Business goal
                - combobox "Business goal" [ref=e166]:
                  - option "Leads" [selected]
                  - option "Sales"
                  - option "Calls"
                  - option "WhatsApp"
                  - option "Bookings"
                  - option "Brand"
              - generic [ref=e167]:
                - text: Monthly media budget · client-paid
                - combobox "Monthly media budget · client-paid" [ref=e168]:
                  - option "To be scoped" [selected]
                  - option "AED under 5,000"
                  - option "AED 5,000–15,000"
                  - option "AED 15,000–50,000"
                  - option "AED 50,000+"
              - generic [ref=e169]:
                - text: Landing page / creative needed?
                - combobox "Landing page / creative needed?" [ref=e170]:
                  - option "Both" [selected]
                  - option "Landing page"
                  - option "Creative assets"
                  - option "Already available"
          - generic [ref=e172]:
            - text: Website
            - textbox [ref=e173]
          - generic [ref=e174]:
            - checkbox "I consent to KNOuX using these details to respond to this inquiry." [required] [ref=e175]
            - text: I consent to KNOuX using these details to respond to this inquiry.
          - button "Review exact request ↗" [ref=e176] [cursor=pointer]
          - status
    - navigation "growth sections" [ref=e177]:
      - generic [ref=e178]:
        - generic [ref=e179]: INDEX
        - link [ref=e180] [cursor=pointer]:
          - /url: ""
          - emphasis [ref=e181]: GR
          - text: Overview
        - link [ref=e182] [cursor=pointer]:
          - /url: /command
          - emphasis [ref=e183]: GR-OPS
          - text: Command Center
        - link [ref=e184] [cursor=pointer]:
          - /url: /growth/google-ads
          - emphasis [ref=e185]: GR-01
          - text: Google Ads
        - link [ref=e186] [cursor=pointer]:
          - /url: /growth/meta-ads
          - emphasis [ref=e187]: GR-02
          - text: Meta Ads
        - link [ref=e188] [cursor=pointer]:
          - /url: /growth/social
          - emphasis [ref=e189]: GR-03
          - text: Social
        - link [ref=e190] [cursor=pointer]:
          - /url: /growth/content
          - emphasis [ref=e191]: GR-04
          - text: Content
        - link [ref=e192] [cursor=pointer]:
          - /url: /growth/seo
          - emphasis [ref=e193]: GR-05
          - text: SEO
    - region "growth process architecture" [ref=e195]:
      - generic [ref=e196]:
        - generic [ref=e197]:
          - generic [ref=e198]: GROWTH / THE CONNECTED WORK
          - heading "A signal becomes a system." [level=2] [ref=e199]
        - paragraph [ref=e200]: The operating sequence, from a business objective to measured improvement. This describes the architecture; campaign metrics appear only in the authenticated Command workspace.
      - list [ref=e201]:
        - listitem [ref=e202]:
          - link "01 Strategy Define the objective and constraints." [ref=e203] [cursor=pointer]:
            - /url: "#flow"
            - generic [ref=e204]: "01"
            - strong [ref=e205]: Strategy
            - paragraph [ref=e206]: Define the objective and constraints.
            - generic [aria-hidden] [ref=e207]: ↗
        - listitem [ref=e208]:
          - link "02 Content Build the editorial substance." [ref=e209] [cursor=pointer]:
            - /url: /growth/content
            - generic [ref=e210]: "02"
            - strong [ref=e211]: Content
            - paragraph [ref=e212]: Build the editorial substance.
            - generic [aria-hidden] [ref=e213]: ↗
        - listitem [ref=e214]:
          - link "03 Creative Shape the message for its medium." [ref=e215] [cursor=pointer]:
            - /url: /creative/campaign-creative
            - generic [ref=e216]: "03"
            - strong [ref=e217]: Creative
            - paragraph [ref=e218]: Shape the message for its medium.
            - generic [aria-hidden] [ref=e219]: ↗
        - listitem [ref=e220]:
          - link "04 Distribution Connect publishing and community." [ref=e221] [cursor=pointer]:
            - /url: /growth/social
            - generic [ref=e222]: "04"
            - strong [ref=e223]: Distribution
            - paragraph [ref=e224]: Connect publishing and community.
            - generic [aria-hidden] [ref=e225]: ↗
        - listitem [ref=e226]:
          - link "05 Campaign Configure the paid acquisition layer." [ref=e227] [cursor=pointer]:
            - /url: /growth/meta-ads
            - generic [ref=e228]: "05"
            - strong [ref=e229]: Campaign
            - paragraph [ref=e230]: Configure the paid acquisition layer.
            - generic [aria-hidden] [ref=e231]: ↗
        - listitem [ref=e232]:
          - link "06 Analytics Inspect attributed, scoped evidence." [ref=e233] [cursor=pointer]:
            - /url: /command/analytics
            - generic [ref=e234]: "06"
            - strong [ref=e235]: Analytics
            - paragraph [ref=e236]: Inspect attributed, scoped evidence.
            - generic [aria-hidden] [ref=e237]: ↗
        - listitem [ref=e238]:
          - link "07 Optimization Use measured results to choose the next action." [ref=e239] [cursor=pointer]:
            - /url: /command/intelligence
            - generic [ref=e240]: "07"
            - strong [ref=e241]: Optimization
            - paragraph [ref=e242]: Use measured results to choose the next action.
            - generic [aria-hidden] [ref=e243]: ↗
    - generic [ref=e244]:
      - generic [ref=e246]:
        - generic [ref=e247]:
          - generic [ref=e248]: CHANNELS
          - heading "Five channels, one method." [level=2] [ref=e249]: Five channels,one method.
        - paragraph [ref=e250]: Each channel is a distinct discipline with its own prerequisites and outputs. The method underneath them is shared.
      - generic [ref=e251]:
        - generic [ref=e252]: BUSINESSOBJECTIVE
        - group "Growth channels" [ref=e255]:
          - button "GR-01 Google Advertising" [pressed] [ref=e256] [cursor=pointer]:
            - generic [ref=e257]: GR-01
            - strong [ref=e258]: Google Advertising
          - button "GR-02 Meta Advertising" [ref=e259] [cursor=pointer]:
            - generic [ref=e260]: GR-02
            - strong [ref=e261]: Meta Advertising
          - button "GR-03 Social Media" [ref=e262] [cursor=pointer]:
            - generic [ref=e263]: GR-03
            - strong [ref=e264]: Social Media
          - button "GR-04 Content Systems" [ref=e265] [cursor=pointer]:
            - generic [ref=e266]: GR-04
            - strong [ref=e267]: Content Systems
          - button "GR-05 SEO & Discoverability" [ref=e268] [cursor=pointer]:
            - generic [ref=e269]: GR-05
            - strong [ref=e270]: SEO & Discoverability
        - generic [ref=e271]:
          - generic [ref=e272]: ACTIVE SIGNAL / 01
          - heading "Google Advertising" [level=3] [ref=e273]
          - paragraph [ref=e274]: Search and shopping campaigns structured around commercial intent, with the negative list treated as a first-class part of the build rather than a cleanup task. Performance Max is used only where the asset structure genuinely supports it.
          - generic [ref=e275]:
            - generic [ref=e276]:
              - term [ref=e277]: INPUT
              - definition [ref=e278]: A website that can receive and record the traffic
            - generic [ref=e279]:
              - term [ref=e280]: OUTPUT
              - definition [ref=e281]: Account and campaign structure
          - link "OPEN CHANNEL" [ref=e282] [cursor=pointer]:
            - /url: /growth/google-ads
            - text: OPEN CHANNEL
            - generic [aria-hidden] [ref=e283]: ↗
    - generic [ref=e284]:
      - generic [ref=e286]:
        - generic [ref=e287]:
          - generic [ref=e288]: ENTRY
          - heading "Three questions before anything else." [level=2] [ref=e289]: Three questionsbefore anything else.
        - paragraph [ref=e290]: Answering these narrows the work to real service modules. It does not produce a quote, a plan or a projection.
      - generic [ref=e292]:
        - generic [aria-hidden] [ref=e293]:
          - generic [ref=e294]:
            - generic [ref=e295]: 01 · SOURCE
            - strong [ref=e296]: —
          - generic [ref=e297]:
            - generic [ref=e298]: 02 · SUCCESS
            - strong [ref=e299]: —
          - generic [ref=e300]:
            - generic [ref=e301]: 03 · REACH
            - strong [ref=e302]: —
          - generic [ref=e303]:
            - generic [ref=e304]: OUT · SCOPE
            - strong [ref=e305]: —
        - generic [ref=e306]:
          - group "01 What do you want to grow?" [ref=e307]:
            - generic [ref=e308]:
              - generic [ref=e309]: "01"
              - text: What do you want to grow?
            - paragraph [ref=e310]: Start from what exists.
            - group "What do you want to grow?" [ref=e311]:
              - button "Brand A name or offer that has to become recognisable in a specific market." [ref=e312] [cursor=pointer]:
                - generic [ref=e314]: Brand
                - generic [ref=e315]: A name or offer that has to become recognisable in a specific market.
              - button "Website A site that needs qualified attention rather than raw volume." [ref=e316] [cursor=pointer]:
                - generic [ref=e318]: Website
                - generic [ref=e319]: A site that needs qualified attention rather than raw volume.
              - button "Store A catalogue that needs demand pointed at it and the purchase path measured." [ref=e320] [cursor=pointer]:
                - generic [ref=e322]: Store
                - generic [ref=e323]: A catalogue that needs demand pointed at it and the purchase path measured.
              - button "Application A product where the goal is installs or signups rather than page views." [ref=e324] [cursor=pointer]:
                - generic [ref=e326]: Application
                - generic [ref=e327]: A product where the goal is installs or signups rather than page views.
              - button "Local Business A business whose customers are physically nearby." [ref=e328] [cursor=pointer]:
                - generic [ref=e330]: Local Business
                - generic [ref=e331]: A business whose customers are physically nearby.
              - button "New Product A launch that needs an audience before it has a sales history." [ref=e332] [cursor=pointer]:
                - generic [ref=e334]: New Product
                - generic [ref=e335]: A launch that needs an audience before it has a sales history.
          - group "02 What is your objective?" [ref=e336]:
            - generic [ref=e337]:
              - generic [ref=e338]: "02"
              - text: What is your objective?
            - paragraph [ref=e339]: "Patch 01 first: a target opens this panel."
            - group "What is your objective?" [ref=e340]:
              - button "Sales Completed purchases." [disabled] [ref=e341]:
                - generic [ref=e343]: Sales
                - generic [ref=e344]: Completed purchases.
              - button "Leads Qualified enquiries, with a definition agreed before campaigns start." [disabled] [ref=e345]:
                - generic [ref=e347]: Leads
                - generic [ref=e348]: Qualified enquiries, with a definition agreed before campaigns start.
              - button "Messages Inbound conversations that need a response." [disabled] [ref=e349]:
                - generic [ref=e351]: Messages
                - generic [ref=e352]: Inbound conversations that need a response.
              - button "Traffic Qualified visits to something that matters." [disabled] [ref=e353]:
                - generic [ref=e355]: Traffic
                - generic [ref=e356]: Qualified visits to something that matters.
              - button "Awareness Reach and recall in a defined audience." [disabled] [ref=e357]:
                - generic [ref=e359]: Awareness
                - generic [ref=e360]: Reach and recall in a defined audience.
              - button "App Installs Product adoption on a specific platform." [disabled] [ref=e361]:
                - generic [ref=e363]: App Installs
                - generic [ref=e364]: Product adoption on a specific platform.
          - group "03 Where should we reach people?" [ref=e365]:
            - generic [ref=e366]:
              - generic [ref=e367]: "03"
              - text: Where should we reach people?
            - paragraph [ref=e368]: "Patch 02 first: an objective opens this panel."
            - group "Where should we reach people?" [ref=e369]:
              - button "Google Search Paid search and shopping, plus organic search work." [disabled] [ref=e370]:
                - generic [ref=e372]: Google Search
                - generic [ref=e373]: Paid search and shopping, plus organic search work.
              - button "YouTube Handled as a destination for video assets produced for social and campaign work." [disabled] [ref=e374]:
                - generic [ref=e376]: YouTube
                - generic [ref=e377]: Handled as a destination for video assets produced for social and campaign work.
              - button "Instagram Organic short-form production and paid placement through Meta." [disabled] [ref=e378]:
                - generic [ref=e380]: Instagram
                - generic [ref=e381]: Organic short-form production and paid placement through Meta.
              - button "Facebook Paid placement through Meta, including retargeting audiences." [disabled] [ref=e382]:
                - generic [ref=e384]: Facebook
                - generic [ref=e385]: Paid placement through Meta, including retargeting audiences.
              - button "TikTok Short-form production for organic distribution." [disabled] [ref=e386]:
                - generic [ref=e388]: TikTok
                - generic [ref=e389]: Short-form production for organic distribution.
              - button "Organic Search Technical and content work rather than paid placement." [disabled] [ref=e390]:
                - generic [ref=e392]: Organic Search
                - generic [ref=e393]: Technical and content work rather than paid placement.
          - region "Modules in scope" [ref=e394]:
            - generic [ref=e395]: OUT · MODULES IN SCOPE
            - paragraph [ref=e396]: Patch a socket on the left. The modules those answers resolve to appear here, drawn from the same registry the channel pages use.
            - paragraph [ref=e397]:
              - generic [ref=e398]: Step 1 of 3
              - generic [ref=e399]: No cost, forecast or result is produced from these answers
    - generic [ref=e401]:
      - generic [ref=e402]:
        - generic [ref=e403]: CAMPAIGN BUDGET
        - heading "A figure changes the conversation, not the promise." [level=3] [ref=e404]
        - paragraph [ref=e405]: Entering an intended budget tells KNOuX how much scope a project has to work with. It is used to understand what can be configured properly and to carry the figure into the enquiry. It is not used to produce a forecast, a benchmark, a cost-per-result estimate or a return projection, and no such projection appears anywhere on this site.
        - generic [ref=e406]:
          - generic [ref=e407] [cursor=pointer]:
            - radio "Media / ad spend" [checked] [ref=e408]
            - text: Media / ad spend
          - generic [ref=e409] [cursor=pointer]:
            - radio "Project build cost" [ref=e410]
            - text: Project build cost
      - generic [ref=e411]:
        - generic [ref=e412]:
          - generic [ref=e413]: SCOPE FADER
          - combobox "Budget currency" [ref=e414]:
            - option "AED" [selected]
            - option "USD"
            - option "SAR"
            - option "EGP"
        - generic [ref=e415]:
          - generic [ref=e429]:
            - slider "Intended budget amount" [ref=e430] [cursor=pointer]: "0"
            - generic [aria-hidden] [ref=e431]:
              - generic [ref=e432]: "0"
              - generic [ref=e433]: 5k
              - generic [ref=e434]: 15k
              - generic [ref=e435]: 50k
              - generic [ref=e436]: 100k
          - status [ref=e437]: —
        - generic [ref=e438]:
          - paragraph [ref=e439]: "Move the fader to see the scope band it implies. A figure is optional: an enquiry without one is still a valid starting point."
          - list [ref=e440]:
            - listitem [ref=e441]:
              - generic [ref=e442]: Under 5,000
              - generic [ref=e443]: Usually enough to establish a focused single channel with correct measurement.
            - listitem [ref=e444]:
              - generic [ref=e445]: 5,000 to 15,000
              - generic [ref=e446]: Allows a second channel and a creative production line alongside measurement.
            - listitem [ref=e447]:
              - generic [ref=e448]: 15,000 to 50,000
              - generic [ref=e449]: Suits multi-channel work where creative and audience testing are the constraint rather than budget.
            - listitem [ref=e450]:
              - generic [ref=e451]: Over 50,000
              - generic [ref=e452]: Indicates a scope where strategy, tracking and production are all required before spend is committed.
    - generic [ref=e453]:
      - generic [ref=e454]:
        - generic [ref=e455]:
          - generic [ref=e456]: SERVICE MODULES
          - heading "What is actually offered." [level=2] [ref=e457]: What isactually offered.
        - paragraph [ref=e458]: Every module KNOuX intends to deliver, described by the work involved. Anything not on this list is not offered.
      - group [ref=e459]:
        - generic "VIEW SERVICE MODULE REGISTRY +" [ref=e460] [cursor=pointer]
    - generic [ref=e461]:
      - complementary [ref=e462]:
        - generic [ref=e463]:
          - generic [ref=e464]: ACROSS DIVISIONS
          - heading "Need a landing experience to send the traffic to?" [level=2] [ref=e465]
          - paragraph [ref=e466]: A campaign that lands on a generic page wastes the work that produced it. KNOuX Web builds the destination and KNOuX Creative produces the assets it needs.
        - link "KNOuX Web" [ref=e467] [cursor=pointer]:
          - /url: /web
          - text: KNOuX Web
          - generic [aria-hidden] [ref=e468]: ↗
      - generic [ref=e470]:
        - generic [ref=e471]:
          - generic [ref=e472]: Next division
          - link "Creative" [ref=e473] [cursor=pointer]:
            - /url: /creative
        - generic [aria-hidden] [ref=e474]: ↗
  - contentinfo [ref=e475]:
    - generic [ref=e476]:
      - paragraph [ref=e477]: The work continues
      - link [ref=e478] [cursor=pointer]:
        - /url: /contact
        - text: Let's make
        - emphasis [ref=e479]: what comes next.
        - generic [aria-hidden] [ref=e480]: ↗
    - navigation "The Thread — eight wings" [ref=e482]:
      - generic [ref=e483]:
        - generic [ref=e484]: THE THREAD / FLOOR PLAN
        - generic [ref=e485]: 08 WINGS
      - generic [ref=e486]:
        - link "01 Software" [ref=e487] [cursor=pointer]:
          - /url: /products
          - generic [ref=e489]: "01"
          - generic [ref=e490]: Software
        - link "02 WordPress" [ref=e491] [cursor=pointer]:
          - /url: /wordpress
          - generic [ref=e493]: "02"
          - generic [ref=e494]: WordPress
        - link "03 Web" [ref=e495] [cursor=pointer]:
          - /url: /web
          - generic [ref=e497]: "03"
          - generic [ref=e498]: Web
        - link "04 Growth" [ref=e499] [cursor=pointer]:
          - /url: ""
          - generic [ref=e501]: "04"
          - generic [ref=e502]: Growth
        - link "05 Creative" [ref=e503] [cursor=pointer]:
          - /url: /creative
          - generic [ref=e505]: "05"
          - generic [ref=e506]: Creative
        - link "06 Solutions" [ref=e507] [cursor=pointer]:
          - /url: /solutions
          - generic [ref=e509]: "06"
          - generic [ref=e510]: Solutions
        - link "07 Labs" [ref=e511] [cursor=pointer]:
          - /url: /labs
          - generic [ref=e513]: "07"
          - generic [ref=e514]: Labs
        - link "08 Institution" [ref=e515] [cursor=pointer]:
          - /url: /about
          - generic [ref=e517]: "08"
          - generic [ref=e518]: Institution
    - generic [ref=e519]:
      - generic [ref=e520]:
        - generic [ref=e521]: Divisions
        - list [ref=e522]:
          - listitem [ref=e523]:
            - link "01 Software" [ref=e524] [cursor=pointer]:
              - /url: /products
              - generic [ref=e525]: "01"
              - text: Software
          - listitem [ref=e526]:
            - link "02 WordPress" [ref=e527] [cursor=pointer]:
              - /url: /wordpress
              - generic [ref=e528]: "02"
              - text: WordPress
          - listitem [ref=e529]:
            - link "03 Web" [ref=e530] [cursor=pointer]:
              - /url: /web
              - generic [ref=e531]: "03"
              - text: Web
          - listitem [ref=e532]:
            - link "04 Growth" [ref=e533] [cursor=pointer]:
              - /url: ""
              - generic [ref=e534]: "04"
              - text: Growth
          - listitem [ref=e535]:
            - link "05 Creative" [ref=e536] [cursor=pointer]:
              - /url: /creative
              - generic [ref=e537]: "05"
              - text: Creative
          - listitem [ref=e538]:
            - link "06 Solutions" [ref=e539] [cursor=pointer]:
              - /url: /solutions
              - generic [ref=e540]: "06"
              - text: Solutions
          - listitem [ref=e541]:
            - link "07 Labs" [ref=e542] [cursor=pointer]:
              - /url: /labs
              - generic [ref=e543]: "07"
              - text: Labs
          - listitem [ref=e544]:
            - link "08 Institution" [ref=e545] [cursor=pointer]:
              - /url: /about
              - generic [ref=e546]: "08"
              - text: Institution
      - generic [ref=e547]:
        - generic [ref=e548]: Growth channels
        - list [ref=e549]:
          - listitem [ref=e550]:
            - link "Google Advertising" [ref=e551] [cursor=pointer]:
              - /url: /growth/google-ads
          - listitem [ref=e552]:
            - link "Meta Advertising" [ref=e553] [cursor=pointer]:
              - /url: /growth/meta-ads
          - listitem [ref=e554]:
            - link "Social Media" [ref=e555] [cursor=pointer]:
              - /url: /growth/social
          - listitem [ref=e556]:
            - link "Content Systems" [ref=e557] [cursor=pointer]:
              - /url: /growth/content
          - listitem [ref=e558]:
            - link "SEO & Discoverability" [ref=e559] [cursor=pointer]:
              - /url: /growth/seo
          - listitem [ref=e560]:
            - link "Growth overview" [ref=e561] [cursor=pointer]:
              - /url: ""
      - generic [ref=e562]:
        - generic [ref=e563]: WordPress
        - list [ref=e564]:
          - listitem [ref=e565]:
            - link "Ecosystem overview" [ref=e566] [cursor=pointer]:
              - /url: /wordpress
          - listitem [ref=e567]:
            - link "Themes" [ref=e568] [cursor=pointer]:
              - /url: /wordpress/themes
          - listitem [ref=e569]:
            - link "Plugins" [ref=e570] [cursor=pointer]:
              - /url: /wordpress/plugins
          - listitem [ref=e571]:
            - link "Blocks" [ref=e572] [cursor=pointer]:
              - /url: /wordpress/blocks
          - listitem [ref=e573]:
            - link "Starter Sites" [ref=e574] [cursor=pointer]:
              - /url: /wordpress/starter-sites
          - listitem [ref=e575]:
            - link "Solutions" [ref=e576] [cursor=pointer]:
              - /url: /wordpress/solutions
      - generic [ref=e577]:
        - generic [ref=e578]: Institution
        - list [ref=e579]:
          - listitem [ref=e580]:
            - link "Labs" [ref=e581] [cursor=pointer]:
              - /url: /labs
          - listitem [ref=e582]:
            - link "Work" [ref=e583] [cursor=pointer]:
              - /url: /work
          - listitem [ref=e584]:
            - link "Engineering" [ref=e585] [cursor=pointer]:
              - /url: /engineering
          - listitem [ref=e586]:
            - link "About" [ref=e587] [cursor=pointer]:
              - /url: /about
          - listitem [ref=e588]:
            - link "Contact" [ref=e589] [cursor=pointer]:
              - /url: /contact
    - generic [ref=e590]:
      - link "KNOuX®" [ref=e591] [cursor=pointer]:
        - /url: /
      - navigation "Footer navigation" [ref=e592]:
        - link "Signal" [ref=e593] [cursor=pointer]:
          - /url: /signal
        - link "Software" [ref=e594] [cursor=pointer]:
          - /url: /products
        - link "WordPress" [ref=e595] [cursor=pointer]:
          - /url: /wordpress
        - link "Web" [ref=e596] [cursor=pointer]:
          - /url: /web
        - link "Growth" [ref=e597] [cursor=pointer]:
          - /url: ""
        - link "Creative" [ref=e598] [cursor=pointer]:
          - /url: /creative
        - link "Solutions" [ref=e599] [cursor=pointer]:
          - /url: /solutions
        - link "Build" [ref=e600] [cursor=pointer]:
          - /url: /build
      - generic [ref=e601]: Engineering digital systems
  - generic:
    - button "Open the document hub" [ref=e602] [cursor=pointer]
    - generic [aria-hidden]: Documents
  - button "Open Sentinel guide" [ref=e607] [cursor=pointer]
  - alert [ref=e733]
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