# Globe & Homestead — Universal Rebuild

This folder is the isolated foundation for the new cross-platform game. It does not replace the existing game at the repository root.

## Current foundation
- Semantic HTML with a skip link, clear headings, labeled settings, and polite screen-reader status announcements.
- Responsive browser-first layout for phones, tablets, and desktop.
- Keyboard-visible focus, scalable text, high-contrast mode, and reduced-motion preference.
- Explicitly labeled prototype actions; planned systems are not represented as finished features.
- No payment, subscription, or paid accessibility controls.

## Product commitments
- Free at launch: no subscriptions, paywalls, or required purchases.
- Solo and multiplayer are both core modes.
- Real-world geography will use appropriately licensed map data. Fictional businesses, properties, malls, and service brands will be original.
- Accessibility is a release requirement across VoiceOver, TalkBack, NVDA, JAWS, keyboard, touch, and supported controllers.
- Player safety, blocking, muting, reporting, and abuse prevention are required for online systems.

## Planned architecture
1. Client: responsive web application, progressively enhanced for installable browser use and later native packaging where appropriate.
2. Game services: authenticated player profiles, saved worlds, inventories, jobs, economy, and permissions behind a versioned API.
3. Realtime services: shared chat and multiplayer sessions with durable state, reconnect handling, moderation, and abuse controls without arbitrary ordinary-player message quotas.
4. World data: licensed real-world geographic base data plus original fictional game locations and player-built content.
5. Accessibility layer: shared announcements, focus management, input abstraction, captions, audio controls, reduced motion, contrast, and scalable interface settings.

The existing Cloudflare worker and data services must be audited before any migration. Existing player data and production services must not be deleted or overwritten during the rebuild.

## Development rules
- Keep this work on the universal-rebuild branch until the owner approves a release.
- Do not push rebuild work to main or change the existing production service.
- Test with actual screen-reader users and devices; automated checks alone are insufficient.
- Verify licenses for maps, imagery, and audio before shipping.
- Record what is implemented versus planned in every release note.