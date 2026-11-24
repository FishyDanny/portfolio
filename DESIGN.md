---
name: Danny Li
description: A working signal network behind a white hero, above a violet tank.
colors:
  paper: "#ffffff"
  ink: "#1b1035"
  ink-soft: "#4d4470"
  violet: "#5b2ee6"
  violet-deep: "#3a1fb0"
  line: "#d9cff9"
  code: "#e7e0ff"
  tank: "#170b40"
  tank-line: "#3b2a86"
  tank-ink: "#f4f0ff"
  tank-soft: "#c7bcf0"
  code-on-tank: "#2c1c6b"
  violet-on-tank: "#8f7be0"
  fish-on-tank: "#6d58d6"
  fish-deep-on-tank: "#4c38b8"
  ember: "#ff7a1a"
  ember-on-tank: "#ff9447"
  focus: "#5b2ee6"
  focus-on-tank: "#ffb27a"
typography:
  display:
    fontFamily: "'Cormorant Garamond Variable', 'Cormorant Garamond', 'Times New Roman', serif"
    fontStyle: italic
    fontSize: "clamp(4rem, 12.5vw, 9.5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.01em"
  subtitle:
    fontFamily: "'Cormorant Garamond Variable', 'Cormorant Garamond', 'Times New Roman', serif"
    fontStyle: italic
    fontSize: "clamp(1.7rem, 3.2vw, 2.6rem)"
    fontWeight: 500
  headline:
    fontFamily: "'Cormorant Garamond Variable', 'Cormorant Garamond', 'Times New Roman', serif"
    fontStyle: italic
    fontSize: "clamp(2.6rem, 5.4vw, 4.4rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.01em"
  closing:
    fontFamily: "'Cormorant Garamond Variable', 'Cormorant Garamond', 'Times New Roman', serif"
    fontStyle: italic
    fontSize: "clamp(3rem, 8vw, 6.4rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
  body:
    fontFamily: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 650
    lineHeight: 1
  cluster-label:
    fontFamily: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 800
    letterSpacing: "-0.01em"
  code:
    fontFamily: "'Martian Mono Variable', 'Martian Mono', ui-monospace, monospace"
    fontWeight: 400
rounded:
  label: "0.35rem"
  focus: "4px"
  control: "0.75rem"
  action: "0.85rem"
  card: "1rem"
  photo-small: "1.4rem"
  photo: "1.75rem"
  round: "50%"
spacing:
  gutter: "clamp(1rem, 6.6vw, 6rem)"
  touch: "2.75rem"
  row-gap: "0.75rem"
  section: "6rem"
  section-loose: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.ink}"
    rounded: "{rounded.action}"
    padding: "0 1.6rem"
    height: "3.25rem"
  button-primary-on-tank:
    backgroundColor: "{colors.ember-on-tank}"
    textColor: "{colors.ink}"
    rounded: "{rounded.action}"
    padding: "0 1.4rem"
    height: "3rem"
  button-control-on-tank:
    backgroundColor: "{colors.tank-line}"
    textColor: "{colors.tank-ink}"
    rounded: "{rounded.control}"
    padding: "0 1.1rem"
    height: "{spacing.touch}"
  link-quiet:
    textColor: "{colors.violet}"
    height: "{spacing.touch}"
  nav-link:
    textColor: "{colors.ink-soft}"
    height: "{spacing.touch}"
  nav-link-hover:
    textColor: "{colors.violet}"
  skill-tag:
    backgroundColor: "{colors.tank}"
    textColor: "{colors.tank-ink}"
    rounded: "0.55rem"
    padding: "0 0.75rem"
    height: "2.25rem"
  source-button:
    backgroundColor: "{colors.tank}"
    textColor: "{colors.tank-ink}"
    rounded: "0.55rem"
    padding: "0 0.95rem"
    height: "{spacing.touch}"
  node-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "0.2rem 0.4rem"
  node-label-on-tank:
    backgroundColor: "{colors.tank}"
    textColor: "{colors.tank-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "0.2rem 0.4rem"
  proof-card:
    backgroundColor: "{colors.tank}"
    textColor: "{colors.tank-ink}"
    rounded: "{rounded.card}"
    padding: "1rem 1.15rem"
  motion-toggle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "{spacing.touch}"
  motion-toggle-on-tank:
    backgroundColor: "{colors.tank}"
    textColor: "{colors.tank-ink}"
    rounded: "{rounded.round}"
    size: "{spacing.touch}"
---

# Design System: Danny Li

## Overview

**Creative North Star: "The Signal Tank"**

The page is a working signal network. Purple structure (wires, ringed nodes, drifting code, a school of flat violet fish) sits on a pure white ground behind the hero, faded to a backdrop, and one orange signal fires through it in sequence, carried by an orange fish. Below the hero the page meets a deep violet tank at a water line. Play mode turns the backdrop into the whole screen, on the tank, for the visitor to swim through. The world demonstrates connecting systems rather than describing it.

Density is low and the titles are delicate: a thin, high-contrast italic serif for the hero, its subtitle and every section heading, against a sturdy grotesque for everything a visitor reads to learn something. The hero title carries the pearl colours and a one-time opening shimmer (the Title Sequence below). Depth comes from the 3D scene, from veils and scrims that keep text readable over it, and from the change of ground, not from stacked cards. Motion is the content. The drifting code and the ambient fish are the standing ambient layer; every other moving thing carries or depicts a signal, and all of it can be paused.

The owner pinned the core of this world, and those decisions are binding: the palette (white and purple primary, orange as the live-signal accent), the motifs (drifting code, fish, a node network firing in sequence, Apple-style scroll-driven reveals), the Signal Graph hero, and play mode as a second state of the same scene. The world refuses the dark neon terminal: the tank is deep violet with light violet type, not black with green or cyan.

**Key Characteristics:**
- Two grounds, paper and tank, with a paired colour for every role on each.
- Violet is structure; orange is only what is live right now.
- An italic serif for titles, one grotesque for all other text; monospace only in the drifting code layer.
- Ringed nodes, even wires and flat low-poly fish as the shape vocabulary.
- One 3D scene, seen two ways: a faded backdrop behind the hero, and play mode.

## Colors

A white and violet system that deepens to a near-black violet tank, with a single orange reserved for live signal.

### Primary
- **Signal Violet** (violet): the structure of the network on paper. Hero wires that have already fired, node rings and port dots, ambient fish, the quiet "or play" link, nav hover, the ring around photos, and the brand mark's circle. Also the paper focus ring (focus).
- **Deep Violet** (violet-deep): every third ambient fish on paper, so the school reads as flat-shaded depth rather than one flat tint.

### Secondary
- **Signal Orange** (ember): live signal on paper. The wire segment a signal is crossing, the signal fish, a node's fill and soft halo for a few seconds after it fires, the focused node's pulsing ring, the text selection highlight, and the one primary action on screen.
- **Signal Orange on Tank** (ember-on-tank): the same role on the tank, lifted for contrast. The player fish and its trail in play mode, the primary action in each tank state (Play mode, Exit play mode), the open skill's node dot, the proof card's skill name and the contact email.
- **Ember Focus** (focus-on-tank): the keyboard focus ring on the tank, kept warm so it never reads as structure.

### Neutral
- **Paper** (paper): the first ground, and the About section.
- **Ink Violet** (ink): text on paper, and the label colour on every orange action.
- **Soft Ink** (ink-soft): supporting copy, nav links and body paragraphs on paper.
- **Wire Lilac** (line): wires on paper that have not fired yet, and the pause control's ring.
- **Code Mist** (code): the drifting code layer on paper, faint enough to sit behind everything.
- **Tank** (tank): the deep ground for the skills list, play mode and contact. Overlays on the tank use it at 0.92 to 0.94 alpha.
- **Tank Line** (tank-line): wires and hairlines on the tank, the switchboard's resting wires and tag rings, ledger dividers, and the fill of secondary controls in play mode.
- **Tank Ink** (tank-ink): headings and skill names on the tank.
- **Tank Soft** (tank-soft): supporting copy on the tank, proof sources and dates, cluster labels in the scene and on the switchboard, and skills dimmed while a project is lit.
- **Code on Tank** (code-on-tank), **Violet on Tank** (violet-on-tank), **Fish on Tank** (fish-on-tank) and **Deep Fish on Tank** (fish-deep-on-tank): the tank versions of the code layer, fired wires and rings, and the two fish tints.

### Named Rules
**The Live Signal Rule.** Orange is spent only on what is live: a signal crossing a wire, the fish carrying it, a node that just fired or is touched or focused, the lit cluster, the visitor's fish in play mode, and one primary action per state. The one standing use is the small fish inside the brand mark, which is the signal fish itself. A heading, a divider, a background or a second action in the same state is never orange. This palette decision is pinned by the owner.

**The Two Grounds Rule.** Every role has a paper colour and a tank colour, and the scene blends between them as play mode opens and closes. Never put a paper colour on the tank or a tank colour on paper. Text on either ground meets 4.5:1, and focus rings meet 3:1 (the token tests enforce this).

**The Ink on Orange Rule.** Text on an orange surface is always Ink Violet (ink), never white.

## Typography

**Title Font:** Cormorant Garamond Variable, always italic (with Times New Roman, serif). Chosen by the owner on 21 November 2026.
**Text Font:** Bricolage Grotesque Variable (with system-ui, sans-serif)
**Label/Mono Font:** Martian Mono Variable (with ui-monospace, monospace), used only in the drifting code layer

**Character:** A thin, wispy italic serif speaks the titles; a sturdy, optically sized grotesque does every other job, from buttons down to a 0.8rem node label. The monospace is texture, not voice.

### Hierarchy
- **Display** (Cormorant italic 500, clamp(4rem, 12.5vw, 9.5rem), 1): the hero title, "hi, i'm danny", in the pearl colours.
- **Subtitle** (Cormorant italic 500, clamp(1.7rem, 3.2vw, 2.6rem)): "I make systems talk", in Signal Violet.
- **Headline** (Cormorant italic 500, clamp(2.6rem, 5.4vw, 4.4rem), 1): section headings on paper and tank.
- **Closing** (Cormorant italic 500, clamp(3rem, 8vw, 6.4rem), 0.95): the contact heading, the page's last big line.
- **Body** (400, 1.15rem, 1.6): paragraphs, max 62ch.
- **Body Small** (400, 0.95rem, 1.45): cluster blurbs, proof lines, the availability note.
- **Label** (650, 0.8rem, 1): node labels in the scene. Cluster labels in the scene use 800 at 1.05rem.
- **Code** (Martian Mono 400): drawn into the scene's code texture only.

Interface text (buttons, nav, skill names) uses 600 to 700 at about 1 to 1.05rem.

### Named Rules
**The Lowercase Voice Rule.** The hero title, the section headings and the nav are lowercase. The hero subtitle, body, buttons and labels are sentence case, as the owner wrote them. A name keeps its capitals ("Danny Li"), except in the hero title.

**The Title Sequence.** The hero title is the one place colour runs through type. It plays once: a band of light (the shimmer) sweeps across the title while a wire draws under it with a dot riding its leading edge, all three on one timing and easing so they stay level, in the pearl colours (pink, violet, mint, peach). Then the shimmer and wire fade, the pearl colours drift slowly back and forth from exactly where the opening left them, and small four-point stars twinkle around the name. It waits for the title font before it starts, holds still with the site's pause control, shows the settled state without movement under reduced motion, and rests after the opening when the scene (and so the pause control) is unavailable. Gradient text is allowed here and nowhere else.

**The One Italic Rule.** Cormorant Garamond appears only as titles, and only in italic. Body, buttons and labels stay in the grotesque.

**The One Mono Rule.** Martian Mono appears only in the drifting code layer. No button, label or heading is set in it.

## Layout

The page is one column of sections. The 3D canvas sits behind the hero only, as tall as the hero (the larger of 100svh and 36rem), and scrolls away with it; play mode makes it fixed and full screen. Content sits inside a horizontal gutter (clamp(1rem, 6.6vw, 6rem)) shared by the nav, hero, skills, About and contact, so every left edge lines up. Sections breathe at 6rem to 7rem of vertical padding.

The hero fills the first screen and is centred: the title, the subtitle, three actions in a row (See my projects, See my skills, Download my CV) and the quiet play link, in a column capped at 52rem. The whole map sits behind it as a backdrop at half opacity, all of it in view on a wide screen and its middle covering a tall phone screen, under a soft white pool centred on the words. Under 30rem the actions stack to full width. The pause control sits in the hero's bottom right corner and scrolls away with it.


The skills section is a switchboard from 64rem up: skill tags by cluster on the left, a wire gap of clamp(5rem, 11vw, 11rem), then a column of projects (13rem to 17rem) with the readout beneath it. Below 64rem, and without JavaScript, it is the ledger: one row per project, name and dates in a 15rem column, its tags and proof lines beside them, stacking below 48rem. About is a two-column grid (photo up to 22rem, text up to 40rem) that stacks below 48rem.

Every interactive target is at least 2.75rem tall. Fixed controls respect safe-area insets.

## Elevation & Depth

Depth is environmental, not stacked. The 3D scene supplies real depth (code plane at the back, wires and nodes in the middle, fish in front), and the DOM stays mostly flat. Readability over the scene comes from veils and scrims in the ground colour, not from cards. The biggest depth move is the change of ground itself: the white hero meets the tank at a water line, and the tank surfaces again at the work section.

Shadows are few and soft, and each one belongs to a specific element.

### Shadow Vocabulary
- **Signal glow** (`box-shadow: 0 0.35rem 1.1rem rgb(255 122 26 / 0.3)`, deepening on hover): only under the orange primary action on paper.
- **Floating control** (`box-shadow: 0 0 0 2px var(--line), 0 0.4rem 1rem rgb(27 16 53 / 0.12)`): the pause control on paper. On the tank it keeps only the 2px tank-line ring.
- **Proof card** (`box-shadow: 0 0 0 1px var(--tank-line), 0 1rem 2.5rem rgb(0 0 0 / 0.35)`): the play-mode proof card, the one overlay that floats over the moving scene.

### Named Rules
**The Water Line Rule.** Where paper and tank meet as page sections (into About and back down into contact), the edge is a gentle wave the height of clamp(2.5rem, 6vw, 4.5rem), never a straight cut or a fade.

**The Veil Rule.** Text over the scene is protected by a veil or scrim in the ground's own colour (white on paper, tank on the tank). Headings, captions and body copy never sit in a box over the scene; only the small node-label pills and the play-mode proof card are boxed.

## Shapes

Round and friendly at the small scale, never sharp. The shape vocabulary comes from the network.

- **Nodes** are flat discs with a ring and a small port dot on the right edge. A fired node fills with orange and a soft disc halo spreads behind it; a focused node gains a second, gently pulsing outer ring.
- **Wires** are straight, constant-width lines: 2px for structure, 3px for a signal in flight and for play-mode trails.
- **Fish** are flat, low-poly: a two-facet body and a split tail, upper facets full colour and lower facets darker.
- **DOM echoes:** the ledger's tags carry a hollow 0.45rem ring, the node shape in small. The switchboard's wires are the scene's wires drawn flat. Photos are ringed like nodes, with a paper gap then a 2px violet ring.

Corners follow size: 0.35rem on node labels, 0.75rem to 0.85rem on buttons, 1rem on the proof card, 1.4rem to 1.75rem on photos, and full circles for the pause control and node bullets.

### Named Rules
**The Ringed Node Rule.** Anything that stands for a point in the network (a node, a skill bullet, a headshot) is ringed, not boxed.

## Components

### Buttons
Confident and warm; one per state.
- **Shape:** gently rounded (0.85rem), at least 3rem tall.
- **Primary:** Signal Orange with Ink Violet text, 700 weight, padding 0 1.6rem, height 3.25rem, with the signal glow. On hover it lifts 2px and the glow deepens (0.25s, ease-out).
- **Primary on tank:** Signal Orange on Tank with ink text, height 3rem (Play mode, Exit play mode).
- **Control on tank:** Tank Line fill with Tank Ink text, 0.75rem corners, 2.75rem tall (play-mode step buttons).
- **Quiet link:** Signal Violet text, 600 weight, no underline and no fill (the "or play with them" invitation).
- **Focus:** a 3px outline offset 3px, violet on paper and Ember Focus on the tank.

### Cards / Containers
- **Proof card** is the only card: up to 26rem wide, 1rem corners, tank at 0.92 alpha, a 1px tank-line ring and a deep soft shadow, padding 1rem by 1.15rem. Skill name in Signal Orange on Tank (800), proof line in Tank Ink, source in Tank Soft at 0.85rem.

### Skills switchboard (chosen by the owner, 24 November 2026)
- Skills on the left as tags grouped under small cluster labels; the projects that prove them on the right as buttons with the project name in the title italic and a tabular count; a wire from the end of each skill's row to its project, drawn in SVG and redrawn on resize.
- Pointing at a skill lights its tag and project in a 2px orange ring, lights its wire orange, dims the other wires, and runs one orange signal along the wire (0.65s, in-out). Pointing at a project lights all of its wires and skills and dims the rest. Click or keyboard focus pins the choice; the pointer leaving returns to it. The first time the board scrolls into view, the first skill is chosen, so the wires explain themselves.
- The readout under the projects says the skill, its proof line and the project with its dates, through a polite live region. It covers nothing.
- The signal does not run under reduced motion or while motion is paused.
- **The ledger** is the same content for phones and for no JavaScript: one row per project, busiest first, with its tags and every proof line in plain view, each shared line once. Only one of the two layouts is ever displayed, so assistive tech meets the skills once.

### Navigation
- Sits over the hero with no bar or background. The mark is a violet ring around a small orange fish beside "danny li" in 800. Section links are lowercase, Soft Ink, 600; hover turns them violet and underlined. A skip link appears on focus as an ink pill.

### Signal Graph (signature, owner-pinned)
The hero's live pipeline: platform nodes, a workflow node, then the stores and apps, wired in sequence. Signals fire left to right, one wire at a time (0.7s per wire with an in-out ease, then a 1.6s rest). An orange fish rides each signal, and each node it reaches glows for about three seconds. The same graph is one corner of the full skills map, which is the hero's backdrop. The backdrop is wordless; node and cluster labels appear only in play mode, as plain DOM text in the page font, placed each frame so they never cover each other, the pause control, the play controls or the visitor's fish. The scene stops drawing while the hero is scrolled out of view. On paper the labels sit on white pills (0.95 alpha); on the tank, on tank pills (0.92 alpha).

### Play mode (signature, owner-pinned)
A second state of the same scene, not a separate page. The canvas takes the screen and the page underneath goes inert. The visitor steers an orange fish (pointer, touch or arrow keys) and each skill it touches lights a 3px orange trail and fills the proof card. A top bar holds the title, a one-line hint and the orange exit action. Under reduced motion, steering is replaced by Previous and Next buttons.

### Motion controls
- A 2.75rem round pause button, fixed bottom-right inside the safe area, always present while the scene runs. Paper with an ink icon in the hero; tank with a tank-ink icon everywhere else.

### Still map
- When WebGL is unavailable, a still SVG of the same graph replaces the scene, with 2px tank-line wires and ringed nodes.

### Motion
State transitions use a long-tailed ease-out (cubic-bezier(0.16, 1, 0.3, 1)) at 0.2s to 0.9s; the camera eases between the backdrop and play mode with exponential smoothing rather than tweens. In play mode the fish swims at up to 11 units a second (the map is about 27 across) and turns at 11 radians a second, slowing only in the last stretch. Under reduced motion the camera jumps instead of easing and the ground switches instead of blending.

## Do's and Don'ts

### Do:
- **Do** keep orange for live signal and one primary action per state, with ink text on it (The Live Signal Rule, The Ink on Orange Rule).
- **Do** use the paired tank colour for every role once the page has sunk into the tank.
- **Do** read scene colours from the shared palette that mirrors the CSS tokens, so the scene and the page never disagree.
- **Do** protect text over the scene with a veil or scrim in the ground colour.
- **Do** ring anything that stands for a point in the network, and draw wires at an even weight (2px structure, 3px live signal).
- **Do** keep a pause control on screen whenever the scene moves, and give every motion a reduced-motion state.
- **Do** keep every interactive target at least 2.75rem tall.

### Don't:
- **Don't** use orange for headings, dividers, backgrounds or a second action in the same state.
- **Don't** set any interface text in Martian Mono; it belongs to the drifting code layer only.
- **Don't** put a paper colour on the tank (Signal Violet text on Tank fails contrast) or a tank colour on paper.
- **Don't** separate the paper About section from the tank with a straight cut or a fade; use the water line. (The hero's sink into the tank is a scroll-driven blend, and stays one.)
- **Don't** add motion beyond the drifting code and ambient fish that does not carry or depict a signal.
- **Don't** turn the tank into a dark neon terminal (black ground, green or cyan type).
- **Don't** use AI-generated portraits; photos are real.
