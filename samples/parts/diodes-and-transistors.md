# Diodes and transistors with part numbers

The "Model" menu of a diode, NPN, PNP or NMOS has 95 real parts from Diodes Incorporated. The board shows the part number beside the part.
"Model values" shows the values behind it; a change there makes a part with values of its own. JFETs are in [jfets](jfets.md).

| Parts | Kind | Use |
|---|---|---|
| 1N4001 to 1N4007, 1N4001G to 1N4007G | rectifier | 1 A, 50 V to 1 kV |
| 1N5400, 1, 2, 4, 6, 7, 8 | rectifier | 3 A, 50 V to 1 kV |
| 6A05, 6A1, 2, 4, 6, 8, 10 | rectifier | 6 A, 50 V to 1 kV |
| 10A01 to 10A07 | rectifier | 10 A, 50 V to 1 kV |
| 1N4933 to 1N4937 | fast rectifier | 1 A, 50 V to 600 V |
| 1N4148W, WS, WT, 1N4448W, WS, HWS, HWT, HLP | switching diode | 75 V, 80 V |
| 1N5711WS, 1N6263W | Schottky | 15 mA, 70 V, 60 V |
| 1N5817, 1N5818, 1N5819, 1N5819HW | Schottky | 1 A, 20 V to 40 V |
| 3.0SMCJ22A, 28A, 30A | TVS | breaks down at 25 V, 30 V, 32 V |
| BC847A, AT, AW, B, BFA | NPN | 45 V, 0.1 A |
| 2DC2412R, 2DC4617R, 2DC4617QLP | NPN | signals |
| 2DC4672, 2DD1664R, 2DD1766Q, 2DD2652, 56, 61, 78, 79 | NPN | larger currents |
| BC857A, AT, AW, B, BFA | PNP | 45 V, 0.1 A |
| 2DA1774R | PNP | signals |
| 2DA1201Y, 2DA1797, 2DA1971, 2DB1132R, 2DB1182Q, 2DB1184Q, 2DB1694, 2DB1713, 2DB1714 | PNP | larger currents |
| 2N7002, 2N7002A, DW, E, K, T, W | NMOS | 60 V |

The menu shows voltage and current of a diode, the current gain hFE of a transistor, and VTO and RDS(on) at 10 V of a MOSFET. For
transistors these are results of the models, so they can differ from a data sheet.

**Good to know**

- The model of the 2N7002E has 200 ohms, although its own text says 4 ohms. Use the 2N7002 or 2N7002K instead.
- 1N5817, 1N5818 and 1N5819 have the switching time of a slow rectifier (TT=4.32u), which a Schottky diode has not. For converters that
  switch fast use the 1N5819HW.
- "Current gain (BF)" is a value of the model, not the gain that the circuit gets: the BC847B has BF=1.61k, but an hFE of about 238 at 2 mA.
- There is no plain 1N4148; the 1N4148W is the same kind of diode in a small case.
- The 3.0SMCJ22A and the 2N7002 are whole circuits, so they have no "Model values".
- The models have a notice of Diodes Incorporated with terms for their use. It is in `amd/src/models.js`.

## Three diodes

```html
<pre class="ngspice-draw">part V V1 8 10 0 1
part GND - 8 12 0
wire 8 8 8 4 v
wire 8 4 30 4 h
part AM VA1 14 6 1
part D D1 14 10 1 1N4007
part GND - 14 12 0
part AM VA2 22 6 1
part D D2 22 10 1 1N4148W
part GND - 22 12 0
part AM VA3 30 6 1
part D D3 30 10 1 1N5819
part GND - 30 12 0
spice plot i(va1) i(va2) i(va3) ylimit 0 0.5 title "Current of the diodes"
spice .meas dc v4007 WHEN i(va1)=0.1
spice .meas dc v4148 WHEN i(va2)=0.1
spice .meas dc v5819 WHEN i(va3)=0.1
.dc V1 0 0.9 0.005</pre>
```

At 100 mA the 1N5819 has 0.56 V, the 1N4007 0.79 V and the 1N4148W 0.87 V.

## Protection against a surge

```html
<pre class="ngspice-draw">part V V1 8 10 0 PULSE(12 60 1m 10u 10u 1m 4m)
part GND - 8 12 0
wire 8 8 8 6 v
part LABEL - 8 6 0 in
part R R1 14 6 0 10
wire 8 6 12 6 h
wire 16 6 28 6 h
part D D1 21 9 3 3.0SMCJ22A
wire 21 6 21 7 v
part GND - 21 11 0
part R RL 28 9 1 100
wire 28 6 28 7 v
part GND - 28 11 0
part LABEL - 28 6 0 out
spice plot v(in) v(out) title "Input and output"
spice .meas tran vmax MAX v(out)
.tran 5u 4m</pre>
```

The input jumps to 60 V. The 3.0SMCJ22A keeps the output below 26 V.

## Amplifier

```html
<pre class="ngspice-draw">part V VCC 33 9 0 12
part GND - 33 11 0
wire 33 7 33 3 v
wire 33 3 16 3 h
part R R1 16 6 1 47k
wire 16 3 16 4 v
wire 16 8 16 10 v
part R R2 16 13 1 10k
wire 16 10 16 11 v
part GND - 16 15 0
part NPN Q1 20 10 0 BC847B
wire 16 10 18 10 h
part R RC 21 6 1 4.7k
wire 21 3 21 4 v
part R RE 21 14 1 1k
part GND - 21 16 0
part C C1 12 10 0 10u
wire 14 10 16 10 h
wire 7 10 10 10 h
part V V1 7 12 0 SIN(0 0.1 1k)
part GND - 7 14 0
part LABEL - 7 10 0 in
part LABEL - 21 8 0 out
spice .meas tran vpp PP v(out) from=1m to=5m
.tran 5u 5m</pre>
```

RC and RE set the gain to about 4.6: the 0.2 V from peak to peak at the input become 0.92 V at the output, upside down.

## Push-pull stage

```html
<pre class="ngspice-draw">part V VP 32 7 0 9
wire 32 5 32 3 v
wire 32 3 19 3 h
part GND - 32 9 0
wire 19 3 19 5 v
part NPN Q1 18 7 0 BC847B
part PNP Q2 18 13 2m BC857B
wire 19 9 19 11 v
wire 16 7 13 7 h
wire 13 7 13 13 v
wire 13 13 16 13 h
wire 13 10 8 10 h
part V V1 8 12 0 SIN(0 3 1k)
part GND - 8 14 0
part LABEL - 8 10 0 in
part R RL 26 12 1 1k
wire 19 10 26 10 h
part GND - 26 14 0
part LABEL - 26 10 0 out
wire 19 15 19 17 v
wire 19 17 32 17 h
part V VN 32 15 0 9
wire 32 13 32 12 v
part GND - 35 12 0
wire 32 12 35 12 h
spice plot v(in) v(out) title "Input and output"
spice .meas tran top MAX v(out)
.tran 5u 2m</pre>
```

The output follows the input, but stays at zero while the input is below about 0.6 V: crossover distortion.

## MOSFET switches an LED

```html
<pre class="ngspice-draw">part V VDD 28 10 0 5
part GND - 28 12 0
wire 28 8 28 4 v
wire 28 4 19 4 h
part R R1 19 6 1 150
part LED D1 19 10 1
part NMOS M1 18 14 0 2N7002
part GND - 19 16 0
part V VG 10 16 0 PULSE(0 5 1m 1u 1u 2m 5m)
part GND - 10 18 0
wire 10 14 16 14 h
part LABEL - 10 14 0 gate
part LABEL - 19 12 0 drain
spice plot -i(vdd) title "Current of the LED"
spice .meas tran von FIND v(drain) AT=2m
.tran 5u 5m</pre>
```

The LED has about 20 mA while the gate is at 5 V, and the 2N7002 keeps only 60 mV.
