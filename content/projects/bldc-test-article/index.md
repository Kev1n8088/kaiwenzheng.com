---
title: "BLDC GNC Test Vehicle"
date: 2026-08-30
period: "Jul 2026 - Aug 2026"
group: "Landers & GN&C"
tags: ["GN&C"]
summary: "Developed a contrarotating propeller gimbaled vehicle to test out some fancier GNC concepts like MPC and moving baseline RTK GNSS."
# github: https://github.com/Kev1n8088/REPO   # GitHub logo on the project card links here
# cover:        # framing of cover.jpg on the project card (all optional)
#   x: 50       # % from the left of the point to keep in view (0-100, default 50)
#   y: 35       # % from the top (0-100, default 50)
#   zoom: 1.3   # 1 = fill the card; >1 crops in on (x, y); <1 zooms out
# specs:        # optional key-numbers box at the top of the page
#   - label: Propellers
#     value: Contra-rotating
#   - label: Control
#     value: MPC
# links:        # optional links at the bottom of the page
#   - label: Source on GitHub
#     url: https://github.com/Kev1n8088/
---

## Project Conception

After my great success with my solid lander, and finishing college applications (thanks Caltech!), I wanted to try flying some more complicated missions with more advanced GNC concepts, specifically MPC. Back when I was a high school sophomore, a friend at JPL had pointed to [tinyMPC](https://tinympc.org/) as a controller for a TARC airbrake rocket I had been working on. I finally had the capability to actually try it out. It also happened Caltech's rocketry team was working on a similar controls problem so I wanted to familiarize myself with more robust control schemes for this gimbaling vehicle control problem. 

The project objectives were as follows: 
- Develop a working gimbaling BLDC GNC test vehicle that could generally hover stably.
- Ensure the vehicle was rapidly reflyable in a yard rather than needing a specific launch site. 
- Test a model predictive control scheme based on TinyMPC.
- Finish the project before college started (Sept 2026).

## Physical Design
The vehicle is based around a [Himax CR3516 1030KV](https://himaxmotors.com/products/copy-of-himax-cr28161100-contra-rotating-motor-and-propeller-combo) contrarotating fan to prevent adverse control effects associated with a non-contrarotating EDF or similar propulsion scheme. The datasheets were somewhat unclear on how much thrust the propeller could put out, so in an attempt to be conservative, I targeted a maximum all-up mass of between 1.5 and 2 kilograms. This should allow for a TWR of at least 1.3 with the advertised thrust of 98 oz, but I didn't fully believe that number. 

![Himax Datasheet](himaxdatasheet.png "The reported thrust of the Himaxes")

I had spotted some cheap ZED-F9P RTK GNSS units on LCSC, so I decideed to try a 4x 

## PCB Work
I didn't intend to get to much PCB design to keep scope creep down, but I did refab a new version of my solid lander's 

This was the first time I had seriously started working with agentic coding. I had previously trialed various LLMs for GNC work and found most of its work to be disappointing, but 

{{<youtube qJUV6-pdHnE>}}



{{% comment %}}
FORMATTING REFERENCE. Everything between the comment markers is ignored when the site is
built: it is not on the page or in the HTML source, and the page still shows "In construction."
To use a piece, copy it outside the comment markers (or delete the markers).

## Section heading

### Sub-heading

A normal paragraph. *Italic*, **bold**, `inline code`, ~~strikethrough~~.
A single line break is ignored; leave a blank line to start a new paragraph.

Links: [external site](https://github.com/Kev1n8088), [another project](/projects/solid-rocket-lander/),
[a heading on this page](#section-heading), and a bare URL: <https://kaiwenzheng.com>.
Footnote reference.[^1]

- Bullet list
- Second item
  - Nested item (indent two spaces)

1. Numbered list
2. Second step

> Block quote, e.g. for a datasheet excerpt.

Image with caption. Put the file in this folder; it becomes a figure because it is on its own line:

![Alt text describing the image](vehicle.jpg "Caption text, *Markdown* allowed")

Image without caption:

![Alt text](vehicle.jpg)

Video file in this folder (raw HTML is allowed):

<video src="flight.mp4" controls muted playsinline></video>

YouTube video (built-in Hugo shortcode; remove the /* and */ when using it):

{{</* youtube dQw4w9WgXcQ */>}}

Inline math: \( \omega_n = \sqrt{k/m} \), and a block equation:

$$
G(s) = \frac{K}{s(\tau s + 1)}
$$

Code block with syntax highlighting:

```python
def pid(err, integ, deriv, kp=1.0, ki=0.1, kd=0.05):
    return kp * err + ki * integ + kd * deriv
```

| Parameter | Value | Unit |
|-----------|------:|------|
| Mass      |   1.2 | kg   |
| Thrust    |  25.0 | N    |

Horizontal rule:

---

[^1]: Footnote text appears at the bottom of the page.
{{% /comment %}}
