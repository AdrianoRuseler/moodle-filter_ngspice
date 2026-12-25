# Switches and controlled sources

| Part | SPICE | Value |
|---|---|---|
| Voltage-controlled switch | `S` | `VT` threshold, `VH` hysteresis, `RON`, `ROFF` |
| Current-controlled switch | `W` | `IT`, `IH`, `RON`, `ROFF` |
| Controlled sources | `E`, `G`, `F`, `H` | gain, transconductance, current gain, transresistance |
| Source with a formula | `B` | `V=` or `I=` with node names, `time` and functions |

The pins on the left are the control. For `F`, `H` and `W` the controlling current flows from the upper to the lower pin. The current of
`G` and `F` leaves at the top. The names of nodes in a formula are those of the "Node name" parts.

## Switch with hysteresis

```html
<pre class="ngspice-draw">part SW S1 20 10 0 VT=2 VH=0.5
part V V1 28 12 0 12
part R R1 21 14 1 100
part V VC 12 12 0 PULSE(0 5 0 1m 1m 1u 2m)
part GND - 21 16 0
part LABEL - 21 12 0 out
part LABEL - 12 10 0 ctl
wire 21 8 28 8 h
wire 28 8 28 10 h
wire 28 14 28 16 h
wire 28 16 21 16 h
wire 12 10 12 9 h
wire 12 9 18 9 h
wire 12 14 12 16 h
wire 12 16 18 16 h
wire 18 16 21 16 h
wire 18 11 18 16 h
spice plot v(out) vs v(ctl) title "Hysteresis"
.tran 5u 4m 0 5u</pre>
```

It closes at 2.5 V and opens at 1.5 V: VT plus and minus VH.

## Amplifier

```html
<pre class="ngspice-draw">part E E1 20 10 0 10
part V V1 12 11 0 SIN(0 0.1 1k)
part R R1 27 10 1 1k
part GND - 21 13 0
part LABEL - 12 9 0 in
part LABEL - 21 8 0 out
wire 12 9 18 9 h
wire 18 11 18 13 h
wire 12 13 18 13 h
wire 18 13 21 13 h
wire 21 12 21 13 h
wire 21 8 27 8 h
wire 27 12 27 13 h
wire 27 13 21 13 h
.tran 5u 3m 0 5u</pre>
```

## Formula

```html
<pre class="ngspice-draw">part B B1 20 10 0 V=5*abs(sin(6.2832*50*time))
part R R1 24 8 0 100
part C C1 28 10 1 100u
part GND - 20 12 0
part LABEL - 20 8 0 in
part LABEL - 28 8 0 out
wire 20 8 22 8 h
wire 26 8 28 8 h
wire 28 12 20 12 h
.tran 50u 100m 0 50u</pre>
```

A rectified sine without a rectifier, and a filter behind it.
