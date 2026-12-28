# Op-amps

The op-amp has a "Model" menu. "Custom" is an op-amp with values of its own: gain, GBW, SR, RIN, ROUT, VOS, and a limit for the output. The others are models of real op-amps from their manufacturers:

| Model | Bandwidth | Slew rate | Output with ±15 V | Notes |
|---|---|---|---|---|
| LM324 | 1 MHz | 0.6 V/µs | −15 V to 13.6 V | bipolar, works with a single supply |
| LM358 | 0.6 MHz | 0.5 V/µs | −14.9 V to 13.9 V | bipolar, works with a single supply, 2 mV offset |
| TL072 | 3 MHz | 13 V/µs | ±13.5 V | JFET input |
| TL082 | 3 MHz | 13 V/µs | ±13.5 V | JFET input |
| OPA171 | 3 MHz | 1.5 V/µs | almost to the supply | with noise and current limit, slower to simulate |

These numbers are measured on the models. Real op-amps have the pins V+ and V−, which need a supply.

## Inverting amplifier

```html
<pre class="ngspice-draw">
part OPAMP XU1 22 10 0 TL072
part LABEL - 22 8 0 vp
part LABEL - 22 12 0 vn
part V V1 4 14 0 SIN(0 1 1k)
part GND - 4 16 0
part LABEL - 4 12 0 in
part R R1 12 9 0 1k
part R R2 22 4 0 10k
part V V2 30 14 0 15
part GND - 30 16 0
part LABEL - 30 12 0 vp
part V V3 35 14 0 -15
part GND - 35 16 0
part LABEL - 35 12 0 vn
part GND - 19 13 0
part LABEL - 27 10 0 out
wire 4 12 10 9 v
wire 14 9 19 9 h
wire 19 9 20 4 v
wire 24 4 27 10 h
wire 25 10 27 10 h
wire 19 11 19 13 v
spice plot v(in) v(out)
.tran 5u 3m
</pre>
```

The output is 10 V, upside down.

## Slew rate

```html
<pre class="ngspice-draw">
part OPAMP XU1 22 10 0 LM324
part LABEL - 22 8 0 vp
part LABEL - 22 12 0 vn
part V V1 4 14 0 PULSE(-0.5 0.5 10u 10n 10n 50u 100u)
part GND - 4 16 0
part LABEL - 4 12 0 in
part R R1 12 9 0 1k
part R R2 22 4 0 10k
part V V2 30 14 0 15
part GND - 30 16 0
part LABEL - 30 12 0 vp
part V V3 35 14 0 -15
part GND - 35 16 0
part LABEL - 35 12 0 vn
part GND - 19 13 0
part LABEL - 27 10 0 out
wire 4 12 10 9 v
wire 14 9 19 9 h
wire 19 9 20 4 v
wire 24 4 27 10 h
wire 25 10 27 10 h
wire 19 11 19 13 v
spice plot v(in) v(out)
.tran 50n 200u
</pre>
```

The LM324 needs about 17 µs from −5 V to 5 V. With a TL072 the output is almost square.

## Bandwidth

```html
<pre class="ngspice-draw">
part OPAMP XU1 22 10 0 TL072
part LABEL - 22 8 0 vp
part LABEL - 22 12 0 vn
part V V1 4 14 0 DC 0 AC 1
part GND - 4 16 0
part LABEL - 4 12 0 in
part R R1 12 9 0 1k
part R R2 22 4 0 10k
part V V2 30 14 0 15
part GND - 30 16 0
part LABEL - 30 12 0 vp
part V V3 35 14 0 -15
part GND - 35 16 0
part LABEL - 35 12 0 vn
part GND - 19 13 0
part LABEL - 27 10 0 out
wire 4 12 10 9 v
wire 14 9 19 9 h
wire 19 9 20 4 v
wire 24 4 27 10 h
wire 25 10 27 10 h
wire 19 11 19 13 v
spice .meas ac fc WHEN vdb(out)=17
.ac dec 40 1k 10meg
</pre>
```

The gain is 20 dB, and `fc` is the frequency where 3 dB are lost: some hundred kHz, about 3 MHz divided by 10.
