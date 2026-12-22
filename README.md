# Bunjamin Dullovi — portfolio, revision 7

Updated 12 November 2026. React + TypeScript + Vite + GSAP. A name-led software developer portfolio with one selected-projects section, experience and skills together, and a shared email contact popup.

## Run and deploy

Use Node 22.12+; Node 26 was used for verification.

    npm ci
    npm run dev

Production:

    npm run build
    npm run preview

Deploy `dist` to a static host. No backend key or runtime secret is required. The existing private Sites publication keeps its original identity/access; the downloadable source excludes `.openai/hosting.json` so another deployment does not accidentally reuse that Site.

The standalone HTML preview includes the production script, styles, image and font. Use the hosted site for actual contact submissions. Append `?motion=off` to preview reduced motion; OS reduced-motion preferences are also supported.

## Recruiter-facing order

1. Bunjamin Dullovi / Software Developer, short positioning statement and direct work/contact actions.
2. Three verified public repositories grouped in a responsive project grid.
3. Technoperia and freelance experience, UNT education, and technical skills.
4. Contact: Get in touch and pull-to-untangle both open the same native modal form.

Role titles, dates, degree details and employment achievements were not supplied, so none were invented. Edit `src/content.ts` to add confirmed details.

## Contact delivery — one-time setup

Recipient: Bunjamindullovi2@gmail.com.

The form posts to the documented FormSubmit AJAX endpoint. FormSubmit requires a first-time email activation. Submit once from the deployed domain, then click the activation link sent to the recipient inbox (check spam). Do not assume the initial setup message was delivered as a normal inquiry; submit a new test after activation to confirm receipt.

The form validates required fields, disables repeat submission while sending, includes a honeypot, handles timeout/provider/network failures and offers a direct email link. A provider activation response is not shown as successful delivery. The UI states that FormSubmit processes the visitor's name, email and message and links its privacy policy. No autoresponse or additional recipient is configured.

References: https://formsubmit.co/ajax-documentation and https://formsubmit.co/.

## Thread motion

One responsive SVG is generated from section geometry. The pen follows document height rather than a global path percentage, with a 180ms exponential smoothing constant. The motion is independent of display refresh rate, reverses with scrolling and snaps appropriately for distant anchor jumps. Reduced motion displays the full thread. Pulling at least 28px and releasing opens contact; keyboard activation opens the same popup without requiring dragging.

## Verified content and assets

- https://github.com/Buj0
- https://github.com/Buj0/ai-calorie-tracker — React/TypeScript/Drizzle application; preview artwork is an editorial architecture illustration.
- https://github.com/Buj0/bankhotel — HTML/CSS/JavaScript hotel, rooms and restaurant pages. WebP imagery is from that repository; image rights remain with their owners.
- https://github.com/Buj0/rebootbnb — React project; preview artwork is an original source illustration.

Self-hosted Inter license: `public/fonts/OFL.txt`. The broad black/ivory/red design direction was informed by the earlier supplied video and dakshgajjar.com; this implementation uses original copy, artwork and geometry.

## Verification

    node --experimental-strip-types --test tests/thread.test.ts tests/contact.test.ts

Fifteen tests cover arc-length/document-height mapping, reversal, responsive geometry, cubic sampling, frame-rate-independent damping, email payloads, activation handling and transport failures. This test command requires Node with TypeScript stripping support. Production build includes strict TypeScript checking. See `QA.md` for browser checks and delivery limitations.

## Refined thread and selective depth

The hero, project sweeps and experience route use shared cubic handles at every join. This keeps the tangent continuous as the path changes direction. The projects have one restrained sweep each; experience follows a calmer route with the existing completion cues. The final contact illustration and draggable endpoint are preserved exactly, checked against fixtures at four viewport widths.

One project window is raised visually and masks the line using its measured rotated corners. The thread briefly passes behind that window and reappears, while it stays in front elsewhere. The mask is recomputed after resize and font changes. Contact form behavior is unchanged.

The one approved FormSubmit setup test was sent on 12 November 2026. The provider confirmed it sent an Activate Form email to the recipient. Inbox delivery still requires activation; no second test was sent.

Hero refinement: one restrained S-shaped sweep runs from upper left to lower right, with no loops or direction reversals. Later section artwork, selective depth and the final contact illustration are retained.



Mobile scrolling now damps distance along the curve, ignores viewport-only redraws and uses cached pen positions with a vector underpass clip.

