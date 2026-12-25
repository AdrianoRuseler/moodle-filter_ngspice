# Transistors and their models

These parts are under "More parts" on a drawing board. "Model" chooses one of the models that ngspice has; each starts with values that
work, and "Model values" takes the parameters of a data sheet or a foundry.

| Part | Models |
|---|---|
| NMOS, PMOS, with or without a substrate pin | level 1, 2, 3, 6, 9, BSIM1, BSIM2, BSIM3 (3.0 to 3.3), BSIM4 (4.5 to 4.8), BSIMSOI, STAG SOI3, HiSIM2, HiSIM_HV |
| NPN, PNP | Gummel-Poon, VBIC, and HICUM for NPN |
| JFET | Shichman-Hodges, Parker-Skellern |
| MESFET | Statz, HFET 1 and 2, and MESA 1 to 3 for the N channel |
| Power MOSFET | VDMOS, with the diode inside |

## Curves of a JFET

```html
<pre class="ngspice-draw">part NJF J1 20 10 0 VTO=-2 BETA=1m LAMBDA=10m
part V VDS 30 10 0 5
part V VGS 12 12 0 0
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Drain current"
.dc VDS 0 10 0.1 VGS -2 0 0.5</pre>
```

With 0 V at the gate the current is 4 mA. It stops at -2 V.

## The substrate of a MOSFET

```html
<pre class="ngspice-draw">part NMOS4 M1 20 10 0 VTO=1 KP=2m GAMMA=0.5 PHI=0.7
part V VBS 25 12 0 0
wire 22 10 25 10 h
part V VDS 30 10 0 5
part V VGS 12 12 0 0
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Drain current"
.dc VGS 0 3 0.02 VBS -3 0 1</pre>
```

A negative voltage at the substrate moves the threshold from 1 V to about 1.5 V.

## BSIM4

```html
<pre class="ngspice-draw">part NMOS M1 20 10 0 LEVEL=14 W=10u L=1u
part V VDS 30 10 0 5
part V VGS 12 12 0 1
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Drain current"
.dc VDS 0 1.8 0.02 VGS 0.6 1.8 0.4</pre>
```

The model is chosen, and all its parameters have their first values.

## Power MOSFET as a switch

```html
<pre class="ngspice-draw">part NVDMOS M1 20 10 0 VTO=3 KP=5 RD=20m RS=10m CGS=1n CGDMAX=1n CGDMIN=0.1n
part R R1 21 4 1 12
part V V1 28 6 0 24
part V VG 8 12 0 PULSE(0 10 1u 10n 10n 5u 10u)
part R RG 13 10 0 100
part LABEL - 21 6 0 drain
part LABEL - 15 10 0 gate
part GND - 21 14 0
wire 21 6 21 8 h
wire 21 2 28 2 h
wire 28 2 28 4 h
wire 28 8 28 14 h
wire 28 14 21 14 h
wire 21 12 21 14 h
wire 8 14 21 14 h
wire 8 10 11 10 h
wire 15 10 18 10 h
.tran 10n 20u 0 10n</pre>
```

The step in the gate voltage while the drain falls is the Miller plateau.
