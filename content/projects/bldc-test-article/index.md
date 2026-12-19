---
title: "BLDC GNC Test Vehicle"
date: 2026-08-30
period: "Jul 2026 - Aug 2026"
group: "Landers & GN&C"
tags: ["GN&C"]
summary: "Developed a contrarotating propeller gimbaled vehicle to test advanced GNC concepts like state-space control, MPC and moving baseline RTK GNSS."
github: https://github.com/Kev1n8088/MPCHopperPi
highlighted: true
cover:        # framing of cover.jpg on the project card (all optional)
   x: 55       # % from the left of the point to keep in view (0-100, default 50)
   y: 50       # % from the top (0-100, default 50)
   zoom: 1.2   # 1 = fill the card; >1 crops in on (x, y); <1 zooms out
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

After my great success with my [solid lander Yorktown](/projects/solid-rocket-lander/), and finishing college applications (thanks Caltech!), I wanted to try flying some more complicated missions with more advanced GNC concepts, specifically MPC. Back when I was a high school sophomore, a friend at JPL had pointed to [tinyMPC](https://tinympc.org/) as a controller for a TARC airbrake rocket I had been working on. I finally had the capability to actually try it out. It also happened Caltech's rocketry team was working on a similar controls problem so I wanted to familiarize myself with more robust control schemes for this gimbaling vehicle control problem. 

The project objectives were as follows: 
- Develop a working gimbaling BLDC GNC test vehicle that could generally hover stably.
- Ensure the vehicle was rapidly reflyable in a yard rather than needing a specific launch site. 
- Test a model predictive control scheme based on TinyMPC.
- Finish the project before college started (Sept 2026).

## General Design
The vehicle is based around a [Himax CR3516 1030KV](https://himaxmotors.com/products/copy-of-himax-cr28161100-contra-rotating-motor-and-propeller-combo) contrarotating fan to prevent adverse control effects associated with a non-contrarotating EDF or similar propulsion scheme. The datasheets were somewhat unclear on how much thrust the propeller could put out, so in an attempt to be conservative, I targeted a maximum all-up mass of between 1.5 and 2 kilograms. This should allow for a TWR of at least 1.3 with the advertised thrust of 98 oz, but I didn't fully believe that number. 

![Himax Datasheet](himaxdatasheet.png "The reported thrust of the Himaxes")

I had spotted some cheap ZED-F9P RTK GNSS units on LCSC, so I decideed to try a 4x RTK setup, both in proper moving-baseline mode and just solving [wahba's problem](https://en.wikipedia.org/wiki/Wahba%27s_problem) with straight uncorrelated coordinate readings. Based on this, I designed a 3-way symmetric structure from 3D printed structures, laser cut platforms, and carbon fiber tubes, with a GNSS on each of the legs (you can also get ridiculously cheap quad-band active helical GNSS antennas in China, they're great). 

![OldVsNew](oldvsnew.JPG "Old lander vs new lander structure")

I used a COTS gimbal from goBilda. The gimbal mechanism was more of a traditional top-down linkage system, with fixed servos on both axes, rather than the system on my TVC and lander which had one axis move with the other axis. This introduced a bit of cross-coupling but it was small enough to be negligible. I initially used threaded rods as the linkages - they had to be changed later on. Since it was summer, I didn't have personal access to a waterjet, so the engine mounting and the servo adapters were purchased from SendCutSend. 

![Gimbal](gimbal.JPG "Gimbal setup")

I wanted to try out working on Raspberry Pis since I hadn't worked with them since middle school, and conveniently, TinyMPC needed a decent amount of online compute, so I made space for one on the vehicle. It would talk with my flight computer via ethernet, so the flight computer needed space too. The Pi would also talk to a LR2021 devboard from Ebyte that would run FLRC at 915mhz for comms. This resulted in the 4 layer stack you can see below. In total, there are 4 batteries: two 3S LiPos for each propeller, a 3S or 4S for the Pi (with some random power board from amazon), and a 2S for my flight computer. The main connector (where the flight computer, landing legs, etc. connect) was printed for PET-CF just because I still had a roll lying around, and the other avionics platforms were laser cut plywood from SendCutSend with 3D printed connectors to the carbon fiber rods. I used the strategy on Yorktown where I secured the connectors to the carbon fiber tubes with grub screws in heat-set inserts. This allows for relative free adjustment of the position of said platforms while being locked in for final assembly. 

![CAD](cad.png "Final CAD, 2 out of 4 GNSSes removed")
![Assembly1](assembly1.JPG "Assembled structure, missing propellers")


## PCB Work
I didn't intend to get to much PCB design to keep scope creep down, but I did refab a new version of Luna, my solid lander's flight computer, so it had 100Mbps ethernet and a USB host, removing the baro and magnetometer breakout footprints. I also added an ADC for measuring 0-5V PTs for future projects, a reverse SK6812 LED so I could actually see it from the mounted orientation, and changed the pyro connectors to JST-PH. The MCU is still a Teensy 4.1, we still have 7 PWM channels, 2 pyros, and a SCH16T IMU breakout, and various busses broken out for peripherals. I did realize after fab the design had a bad power delivery system, so I ended up only powering it with the battery intead of the Teensy USB power MUX as originally intended. As seen in my previous projects, I'm a big fan of purple silkscreen and ENIG, but that version didn't get delivered in time so I had to settle for green and HASL.

![FCU](fcu.JPG "New flight computer")

To take advantage of the cheap ZED-F9Ps, I also assembled some breakout boards for them. They're based pretty heavily on Sparkfun's ZED-F9P boards, just with JST-GH connectors. I did mess up assembly on one, costing me a ZED-F9P, but otherwise they worked fine. JLC 4 layer stackup, 50 ohm on the RF trace, although the frontend is just a bias-tee so its not exactly the world's most complicated circuit. 

![F9Ps](assembledF9Ps.JPG "Assembled F9Ps vs a Sparkfun Neo-F9P breakout")

In case anyone is curious what the internals of a ZED-F9P looks like:

![F9P2](f9p2.JPG "Messed up board, shield was dislodged during assembly which dislodged some very small components inside")
![F9P1](f9p1.JPG "F9P under microscope")

I had also fabricated some current and voltage monitoring boards for the Raspberry Pi but didn't end up using them due to time constraints.

## Motor and Actuator Characterization

After getting rid of a DOA ESC and flashing the appropriate BLHeli_S configs (just making it suitable for MCU PWM control) to my ESCs, I strapped the brushless motor to a load cell and measured a the following thrustcurve, which came out to a quartic regression of 

\( thrust = 2.83995e-9 x^4 -0.0000016001x^{3}+0.000288373x^{2}-0.00321362x+0.0143988 \)

where \(x\) was the PWM command between 0 and 180 (scaled between 1000 and 2000 us period) and thrust was in kg. This was pretty disappointing as the top end 2.21 kg was much less than the advertised 98 oz, and encouraged me to look at shaving some mass. 

![thrustcurve](thrustcurve.png "Thrustcurve")

I also measured the actuator servo to gimbal curve in CAD with a similar quartic regression, which was fairly straightforward. I should eventually do an exact trignometric derivation, but the error across the actuation domain is negligible. However, a bigger issue was actuator vibration. It seemed some tuning within the cheaper servos I had gotten this time was causing the actuators to wobble when commanded to stay steady. In addition, the threaded rod made for a poor linkage as there was no way to both fully seat the threaded rod and have good rotational alignment with my rod-ends. The solution was to print a turnbuckle assembly and to tension the servos with some rubber bands, which significantly damped the wobble. I believe more powerful servos would have also solved the issue - the actuator was on the edge of being too weak. 

![TurnbuckleAndTension](turnbuckle.JPG "Observe the turnbuckle print and the jank servo tensioning")

I didn't really bother characterizing either actuator, and just assumed a 3 Hz bandwidth on the gimbal and a 1 second ramp from minimum to max throttle on the BLDC. This ended up working fine. 

## GNC and Software Development

This was the first time I had seriously started working with agentic coding. I had previously trialed various LLMs for GNC work and found most of its work to be disappointing, but this time, I had a very good experience with Claude on iterating, with GUIs, datalink protocols, and actual control systems. 

Instead of simulating in Simulink, I deployed a Jupyter notebook with the TinyMPC quadcopter example and modified the state-space equation from the 4-motor quadcopter setup to the classical gimbaled rocket system. 

In addition, I also set up a Jupyter notebook to do full sensor SITL simulation. This ended up causing some errors, as it predicted much higher drift than true with my gyro (SCH16T), and encouraged me to do the 4x GNSS setup, which turned out to be unnecessary. 

Back to the MPC, I set up appropriate constraints, including actuation constraints. This required a few extra states as the output vector would now be a commanded gimbal rate, and a current gimbal state based on integrating the rate would need to be stored, along with the previous rate for proper acceleration. 

As before, I used the Falcon 9 coordinate convention, with UP being X, and that axis being the roll axis. The controller was completely roll agnostic, as was my old PID controller, and explicitly did not even input a roll state - it would convert the quaternion into a Euler attitude, drop the roll state (which due to the YPR conversion order, can be dropped safely), and only process pitch and yaw for attitude. 

![f9](falcon9.png "Falcon 9 Coordinate Frame from the F9 user guide")

I compared the MPC with my old cascaded PID setup. In a pre-planned trajectory system, the performances were shockingly close, with MPC performing better with steady-state disturbances.

![vs1](pid_vs_mpc2.gif?crop=2:5 "Random disturbances")
![vs2](pid_vs_mpc1.gif?crop=2:5 "Steady-state wind")
![vs3](pid_vs_mpc.gif?crop=2:5 "Steady-state gimbal offset")

This impressed me quite a bit on how good PID was. However, once we got to step functions for trajectories (including altitude, which my old controller didn't control for at all), there was no contest. (Note the units). I settled on a control horizon of \(N = 120 \) @ 50 Hz.

![tani](trajectory_animation.gif?crop=1:1.2 "Step")
![tani](trajectory_animation1.gif?crop=1:1.2 "Extreme Step")

I deployed the built TinyMPC onto my RaspPi5, taking a few steps to ensure psuedo-RTOS, including pinning admin tasks to a spare core, keeping only the MPC on one specific core (GNSS and comms would be on separate cores), building the OS with PREEMPT_RT, etc. After taking these steps, the latency on the cores I cared about on the order of a few microseconds, maximum of a few tens of microseconds, which was very acceptable. 

I actually had to modify the output file of the TinyMPC build due to it being too large for the Pi5 to build on its own, but a quick compaction script solved that (it had a comical amount of C++ eigen zeros).

The rest of the code was pretty straightforward. A friend had given me a [u-blox C++ driver](https://codeberg.org/Fiducial-Systems/ZED-X20P_Driver) so once I made that accept multiple u-blox recievers, we were ready to go. I kept the GPS on one core, the Teensy and ground comms on another, and MPC on the third core. I spun up a quick bit of transciever code for my LR2021s (simply half-duplex at a few hundred Hz) and got 115200 baud comms in the range that I cared about. 

The teensy code was also very similar to my old lander code, with orientation state estimation done with a basic quaternion integrator. I did finally upgrade to a 9-state KF with bias for my linear state estimation rather than the old 3 independent 3-state KFs setup, and I increased the sample rate to around 1.5kHz. I had intended to have a failsafe PID controller on the Teensy, but never got around to doing so. The Teensy talked to the Pi over a simple UDP ethernet link. 

I drafted a sheet of a datalink spec and implemented that for comms both between the Teensy and Pi, and the Pi and ground station, and I instructed Claude to make a nice looking GUI for the ground station. I ran RTCM off of the Indiana DOT's NTRIP network. 

![gui](gui.png "Ground station GUI in simulation mode")

## Testing and Changes

After actually testing the GNSS system outside though, it became clear that it not only was not helping attitude estimation, it was hampering the estimation with its noise and inability to get a consistent fix. In addition, without the GNSS corrections, the attitude was extremely stable, which actually matched my original testing of the SCH16T. I should have trusted my experience rather than a SITL sim. 

This was actually a blessing in disguise as it meant I could ditch at least two of the GNSS units along with their supporting cables and hubs, which saved more than 200 grams of mass. Due to the underperformance of the BLDC, thus was very helpful. 

The remaining two GNSS units (the top one and the one aligned on the vehicle X axis) were used purely for initializing vehicle "heading" (technically roll in vehicle frame), as that was the only axis that could not be determined from a measured gravity vector on the ground. Note that I of course do not use measured gravity vector in flight due to thrust corruption (relativity and such). 

I wanted to do actual moving baseline, but it turns out that the ZED-F9P only supported moving baseline in a 5 Hz config, which was lower than the 8-10 Hz I wanted. Thus, I went with the fallback method of just drawing a vector between the two uncorrelated coordinates. This caused some weird fix bugs in testing (seems RTK has 1-2cm PRECISION but not 1-2cm absolute ACCURACY, and the fix could sometimes shift a phase length on startup, requiring a restart), but was workable. 

After a few flights to tune gimbal offsets (seems the rubber bands did introduce quite a bit of a gimbal offset), adding a completely unsimulated roll control PID that shockingly worked first time, crashing due to missing a sign adjustment and not having abort modes (AGAIN! why do I never learn?), repairing the vehicle, adding altitude and position fences for aborting, and flying it properly again, we had a nice and stable flight: 

{{<youtube qJUV6-pdHnE>}} 

<p>

Some more flights were similar. Overall, the attitude stability is excellent, but the position stability accuracy could be improved. I was also a big fan of using the Pi and its WiFi as it meant I could directly push any flight logs to Github and analyze it on my computer wirelessly. Unfortunately, the project had run a bit long, and I didn't have the time to do more tunings before I had to leave for California. 

Some things I'd like to improve if I had the chance would be:
- Disturbance observer to deal with all the gimbal offsets.
- Better actuators.
- Try and shrink everything on one board instead of a Teensy and Pi. 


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

Images side by side: put them on consecutive lines with NO blank line between. They share one row
and are scaled to the same height (works for 2, 3 or more; captions are plain text here):

![Left image](left.jpg "Left caption")
![Right image](right.jpg "Right caption")

Cropped image, same controls as a project cover. Add options after the file name, joined by &:
crop = frame shape (16:9, 1:1, 3:4 or a number like 1.5; default: the image's own shape),
x, y = point kept in view (% from left / top, default 50), zoom = 1 fills, >1 crops in, <1 zooms out.
Works on its own line or in a side-by-side row; clicking still opens the full original.

![Alt text](vehicle.jpg?crop=16:9&x=40&y=60&zoom=1.3 "Caption")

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
