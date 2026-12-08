# Audio City Life — Image and Scene Description Standard

Picture descriptions are a required part of the game, not optional extra content.

## Rules for every visual asset
1. Every meaningful picture, character portrait, animal, vehicle, building, map, inventory item, and illustration must have a concise screen-reader name.
2. Complex scenes must also have a fuller description that explains the important objects, their relationships, and relevant orientation or position.
3. A picture's description must not guess details that are not actually visible or known.
4. Decorative art must be marked decorative so screen readers do not hear repeated, meaningless labels.
5. Never make a player rely on a picture, color, animation, or sound alone to complete an action.
6. Update descriptions whenever the image changes. Do not reuse an old description for a different image.
7. Use plain, natural language. Describe what matters to gameplay first; avoid marketing language and unnecessary visual flourishes.

## Description levels
- **Short label:** the name heard while moving through a list, such as "Brown tabby cat, sitting".
- **Picture description:** one or two sentences describing the visible subject, such as "A brown tabby cat sits upright with its tail curled around its front paws. It has dark stripes, a white chin, and green eyes."
- **Detailed scene description:** for complex artwork or navigational scenes, describe the layout and meaningful positions, such as "The market entrance is straight ahead. The checkout counter is on the right, with three grocery aisles extending toward the back wall."

## Game-specific coverage
- **Animals:** species or breed only when verified, coat or markings, posture, visible features, and any gameplay-relevant state. Never invent a breed from appearance alone.
- **Characters:** clothing, visible accessories, posture, and relevant animation state. Do not infer a player's identity or personal traits.
- **Maps and navigation:** cardinal direction or relative position, landmarks, routes, hazards, and accessible equivalent directions. A map description must state whether it is schematic or geographically accurate.
- **Buildings and interiors:** entrance, exits, service counters, important objects, and where they are located relative to the player.
- **Vehicles and inventory:** object type, distinguishing features, and any condition or status that matters to gameplay.
- **Charts and status displays:** summarize the underlying values in text; do not rely on visual bars or colors alone.

## Testing checklist
- VoiceOver on iPhone and iPad.
- TalkBack on Android.
- NVDA and JAWS on supported desktop browsers.
- Keyboard-only navigation and visible focus.
- Text scaling, high contrast, and reduced motion.
- Ask blind and low-vision players whether descriptions are understandable and useful.

## Current browser test
The starter-neighborhood illustration has both SVG title/description metadata and a visible "Picture description" paragraph. Each of the three starter locations also has a text description. This is the initial example, not proof that every future game asset has been completed or tested.
