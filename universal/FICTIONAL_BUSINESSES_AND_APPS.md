# Fictional Business, Product, and App Catalog

Status: creative direction and proposed names only. None of the names below has been trademark-cleared, registered, or implemented in gameplay. Search and legal review are required before public release.

## Creative rule

Make the world feel familiar through everyday shopping and services, not by copying existing companies. Use original fictional company names, logos, slogans, app interfaces, packaging, uniforms, sounds, vehicle liveries, store layouts, and product designs. Do not use another company's logo, distinctive trade dress, screenshots, slogans, or confusingly similar name. Broad categories and familiar activities are the inspiration; the expression and identity must be original.

Real products can appear as generic product types (for example, running shoes, smartphones, cereal, detergent, pet food, or furniture). When a named brand is not licensed, create an original in-world product brand and product design. Avoid copying a real product's distinctive packaging or design.

## Proposed original retail businesses

These are working concepts, not cleared final names.

| Working name | Store type | Example inventory |
|---|---|---|
| FreshWay Market | Grocery | Produce, milk, bread, cereal, snacks, frozen food, cleaning supplies |
| SoleStreet | Shoes and athletic apparel | Running shoes, everyday sneakers, boots, sandals, socks, sportswear |
| Circuit Harbor | Electronics | Phones, headphones, tablets, computers, chargers, smart-home devices |
| HomeNest Living | Furniture and home goods | Sofas, beds, lamps, tables, cookware, bedding, décor |
| Thread & Timber | Clothing | Shirts, jeans, coats, dresses, workwear, accessories |
| Paw & Whisker Supply | Pet supplies | Pet food, toys, collars, leashes, beds, grooming supplies |
| PlayFoundry | Toys and games | Board games, building sets, dolls, outdoor toys, hobby supplies |
| GlowGarden | Beauty and personal care | Shampoo, soap, skincare, cosmetics, hair tools |
| RoadReady Auto | Automotive | Tires, car-care products, accessories, approved repair services |
| PageTurn Corner | Books and stationery | Books, notebooks, pens, art supplies, school supplies |

Product examples should have their own fictional maker/brand where branding adds realism. Example working labels: Northline Athletics (shoes), BrightCurrent (electronics), Hearthfield (home goods), MeadowMorsel (pet food), and Daybreak Pantry (packaged food). These names also require clearance before use.

## Proposed fictional apps and services

Build original service brands and app experiences that perform familiar functions without cloning any real app's name, logo, interface, wording, or distinctive design.

| Working name | Service category | Core player experience |
|---|---|---|
| GoTogether | Rideshare | Request a ride, choose pickup and destination, meet driver, track trip accessibly, pay in-game |
| CityCab Co. | Taxi | Request a licensed in-world taxi, schedule rides, choose accessible vehicle options |
| DashBasket | Restaurant delivery | Browse fictional restaurants, order meals, track courier, receive delivery |
| MealRoute | Restaurant delivery | Compare menus, schedule orders, follow delivery progress |
| CartHarbor | Grocery delivery | Shop store aisles remotely, choose substitutions, schedule delivery or pickup |
| ParcelPath | Parcel and courier | Create shipments, schedule pickups, track parcels, work as a courier |
| ShopTrail | General shopping marketplace | Browse fictional merchants, order goods, receive packages, manage returns |
| RideRail | Intercity rail booking | Search destinations, choose accessible seats, buy tickets, board and travel |
| SkyBound Travel | Airline booking | Search flights, check in, select seats, board, arrive, manage luggage |
| StayHaven | Lodging | Search fictional hotels, reserve rooms, check in and out |
| CityLink Transit | Local transit | Plan bus and rail trips, buy passes, hear stop and transfer announcements |

All names are provisional and must pass clearance before public use. Do not use real company names in the player-facing game as shorthand for these services.

## Realistic product detail

For every catalog item, eventually store:
- Original product name and maker
- Product category and useful description
- Price in game currency
- Weight/size where relevant
- Inventory quantity and availability
- Store location and aisle/shelf
- Distinctive but original packaging description
- Accessible screen-reader label
- Optional original sound/interaction cue
- Purchase, return, delivery, and ownership rules

Use natural product language. Example: "Northline Pace Runner, lightweight everyday running shoe, charcoal and blue, size 9, 68 credits." Product names and visual/packaging designs remain provisional until clearance.

## Accessibility requirements for stores and apps

- Every app has a consistent, screen-reader-friendly navigation structure.
- Product lists announce product name, category, price, availability, and selected options.
- Shopping supports browsing by category, searching, adding/removing from cart, checkout, order status, and accessible receipts.
- Store interiors have textual aisle/shelf navigation as well as spatial exploration.
- Checkout and delivery cannot depend on reading a visual-only barcode, color, image, or map.
- Rideshare and delivery flows announce driver/courier identity as an in-game character, vehicle description, pickup point, destination, status, and cancellation controls.
- Do not expose real-world personal information; multiplayer safety and privacy controls are required.
- All app actions must be testable with VoiceOver and TalkBack before release.

## Clearance workflow

Before any working name, product identity, logo, packaging, or app design ships:
1. Search relevant trademark databases and markets where the game will be distributed.
2. Check similarity in spelling, sound, meaning, industry, and related goods/services.
3. Review copyright, design rights, trade dress, and other applicable rights for artwork, packaging, interfaces, sounds, and product designs.
4. Obtain permission/license where required and record the exact permitted use, territories, platforms, duration, and attribution.
5. Have qualified intellectual-property counsel review close calls.
6. Record the result in `TRAVEL_AND_BRAND_POLICY.md`'s brand and asset register.
7. Replace or rename any item that is pending, rejected, or too similar.

A web search is preliminary screening, not legal clearance. A disclaimer is not a substitute for permission. No proposed name in this document should be described as legally cleared.

## Implementation order

1. Build one original neighborhood store with a small product catalog, shopping basket, checkout, and accessible receipt.
2. Add more fictional retail categories and player-owned shopping.
3. Add one fictional restaurant-ordering/delivery app and one grocery-delivery app.
4. Add rideshare, courier, and parcel services.
5. Expand to intercity transport, flights, hotels, and international travel.

The browser prototype currently does not implement these catalog or app systems. This document is a specification for future development, not a claim that they are playable today.
