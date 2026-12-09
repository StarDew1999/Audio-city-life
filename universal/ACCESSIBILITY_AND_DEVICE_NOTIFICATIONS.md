# Accessibility and device notification release plan

## Accessibility is a release requirement

The game must remain usable without sight and must not depend on color, animation, pointer precision, or sound alone. Every action must have an accessible name, role, state, keyboard/touch operation, and a useful spoken result. Dynamic changes must be announced without repeatedly interrupting the player. Keep focus predictable when screens, dialogs, jobs, locations, and notification panels change.

### Screen-reader compatibility matrix

| Platform | Screen reader | Required manual release check |
| --- | --- | --- |
| iPhone and iPad | Apple VoiceOver | Setup, navigation, jobs, market, checkout, home, settings, notifications; rotor/heading navigation; focus order; live announcements |
| Android | TalkBack | Same core flows, swipe navigation, labeled controls, dialogs, announcements, touch exploration |
| Windows | NVDA | Firefox and Chrome; landmarks, headings, forms, buttons, live regions, keyboard-only operation |
| Windows | JAWS | Chrome and Edge; forms, dialogs, dynamic updates, browse/forms mode, keyboard operation |
| Windows | Narrator | Edge; landmarks, headings, control names/states, focus changes, live regions |
| macOS | VoiceOver | Safari; keyboard navigation, web rotor, form controls, dynamic announcements |

Automated axe/WCAG checks and Playwright tests are useful gates, but they do not prove compatibility with any of these screen readers. Do not mark a row verified until a person has completed the core flows with that actual screen reader and browser/device combination. Record OS, browser, screen-reader version, date, issues, and retest result. Do not claim "fully accessible" from automated tests alone.

### Required interaction checks

- Start, save, reload, and resume a character.
- Complete a job and hear a concise reward announcement.
- Navigate the store, add/remove products, check out, and hear the receipt and updated balance.
- Buy and move home furnishings.
- Change text size, contrast, motion, and sound preferences.
- Open notifications, hear unread count and notification content, mark read, and return focus sensibly.
- Use every feature with keyboard alone and with screen-reader touch/swipe navigation.
- Confirm no important information is conveyed only by sound, color, icon, or visual position.
- Check zoom/reflow, high contrast, reduced motion, captions/text equivalents, and error recovery.

## Device notifications

### Current implementation

The game has an in-game notification center, unread count, notification history, selectable generated alert tones, preview, volume/mute settings, and local browser preference storage. The service worker can receive a correctly formed Web Push event, show a system notification, and handle a notification click by focusing/opening the game and navigating to a safe in-game target.

### Not yet implemented / release blockers for real device delivery

- Authenticated player accounts and server-side notification preferences.
- A backend endpoint to create and revoke push subscriptions.
- Web Push sender and securely stored VAPID keys.
- Subscription/device-token storage, delivery worker, retry/expiry handling, and abuse protection.
- HTTPS production origin and browser permission/subscribe/unsubscribe UI with clear user consent.
- iOS installed-web-app Push API testing and Android browser/device testing.
- Native APNs integration for iOS app builds and FCM integration for Android app builds, if native delivery is used.
- Native permission prompts, notification categories/channels, deep-link routing, and device token lifecycle.
- End-to-end tests for foreground, background, closed-app, denied permission, revoked permission, offline, and duplicate delivery.
- Privacy controls, opt-out, quiet hours, and no sensitive personal details in lock-screen text.

Never request notification permission automatically on first load. Explain the benefit and ask at a moment the player chooses. Respect operating-system notification settings, Focus/Do Not Disturb, and user opt-out. Custom sounds are platform-dependent; the game must not promise that a chosen in-game tone will override system settings or work for every push notification.

## Release gate

A public browser release can proceed once core gameplay, in-game notifications, automated checks, keyboard access, and the supported screen-reader manual checks for the initial release scope have passed. Device push notifications should be labeled "not available yet" until the backend and real-device end-to-end tests above are complete. Do not hold the entire browser release indefinitely for future native push features, but do not advertise device push as working before it is.
