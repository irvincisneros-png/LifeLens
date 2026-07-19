# Manual browser matrix

Record date: 18 July 2026 (Australia/Sydney)  
Build under review: `1.0.0-rc.1`  
Host: macOS 26.5.2 (25F84)

This is an execution record, not a compatibility guarantee or human accessibility sign-off. Automated browser evidence is recorded separately in `STAGE_7_AUTOMATED_AUDIT.md`.

| Browser | Version | Executed checks | Result | Boundary |
| --- | --- | --- | --- | --- |
| Safari | 26.5.2 | Loaded `/` and `/microscope`; confirmed the semantic control tree; selected and centred a specimen with native pointer input; entered `400` using native keyboard input and activated **Check**; received the correct `10× × 40× = 400×` feedback and a local Developing record; opened browser print preview, observed a nine-page preview, then cancelled without printing | Pass for the listed smoke path | Offline mode, assistive technology, every route and destructive reset/import flows were not manually exercised in Safari |
| Google Chrome | 150.0.7871.127 | Installed-browser Playwright project executes the released route, keyboard, responsive, offline, privacy, print/export-failure and interaction suites | See final automated audit counts | Automation is not a substitute for classroom or assistive-technology review |
| Microsoft Edge | Not installed | None | Not run | Remains an external browser-coverage gate |

## Safari input note

Programmatic value assignment alone did not notify the React input state. Native click, select-all, typing and button activation did. This is why the successful smoke path used native browser input semantics rather than DOM value injection.

## Print and safety boundary

Safari print preview was opened only to inspect layout and page count. It was cancelled, so no printer, PDF destination or external application was changed. Network state was not disabled manually; offline behavior remains supported by automated service-worker tests and still requires the documented human/browser review.
