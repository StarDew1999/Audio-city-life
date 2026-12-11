# Globe & Homestead — Sound Asset Register

## Included in the browser prototype
- **Footstep on concrete** — Kenney asset distributed through 3D Valley's CC0 sound-effects library.
- Source page: https://3dvalley.com/sound-effects
- Direct MP3: https://static.3dvalley.com/kn/impact-sounds.footstep_concrete_000/footstep_concrete_000.mp3
- License stated by source: CC0; commercial use and redistribution allowed without attribution.
- Use: first sound test and a short footstep cue when the player visits a neighborhood location.

## Authentic-recording rule and candidate sources
- Audio City Life uses actual recordings only for in-world sound effects. Do not use AI-generated, procedural, or synthesized effects as substitutes for real-world sounds.
- The current Kenney/3D Valley concrete-footstep asset is CC0, but its public listing does not establish enough recording provenance to certify it as a genuine field recording. Treat it as provisional and do not count it as an approved authentic recording until its provenance is checked; replace it if that cannot be verified.
- Candidate for natural wildlife and environmental recordings: the National Park Service sound galleries. The NPS states these recordings were recorded in parks and are public domain; retain the requested NPS credit where appropriate: https://www.nps.gov/subjects/sound/gallery.htm and https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm
- Candidate for varied real-world recordings: Freesound. Verify each individual sound page and accept only CC0 or CC BY licenses that permit the intended game use; reject NonCommercial and unclear licenses. Example CC0 field recording: https://freesound.org/people/WhisperingEarth/sounds/799143/ (recorded with a mobile microphone; birdsong and distant dog bark).
- Candidate recordings are not yet integrated into the game. Each must be downloaded, auditioned, checked for provenance/license, stored with the project, and tested in-browser before being marked approved.

## Footwear-specific footsteps feature
- Design requirement: footsteps should reflect the character's equipped footwear, not use one generic sound for every outfit. Initial footwear categories: sneakers/trainers, high heels, boots, and dress shoes; additional shoe types can be added later.
- Where possible, pair footwear with the ground surface (for example, sneaker-on-concrete, heel-on-hard-floor, boot-on-gravel/wood) and walking/running pace. Do not simply pitch-shift or synthesize one recording to pretend it is another shoe type.
- Use several genuine takes per footwear/surface combination where available, with variation to avoid an obviously repeated loop. If no verified recording exists for a combination, use a clearly identified fallback or no shoe-specific sound; never mislabel another sound.
- Every candidate below is a research lead only. Listing/index metadata is not proof that the audio has been auditioned or that the original license has been independently confirmed. Before download/integration: preview the actual audio, inspect the original creator/source page and license, then download, prepare, and test it.
- Sneakers on gravel/leaves candidate: **01-21 Footsteps, sneakers on gravel and leaves.wav**, SpliceSound, Freesound ID 218304; listing reports CC0. https://freesound.org/people/SpliceSound/sounds/218304/
- High heels candidate: **Womens Shoes (3)**, OwlStorm, Freesound ID 151207; creator's page states CC0. https://freesound.org/people/OwlStorm/sounds/151207/
- Boots candidate: **Footsteps w Clothes Loop**, qubodup, Freesound ID 816018; listing reports CC0; described as heavy boots on tile with clothing movement. https://freesound.org/people/qubodup/sounds/816018/
- Dress shoes candidate: **Footsteps one person CLEAN**, RaggedyAngst; SoundSpool listing reports CC0 and links to Freesound. Verify the original Freesound license before use. https://soundspool.com/sounds/footsteps-one-person-clean
- Status for all footwear candidates: **not auditioned by the project team, not downloaded, and not integrated**. Do not claim these are in-game sounds yet.

## Production requirements
- Keep a record of each sound's exact source, creator, license, and original filename before shipping.
- Prefer genuine field recordings for animals and real-world environments when the recording and license are verified.
- Do not describe generated or synthesized audio as a real animal recording.
- Provide independent effects and ambience volume controls, a mute option, and text descriptions for meaningful audio cues.
- Do not rely on sound alone for any gameplay information.
- Test on iOS Safari, Android Chrome, desktop browsers, and with screen readers. Browser audio must begin only after a user gesture where required by browser autoplay rules.

## Not yet included
This is a first audio integration step, not a complete soundscape. Animal calls, vehicle engines, doors, weather, ambient city sound, and music still need individually verified assets and gameplay triggers.

## Verified field-recording candidate for the next audio update
- **Walking on pavement.wav** by JohnsonBrandEditing — original Freesound page: https://freesound.org/people/JohnsonBrandEditing/sounds/244310/
- Recording notes: creator describes using an Olympus field recorder near their feet while walking around a parking lot; the recording includes pavement/concrete footsteps, some birds, and light wind.
- Format listed on the source page: WAV, 48 kHz, 24-bit stereo, 53.006 seconds, 14.6 MB.
- License listed on the original Freesound page: Creative Commons 0 (CC0), permitting commercial reuse without asking permission.
- Status: provenance and license checked from the original source listing; **not yet downloaded, auditioned, converted, or integrated**. Do not mark as an in-game asset until those steps and browser/device playback tests are complete.
- Source evidence: https://freesound.org/people/JohnsonBrandEditing/sounds/244310/


## Legacy sound library available for migration

The repository root contains an existing recorded-sound library and a mature legacy Web Audio implementation. The legacy root README describes its recordings as CC0 or Pixabay, and the legacy engine identifies Moodist-sourced recordings plus Kenney CC0 menu sounds. These assets are a migration source, **not blanket approval**: before a file is used by Globe & Homestead, verify its individual source page, creator, exact license, attribution terms, and commercial redistribution rights, then add that evidence to this register. Do not assume that every filename in `sounds/` is approved merely because it exists in the repository.

The legacy engine is a reference implementation to audit and adapt. The new browser prototype must use a single shared engine rather than creating separate AudioContexts for each preview. See `AUDIO_ENGINE_MIGRATION.md` for architecture and release acceptance criteria.
