# 555 timer

The part "555 timer" is the UA555 with its eight pins. OUT, CONT and DISCH can stay open. The model has the transistors of the real chip, so the high output is about 1 V below VCC. A circuit with this part is simulated with `.options method=gear`, which avoids a numerical ripple.

| Pin | Name | Function |
|---|---|---|
| 1 | GND | ground |
| 2 | TRIG | below a third of VCC, the output goes high |
| 3 | OUT | output |
| 4 | RESET | low holds the output low; usually at VCC |
| 5 | CONT | control voltage, two thirds of VCC when it is open |
| 6 | THRES | above the control voltage, the output goes low |
| 7 | DISCH | connected to ground while the output is low |
| 8 | VCC | supply, 5 V to 15 V |

## Oscillator

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 1k
part LABEL - 12 5 0 vcc
part R RB 12 11 1 10k
wire 12 9 16 9 h
part C C1 12 15 1 100n
part GND - 12 17 0
wire 12 13 16 13 h
wire 16 11 16 13 v
part LABEL - 12 13 0 cap
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(out) v(cap)
spice .meas tran period TRIG v(out) VAL=6 RISE=2 TARG v(out) VAL=6 RISE=3
spice .meas tran high TRIG v(out) VAL=6 RISE=2 TARG v(out) VAL=6 FALL=2
.tran 5u 10m uic
</pre>
```

The capacitor goes up and down between 4 V and 8 V, a third and two thirds of VCC. The period is 0.693 (RA + 2 RB) C1 = 1.46 ms, and the output is high for 0.693 (RA + RB) C1 = 0.76 ms. The simulation gives 1.40 ms and 0.75 ms.

`uic` ("Start with empty capacitors") starts the oscillator.

## One pulse (monostable)

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 10k
part LABEL - 12 5 0 vcc
wire 12 9 16 9 h
wire 16 9 16 11 v
part C C1 12 11 1 100n
part GND - 12 13 0
part LABEL - 12 9 0 cap
part V VT 3 18 0 PULSE(12 0 1m 1u 1u 100u 5m)
part GND - 3 20 0
part LABEL - 3 16 0 trig
wire 14 13 16 13 h
part LABEL - 14 13 0 trig
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(trig) v(cap) v(out)
spice .meas tran width TRIG v(out) VAL=6 RISE=1 TARG v(out) VAL=6 FALL=1
.tran 5u 10m
</pre>
```

Each time TRIG goes low, the output is high for 1.1 RA C1 = 1.1 ms.

## Blinking LED

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 9
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 10k
part LABEL - 12 5 0 vcc
part R RB 12 11 1 68k
wire 12 9 16 9 h
part C C1 12 15 1 4.7u
part GND - 12 17 0
wire 12 13 16 13 h
wire 16 11 16 13 v
part LABEL - 12 13 0 cap
part R RL 28 13 1 330
wire 24 11 28 11 h
part LED D1 28 17 1
part GND - 28 19 0
spice plot i(vcc) title "Supply current"
spice plot v(out) v(cap)
spice .meas tran period TRIG v(out) VAL=4 RISE=2 TARG v(out) VAL=4 RISE=3
.tran 1m 2.5 uic
</pre>
```

The LED blinks about twice in a second: 0.693 (RA + 2 RB) C1 = 0.48 s.

## Pulse width modulation

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part R RA 12 7 1 5.1k
part LABEL - 12 5 0 vcc
wire 12 9 16 9 h
wire 16 9 16 11 v
part C C1 12 11 1 100n
part GND - 12 13 0
part LABEL - 12 9 0 cap
part V VT 3 18 0 PULSE(12 0 0 1u 1u 20u 1m)
part GND - 3 20 0
part LABEL - 3 16 0 trig
wire 14 13 16 13 h
part LABEL - 14 13 0 trig
part V VM 24 18 0 SIN(7 3 200)
part GND - 24 20 0
wire 21 15 24 16 h
part LABEL - 24 16 0 control
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(control) v(out)
.tran 5u 10m
</pre>
```

A trigger starts a pulse every millisecond. The voltage at CONT sets its width, here from 0.24 ms to 0.81 ms.

## Schmitt trigger

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part V VI 9 15 0 SIN(6 6 1k)
part GND - 9 17 0
wire 9 13 16 13 h
wire 16 11 16 13 v
part LABEL - 9 13 0 in
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(in) v(out)
spice plot v(out) vs v(in)
spice .meas tran vhigh FIND v(in) WHEN v(out)=6 FALL=1
spice .meas tran vlow FIND v(in) WHEN v(out)=6 RISE=1
.tran 2u 3m
</pre>
```

With TRIG and THRES together, the output is an inverter with hysteresis. It goes low at about 8 V and high at about 4 V; the measurements show slightly more because the output needs some time to change.
