# Audio City Life — VoiceOver release gate

VoiceOver support is a release requirement. A passing automated scan is necessary but is not proof of a usable VoiceOver experience.

## Automated checks

The browser quality workflow runs axe-core against:
- Welcome screen
- Character setup
- Starter neighborhood

The scan checks WCAG 2.0/2.1 A and AA rules plus axe best-practice rules. Playwright also exercises accessible names on buttons and form controls, saved accessibility settings, and focus placement after entering the neighborhood.

## Required iPhone VoiceOver checks before public release

Run on a physical iPhone using the current supported iOS version and Safari. Repeat in the iOS app wrapper before App Store submission.

- Turn VoiceOver on before opening the game; complete character setup without sighted assistance.
- Swipe through every screen. Confirm headings, buttons, text fields, selectors, checkboxes, sliders, and status messages are announced with useful names and states.
- Use the Headings rotor to move between page sections. Use the Form Controls rotor to find and operate inputs.
- Confirm the keyboard does not appear unexpectedly and obscure important controls; confirm touch exploration finds every interactive element.
- Confirm focus is not lost, trapped, or moved unexpectedly when opening a section, changing location, accepting a job, completing a task, purchasing an item, or reloading a saved character.
- Confirm live announcements are concise and do not repeatedly interrupt the player. Important success, error, location, wallet, and job-state changes must be available as text and announced appropriately.
- Confirm decorative images are skipped and meaningful images have concise descriptions. Avoid duplicate or excessively long descriptions.
- Confirm all gameplay information conveyed by sound, color, animation, or pictures is also available in text or accessible controls.
- Confirm mute, sound volume, larger text, high contrast, and reduced motion settings can be found and changed with VoiceOver.
- Test with VoiceOver speech verbosity settings and larger system text; ensure labels remain understandable and controls remain operable.
- Repeat the core player journey: create character, visit places, accept and complete both jobs, check wallet, furnish home, reload, and continue saved character.

## Release decision

Do not mark VoiceOver support complete or publish the game until:
1. Automated accessibility scans pass with no unresolved serious or critical violations.
2. Keyboard and screen-reader-oriented browser tests pass.
3. A real iPhone VoiceOver walkthrough completes the core player journey without sighted assistance or blocking issues.
4. Any issues found are fixed and the affected tests are repeated.

Record the iPhone model, iOS version, browser/app version, test date, and issues found for each manual test session.
