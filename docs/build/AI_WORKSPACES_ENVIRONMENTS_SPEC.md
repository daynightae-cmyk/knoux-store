# KNOUX AI WORKSPACE & ENVIRONMENT CONTROL CENTER — MASTER SPEC

> **إضافة للوحدة الموجودة داخل KNOUX AI UNIVERSE** — عنوان الوحدة: **AI WORKSPACES & ENVIRONMENTS**
> المستخدم: Eng. Sadek Elgazar — التاريخ: 2026-12-24
> المطلوب: القسم **موجود بالفعل** — المطلوب **إضافة المميزات التالية إليه تفصيلاً تفصيلاً**، ليس إنشاء قسم جديد.
> التنفيذ: داخل `K:\Knoux Projects\KNOuX Store\Base` (الفرع `main`) — نفس الـ checkout، دون إنشاء مشروع منفصل ودون إتلاف أي إعدادات أو أعمال موجودة.

---

## الفكرة الأساسية

KNOUX لا يدير مزودي الذكاء الاصطناعي السحابيين فقط، بل يكتشف أيضًا بيئات تطوير الذكاء الاصطناعي المثبتة فعليًا على جهاز المستخدم، ويعرض مشاريعها ومساراتها وإصداراتها وإعداداتها والموديلات المستخدمة داخلها.

نريد تحويل KNOUX إلى **مركز تحكم موحد في بيئة تطوير الذكاء الاصطناعي المحلية**.

هذه ميزة مستقلة ومتكاملة، وليست مجرد صفحة تعرض أسماء البرامج المثبتة.

---

# 1. LOCAL AI ENVIRONMENT DISCOVERY

عند فتح القسم لأول مرة، يبدأ KNOUX بفحص محلي آمن لاكتشاف بيئات الذكاء الاصطناعي الموجودة بالفعل على الجهاز.

لا تفترض أن جميع المستخدمين لديهم نفس الأدوات. **اكتشف الموجود فعليًا فقط.**

## Target Applications

### Coding Agents & IDEs
- OpenCode.
- Trae.
- Cursor.
- Windsurf.
- VS Code.
- Continue.
- Claude Code.
- Cline.
- Roo Code.
- Aider.
- Other compatible coding agents.

### Local AI Runtimes
- Ollama.
- LM Studio.
- llama.cpp.
- LocalAI.
- vLLM.
- Other supported local inference engines.

### Developer Infrastructure
- Node.js.
- npm.
- pnpm.
- Yarn.
- Bun.
- Python.
- Git.
- PowerShell.
- Docker when installed.
- Other AI development dependencies.

لا تكتفِ بفحص أسماء البرامج. اكتشف:

- Installation Path.
- Executable Path.
- Application Version.
- CLI Version.
- User Data Directory.
- Configuration Directory.
- Active Processes.
- Available Extensions.
- Workspace Directories.
- Model Configuration.
- Provider Configuration.
- Runtime Availability.

استخدم عدة طرق للتحقق:
- PATH.
- Installed Applications.
- Windows Registry عند الحاجة.
- Executable Metadata.
- CLI Version Commands.
- Known User Data Directories.
- Running Processes.
- Application Configuration Files.

**لا تعتبر وجود مجلد دليلًا كافيًا على أن البرنامج مثبت أو نشط.**

استخدم حالات:
- Installed.
- Detected.
- Running.
- Not Running.
- Configuration Found.
- Configuration Missing.
- Version Unknown.
- Unsupported.
- Needs Attention.

---

# 2. WORKSPACE DISCOVERY ENGINE

اكتشف جميع Workspaces التي تنتمي إلى الأدوات المثبتة.

لا تخلط بين:
- Application Installation Directory.
- User Configuration Directory.
- Workspace Directory.
- Project Root.
- Model Cache Directory.
- Provider Credentials.

مثال: قد يكون OpenCode مثبتًا مرة واحدة، لكنه مستخدم في عشرة مشاريع مختلفة. **يجب اكتشاف كل Workspace بشكل مستقل.**

استخدم:
- Recent Workspace History.
- Application Configuration.
- Known Project Paths.
- Git Repositories.
- User-selected Roots.
- Workspace Registry.

**لا تفحص جميع الأقراص بالكامل دون حدود.** استخدم Discovery Scope واضحًا، مع إمكانية إضافة مجلدات ومسارات يحددها المستخدم.

## Workspace Registry

لكل Workspace خزّن:

- Workspace ID.
- Workspace Name.
- Application.
- Project Name.
- Absolute Path.
- Application Version.
- Project Type.
- Git Repository.
- Current Branch.
- Current HEAD.
- Configuration Files.
- Provider Count.
- Model Count.
- Last Scan.
- Health Status.
- Workspace Size when measurable.

**لا ترفع ملفات المشاريع أو الأسرار إلى السحابة لمجرد إجراء الفحص المحلي.**

---

# 3. PREMIUM WORKSPACE CARDS

أريد أن يظهر كل Workspace في كارت مستقل وجذاب بصريًا. لا تعرض قائمة نصية جافة.

استخدم **Glassmorphism** و**Premium Glow** وتأثيرات KNOUX البنفسجية والذهبية.

كل Workspace Card يتضمن:

### Visual Identity
- Application Logo.
- Workspace Name.
- Project Name.
- Application Version.
- Workspace Path.
- Detected Status.

### Environment Intelligence
- Number of Providers.
- Number of Models.
- Active Model.
- Configuration Health.
- Broken Configurations.
- Duplicate Models.
- Stale Entries.
- Last Synchronization.

### Git Intelligence
- Repository Name.
- Branch.
- HEAD SHA.
- Modified Files.
- Untracked Files.
- Dirty / Clean Status.

### Quick Actions
- Open Workspace.
- Open in Editor.
- Open Terminal.
- Inspect Configuration.
- Scan Environment.
- Repair Environment.
- Sync Providers.
- Manage Models.
- Cleanup.
- View Details.

اجعل ألوان الكروت وحالاتها مرتبطة بالنتائج الفعلية:

| الحالة | اللون |
|---|---|
| Healthy Workspace | Purple / Green Accent |
| Needs Attention | Amber Accent |
| Configuration Error | Red Accent |
| Not Scanned | Neutral Accent |

**لا تستخدم ألوان النجاح لمجرد أن البرنامج مثبت.**

---

# 4. WORKSPACE DETAIL STUDIO

عند الضغط على Workspace Card، افتح مساحة عمل مستقلة.

## Tabs

1. Overview.
2. Providers.
3. Models.
4. Configuration.
5. Environment Health.
6. Cleanup.
7. Performance.
8. Git & Project.
9. History.

اعرض تفاصيل كل Workspace دون ازدحام. يمكن للمستخدم التبديل بين مشاريع متعددة دون إعادة اكتشاف البيئة كلها كل مرة.

---

# 5. ENVIRONMENT HEALTH & REPAIR CENTER

أريد وحدة قوية باسم: **AI ENVIRONMENT REPAIR CENTER**

تفحص بيئات التطوير وتكتشف مشاكلها الحقيقية.

## Diagnostic Checks

- Invalid JSON / JSONC.
- Broken Configuration Paths.
- Duplicate Provider Entries.
- Duplicate Model IDs.
- Invalid API Base URLs.
- Missing Required Fields.
- Outdated Configuration Schemas.
- Deprecated Model IDs.
- Invalid Provider References.
- Wrong Model Capability Classification.
- Unsupported Parameters.
- Invalid Context Window Values.
- Stale Provider Metadata.
- Broken Authentication References.
- Missing Dependencies.
- CLI Version Mismatches.
- Model Registry Conflicts.
- Inconsistent Provider Definitions.

كل نتيجة تحتوي على:

- Problem.
- Affected File.
- Affected Workspace.
- Severity.
- Evidence.
- Suggested Repair.
- Risk.
- Repair Status.

## Repair Workflow

```
Scan → Diagnose → Explain → Preview Changes → Create Backup → Apply Approved Repair → Validate → Record Result
```

**لا تعدل الملفات بصمت. اعرض Diff قبل وبعد.**

وفّر:
- Repair Selected.
- Repair All Safe Issues.
- Skip.
- Rollback.
- Backup Restore.

الإصلاحات الآمنة يمكن تنفيذها بعد اعتماد المستخدم لعملية الإصلاح.

---

# 6. MODEL CLEANUP & INTELLIGENT ORGANIZATION

أنشئ وحدة: **MODEL CLEANUP & ORGANIZER**

الغرض هو تنظيم إعدادات الموديلات وإزالة الفوضى دون فقدان أعمال المستخدم.

اكتشف:
- Duplicate Model Entries.
- Duplicate Provider Profiles.
- Deprecated Model IDs.
- Unavailable Models.
- Unused Model References.
- Broken Model Routes.
- Orphaned Model Configuration.
- Invalid Model Parameters.
- Misclassified Vision Models.
- Incorrect Tool Support Flags.
- Stale Pricing Records.
- Invalid Context Metadata.

## Smart Model Organization

صنّف الموديلات حسب:
- Provider.
- Model Family.
- Model Developer.
- Capability.
- Coding.
- Reasoning.
- Vision.
- Multimodal.
- Free / Paid.
- Local / Cloud.
- Active / Inactive.

اكتشف الموديلات المكررة **دون دمج استضافات مختلفة للموديل نفسه** بطريقة تفقد أسعارها أو إعداداتها.

## Intelligent Cleanup

أنشئ تقريرًا يعرض:
- Total Model Entries.
- Unique Models.
- Duplicate Entries.
- Deprecated Entries.
- Unavailable Models.
- Orphaned Configurations.
- Potentially Removable Cache.
- Estimated Storage Recovery.

أضف:
- Preview Cleanup.
- Select Items.
- Backup.
- Apply Cleanup.
- Verify.
- Restore.

**ممنوع حذف ملفات Model Weights أو الملفات التي تحمل نماذج الذكاء الاصطناعي المحملة فعليًا تلقائيًا.**

افصل بين:
1. تنظيف سجلات Configuration.
2. تنظيف Cache.
3. حذف Model Downloads.
4. حذف Project Files.

كل نوع له سياسة موافقة مستقلة. حذف Model Weights لا يحدث إلا باختيار صريح للمستخدم، مع عرض الاسم والمسار والحجم واعتماد العملية.

---

# 7. PROVIDER SYNC ACROSS WORKSPACES

هذه ميزة مهمة جدًا. أريد KNOUX أن يفهم علاقة المزودين بالمشاريع والبرامج المختلفة.

مثال: OpenAI موجود في OpenCode Workspace A، OpenCode Workspace B، Trae Workspace C، Continue Workspace D. **اعرض هذه العلاقة.**

## Provider Mapping

لكل Provider:
- Global Provider Identity.
- Workspace Instances.
- Model Configurations.
- Credential Reference.
- Config Location.
- Runtime Compatibility.

يمكن للمستخدم معرفة أين يستخدم كل مزود.

## Smart Synchronization

اسمح بمزامنة إعدادات المزودين بين:
- KNOUX.
- OpenCode.
- Trae.
- VS Code Extensions.
- Compatible AI Coding Agents.

لكن **لا تفترض أن جميع هذه الأدوات تستخدم نفس Configuration Schema.** استخدم Adapter خاصًا بكل تطبيق.

اعرض:
- Source Workspace.
- Target Workspace.
- Compatible Settings.
- Unsupported Settings.
- Conflicts.
- Preview Diff.

**لا تنسخ الأسرار تلقائيًا إلى تطبيق آخر. لا تنقل API Keys بين البيئات إلا بموافقة صريحة وبطريقة آمنة.**

---

# 8. MODEL CAPABILITY REPAIR

أريد فحص وتصحيح تصنيف الموديلات. أحيانًا يتم تعريف الموديل في البيئة على أنه Text Only بينما يدعم Vision أو أدوات أو Reasoning.

افحص:
- Model ID.
- Provider Metadata.
- Official Documentation.
- API Capabilities.
- Existing Local Configuration.

ثم قارن:
- Vision.
- Image Input.
- Tool Calling.
- Reasoning.
- Streaming.
- Structured Output.
- Context.
- Max Output.
- Supported Effort.
- Input Modality.

اعرض الفروقات. **لا تغير Capability اعتمادًا على التخمين أو اسم الموديل فقط.** استخدم المصدر الرسمي أو نتيجة اختبار مدعومة.

مثال توضيحي: إذا كان موديل معين يدعم Vision رسميًا لكن Config المحلي يصنفه Text Only، أظهر:

**Capability Mismatch Detected**

ثم اعرض التصحيح المقترح والمصدر.

---

# 9. VERSION & COMPATIBILITY MANAGER

أنشئ: **AI TOOLCHAIN INTELLIGENCE**

يفحص إصدارات الأدوات المثبتة. يعرض:
- Application Version.
- CLI Version.
- Config Schema Version.
- Runtime Version.
- Dependency Versions.
- Update Availability.
- Compatibility Warnings.

افحص توافق: OpenCode, Trae, Ollama, LM Studio, Node, Python, Git, Other Detected Runtimes.

اكتشف مشاكل اختلاف الإصدارات بين ملفات Configuration والإصدار المثبت.

**لا تنفذ Upgrade أو Downgrade تلقائيًا.** اعرض:
- Current Version.
- Recommended Version.
- Release Notes.
- Compatibility.
- Update Method.

واطلب الموافقة قبل تغيير البرامج أو الاعتماديات.

---

# 10. WORKSPACE PERFORMANCE & STORAGE INSIGHTS

أضف لوحة تعرض حجم وأداء البيئة. عندما تكون البيانات متاحة محليًا، اجمع:
- Application Size.
- Workspace Size.
- Model Cache Size.
- Model Download Size.
- Temporary Files.
- Log Size.
- Build Cache.
- Duplicate Configuration Footprint.

اعرض:
- Largest Workspaces.
- Largest Model Storage.
- Duplicate Storage Candidates.
- Cache Optimization Opportunities.
- Potential Disk Recovery.

**لا تعرض أرقامًا غير مقاسة. لا تحذف ملفات Build أو Model Cache تلقائيًا.**

---

# 11. ENVIRONMENT AUTOMATION

أضف Automation قابلة للتخصيص:
- Scheduled Health Scan.
- Provider Sync.
- Model Metadata Refresh.
- Duplicate Model Detection.
- Configuration Validation.
- Broken Endpoint Detection.
- Storage Reports.
- Version Checks.

مع:
- Notifications.
- History.
- Error Reports.
- Last Successful Run.
- Next Scheduled Run.

**لا تجعل عمليات الفحص تثقل الجهاز.** استخدم عمليات Incremental وResource Limits.

---

# 12. LOCAL INTEGRATION ARCHITECTURE

يجب تنفيذ الاتصال بالملفات والأدوات المحلية من خلال **طبقة Local Agent آمنة ومصرح بها**.

لا تعتمد على أن صفحة Browser تستطيع الوصول إلى ملفات الجهاز مباشرة. استخدم التقنية الأصلية الموجودة في مشروع KNOUX (Local Backend / Desktop Bridge / API route على السيرفر).

إذا لم تكن هناك قدرة وصول محلي متاحة:
- اعرض **Local Integration Unavailable**.
- لا تدّعِ أنك اكتشفت البرامج.
- لا تعرض بيانات تجريبية.
- وفر طريقة ربط آمنة عبر Local Agent إذا لزم الأمر.

استخدم صلاحيات محدودة. اجعل كل عملية Filesystem قابلة للتدقيق. **لا تسمح للأوامر أو الملفات المكتشفة بأن تتحول إلى تعليمات غير موثوقة تنفذ تلقائيًا.**

---

# 13. WINDOWS-FIRST SUPPORT

ابدأ باكتشاف Windows باعتباره البيئة الأساسية الحالية، مع تصميم قابل للتوسع لأنظمة: Windows, macOS, Linux.

على Windows استخدم PowerShell 7 عند الحاجة إلى عمليات النظام.

اكتشف:
- Installed Applications.
- Executables.
- CLI Tools.
- User Profiles.
- Workspace Paths.
- Configuration Locations.
- Environment Variables Names.
- Active Processes.
- Runtime Versions.

**لا تطبع قيم Environment Variables التي قد تحتوي على أسرار.** اعرض أسماء المتغيرات وحالة وجودها فقط.

---

# 14. KNOUX DESIGN EXPERIENCE

أريد وحدة مرئية ضخمة وممتعة. لا تحولها إلى جدول إداري جاف.

استخدم:
- Workspace Gallery.
- Glowing Application Cards.
- Application Logos.
- Version Badges.
- Health Indicators.
- Model Count.
- Configuration Status.
- Animated Sync Progress.
- Repair Visualizations.
- Storage Charts.
- Model Relationship Graphs.

أضف قسمًا مرئيًا بعنوان: **MY AI DEVELOPMENT ECOSYSTEM**

يعرض جميع بيئات الذكاء الاصطناعي المثبتة والـ Workspaces التابعة لها. وعند اختيار أي Workspace يفتح المستخدم مساحة تحكم غنية تظهر كل شيء عن تلك البيئة.

احتفظ بهوية KNOUX الداكنة والبنفسجية والذهبية. **لا تضخم العناصر بصريًا على حساب سهولة التنقل.**

---

# 15. INITIAL DETECTION STARTING POINTS

ابدأ بفحص المسارات المعتادة، وتأكد منها على الجهاز قبل استخدامها. من أمثلة المسارات التي يجب اختبار وجودها:

- OpenCode User Configuration: `%USERPROFILE%\.config\opencode\`
- OpenCode Config Candidates: `opencode.json`, `opencode.jsonc`
- Trae Installation Candidate: `%LOCALAPPDATA%\Programs\Trae`

هذه مسارات مرشحة للاكتشاف وليست افتراضًا بأن جميع الملفات موجودة أو نشطة. اكتشف أيضًا المسارات الفعلية التي تعتمد عليها الإصدارات المثبتة. **لا تفترض أن مجلد تثبيت التطبيق هو نفسه مجلد بيانات المستخدم.**

---

# 16. NON-DESTRUCTIVE GUARANTEES

هذه شروط إلزامية:

1. لا تستخدم Hard Reset.
2. لا تستخدم Git Clean.
3. لا تحذف Branch أو Worktree أو Stash.
4. لا تحذف Model Weights تلقائيًا.
5. لا تستبدل Configuration دون Backup.
6. لا تعدل API Keys.
7. لا تنقل أسرارًا بين البرامج تلقائيًا.
8. لا تحذف ملفات غير معروفة.
9. لا تنفذ أوامر Shell غير موضحة للمستخدم.
10. لا تعتبر الملفات Unused لمجرد عدم ظهورها في آخر فحص.
11. لا تجرِ عمليات Cleanup أثناء تشغيل عملية تستخدم الملفات.
12. اعرض Preview وDiff وEstimated Recovery قبل التنظيف.
13. استخدم Restore Points قابلة للتحقق.

يجب أن تكون عمليات الإصلاح والتنظيف قابلة للتراجع قدر الإمكان.

---

# 17. FINAL ACCEPTANCE CRITERIA

يجب إثبات التالي:

- [ ] اكتشاف البرامج المثبتة فعليًا.
- [ ] قراءة الإصدارات الحقيقية.
- [ ] اكتشاف مسارات الإعدادات الصحيحة.
- [ ] اكتشاف Workspaces متعددة لكل تطبيق.
- [ ] ظهور Workspace Cards.
- [ ] عرض معلومات Git الحقيقية.
- [ ] Provider Mapping.
- [ ] Model Inventory.
- [ ] Configuration Diagnostics.
- [ ] Repair Preview.
- [ ] Backup and Restore.
- [ ] Duplicate Model Detection.
- [ ] Safe Cleanup.
- [ ] Model Capability Validation.
- [ ] Version Compatibility Checks.
- [ ] Storage Insights.
- [ ] Workspace Synchronization.
- [ ] Local Permissions.
- [ ] Responsive Design.
- [ ] Runtime Verification.

قدّم **Screenshots حقيقية ونتائج فحص فعلية**. أي عملية لم تُختبر تظل **NOT VERIFIED**.

---

# FINAL VISION

أريد KNOUX أن يصبح المكان الذي يفتح فيه المطور جهازه ويجد كل عالمه البرمجي أمامه:

- يرى OpenCode وكل Workspace تابع له.
- يرى Trae والمشاريع التي تعمل داخله.
- يرى أدوات الذكاء الاصطناعي المثبتة.
- يرى Providers وModels.
- يعرف الإصدارات والمسارات.
- يكتشف أخطاء الإعدادات.
- ينظم موديلاته.
- يكتشف التكرار.
- يفحص صحة البيئة.
- يقدم حلول الإصلاح.
- يساعد في مزامنة إعدادات المزودين.
- ويعطيه رؤية واضحة لاستخدام المساحة والموارد.

**KNOUX IS NOT JUST AN AI MODEL MANAGER. IT IS THE CONTROL CENTER FOR THE USER'S ENTIRE AI DEVELOPMENT ECOSYSTEM.**

---

## تعليمات التنفيذ (للوكيل)

1. **افحص أولاً** التطبيق الحقيقي: `git status`, `git log`, الـ Preview/السيرفر الشغال, وملفات القسم الموجود (`AI WORKSPACES & ENVIRONMENTS` داخل KNOUX AI UNIVERSE — ابحث في `src/components/build/` و`src/app/build/`).
2. **حدد القسم الموجود** — لا تنشئ مشروعًا منفصلًا ولا تعِد بناء الواجهة من الصفر. أضف المميزات الـ 17 أعلاه إلى القسم الحالي تفصيلاً تفصيلاً.
3. استخدم **البيانات الحقيقية** من الجهاز: افحص فعليًا OpenCode config (`%USERPROFILE%\.config\opencode\`), node, git, إلخ — واعرض النتائج الحقيقية. لا Mock Data.
4. استخدم **Local Backend / API route** للوصول للملفات (لا تصل من المتصفح مباشرة) — ضمن طبقة آمنة مصرح بها، وكل عملية Filesystem قابلة للتدقيق.
5. حافظ على كل القواعد السابقة (P1-P8 من AGENT_PROMPT السابق + NON-DESTRUCTIVE GUARANTEES أعلاه).
6. نفّذ `typecheck`, `lint`, `test`, `build` وأي audit مطلوب — سجّل الـ exit codes.
7. خذ **Screenshots حقيقية** للقسم بعد التنفيذ (desktop + mobile) واحفظها في `docs/audit/live-2026-12-24/evidence/`.
8. سجّل تقدمك في `_handoff/PROGRESS.md` وفي تقرير نهائي `docs/audit/live-2026-12-24/POST_FIX_REPORT.md`.
9. **كومت مستقل** للوحدة على `main` المحلي — لا push بدون موافقة المالك.
10. لا تسأل المالك في نص الشغل — أي قرار مطلوب يُكتب في آخر التقرير النهائي.
