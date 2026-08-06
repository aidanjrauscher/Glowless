# Glowless

Stops HDR company logos from glowing on LinkedIn.

## Install

1. Unzip this folder somewhere permanent — Chrome loads it from disk, so if you
   delete the folder the extension disappears.
2. Go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.
5. Reload any open LinkedIn tab.

Requires Chrome or Edge 136+ (April 2025). The popup will tell you if your
browser is too old.

## What's actually happening

Those logos aren't using CSS or a filter. They're ordinary images whose ICC
profile declares a **Rec.2020 colour space with a PQ (ST 2084) transfer
function**. Under PQ, pixel values map to absolute luminance in nits rather than
relative brightness. The trick is to encode the white parts of the logo at
1000+ nits while the page's own white sits at the SDR reference of ~203 nits.

On a display with HDR headroom — MacBook Pro 2021+, iPhone 12+, most recent
OLED monitors — the compositor honours that and renders those pixels *above*
CSS white. The logo isn't brighter than the page, it's brighter than the
screen's definition of white. That's why it reads as physically glowing and why
turning down your display brightness doesn't fix it: the headroom scales too.

## How this fixes it

CSS shipped a property for exactly this problem, because photo galleries had
the same complaint about HDR thumbnails sitting next to SDR ones:

```css
:root { dynamic-range-limit: standard; }
```

`standard` caps maximum luminance at HDR reference white — the CSS colour
white. The image still renders, still has its colours, it just can't exceed
white any more.

Two properties of this approach are worth knowing:

- **It's inherited.** Setting it once on `:root` covers every image, video,
  canvas, and background on the page, including content inside shadow roots and
  anything LinkedIn injects later. No `MutationObserver`, no DOM walking, no
  per-image work — which is why this extension is about forty lines of CSS and
  does nothing on scroll.
- **It's animatable.** That's what makes the hover-reveal option possible.

## The controls

**Glow allowed above white** — four positions:

| Position | Value | Effect |
|---|---|---|
| None | `standard` | Nothing exceeds white. The full fix. |
| Slight | `constrained` | Browser-chosen level a little above white, designed for mixing HDR and SDR comfortably. |
| Half | `dynamic-range-limit-mix(standard 50%, no-limit 50%)` | Halfway to your display's maximum. |
| Full | `no-limit` | Off. The browser default. |

**Reveal on hover** — point at an image and it animates back to full brightness,
so you can still see an HDR photo properly when you actually want to.

## Extending it to other sites

The trick is spreading beyond LinkedIn. To cover another site, add its pattern
in two places in `manifest.json` — `host_permissions` and the content script's
`matches` — then reload the extension at `chrome://extensions`:

```json
"host_permissions": ["https://www.linkedin.com/*", "https://x.com/*"]
```

## Files

- `clamp.css` — the actual fix, injected at `document_start`
- `content.js` — mirrors your saved settings onto `<html>` as attributes
- `popup.*` — the settings panel

## Notes

- Before the settings load from storage there's no attribute on `<html>` yet, so
  `clamp.css` applies full clamping by default. Failure direction is "briefly
  too dim," never a flash of glare.
- This has no effect on a non-HDR display, because there's no headroom to clamp.
- The `!important` rule on media elements is only a guard in case LinkedIn ever
  sets this property itself. The inheritance from `:root` does the real work.
