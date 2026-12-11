# Globe & Homestead — Audio Engine Migration Plan

Status: implementation plan committed to the isolated `universal-rebuild` branch. This is not a claim that the new browser prototype already has a production audio engine.

## What already exists

The legacy game at the repository root has a substantial Web Audio implementation and a large recorded-sound library. Its existing engine includes a shared AudioContext, master and effects/ambience/weather/voice buses, decoded-buffer caching, one-shot and looping playback, stereo positioning, ambience transitions, and vehicle engine playback that adjusts recorded engine loops with simulated RPM. The legacy code also has synthesized/procedural fallbacks for some cues. The universal browser prototype does not yet use that engine: it currently creates separate AudioContexts for footsteps, vehicle previews, notification tones, and building previews.

## Direction

Port and adapt the proven parts of the existing engine instead of starting from zero. Keep the new implementation modular and owned by Globe & Homestead, with no dependency on the legacy game's global state or UI.

## Target architecture

- One lazily created AudioContext, resumed only after a real user gesture (required by browser autoplay policies).
- A master bus plus independently adjustable `ui`, `sfx`, `vehicle`, `ambience`, `weather`, `music`, and `voice` buses.
- A central asset manifest. Every recorded asset must include its filename, event/category, source URL, creator, exact license, attribution requirement, review date, and approval status.
- A shared decoded-audio cache; lazy loading for large assets; a bounded pool for overlapping one-shot sounds.
- Loop handles with smooth fade-in/fade-out and reliable stop/cleanup; no orphaned AudioContexts or runaway timers.
- Stereo panning and distance attenuation where useful, with a mono-safe fallback.
- Recorded engine loops with controlled playback rate/volume for vehicle RPM and acceleration. Do not synthesize a sound and describe it as a real engine recording.
- Persistent master/channel settings, mute, reduced-audio options, and a clear fallback when audio is unavailable.
- Audio descriptions and text equivalents for meaningful events. No gameplay instruction or safety-critical information may be communicated by sound alone.

## Asset and licensing rules

- Reuse the existing `sounds/` library only after confirming the individual file's source and license in the asset register. The legacy README describes its sound library as CC0 or Pixabay; retain the evidence for each asset and verify that its license permits commercial game use and redistribution.
- Prefer locally hosted, versioned assets in this repository. A remote CDN may be a fallback, never the only copy for core cues.
- Use genuine recordings for real-world effects (footsteps, engines, animals, weather, water, doors, crowds, appliances, and transport). Do not use synthesized or AI-generated effects as substitutes for real-world recordings.
- Original synthesized music or clearly abstract interface tones may be considered separately, but they must never be represented as field recordings or realistic environmental effects.
- Do not ship an asset with unknown provenance, unclear licensing, or an unverified source page.

## First implementation slice

1. Add the standalone `GHAudioEngine` module and a reviewed asset manifest.
2. Replace the prototype's independent AudioContext creation with the shared engine.
3. Integrate a small approved starter set: UI confirmation/error, concrete footsteps, a door, one vehicle engine, and one ambient loop. Do not add an event until its matching recording is approved.
4. Keep unsupported events silent with a helpful text status rather than playing a misleading substitute (for example, do not play a door chime and call it an elevator sound).
5. Persist channel volumes and mute settings; unlock/resume on user interaction and handle iOS Safari/Android Chrome restrictions.
6. Add browser tests for cache reuse, channel gain, mute, loop stop/fade, missing assets, autoplay lock/recovery, and no unhandled playback errors.

## Release acceptance

- No sound starts before the player enables audio or interacts where the browser requires a gesture.
- Sound controls work on iOS Safari, Android Chrome, and current desktop browsers.
- Audio does not block gameplay if a file is missing, offline, or unsupported.
- All used recordings have verified provenance and a documented license.
- No audio-only instructions; captions/text descriptions remain available.
- No duplicate AudioContexts, unbounded playback pools, or sounds continuing after leaving a scene.
- Screen-reader and keyboard flows remain usable with audio muted.

## Scope and release safety

This migration is for the isolated Globe & Homestead browser build. Do not alter the existing production game, the repository `main` branch, Cloudflare services, or player data as part of this work. A small tested early-access build may be possible before the full audio catalogue is complete, but the game must label unfinished sound coverage honestly.