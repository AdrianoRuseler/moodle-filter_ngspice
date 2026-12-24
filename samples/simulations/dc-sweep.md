# DC sweep: `.dc`

    .dc SOURCE FROM TO STEP [SOURCE2 FROM2 TO2 STEP2]

Changes a source in steps and plots everything against it. A second source gives a family of curves.

## Voltage source: a diode

```html
<pre class="ngspice-netlist">Diode curve
V1 a 0 0
R1 a d 100
D1 d 0 DS
.model DS D(IS=1e-14 N=1)
.dc V1 0 5 0.02
plot -i(v1) vs v(d) title "Diode curve" xlabel "Diode voltage"
.end</pre>
```

## Current source

```html
<pre class="ngspice-netlist">Zener regulator with a changing load
V1 in 0 12
R1 in out 330
D1 0 out DZ
.model DZ D(IS=1e-14 BV=5.1 IBV=5m)
I1 out 0 0
.dc I1 0 30m 0.1m
.end</pre>
```

The output stays near 5.1 V until the load takes more than about 21 mA.

## Two sources: a transistor

```html
<pre class="ngspice-netlist">NMOS output curves
VDS d 0 5
VGS g 0 3
M1 d g 0 0 NM W=10u L=1u
.model NM NMOS(VTO=1 KP=100u LAMBDA=0.02)
.dc VDS 0 5 0.05 VGS 2 4 1
plot -i(vds) title "Drain current"
.end</pre>
```

One curve for each gate voltage, with its value at the end of the curve.

## Resistor

```html
<pre class="ngspice-netlist">Maximum power transfer
V1 in 0 10
RS in out 50
RL out 0 50
.dc RL 1 300 1
plot -v(out)*i(v1) title "Power in the load"
.end</pre>
```

The power has its maximum, 0.5 W, where RL equals RS.

## Temperature

```html
<pre class="ngspice-netlist">Diode as a thermometer
I1 0 d 1m
D1 d 0 DS
.model DS D(IS=1e-14 N=1)
.dc TEMP -40 125 1
.end</pre>
```

The voltage falls by almost 2 mV for each degree. `TEMP` works in netlists. On a drawing board the sweep needs a part of the
drawing.

## Source and temperature

```html
<pre class="ngspice-netlist">Diode at three temperatures
V1 a 0 0
D1 a 0 DS
.model DS D(IS=1e-14 N=1 RS=1)
.dc V1 0 0.9 0.005 TEMP 0 100 50
plot -i(v1) title "Diode current" ylimit 0 50m
.end</pre>
```
