# Push Notifications — Implementation and Release Gate

## What is implemented in the browser client
- The service worker handles incoming Web Push `push` events and displays a system notification.
- Notification payloads may include `title`, `body`, `notificationId`, and a safe in-app `target` fragment such as `#work-heading`.
- Tapping a system notification focuses or opens Audio City Life at that destination.
- The client focuses the requested destination after the player enters the game, so a notification tap does not send keyboard or screen-reader focus into a hidden game screen.
- Existing in-game notification preferences and notification history remain separate from operating-system notification permission.

## Required payload contract
```json
{
  "title": "A delivery is ready",
  "body": "Your parcel is ready for pickup.",
  "notificationId": "opaque-server-generated-id",
  "target": "#work-heading"
}
```

Never include private message content, sensitive account details, or unnecessary personal data in lock-screen notification text. Validate targets against a server-side allowlist before sending.

## Still required before background alerts can actually arrive
The current repository has no authenticated player accounts, notification API, device-token registry, push delivery worker, or production push credentials. Therefore the service worker can display a correctly routed notification when a valid push is delivered to it, but the game cannot yet register players or send real alerts while closed.

### Web / installable browser app
- Generate and store a VAPID key pair securely on the server.
- Ask for notification permission only after a clear, user-initiated opt-in.
- Create a Push API subscription and send it to an authenticated API over HTTPS.
- Store subscriptions per player and device; support revocation, expiry, and logout.
- Deliver Web Push through a server worker with retry, expiry, and deduplication.
- Configure a production service-worker scope and test on supported browsers/devices.

### iOS TestFlight and App Store
- Add and initialize the Capacitor Push Notifications plugin in a bundled native app entry point.
- Configure the Apple Push Notification service capability, signing entitlements, provisioning, and APNs credentials.
- Register for permission after opt-in, obtain the APNs device token, and securely associate it with the signed-in player/device.
- Route notification taps and cold starts through the same allowlisted destination contract.
- Provide native notification categories/actions only where they improve accessibility and user control.

### Android / Google Play
- Configure Firebase Cloud Messaging and Android notification channels.
- Register and securely associate FCM tokens with the player/device.
- Route notification taps and cold starts through the same destination contract.
- Test channel-level sound, vibration, mute, and Android notification permission behavior.

## Sound and accessibility behavior
- Operating systems control background notification presentation. Web Push cannot reliably force a custom sound on every platform.
- iOS custom notification sounds require short sound files bundled in the native app and included in the APNs payload; Android uses notification channels and platform sound settings.
- User-selected sound preferences must be honored by the server and native app. Quiet/muted choices must not be overridden.
- Notifications must remain understandable as text and accessible through VoiceOver/TalkBack. Do not make sound the only indication of an alert.
- Respect OS Focus / Do Not Disturb and per-app notification settings.

## Release gate
Do not claim background push is production-ready until accounts, server-side subscriptions/tokens, APNs/FCM credentials, secure delivery, preference synchronization, notification tap routing, and real-device closed-app tests are complete. TestFlight is a distribution channel, not a push delivery service by itself.
