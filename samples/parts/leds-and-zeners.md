# LEDs and Zener diodes

The "Model" menu of an LED has 8 models by colour, and that of a Zener diode has 28 part numbers. The board shows the name beside the
part. "Model values" shows the values behind it; a change there, or of the Zener voltage, makes a part with values of its own.

These are typical values from general lists, not models of the manufacturers.

## LEDs

| Model | Current | Voltage of the model | Usual voltage |
|---|---|---|---|
| LED_IR | 20 mA | 1.49 V | 1.2 V to 1.5 V |
| LED_RED | 20 mA | 1.85 V | 1.8 V to 2.0 V |
| LED_YELLOW | 20 mA | 2.47 V | 2.0 V to 2.2 V |
| LED_GREEN | 20 mA | 2.50 V | 2.1 V to 2.2 V |
| LED_GREEN_HB | 20 mA | 3.79 V | 3.0 V to 3.2 V |
| LED_BLUE | 20 mA | 3.91 V | 3.0 V to 3.3 V |
| LED_WHITE | 20 mA | 4.09 V | 3.0 V to 3.4 V |
| LED_WHITE_1W | 350 mA | 4.37 V | 3.2 V to 3.4 V |

**Only LED_RED and LED_IR have the usual voltage.** The others have more, so a resistor that you choose with them lets more current through
a real LED. For such an LED choose the model and change IS in "Model values": IS=2.57e-20 gives LED_BLUE 3.15 V.

## Zener diodes

| Parts | Power | Voltages |
|---|---|---|
| 1N4728A, 33A, 35A, 39A, 40A, 42A, 44A, 46A, 49A | 1 W | 3.3, 5.1, 6.2, 9.1, 10, 12, 15, 18, 24 V |
| 1N5226B, 28B, 30B, 31B, 32B, 39B, 42B, 45B | 0.5 W | 3.3, 3.9, 4.7, 5.1, 5.6, 9.1, 12, 15 V |
| BZX55C3V3, 4V7, 5V1, 6V2, 12, 15 | 0.5 W | 3.3, 4.7, 5.1, 6.2, 12, 15 V |
| BZX84C3V3, 5V1, 12, 15, 24 | 0.25 W | 3.3, 5.1, 12, 15, 24 V |

The models do not know the power limit: ngspice does not warn when a diode gets too hot. Multiply voltage and current to check.

## Four LEDs

```html
<pre class="ngspice-draw">part V V1 8 10 0 6
part GND - 8 12 0
wire 8 8 8 4 v
wire 8 4 32 4 h
part AM VA1 14 6 1
part R R1 14 10 1 100
part LED D1 14 14 1 LED_IR
part GND - 14 16 0
part AM VA2 20 6 1
part R R2 20 10 1 100
part LED D2 20 14 1 LED_RED
part GND - 20 16 0
part AM VA3 26 6 1
part R R3 26 10 1 100
part LED D3 26 14 1 LED_GREEN
part GND - 26 16 0
part AM VA4 32 6 1
part R R4 32 10 1 100
part LED D4 32 14 1 LED_BLUE
part GND - 32 16 0
spice plot i(va1) i(va2) i(va3) i(va4) title "Current of the LEDs"
.dc V1 0 6 0.02</pre>
```

Each LED begins to conduct at a voltage of its own: infrared first, blue last. Then the resistor sets the slope.

## LED with a resistor

```html
<pre class="ngspice-draw">part V V1 10 10 0 12
part GND - 10 12 0
wire 10 8 10 5 v
part R R1 15 5 0 510
wire 10 5 13 5 h
part AM VA1 20 5 0
wire 17 5 18 5 h
wire 22 5 25 5 h
wire 25 5 25 8 v
part LED D1 25 10 1 LED_RED
part GND - 25 12 0
part LABEL - 25 5 0 led
.op</pre>
```

The resistor is (12 V - 1.85 V) / 20 mA = 508 ohms. With 510 ohms the LED has 19.9 mA.

## Voltage regulator

```html
<pre class="ngspice-draw">part V VIN 9 10 0 12
part GND - 9 12 0
wire 9 8 9 5 v
part LABEL - 9 5 0 in
part R RS 15 5 0 220
wire 9 5 13 5 h
wire 17 5 28 5 h
part ZENER D1 21 9 3 BZX55C5V1
wire 21 5 21 7 v
part GND - 21 11 0
part R RL 28 9 1 1k
wire 28 5 28 7 v
part GND - 28 11 0
part LABEL - 28 5 0 out
spice .meas dc v8 FIND v(out) AT=8
spice .meas dc v15 FIND v(out) AT=15
.dc VIN 0 15 0.05</pre>
```

Above about 7 V at the input the output stays near 5.1 V: 5.12 V at 8 V, 5.19 V at 15 V.

## Clipper

```html
<pre class="ngspice-draw">part V V1 9 10 0 SIN(0 12 1k)
part GND - 9 12 0
wire 9 8 9 5 v
part LABEL - 9 5 0 in
part R R1 15 5 0 1k
wire 9 5 13 5 h
wire 17 5 27 5 h
part ZENER D1 22 8 3 1N4733A
part ZENER D2 22 12 1 1N4733A
wire 22 5 22 6 v
part GND - 22 14 0
part LABEL - 27 5 0 out
spice .meas tran top MAX v(out)
spice .meas tran low MIN v(out)
.tran 5u 2m</pre>
```

Two Zener diodes back to back limit the sine to 5.76 V on both sides: one breaks down while the other conducts forwards.
