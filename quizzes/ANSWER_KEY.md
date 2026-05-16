# FT Optix Training — Quiz Answer Key (Instructor Reference)

_Generated from `generate_quizzes.py`. Use this during the live review after each quiz._

## Schedule

| Day | When | Modules | Quiz | Length |
|-----|------|---------|------|--------|
| 1   | Mon 14:00–18:00 | M00 + M01 (+ start M02) | `day1_basics.xlsx` | 15 min · 8 questions |
| 2   | Tue 8:30–17:30  | M02 → M06               | `day2.xlsx`        | 30 min · 15 questions |
| 3   | Wed 8:30–17:30  | M07 → M11               | `day3.xlsx`        | 30 min · 15 questions |
| 4   | Thu 8:30–17:30  | M12 → M19               | `day4.xlsx`        | 30 min · 15 questions |

Total: **53 questions / ~1h 45m of quizzing** spread over 4 days.

## Day 1 — Basics (15 min, M00 + M01)

### Q1. Which two main software components make up the FactoryTalk Optix ecosystem on the developer's side?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Studio + Browser
  2. Studio + Runtime ✅
  3. Designer + Emulator
  4. IDE + Server
  5. Studio + WebIDE
- **Correct:** 2

**Explanation.** FT Optix is built around two pieces: Studio (the IDE used at design time) and the Runtime (the engine that executes the deployed application on the target). Update Server and License Manager are runtime-side tools, not the main components.

### Q2. How is an FT Optix Runtime license measured?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Per tag
  2. Per concurrent user
  3. Per feature, in tokens ✅
  4. Per CPU core
  5. Per device only
- **Correct:** 3

**Explanation.** Optix licensing is feature-based and counted in TOKENS. The license size (XS/S/M/L/XL/UNL) defines how many tokens are available; each enabled feature (Native UI, Web UI, OPC-UA Server, DataLogger, etc.) consumes one or more tokens. The number of PLC tags exchanged is NOT counted.

### Q3. A small HMI uses Native UI + Alarms (with history) + a Comm Driver to one PLC. Which features must be COUNTED in the token budget? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Native UI ✅
  2. Alarms ✅
  3. Event Logger ✅
  4. Embedded Database ✅
  5. Comm Driver (1 station) ✅
- **Correct:** 1,2,3,4,5

**Explanation.** Alarms WITH history depend on the Event Logger (+1 token) and at least one Database (+1 token). Each of those is billed separately, so the total is 5 tokens — matching the M00 Sizing Example. Forgetting the dependencies is one of the most common license-sizing mistakes.

### Q4. Which Studio edition is REQUIRED to use Git version control and the Web-based IDE (WebIDE)?

- **Type:** Multiple Choice  ·  **Time:** 45s
  1. Standard (Free)
  2. Pro (Subscription) ✅
  3. Community
  4. Enterprise
  5. Both Standard and Pro
- **Correct:** 2

**Explanation.** Standard is free and includes the full design experience, but Git-based collaboration and the WebIDE (cloud Studio) require a Pro annual subscription per user.

### Q5. Where in FactoryTalk Hub do you assign Studio entitlements to a user inside an organization? (give the exact menu name)

- **Type:** Fill-in-the-Blank  ·  **Time:** 90s
- **Accepted answers:** Entitlements, Entitlements menu, entitlements

**Explanation.** Licenses in the FactoryTalk ecosystem are called ENTITLEMENTS. They are assigned to a user from the Entitlements menu of FactoryTalk Hub. Studio entitlements can be self-assigned by users of the organization and released when no longer needed.

### Q6. Which of the 6 IDE areas is the Catalog of native and custom types used to instantiate objects via drag & drop?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Project View
  2. Properties Panel
  3. Types View ✅
  4. Events Panel
  5. Wizards
- **Correct:** 3

**Explanation.** The Types View groups Native types (Basic User Controls, Optix Types, Companion Specs like PackML/DI/TMC) and your Custom Types. Drag from the Types View into the Project View / screen to create instances. The Project View is the navigation tree; Properties is for editing values.

### Q7. Which Project Template should be chosen to create an empty project with no pre-built content (Advanced mode only)?

- **Type:** Multiple Choice  ·  **Time:** 45s
  1. Default
  2. OptixPanel
  3. Blank ✅
  4. Web
  5. Mobile
- **Correct:** 3

**Explanation.** The Blank template starts from scratch and is meant for advanced developers. The Default template is recommended for most projects; OptixPanel includes widgets/layouts optimized for OptixPanel hardware. Template choice does NOT restrict the deployment target.

### Q8. What is the safe rule about the default folders shown in the Project View?

- **Type:** Multiple Choice  ·  **Time:** 45s
  1. You can rename them but not move them
  2. You can move them but not rename them
  3. Do NOT move or rename them ✅
  4. Rename freely; Studio updates references automatically
  5. They only exist for the Default template
- **Correct:** 3

**Explanation.** Default project folders (UI, Model, Net, Loggers, Alarms, etc.) are referenced by name across the project. Moving or renaming them can break the project. Create your OWN sub-folders underneath them instead.

---

## Day 2 — M02 → M06 (30 min)

### Q1. When importing tags from a Logix controller via the RA-EthernetIP driver, which file format is typically used?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. CSV
  2. L5X ✅
  3. L5K
  4. ACD
  5. XML schema
- **Correct:** 2

**Explanation.** Tags are imported from an L5X export of the Logix project (Studio 5000 -> File -> Save As -> L5X). ACD is the binary project, not used for tag import. CSV is supported only for some drivers.

### Q2. Which is the correct order to bring PLC tags into an Optix screen?

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. Place widgets -> create driver -> import tags -> bind
  2. Create driver/station -> import tags -> drag tag into Model -> bind on widget ✅
  3. Import L5X -> create widget -> tags appear automatically
  4. Bind widget -> Studio prompts you to create a driver
  5. Tags must be created manually one by one
- **Correct:** 2

**Explanation.** First create the Communication Driver and station (e.g. RA-EthernetIP / Logix), then run the Tag Importer to bring tags into the Net node. Drag/drop relevant tags into the Model, then bind UI widgets to Model variables (NEVER bind UI directly to Net for production projects).

### Q3. What is the recommended layout type to build a screen that adapts to multiple resolutions?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. AbsoluteLayout
  2. Grid (rows/columns with weights) ✅
  3. StackPanel only
  4. Canvas
  5. FlowLayout
- **Correct:** 2

**Explanation.** A Grid with row/column definitions (using weights / star-sizing) makes the layout responsive. Pure absolute placement freezes positions and breaks on different screen sizes. StackPanels are useful for one-dimensional flows but limit responsive 2D layouts.

### Q4. Which of the following are valid DynamicLink modes in FT Optix? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Variable (direct) ✅
  2. Indexed ✅
  3. Key-Value ✅
  4. Linear conversion ✅
  5. Conditional / Expression ✅
- **Correct:** 1,2,3,4,5

**Explanation.** All five are valid DynamicLink modes: a direct variable bind, Indexed (lookup by integer index), Key-Value (lookup by string/value), Linear (y = m*x + q scaling) and Conditional/Expression for free-form logic. They cover the M04 hands-on (Indexed Link, Key-Value Color, Key-Value String, Linear).

### Q5. An Alias is best described as:

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. A renamed copy of a variable
  2. A typed reference (placeholder) inside a Type, resolved at instance level ✅
  3. A network shortcut to a remote node
  4. A read-only constant
  5. A C# extension method
- **Correct:** 2

**Explanation.** An Alias declares a TYPED reference (e.g. 'Motor') inside a custom Type. Each instance of that Type then points the Alias to the concrete node it should operate on. This is what makes Types reusable and composable without hard-coded paths.

### Q6. In OOP terms, what happens when you change a Type definition in Optix?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Existing instances keep the old definition
  2. All existing instances are updated automatically ✅
  3. Studio refuses the edit if any instance exists
  4. Only new instances inherit the change
  5. Instances must be deleted and recreated
- **Correct:** 2

**Explanation.** Optix follows classical OOP: editing a Type propagates the change to ALL existing instances. This is the core benefit of building reusable Types — fix once, fix everywhere. Aliases let each instance still target different underlying data.

### Q7. Which Optix object lets you trigger a piece of NetLogic when a property of another object changes?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. VariableChange event ✅
  2. DataBindObserver
  3. PollingTask
  4. Alarm trigger
  5. Timer
- **Correct:** 1

**Explanation.** Variables (and many other objects) expose a VariableChange event in the Events Panel. Bind a Method or Command to it to react to value changes. PeriodicTask is for time-based polling; Alarms react to threshold conditions, not arbitrary property changes.

### Q8. What is the difference between a Command and a Method in the Events Panel?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Commands are async; Methods are sync
  2. Commands are predefined actions (SetValue, CallMethod, InvokeDialog...); Methods call C# NetLogic functions ✅
  3. Methods only run at design-time
  4. Commands require a Pro license
  5. There is no difference
- **Correct:** 2

**Explanation.** Commands are a fixed catalog of declarative actions wired in the editor (no code). Methods invoke a custom C# function defined in a NetLogic. For simple UI behaviour use Commands; for complex logic, write a NetLogic Method.

### Q9. Name the Optix object that is dragged onto a screen and bound to a Variable to draw a real-time chart from a DataLogger.

- **Type:** Fill-in-the-Blank  ·  **Time:** 90s
- **Accepted answers:** TrendPen, Trend, Historical Trend, Trends

**Explanation.** The Trend widget plots variables over time using TrendPens. For historical playback configure it to read from a DataLogger; for live values bind directly to variables. Each curve is a TrendPen child of the Trend.

### Q10. Best practice for binding UI widgets to PLC tags is:

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. Bind the UI widget directly to the Net (driver) variable
  2. Bind UI to a Model variable, which mirrors the Net variable via a DynamicLink ✅
  3. Use only NetLogic to read tags
  4. Copy the value to a Session Variable in every screen
  5. It does not matter for performance
- **Correct:** 2

**Explanation.** Always go through the Model layer: PLC -> Net (driver) -> Model variable -> UI binding. This decouples the UI from the comm driver, allows offline UI work, simplifies refactoring and enables reuse with different controllers.

### Q11. Which of these are converters/transformations available on a DynamicLink in Optix? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Linear ✅
  2. Expression ✅
  3. Conditional ✅
  4. Bit Selector ✅
  5. Indexed ✅
- **Correct:** 1,2,3,4,5

**Explanation.** All five are common DynamicLink conversion modes. Bit Selector extracts a single bit from a numeric variable (handy for status words). Expression and Conditional cover free-form formulas and if/then branches respectively.

### Q12. Which property must be set on a NavigationPanel button to switch the content of the central area?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. TargetScreen ✅
  2. ContentTarget
  3. PageTo show
  4. ScreenName
  5. TargetURL
- **Correct:** 1

**Explanation.** Each NavigationPanel item references a TargetScreen. The NavigationPanel switches the central ScreenContainer to that screen on click. (Exact property name may vary slightly with version; the concept of a target-screen reference is what matters.)

### Q13. When using the Polymorphism feature shown in M05 (a 'MotorWidget' driven by an Alias), what happens at runtime?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Each MotorWidget instance shows the data of the Motor instance assigned to its Alias ✅
  2. All MotorWidgets show the same data
  3. The widget refreshes only on screen open
  4. Aliases are evaluated only at design time
  5. It requires a NetLogic per widget
- **Correct:** 1

**Explanation.** The Alias is resolved per instance, so every MotorWidget renders the data of its OWN assigned Motor object. This is the building block for reusable equipment widgets and is one of the most powerful design patterns in Optix.

### Q14. Which event is best suited to run a NetLogic Method when the user clicks a Button?

- **Type:** Multiple Choice  ·  **Time:** 45s
  1. Loaded
  2. MouseClick ✅
  3. ValueChanged
  4. Triggered
  5. OnRender
- **Correct:** 2

**Explanation.** Buttons expose a MouseClick event. Bind a Method (or a Command) to it from the Events Panel. Loaded fires once when the screen is loaded; ValueChanged is for variables/inputs; Triggered is on Timers.

### Q15. A 'Sequential Animation' built with Events and a Timer is best used for:

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Heavy data processing on the UI thread
  2. Multi-step visual feedback (e.g. blinking + colour change + move) ✅
  3. Replacing all NetLogic in the project
  4. Generating reports
  5. Communicating with the PLC
- **Correct:** 2

**Explanation.** Sequential Animations chain visual steps (color, position, opacity, etc.) using Timer-driven events to deliver feedback to the operator. Heavy logic should stay in NetLogic / RuntimeNet, not in UI animations.

---

## Day 3 — M07 → M11 (30 min)

### Q1. Which database engine powers the Embedded Database (Store) in FT Optix?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. MySQL
  2. PostgreSQL
  3. SQLite ✅
  4. Microsoft SQL Server
  5. InfluxDB
- **Correct:** 3

**Explanation.** The Embedded Database is SQLite. Use it for self-contained apps; for high-volume or multi-app scenarios switch to ODBC (SQL Server, MySQL, PostgreSQL) or InfluxDB for time-series.

### Q2. In the Optix Store, which SQL dialect is supported by the Embedded engine?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. T-SQL extensions
  2. MySQL-specific functions
  3. SQLite SQL (a subset of standard SQL) ✅
  4. Oracle PL/SQL
  5. InfluxQL only
- **Correct:** 3

**Explanation.** Embedded means SQLite, which supports its own SQL dialect — close to standard SQL but with specific type-affinity rules. Avoid vendor extensions; for advanced features use ODBC against a full RDBMS.

### Q3. What is the minimum set of Optix objects to LOG a variable to history?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Just a Variable
  2. DataLogger only
  3. DataLogger + Database (Store) ✅
  4. Trend + Database
  5. EventLogger + Database
- **Correct:** 3

**Explanation.** A DataLogger needs at least one Store (Database) configured to persist samples. The Trend then renders historic data from that Store. Without a Store the DataLogger has nowhere to write.

### Q4. Which Alarm types are available natively in FT Optix? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Digital ✅
  2. Level (Limit) ✅
  3. Rate of Change ✅
  4. Deviation ✅
  5. Discrepancy ✅
- **Correct:** 1,2,3,4,5

**Explanation.** Optix supports Digital, Level (Limit), Rate of Change, Deviation, and Discrepancy alarms. Rate of Change activates when the change rate of the value reaches one or more configured limits (verified against the official Alarm types documentation).

### Q5. What is required to persist Alarm HISTORY (so the operator can query past alarms)?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Just enable Alarms
  2. Alarms + EventLogger + Database ✅
  3. Alarms + Trend + Store
  4. AuditTrail
  5. Recipes + Database
- **Correct:** 2

**Explanation.** Alarms generate live state. To keep an audit-able history you need an EventLogger configured to a Store. This is also why the token budget for 'Alarms with history' is Alarms + EventLogger + Database (3 tokens, not 1).

### Q6. A Recipe Schema is best described as:

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. The values written to the PLC for one product
  2. The TEMPLATE/structure that defines which fields a recipe contains ✅
  3. A backup of the Optix project
  4. A type of UI screen
  5. A NetLogic class
- **Correct:** 2

**Explanation.** The Schema is the structural definition (fields, types, target tags). A Recipe (instance) holds concrete values for those fields. Many recipes share one schema — that is the whole point of the schema/instance separation.

### Q7. Which Optix object exposes a UI to log in / log out users at runtime?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. LoginButton
  2. User Editor widget
  3. AuthGate
  4. LoginForm widget ✅
  5. User Login dialog
- **Correct:** 4

**Explanation.** Use the built-in LoginForm widget (or build your own using NetLogic + the Users API). The User Editor is a designer-side tool to manage the user database, not a runtime login screen.

### Q8. Which security mechanisms can FT Optix use for user authentication? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Local Users database ✅
  2. Active Directory / LDAP ✅
  3. OAuth2 ✅
  4. OPC-UA token
  5. Domain Auth ✅
- **Correct:** 1,2,3,5

**Explanation.** Optix supports Local users, Active Directory / LDAP, OAuth2 and the broader 'Domain Auth' feature. 'OPC-UA token' is not an authentication mechanism — OPC-UA uses certificates, username/password or anonymous depending on the endpoint policy.

### Q9. When you act as an OPC-UA SERVER, the value of 'NodesToPublish' must reference:

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. Net (driver) variables only
  2. The exact nodes you want to expose, typed as NodePointers ✅
  3. The whole Model node
  4. A NetLogic class
  5. Companion Spec nodes only
- **Correct:** 2

**Explanation.** NodesToPublish is a list of NodePointer references to the exact nodes you want exposed by your OPC-UA server. A common bug (documented in repo memory) is using a wrong path or wrong NodePointer type and silently publishing nothing.

### Q10. Which security mode requires the OPC-UA SERVER to ALWAYS present a certificate?

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. None / Anonymous only
  2. Sign and SignAndEncrypt ✅
  3. Only when the client requests it
  4. Never — certificates are optional
  5. Only with username/password
- **Correct:** 2

**Explanation.** For Sign and SignAndEncrypt the server MUST present a certificate so the client can verify it. Even in 'None' the server may still send a certificate (depending on endpoint config), but encryption/signing is what makes it strictly required.

### Q11. When you Deploy to the Emulator, where does the Runtime actually execute?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. On the target HMI panel
  2. In the cloud
  3. Locally on the developer PC ✅
  4. Inside Studio's process
  5. On the Update Server
- **Correct:** 3

**Explanation.** The Emulator runs the compiled application on the developer PC for fast iteration. Transfer to Target deploys to the actual HMI / iPC via the Update Server installed on that target.

### Q12. What does enabling 'Encryption' at deployment time imply?

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. Only YAML files are encrypted
  2. The deployed application package is encrypted with a hardware-bound key on the target ✅
  3. The Runtime asks for a password at every start
  4. The project source code is sent to the cloud for encryption
  5. Network traffic is automatically encrypted
- **Correct:** 2

**Explanation.** Encryption uses a HARDWARE-BASED key bound to the target. The whole deployed package (YAML, NetLogic assemblies, ProjectFiles) is encrypted on disk and cannot be moved to a different device. Only the local UpdateServer can decrypt and update it.

### Q13. On a Windows iPC, the standard way to make the Runtime auto-start at user login is:

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Register a Windows service manually
  2. Put a shortcut to the application in shell:startup ✅
  3. Edit the registry HKCU\Run
  4. Use Task Scheduler with the highest privileges
  5. It auto-starts by default with no configuration
- **Correct:** 2

**Explanation.** Drop a shortcut to the deployed application in the user's shell:startup folder. The Runtime then launches when the user logs in. Service-based deployment is also possible but is a different pattern (see M11 / M18 deployment patterns).

### Q14. Which Optix tool lets you upload a deployed project back from the target for editing?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Source Transfer (when the target stored the source) ✅
  2. Git pull from the target
  3. Manual XML import
  4. Copy the YAML from the target manually
  5. Not possible without rebuilding
- **Correct:** 1

**Explanation.** If 'Source Transfer' was enabled at deployment time, the source is stored alongside the binary on the target and can be uploaded back via the UpdateServer. Without it you cannot recover the editable project from a deployed-only package.

### Q15. Which Embedded device type comes with a PRE-INSTALLED Runtime entitlement out of the box?

- **Type:** Fill-in-the-Blank  ·  **Time:** 60s
- **Accepted answers:** OptixPanel, OptixPanels, Optix Panel

**Explanation.** OptixPanels (Compact and Standard) ship with a pre-installed entitlement — no manual License Manager activation required. Open devices (Windows iPCs) must be activated manually via the License Manager.

---

## Day 4 — M12 → M19 (30 min)

### Q1. Which Optix node holds the localized strings used by the UI?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Locale
  2. Translations ✅
  3. Languages
  4. Resources
  5. Strings
- **Correct:** 2

**Explanation.** Translations is the central node where each label has one row per supported Locale. The Translation Editor is a built-in tool; Languages is the list of enabled locales; Locale represents the runtime session language.

### Q2. To switch ALL widgets between SI and US units at runtime, you change:

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Each widget's display format individually
  2. The session Measurement System ✅
  3. The PLC tag scaling
  4. The DataLogger sampling rate
  5. The DynamicLink mode
- **Correct:** 2

**Explanation.** Optix has a Measurement System concept (SI / US / Imperial / Custom). Variables declared with engineering units are converted automatically based on the active session measurement system, with no per-widget changes.

### Q3. Which method is the recommended way to GENERATE a PDF report from NetLogic?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. report.Print()
  2. report.GeneratePDF(...) ✅
  3. report.Export()
  4. Project.Current.PrintReport(...)
  5. ReportEngine.RenderHtml()
- **Correct:** 2

**Explanation.** Reports expose a GeneratePDF(...) method. Typical use: Project.Current.Get<Report>("UI/Reports/MyReport").GeneratePDF(<output path>, <params>).

### Q4. Which command saves the project AND creates a Git commit in one step (Pro only)?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Save
  2. Save & Commit ✅
  3. Push
  4. Stage
  5. Sync
- **Correct:** 2

**Explanation.** 'Save & Commit' from the Studio toolbar persists the YAML changes to disk AND creates a Git commit on the local branch. Push then sends commits to the remote (e.g. GitHub).

### Q5. Which Optix files SHOULD be tracked in Git for an HMI project? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 90s
  1. Project YAML files ✅
  2. ProjectFiles/ (assets used by the project) ✅
  3. NetLogic .cs source files ✅
  4. bin/ and obj/ build output
  5. .vs/ Studio cache
- **Correct:** 1,2,3

**Explanation.** Track project YAML, ProjectFiles assets and NetLogic sources. Build output (bin/obj) and IDE caches (.vs) must be excluded via .gitignore — they are regenerated and would create huge, noisy diffs.

### Q6. Which NetLogic type has a runtime instance and reacts to lifecycle events like Start/Stop?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Design-Time NetLogic
  2. Runtime NetLogic ✅
  3. Project Hook
  4. Static helper
  5. ExportMethod class
- **Correct:** 2

**Explanation.** Runtime NetLogic instances live for the lifetime of their parent node and expose Start/Stop (and other) lifecycle hooks. Design-Time NetLogic only runs inside Studio (e.g. ExportMethod buttons in Properties).

### Q7. Inside a Runtime NetLogic, what is the difference between Owner and Project.Current?

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. They are the same
  2. Owner is the NetLogic's parent node; Project.Current is the project root ✅
  3. Owner is read-only; Project.Current is read-write
  4. Owner is async; Project.Current is sync
  5. Project.Current works only in Design-Time
- **Correct:** 2

**Explanation.** Owner = the node that owns this NetLogic (relative navigation, reusable). Project.Current = the project root (absolute paths). Prefer Owner for reusable libraries; absolute Project.Current paths break reuse and are a common anti-pattern.

### Q8. Which version of MQTT does the Optix MQTT client/broker comply with?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. 3.1
  2. 3.1.1
  3. 5.0 ✅
  4. Sparkplug B only
  5. Both 3.1.1 and 5.0
- **Correct:** 3

**Explanation.** Per FT Optix 1.7.2 documentation the MQTT support is compliant with MQTT 5.0 (publisher / subscriber). Sparkplug B is NOT in the current docs.

### Q9. When using Docker to run the FT Optix Runtime, which is the supported base image family?

- **Type:** Multiple Choice  ·  **Time:** 75s
  1. Alpine
  2. Ubuntu 22.04 ✅
  3. Debian 11
  4. Windows Nano Server
  5. RHEL 9
- **Correct:** 2

**Explanation.** FT Optix Runtime containers are based on Ubuntu 22.04. Two approaches are documented: an official image you customise, or a Dockerfile you build from scratch on top of Ubuntu 22.04.

### Q10. What is the FIRST place to look when a Runtime feature behaves unexpectedly?

- **Type:** Multiple Choice  ·  **Time:** 45s
  1. The Project Browser
  2. The Output Panel / log files ✅
  3. Restart Studio
  4. Ask the user
  5. Re-deploy with encryption disabled
- **Correct:** 2

**Explanation.** Always start with the Output Panel (Studio) and the Runtime log files on the target. Most issues — bad bindings, missing certificates, license problems, NetLogic exceptions — are logged with enough detail to point at the cause. M17 covers log paths for Studio, Runtime and OptixPanel.

### Q11. When attaching a debugger to a running NetLogic, which IDEs are documented to work?

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Visual Studio 2022 only
  2. VS Code only
  3. VS Code AND Visual Studio 2022 ✅
  4. Notepad++
  5. Studio's built-in debugger
- **Correct:** 3

**Explanation.** Both VS Code and Visual Studio 2022 can attach to the Optix Runtime process. M17 shows the exact 'attach to process' workflow for both. The Optix IDE itself does not host a debugger.

### Q12. When a deployed Runtime crashes on Windows, which artifact lets you do a post-mortem analysis?

- **Type:** Multiple Choice  ·  **Time:** 90s
  1. The .optixproject file
  2. The user.log file only
  3. A crash dump (.dmp) plus the cdb_*.txt summary, opened in WinDbg ✅
  4. The Project Diagnostic XML
  5. Nothing — a redeploy is required
- **Correct:** 3

**Explanation.** FT Optix produces a Windows minidump (.dmp) and a paired cdb_*.txt summary on a crash. Open the .dmp in WinDbg and run !analyze -v for a guided fault analysis. The cdb_ file already contains the loaded modules and a stack snapshot that often points at the root cause.

### Q13. Which of these are considered Performance BEST PRACTICES per the official documentation? (select all that apply)

- **Type:** Checkbox  ·  **Time:** 120s
  1. Keep node count under control (use Types instead of duplicates) ✅
  2. Snap UI elements to multiples of 8 pixels ✅
  3. Use one Database for everything regardless of load
  4. Dispose of NetLogic resources (timers, subscriptions) on Stop ✅
  5. Run untyped DynamicLinks for maximum flexibility
- **Correct:** 1,2,4

**Explanation.** Best practices documented in M18 include: control node count via reusable Types; use the 8-pixel UI grid; properly dispose of resources (timers, event handlers, subscriptions) on Stop to avoid leaks. Sharing one DB regardless of load and running untyped DynamicLinks are anti-patterns.

### Q14. What is the default extension of a CERTIFICATE FILE used by FT Optix for OPC-UA security?

- **Type:** Fill-in-the-Blank  ·  **Time:** 60s
- **Accepted answers:** .der, der

**Explanation.** Optix stores OPC-UA certificates in DER format (.der). Private keys are typically .pem. The appendix (M19) clarifies that '.pem == private key' is an oversimplification — .pem is just a textual encoding container.

### Q15. ODBC databases supported by FT Optix include:

- **Type:** Multiple Choice  ·  **Time:** 60s
  1. Only SQL Server
  2. Only SQL Server and MySQL
  3. SQL Server, MySQL and PostgreSQL (plus generic ODBC) ✅
  4. Only Oracle
  5. Only InfluxDB (no relational ODBC)
- **Correct:** 3

**Explanation.** Beyond SQL Server and MySQL, PostgreSQL is supported via the official PostgreSQL ODBC driver and any other DB exposing a 64-bit ODBC driver can be used as a generic ODBC source. The DSN name in Optix must match the one configured in the Windows ODBC Data Source Administrator.

---
