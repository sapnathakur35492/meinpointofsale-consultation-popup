# meinpointofsale-consultation-popup

Implementation of a 3-step consultation popup for MeinPointOfSale product pages.

## Features
- **Triggers**: Activates after 65 seconds AND 60% scroll depth.
- **Suppression**: Uses LocalStorage to prevent spamming:
    - Closed: Hides for 7 days.
    - Used: Hides for 30 days.
    - Submitted: Hides permanently.
- **Desktop Only**: Automatically disabled on mobile/touch devices.
- **Escape Key**: Close support.
- **No Backend Required**: Uses `mailto` for submissions.

## Files
- `popup.js`: Core logic.
- `popup.css`: Styling.
- `demo_PRODUCTION.html`: Testing verification page.
