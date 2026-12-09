# Mobile Store Preparation — Globe & Homestead

## Official product branding
- Official title: **Globe & Homestead**.
- Web/domain spelling: **Globe and Homestead**; intended domain: `globeandhomestead.com` (domain registration/ownership has not been verified).
- Store listing display name: **Globe & Homestead**.
- Working subtitle/tagline: **Your life. Your world.**
- Store listing copy below is a draft only. Do not publish until the app is genuinely release-ready and the owner approves submission.
- Preliminary Apple App Store and Google Play searches did not surface an exact listing under this full title. This is not a guarantee of listing-name acceptance, trademark availability, or domain availability.

## Current status
This is a preparation checklist, not a claim that the game is ready for store submission. The current browser test is an early prototype. It does not yet provide accounts, cloud saves, multiplayer, production content, final art, or release-grade QA.

## Mobile delivery approach
- Keep the browser game as the primary cross-platform build.
- A Capacitor 9.1.0 wrapper and native app configuration have been added. The web client is isolated in `web/`, and the native wrapper points to that folder. Android/iOS native projects still need to be generated, built, signed, and tested on the required development machines.
- Keep platform-specific features behind reviewed adapters (push notifications, purchases if ever approved, haptics, and native accessibility).
- Do not add paid gameplay, subscriptions, or paywalls. The launch plan is free.

## Required before Google Play submission
- A release-grade Android build, signed with a securely stored upload key.
- Google Play developer account and verified identity/contact details.
- Store listing: app name, short/full descriptions, icon, feature graphic, phone/tablet screenshots, and support contact.
- Public privacy policy and accurate Data safety disclosures based on actual data flows.
- Content rating questionnaire, target audience declarations, ads declaration, app access instructions, and permissions justification.
- Closed testing and device/accessibility QA, followed by production access review where required. Google currently requires new personal developer accounts created after November 13, 2023 to complete a closed test with at least 12 testers opted in continuously for 14 days before applying for production access; confirm whether the existing account type is subject to this rule.
- Verify current target API, testing, and account requirements in Play Console before submission.

## Required before Apple App Store submission
- Apple Developer Program membership and App Store Connect access.
- Release-grade iOS build, signing certificates, provisioning, and archive validation.
- Store listing: app name, subtitle, description, keywords, support URL, privacy policy URL, screenshots, and app icon.
- App privacy details, age rating, export compliance, content rights, and review notes.
- TestFlight testing on supported iPhones/iPads, including VoiceOver and Dynamic Type. An authorized App Store Connect role is required to submit a build for review.
- Review Apple's current design, privacy, and submission requirements before upload.

## Accessibility release gate
- VoiceOver and TalkBack can navigate every screen and action in a logical order.
- NVDA and JAWS browser testing is completed on supported desktop configurations.
- Every meaningful image has concise alternative text; complex scenes also have a fuller text description.
- No essential information is conveyed only through images, color, animation, or sound.
- Text scaling, contrast, reduced motion, captions, keyboard navigation, and touch target sizing are tested.
- Screen-reader announcements do not interrupt ongoing speech unnecessarily.
- Accessibility issues blocking core gameplay prevent release.

## Release safety
- Preserve the existing game, backend, and player data during development.
- Keep preview and production environments separate.
- Do not submit or publish to either store without the owner's explicit approval.
- Recheck official platform requirements immediately before submission; they can change.


## Official platform references checked December 8, 2026
- Capacitor documentation: https://capacitorjs.com/docs
- Capacitor iOS setup: https://capacitorjs.com/docs/ios
- Google Play testing requirements: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play testing tracks: https://support.google.com/googleplay/android-developer/answer/9845334
- Apple App Store submission: https://developer.apple.com/app-store/submitting/
- Apple App Review submission details: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/

Platform rules must be rechecked at submission time. A successful upload or completed checklist does not guarantee store approval.
