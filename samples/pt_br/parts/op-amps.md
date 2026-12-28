# Amplificadores operacionais

O amplificador operacional tem um menu "Modelo". "Personalizado" é um amplificador com valores próprios: ganho, GBW, SR, RIN, ROUT, VOS e um limite para a saída. Os outros são modelos de amplificadores reais, dos fabricantes:

| Modelo | Banda | Slew rate | Saída com ±15 V | Observações |
|---|---|---|---|---|
| LM324 | 1 MHz | 0,6 V/µs | −15 V a 13,6 V | bipolar, funciona com alimentação simples |
| LM358 | 0,6 MHz | 0,5 V/µs | −14,9 V a 13,9 V | bipolar, funciona com alimentação simples, offset de 2 mV |
| TL072 | 3 MHz | 13 V/µs | ±13,5 V | entrada JFET |
| TL082 | 3 MHz | 13 V/µs | ±13,5 V | entrada JFET |
| OPA171 | 3 MHz | 1,5 V/µs | quase até a alimentação | com ruído e limite de corrente, simulação mais lenta |

Estes números foram medidos nos modelos. Os amplificadores reais têm os pinos V+ e V−, que precisam de alimentação.

## Amplificador inversor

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

A saída tem 10 V, invertida.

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

O LM324 leva cerca de 17 µs de −5 V a 5 V. Com um TL072 a saída é quase quadrada.

## Banda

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

O ganho é de 20 dB, e `fc` é a frequência em que se perdem 3 dB: algumas centenas de kHz, cerca de 3 MHz divididos por 10.
