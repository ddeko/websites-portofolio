# Selat Lines (fictional) — design notes

## Brief
Company profile for Selat Lines, a fictional freight operator in the fictional Saruma archipelago:
sea freight, inter-island trucking, bonded warehousing, last-mile. Audience: shippers, traders,
procurement managers. Job: get a quote request, let customers track a waybill (demo).
All names, ports, numbers and people are fictional placeholders.

## Concepts
| | Idea | Anchor | Signature | O/F/Fe/P |
|---|---|---|---|---|
| A. Name | *Selat* means strait: the site is a crossing. Scroll is the voyage, lanes draw as you pass them and the vessel moves along the active leg | the company works between islands, in straits | sticky chart where the weekly loop draws leg by leg, vessel follows, manifest readout updates | 4 / 5 / 4 / 2 |
| B. Material | Container stack: every section is a 20 ft box lifted onto the stack | containers are the unit of the trade | sections hoist and lock onto a growing stack | 3 / 4 / 3 / 3 |
| C. Formal | Everything is a waybill: forms, boxes, fields, stamps | waybills are what customers hold | page fills in like a carbon copy | 3 / 4 / 5 / 3 |

Pick A (best fit, a complete rule system). Steal from C for the UI language: boxed fields, mono
manifest tables, stamps on the track page and the form receipt. Steal from B for the motion verb.

## Concept card
- Idea: Selat is a strait; the site is one weekly crossing of the Saruma islands.
- Metaphor: a nautical chart plus the paperwork that rides with the cargo.
- Signature: home voyage chart (sticky stage). One driver (scroll progress) draws the active lane,
  moves the vessel, lights ports and fills the manifest readout. Idle: wake dashes flow, the
  vessel rolls on the swell (gsap.ticker). Same chart is reused on network and service pages.
- Emotion: heavy, certain, on schedule.
- Motion verb: hoist and lock. Straight moves, hard deceleration, no bounce.
- Screenshot: navy chart, orange lane half drawn, vessel mid-strait, manifest box ticking.

## System
- Palette: ground #E7E7E2 (quay concrete), ink #0B0C0C, muted #4D4E49, line = ink,
  orange #FF5B1A (crane / life-ring international orange, fills only, ink text on it),
  yellow #FFC21A (quay hazard paint, fact band), navy #0E2B4A (chart water).
- Type: Archivo variable (wdth 62..125, wght 100..900) for display and text. IBM Plex Mono for
  manifests, codes, tables. Kinetic: the wordmark letters swell in width like a swell passes.
- Grid: 12 col, gutter clamp(16px, 2vw, 28px). Hard 2px ink borders; 3px for primary boxes.
- Shape: radius 0 everywhere. Hard offset shadow 6px 6px 0 ink on lift.
- Hover: primary buttons lift (translate -4,-4 with hard shadow), nav gets a hazard fill rising
  from the baseline, rows flood orange. Images are monochrome until hovered/focused.
- Transition: cross-document view transition, new page hoisted up behind a shutter clip.
- Reduced motion: chart fully drawn, vessel parked at Teluk Ambar, no smooth scroll, no idle.

## Photos
Picsum (Unsplash licence), monochrome treatment for coherence, credited in footer. Placeholders.

## Idle decision
Home: the vessel rolls, the wake flows and the SELAT stack swells at rest. Inner pages are still at
rest on purpose (reading pages); the footer wordmark swells when it is in view, and the network
chart redraws lanes on each port pick. Phones skip the headline line split so the painted h1
stays the LCP.
