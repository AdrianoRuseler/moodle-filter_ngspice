# XSPICE blocks

The part "XSPICE block" has a list with 68 blocks. Each has fields for its values, with the names that ngspice uses.

| Group | Blocks |
|---|---|
| Analog | gain, sum, product, quotient, integrator, differentiator, transfer function, limiters, hysteresis, delay, oscillators, monostable, OTA |
| Digital | gates, tristate, flip-flops, latches, frequency divider, truth tables, memory, oscillator, PWM, real numbers |
| Devices | switches, potentiometer, memristor, ideal diode, magnetic core and windings, meters for C and L |
| High-frequency lines | lines, microstrips, coupled lines |

A value with several numbers is written `[1 2 3]`. Digital blocks can be connected to analog parts and to 74xx chips; their supply is
5 V, or that of an extra line such as `.param vcc=3.3`. `real` blocks work only with each other, between `d_to_real` and `real_to_v`.

## Transfer function

```html
<pre class="ngspice-draw">part XS A1 20 10 0 s_xfer den_coeff=[2.533e-8 9.55e-5 1] int_ic=[0 0]
part V V1 12 12 0 DC 0 AC 1
part R R1 28 12 1 1k
part GND - 12 14 0
part LABEL - 12 10 0 in
part LABEL - 28 10 0 out
wire 12 10 17 10 h
wire 23 10 28 10 h
wire 28 14 12 14 h
.ac dec 40 10 100k</pre>
```

The filter 1 / (s²/ω² + 0.6 s/ω + 1) with a corner at 1 kHz. `den_coeff` begins with the highest power.

## Step with hysteresis

```html
<pre class="ngspice-draw">part XS A1 20 10 0 hyst
part V V1 12 12 0 SIN(2.5 2.5 100)
part R R1 28 12 1 1k
part GND - 12 14 0
part LABEL - 12 10 0 in
part LABEL - 28 10 0 out
wire 12 10 17 10 h
wire 23 10 28 10 h
wire 28 14 12 14 h
spice plot v(out) vs v(in) title "Hysteresis"
.tran 50u 20m 0 50u</pre>
```

The output goes up at 3 V and down at 2 V. `in_low` and `in_high` are where the step begins and ends, and `hyst` moves both.

## Oscillator and dividers

```html
<pre class="ngspice-draw">part V V1 5 12 0 5
part GND - 5 14 0
part XS A1 12 10 0 d_osc
part XS A2 22 10 0 d_fdiv div_factor=3
part XS A3 32 10 0 d_fdiv
part LABEL - 15 10 0 clk
part LABEL - 25 10 0 third
part LABEL - 35 10 0 sixth
wire 5 10 9 10 h
wire 15 10 19 10 h
wire 25 10 29 10 h
.tran 1u 2m 0 1u</pre>
```

The oscillator makes 10 kHz from 5 V.
