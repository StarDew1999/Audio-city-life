# Travel, Real-World Geography, and Brand Clearance

Status: product requirements and release safeguards. This document does not mean travel or brand integrations are already implemented or legally cleared.

## Product direction

Audio City Life should grow into a connected, accessible world using real-world geography: actual countries, states/provinces, cities and towns, and road networks. Fictional businesses and characters exist within those real locations. The game must not substitute invented state or country names for real geography.

### Real-world geography model

- Use actual country names and their real administrative regions (states, provinces, territories, and equivalent divisions).
- Use actual city and town names and place them in the correct state/province and country. Preserve real geographic relationships so nearby destinations are actually nearby in the game world.
- Use real public road and highway names/numbers only when supported by the selected licensed geographic dataset.
- Use real airports, railway stations, ports, and other public travel hubs as factual destinations when the source data and use rights permit.
- Build fictional stores, malls, homes, employers, service providers, and transport brands into those real geographic settings. A real address or place name does not grant permission to use a business's logo, photos, interior design, or branding.
- The world directory should let players browse Country → State/Province → City/Town → Neighborhood → Destination, with accessible spoken descriptions and a text-based alternative to maps.
- Initial geographic coverage should be deliberately limited and accurate, then expanded region by region and country by country. Do not claim worldwide coverage until the data and travel routes exist.

## Travel systems (planned)

1. **Local and regional travel:** walk, drive, and use fictional rideshare, taxi, bus, and rail services between neighborhoods and nearby cities.
2. **Interstate travel:** connect cities across state borders; support road trips, intercity buses, and passenger rail where routes are designed.
3. **International travel:** add airports, flights, border crossings, destination countries, and return journeys in later stages.
4. **Travel activities:** discover destinations, plan trips, buy in-game tickets with earned game currency, check in, board, arrive, and travel with friends.
5. **Player businesses:** eventually allow players to own or work for fictional airlines, bus operators, rail companies, hotels, travel agencies, and delivery services.

Travel must be staged; do not represent a route, vehicle, border crossing, or destination as playable until it exists and has been tested.

## Accessibility requirements

- Every destination, route, terminal, gate, platform, ticket, and travel action must have a meaningful screen-reader name and description.
- Provide linear, screen-reader-friendly travel flows as an alternative to map-only navigation.
- Announce route changes, departures, delays, boarding, arrivals, and errors through accessible live regions without repeatedly interrupting the player.
- Never make visual maps, color, sound, or spatial positioning the only way to find or complete a journey.
- Support VoiceOver, TalkBack, keyboard navigation, scalable text, high contrast, reduced motion, and adjustable/mutable audio.
- Let players travel with friends without making any step dependent on sight.

## Real-world geography and data rights

- Prefer factual names for countries, states, cities, and public roads, but separately review the data source and its license.
- Do not copy map tiles, route geometry, business listings, photographs, descriptions, or database content from a provider unless the applicable terms expressly permit the intended use.
- Before selecting a mapping/geocoding/routing provider, record its attribution, redistribution, caching, offline-use, commercial-use, and attribution requirements.
- Keep a source-and-license register for every geographic dataset and asset.
- Real-world accuracy is a design goal, not permission to reproduce a third party's proprietary map product.

## Brand and location clearance policy

### Owner-approved in-game text references

The product direction now permits carefully limited, text-only references to real company and product names inside gameplay, such as a clearly labeled store directory or product catalogue. This is a design decision, **not a legal clearance or blanket permission**.

- Use names only where the reference is accurate, relevant, and reasonably necessary to identify the real-world brand or product.
- Render names as ordinary text in Globe & Homestead's original interface. Do not reproduce logos, branded graphics, packaging, product photography, distinctive trade dress, slogans, store layouts, uniforms, vehicle liveries, or copied app interfaces.
- Do not imply that a company sponsors, endorses, partners with, supplies, or operates the game, or that real companies accept game currency or fulfill simulated orders.
- Keep simulated purchases inside the game's fictional economy. No real-world transaction, redemption, cash-out, or affiliation is implied.
- Keep third-party brand names out of the App Store title, subtitle, keywords, promotional text, icon, screenshots, and other store metadata unless separately reviewed and expressly authorized. Store metadata must describe the game itself, not borrow another company's brand.
- Review each proposed brand/product reference for trademark, copyright, product-design, trade-dress, and territory/platform issues before public release. Obtain permission where required and keep the review record below.
- If a proposed reference is high-visibility, disputed, or uncertain, use an original fictional alternative until it receives qualified legal review.


### Default-safe production approach

- Use original fictional names, logos, packaging, uniforms, signage, vehicle liveries, store layouts, advertisements, and business descriptions.
- Fictional businesses may be inspired by broad business categories (grocery, clothing, coffee, electronics, delivery, rideshare), but must not imitate a particular company's distinctive branding, trade dress, slogans, app interface, or confusingly similar name.
- Use real geographic names as factual location references only after checking data-source terms and any relevant local rights.
- A real mall or venue may be represented by its real-world location with an original fictional venue name if the venue's name, logo, imagery, or distinctive design has not been cleared.
- Do not imply sponsorship, endorsement, partnership, or affiliation with a real company or venue.

### Required review before using a real brand

For each proposed real-world retailer, restaurant, mall, transport operator, vehicle maker, or other brand:

1. Record the exact proposed name, logo, visual assets, products, sounds, and in-game context.
2. Search relevant trademark registers and assess similarity, goods/services, territories, and likelihood of confusion. A quick web search is not legal clearance.
3. Identify copyright, design, trade dress, publicity, database, and other rights that may apply to the proposed assets or depiction.
4. Check whether written permission or a license is required; obtain and archive signed permission and scope/territory/duration evidence before release when needed.
5. Check whether the rights cover browser, iOS, Android, marketing screenshots, trailers, and future updates.
6. Have qualified intellectual-property counsel review uncertain or high-visibility uses before release.

A disclaimer does not cure unauthorized use. Do not ship an uncleared logo, brand identity, copied store design, product photography, or other protected asset.

## Brand and asset register (required)

Maintain a review record with these fields for each third-party item:
- Item / proposed brand
- Intended use and exact asset
- Rights holder
- Territory and platforms
- Trademark search date and result
- Copyright / design / trade-dress review
- Permission or license reference and scope
- Attribution wording, if required
- Reviewer and review date
- Status: fictional/original, factual reference reviewed, permission required, licensed, rejected, or pending

Only items marked original, reviewed factual reference, or licensed may enter a release build. Pending or rejected items must be excluded or replaced with fictional alternatives.

## App Store and release gates

- Follow the current Apple App Review Guidelines, especially accurate metadata, original app identity, and intellectual-property rules.
- Keep copies of permissions and licenses available for App Review if requested.
- Do not use third-party company names in app title, icon, screenshots, keywords, or promotional metadata in a way that suggests affiliation or improperly borrows their brand.
- Audit Android store requirements separately; Apple approval does not establish Google Play compliance.
- Audit all fonts, icons, music, sound effects, photos, 3D models, maps, datasets, and other third-party assets, not just store names.
- Do not promise App Store approval. Complete a legal and technical pre-submission review; the stores make the final decision.

## Rollout order

1. Create original fictional businesses and a small, accessible local travel loop.
2. Add connected city-to-city routes and validate geography-data licensing.
3. Add interstate journeys and accessible terminals.
4. Add international destinations, border/airport flows, and travel with friends.
5. Add real brands only after item-by-item clearance and documented permission where required.

## Current implementation status

This file records planned requirements and safeguards only. It does not add playable travel, real-world brand partnerships, legal clearance, or store approval.

## Interactive navigation implementation status

The browser prototype now includes a GPS-style *simulated* driving flow for the Charlotte-to-Toronto example. It advances through the listed highway corridor, calls out the two currently documented exits, supports a simulated side-street detour and missed-turn recovery, and saves trip progress in browser storage. It is not live GPS, turn-by-turn routing generated from road geometry, live traffic, or real-world vehicle control. Side-street detours are generic simulation steps, not claims about a particular mapped street.

A short neighborhood walking route provides sidewalk, pedestrian-path, and marked-crossing instructions. Pedestrian gameplay is designed around safe pedestrian infrastructure rather than walking in active vehicle lanes.

The airport directory currently names CLT, RDU, BUF, and YYZ as factual destinations. Airport check-in, flight schedules, gates, boarding, and air travel are not yet playable. A production navigation system still requires selection and licensing review of road-network, geocoding, routing, and map providers, plus route validation and device testing. Browser geolocation, if ever offered, must be opt-in, clearly explained, and never required for core gameplay.


## Airport journey prototype

The browser prototype now offers a saved, step-by-step airport practice journey between the listed real airports: terminal arrival, fictional airline check-in, security, gate wayfinding, boarding, a simulated flight segment, and arrival. The fictional carrier name is a placeholder original identity. The journey does not represent live airline schedules, real gate assignments, bookings, aircraft tracking, or real airport operating procedures. Real airport procedures and accessibility details must be researched and verified before representing them as authoritative. Real airline brands, schedules, logos, and booking integrations require separate rights and provider approval.
