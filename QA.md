# Verification — revision 7

12 November 2026:

- Strict TypeScript check and production Vite build passed.
- Thirteen regression tests passed, including damping at 60/120Hz and contact-provider success/activation/error handling.
- Production dependency audit: zero known vulnerabilities reported.
- Desktop 1440x900: all three project cards share the same grid row; four primary sections ordered introduction, selected work, experience/skills, contact. No horizontally clipped headings.
- Mobile 390x844 and 320x740: no document overflow or clipped headings. At 320px, the form fits a 281px-wide dialog with a 716px maximum height and internal scrolling.
- Shared contact popup opened by Get in touch, pointer dragging/releasing the thread and keyboard activation. Name field receives focus.
- Native required-name and invalid-email validation verified. Escape closes the popup and focus returns to its trigger. Mobile menu links close the menu and reach their sections.
- Reduced-motion route verified separately. Main content remains visible; intro skipped and moving tip hidden.
- Email transport logic was unit-tested. Actual inbox delivery requires the recipient to confirm FormSubmit's activation email; no delivery confirmation is assumed from an accepted HTTP submission.

Browsers: current Chromium-based in-app browser. Safari, Firefox and physical-device touch performance were not directly tested.

Illustrated path: project artwork anchors and experience/skill text bounds are measured after font and layout changes. A regression test verifies one continuous path, ordered cues for all measured projects/rows and the unchanged pull attachment on desktop/mobile. Contact delivery: FormSubmit confirmed that it sent the activation email for the one approved setup test; activation and inbox receipt have not been assumed.


Revision 5: mathematical checks verify matching nonzero tangent handles at all joins before contact, and exact preservation of the approved final contact geometry at 320/390/768/1440px including pulled states. Browser inspection confirms the cleaner mobile sweeps and the occasional line occlusion behind the rotated Rebootbnb window.


Hero regression: sampled geometry moves monotonically rightward and downward at 320, 390 and 1440px, ending at the lower-right edge. Existing join and contact-preservation checks remain in place.


14 November 2026 — mobile scroll correction:

- Replaced document-Y damping with arc-length damping, so shallow curves do not amplify a small swipe into a sudden burst.
- Removed forced pen resets on ScrollTrigger refresh and large scroll deltas. The line reads native scrolling directly, including momentum and reverse scrolling.
- Height-only viewport notifications skip geometry work when the measured page has not changed; the reading horizon stays stable through phone browser chrome changes.
- Replaced the full-page alpha mask with an even-odd vector clip, preserving the single Rebootbnb underpass. Cached curve samples now position the pen without a native SVG traversal on each frame.
- Production build passed. All 15 regression tests passed, including new arc-distance motion and cached-position tests. Approved contact shape fixtures remain exact.
- Browser checks at 390px and 320px CSS widths: no horizontal overflow, mobile navigation works, contact pull control opens the dialog by keyboard, name receives focus and Escape closes it. At 1440px, the three artwork cards still share one row. No application console errors observed.
- Testing used Chromium responsive view. Physical iOS/Android devices and sustained touch-frame performance are not directly verified; no hardware FPS claim is made.
