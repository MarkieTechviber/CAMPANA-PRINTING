# PaperFlow UI Implementation Notes

## Design identity
PaperFlow UI is the design layer for the Campanas Printing Services system. It uses a paper-like warm background, ink-blue primary actions, print-orange highlights, rounded cards, soft shadows, and simple status language.

## UX principle
The interface separates what each user needs:

- Customer sees a simple ordering journey.
- Admin sees a clear work queue.
- System keeps detailed records in the background.

## Customer alignment
The customer screens should emphasize:

1. Place an order.
2. Wait for staff update.
3. Reply if clarification is needed.
4. Pick up when ready.

The customer should not be overloaded with internal workflow terms.

## Admin alignment
The admin screens should emphasize:

1. New orders.
2. In work.
3. Needs clarification.
4. Ready for pickup.
5. Completed.

The admin should always see the next best action first.

## Visual decisions
- Warm paper background: feels natural for a printing shop.
- Ink blue: reliable primary system color.
- Orange accent: connects to printing/shop energy.
- Rounded cards: makes dashboard sections easy to scan.
- Status badges: make order condition readable without long explanations.
- Mobile navigation: horizontal chips and compact cards.

## Figma planning result
A FigJam design-planning diagram was generated for the UI/UX direction. The code implementation follows that same concept: customer simplicity, admin action clarity, design system consistency, accessibility, and mobile-first layout.
