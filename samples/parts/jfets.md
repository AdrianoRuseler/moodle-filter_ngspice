# JFETs with part numbers

The "Model" menu of a JFET has 29 real transistors below the models of ngspice. The board shows the part number beside the part. "Model
values" shows the values behind it; a change there makes a transistor with values of its own.

| Channel | Transistors | IDSS | VGS(off) |
|---|---|---|---|
| N | 2N5457, 2N5458, 2N5459 | 11.9 mA | -2.7 V |
| N | J201, J202 | 4.3 mA | -2.3 V |
| N | MPF102, 2N3819, 2N5486, BF244A, B, C, BF245A, B, C | 12 mA | -3.1 V |
| N | 2N5484, 2N5485 | 5.5 mA | -1.8 V |
| N | J111, J112, J113 | 39 mA | -2.8 V |
| N | J309, J310 | 39 mA | -3.9 V |
| P | 2N3820, 2N5460, 2N5461, 2N5462 | 5.9 mA | 3.2 V |
| P | J174, J175, J176, J177 | 19 mA | 5 V |

IDSS is the current of the model with 0 V at the gate and 15 V between drain and source.

**The transistors in one row are equal here.** The library has one model for each manufacturing process, but manufacturers sort the real
parts by their current. So some models are outside the data sheet: a real J201 has 0.2 to 1 mA and a 2N5457 has 1 to 5 mA. For these, choose
the transistor and change VTO in "Model values". With VTO=-0.7 the J201 has 0.8 mA.

## Compare three JFETs

```html
<pre class="ngspice-draw">part V VG 6 12 0 0
part LABEL - 6 10 0 g
part GND - 6 14 0
part V VDD 11 8 0 15
part GND - 11 10 0
wire 11 6 11 4 v
wire 11 4 33 4 h
part AM VA1 19 6 1
part NJF J1 18 10 0 J201
part LABEL - 16 10 0 g
part GND - 19 12 0
part AM VA2 26 6 1
part NJF J2 25 10 0 2N5457
part LABEL - 23 10 0 g
part GND - 26 12 0
part AM VA3 33 6 1
part NJF J3 32 10 0 2N3819
part LABEL - 30 10 0 g
part GND - 33 12 0
spice plot i(va1) i(va2) i(va3) title "Drain current"
spice .meas dc idss1 FIND i(va1) AT=0
spice .meas dc idss3 FIND i(va3) AT=0
.dc VG -4 0 0.02</pre>
```

Each curve starts at VGS(off) and ends at IDSS: 4.3 mA for the J201 and 12 mA for the other two.

## Amplifier

```html
<pre class="ngspice-draw">part V VDD 34 9 0 15
wire 34 7 34 3 v
wire 34 3 21 3 h
part GND - 34 11 0
part R RD 21 5 1 2.2k
part NJF J1 20 10 0 2N3819
wire 21 7 21 8 v
part R RS 21 14 1 1k
part GND - 21 16 0
part C CS 26 14 1 100u
part GND - 26 16 0
wire 21 12 26 12 h
part C C1 12 10 0 100n
wire 14 10 18 10 h
part R RG 16 12 1 1meg
part GND - 16 14 0
part V V1 7 12 0 SIN(0 0.1 1k)
wire 7 10 10 10 h
part GND - 7 14 0
part C C2 26 7 0 1u
wire 21 7 24 7 h
part R RL 30 9 1 100k
wire 28 7 30 7 h
part GND - 30 11 0
part LABEL - 30 7 0 out
part LABEL - 7 10 0 in
spice .meas tran vpp PP v(out) from=2m to=5m
.tran 5u 5m</pre>
```

The 0.2 V from peak to peak at the input become about 1.7 V at the output. Remove CS and the gain falls to about 1.7.

## Switch for a signal

```html
<pre class="ngspice-draw">part V VS 8 11 0 SIN(0 0.2 1k)
part GND - 8 13 0
wire 8 9 16 9 h
part LABEL - 8 9 0 in
part NJF J1 18 10 3 J112
part V VC 18 15 0 PULSE(0 -8 5m 1u 1u 5m 10m)
part GND - 18 17 0
wire 18 12 18 13 v
part LABEL - 18 13 0 ctl
part R RL 25 11 1 10k
wire 20 9 25 9 h
part GND - 25 13 0
part LABEL - 25 9 0 out
spice .meas tran on PP v(out) from=1m to=4m
spice .meas tran off PP v(out) from=6m to=9m
spice plot v(in) v(out) title "Input and output"
.tran 5u 10m</pre>
```

With 0 V at the gate the J112 is a small resistance and the signal passes. With -8 V, after 5 ms, it is off.

## Constant current for an LED

```html
<pre class="ngspice-draw">part V VDD 10 11 0 12
part GND - 10 13 0
wire 10 9 10 4 v
wire 10 4 21 4 h
part PJF J1 20 9 2m 2N5462
part LED D1 21 15 1
part GND - 21 17 0
wire 21 11 21 13 v
wire 21 4 21 7 v
wire 18 9 18 4 v
spice plot -i(vdd) title "Current of the LED"
.dc VDD 0 20 0.1</pre>
```

The gate of the P-channel JFET is at its source, so it carries about IDSS. From 5 V to 20 V the current stays near 5.9 mA.
