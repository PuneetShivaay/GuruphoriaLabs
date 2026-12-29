# Guruphoria brand guide

Use this file as the shared reference for Guruphoria websites, apps, lessons and presentations. Copy it into a new project, use the original artwork and load the font weights below. The CSS block is ready to copy into a web theme. Copying this document alone does not install fonts or apply styles.

## Identity

**Guruphoria** uses a graduation cap and computer monitor symbol beside the blue wordmark. The full logo includes **BUILD YOUR ESSENCE** in uppercase with generous letter spacing. Use the original artwork at its natural proportions. Keep clear space around it. Avoid redrawing, stretching or adding effects.

- [Guruphoria website](https://guruphoria.netlify.app/) · [Original project](https://github.com/PuneetShivaay/Guruphoria) · [Download the symbol used in the GuruphoriaLabs header](https://raw.githubusercontent.com/PuneetShivaay/GuruphoriaLabs/13cfbdd110938ad0dda69c0918980970046ede7b/public/logo.png)
- **GuruphoriaLabs** uses the same symbol, then the one-word name. Set **Guruphoria** in primary blue and **Labs** in accent blue. Its product tagline is “See it. Experiment with it. Understand it.” Keep this name and tagline specific to GuruphoriaLabs.

## Colour

| Colour | Value | Use |
|---|---|---|
| Primary Blue | `#0D549C` | Primary buttons, brand elements and heading emphasis |
| Accent Blue | `#0295D9` | Highlights, gradient endpoint and section labels |
| Deep Navy | `#0B1D2D` | Main headings and body text |
| White | `#FFFFFF` | Light backgrounds and cards |
| Muted Navy | `rgb(11 29 45 / 60%)` | Descriptions and navigation on light surfaces |

The signature gradient runs from **#0D549C → #0295D9**. Use it on a key phrase within a heading. Apply muted navy to the text colour itself so nearby icons and focus outlines stay crisp. Check contrast against the actual surface. For small text on white, use primary blue or deep navy when the lighter colours are hard to read.

## Typography

| Element | Family | Weight |
|---|---|---|
| Main headings | Poppins | 700 |
| Card headings | Poppins | 600 |
| Body | Inter | 400 |
| Navigation | Inter | 500 |
| Buttons | Inter | 600 |
| Section labels | Inter | 600 |

Keep large headings tightly spaced. Use small uppercase section labels with extra letter spacing. Keep body copy in sentence case with comfortable line spacing.

## Layout and interaction

- Give the primary message generous whitespace and one clear next action. Keep navigation short.
- Use a faint square grid and soft blue radial glows behind introductory areas. Keep reading and working surfaces quiet.
- Use rounded pill buttons, thin card borders and soft shadows. Reserve stronger colour for actions, progress and focus.
- Support light and dark themes. Check the logo, text, controls and keyboard focus on desktop and mobile. Preserve hierarchy in both themes.

## Voice

Speak directly to the learner. Use short, confident sentences and concrete verbs. Say what the learner can do next and what they will see.

> Build Your Essence.

For example, “Predict the output. Then run the code and see which line prints first.” Use clear action labels such as **Explore Labs** and **Try again**.

## Reusable web theme

The light values below follow the brand palette. The dark overrides are a starting point from GuruphoriaLabs, not a separately approved brand palette. The gradient direction is an implementation choice.

```css
:root {
  --guru-blue: #0D549C;
  --guru-accent: #0295D9;
  --guru-navy: #0B1D2D;
  --guru-white: #FFFFFF;
  --guru-gradient: linear-gradient(100deg, var(--guru-blue), var(--guru-accent));
  --guru-heading: "Poppins", sans-serif;
  --guru-body: "Inter", sans-serif;
  --guru-primary: var(--guru-blue);
  --guru-on-primary: var(--guru-white);
  --guru-text: var(--guru-navy);
  --guru-muted: rgb(11 29 45 / 60%);
  --guru-background: var(--guru-white);
  --guru-card: var(--guru-white);
  color-scheme: light;
}

:root[data-theme="dark"] {
  --guru-primary: hsl(199 90% 68%);
  --guru-on-primary: hsl(210 60% 8%);
  --guru-text: hsl(205 30% 94%);
  --guru-muted: hsl(206 18% 72%);
  --guru-background: hsl(210 45% 7%);
  --guru-card: hsl(210 40% 11%);
  color-scheme: dark;
}
```

## GuruphoriaLabs footer

Use the existing symbol and one-word wordmark. Keep the surface quiet, section labels small and letter-spaced, and social icons circular. The lower strip pairs the copyright year with a centered Guruphoria credit and the free access message. Stack it on narrow screens. Keep only this strip in lessons and hide the footer during classroom presentation.

## Brief for a new project

> Read BRAND.md before creating the interface. Use the supplied Guruphoria artwork, typography, palette and voice. Preserve the project's own name and purpose. Check light and dark themes, mobile layout, readable contrast and visible keyboard focus. Flag any intentional departure from the guide.
