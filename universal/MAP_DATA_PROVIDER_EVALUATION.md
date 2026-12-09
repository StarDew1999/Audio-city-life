# Map and Routing Provider Evaluation

Status: research and architecture decision record. No provider has been contracted, no paid service has been enabled, and no live routing has been connected to the game.

Reviewed: 2026-12-09

## Product requirements

Audio City Life needs a real, accessible street network for driving and walking. The system must support:

- Real road geometry, intersections, one-way restrictions, ramps, and named exits where present in the source.
- Separate routing behavior for cars and pedestrians; never route a pedestrian through a motorway or an inaccessible private road.
- Spoken/textual maneuver instructions, street names, route alternatives, rerouting, and a screen-reader-friendly linear itinerary.
- A map as an optional visual companion, never the only way to navigate.
- A small, verifiable launch region before expanding coverage.
- Commercial game distribution, with a documented right to use every data source, tile service, geocoder, and routing API.
- Predictable cost controls. Do not enable a paid plan, create a billable account, or incur usage charges without explicit owner approval.

## Candidate 1: OpenStreetMap data + self-hosted OSRM

**Potential fit:** strongest first technical prototype candidate, subject to license review and infrastructure planning.

- OpenStreetMap data is available under the Open Database License (ODbL). Public use requires attribution; distributing an adapted/derived database can trigger share-alike obligations. Review the ODbL with counsel before shipping.
- OSRM is an open-source routing engine that can import OpenStreetMap data. Its documented profiles include car, bicycle, and foot routing. OSRM can return route geometry and turn-by-turn instructions.
- Self-hosting avoids depending on the public community demo server for a commercial game, but creates operating work: regional extracts, updates, monitoring, capacity, backups, and abuse protection.
- The public OSRM demo endpoints are not a production service commitment and must not be used as the game's backend.

Decision: prototype behind a replaceable adapter using a small regional OSM extract only after the team has approved ODbL compliance and hosting. Do not publish a derived road database until share-alike implications are resolved.

## Candidate 2: MapTiler Cloud / MapTiler Server

**Potential fit:** possible hosted map display and data option, but game/export and commercial terms need direct confirmation.

- MapTiler's current Cloud pricing page lists a Free tier for testing, personal, or non-commercial use and a Flex tier starting at $30/month; usage beyond included quotas may incur extra charges.
- The same pricing page marks commercial use of exports for videos and games as requiring contact for commercial use. Do not assume an ordinary subscription authorizes every game use.
- MapTiler terms require visible MapTiler and, where applicable, OpenStreetMap attribution. Its Cloud terms restrict server-side caching/redistribution and commercial derivative datasets except where expressly permitted.
- MapTiler's on-prem Free tier is limited to non-commercial/evaluation use and up to 100 monthly active users; it is not a production-game license.

Decision: do not select or activate until MapTiler confirms in writing the intended browser/mobile game use, commercial distribution, user scale, map rendering, caching/offline behavior, geocoding/routing use, and attribution.

## Candidate 3: Mapbox

**Potential fit:** hosted maps and mobile SDK ecosystem; requires a detailed cost and terms review.

- Mapbox publishes usage-based pricing for web map loads and separate pricing guides for mobile SDKs and other services.
- The current public pricing page is not a total-cost estimate for this game's combination of web, iOS, Android, route requests, geocoding, offline behavior, and growth.
- Review the current Mapbox Terms of Service and product-specific terms for permitted game use, attribution, caching/offline downloads, data retention, and termination behavior before choosing it.

Decision: keep as a comparison candidate only. No account, token, SDK, or paid service has been configured.

## Recommended architecture

Implement a provider-neutral interface before committing to a vendor:

1. `geocode(query, locale)` returns candidate places with stable source IDs and coordinates.
2. `route(origin, destination, mode, preferences)` returns a route with ordered maneuvers and geometry.
3. `reroute(position, destination, mode, preferences)` returns a replacement route and a reason.
4. `reverseGeocode(position)` returns a named road/place only when supported by source data.
5. `getAttribution(sourceIds)` returns the exact attribution/license text and destination link required for the data used.

Normalized route response should preserve:
- Provider and dataset identifiers, dataset version/date, source object IDs, and license/attribution metadata.
- Mode (drive, walk, bicycle, transit when supported), distance, duration estimate, and route geometry.
- Ordered maneuvers: instruction text, spoken instruction, road name/ref, maneuver type, exit number only when sourced, distance to maneuver, and optional coordinates.
- Restrictions and confidence flags, including missing sidewalk/crossing/accessibility data.
- Alternative routes and reroute reason where provided.

Do not invent missing exit numbers, street names, sidewalks, traffic, travel times, or accessible crossings. If source data is incomplete, announce that limitation and offer a safe alternate route or destination.

## Release gates

Before enabling real routes:
- Record the exact data provider, source dataset, version/date, and region.
- Obtain written confirmation for commercial game use where provider terms are ambiguous.
- Complete ODbL/share-alike analysis if using OpenStreetMap-derived databases.
- Implement readable, reachable attribution on every relevant map screen.
- Document tile caching, offline storage, redistribution, and data refresh policy.
- Set usage limits and billing alerts; require owner approval before paid activation.
- Validate sample routes against authoritative local road information.
- Test driving and walking separately, including restricted roads, ramps, crossings, one-way streets, route deviations, and missing data.
- Test route instructions with VoiceOver, TalkBack, NVDA, and keyboard users; automated tests alone are not sufficient.

## Current implementation boundary

The existing Charlotte-to-Toronto journey is a scripted prototype. It is not connected to a routing engine, GPS, live traffic, or authoritative street geometry. The airport flow is also a simulation, not a booking or flight-status integration.

No provider has been selected and no real routing capability is claimed by this document.
