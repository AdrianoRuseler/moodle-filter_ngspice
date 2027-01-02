# LEDs e diodos Zener

O menu "Modelo" de um LED tem 8 modelos por cor, e o de um diodo Zener tem 28 componentes. O quadro mostra o nome ao lado do componente.
"Valores do modelo" mostra os valores dele; uma mudança ali, ou da tensão Zener, cria um componente com valores próprios.

São valores típicos de listas gerais, não modelos dos fabricantes.

## LEDs

| Modelo | Corrente | Tensão do modelo | Tensão usual |
|---|---|---|---|
| LED_IR | 20 mA | 1,49 V | 1,2 V a 1,5 V |
| LED_RED | 20 mA | 1,85 V | 1,8 V a 2,0 V |
| LED_YELLOW | 20 mA | 2,47 V | 2,0 V a 2,2 V |
| LED_GREEN | 20 mA | 2,50 V | 2,1 V a 2,2 V |
| LED_GREEN_HB | 20 mA | 3,79 V | 3,0 V a 3,2 V |
| LED_BLUE | 20 mA | 3,91 V | 3,0 V a 3,3 V |
| LED_WHITE | 20 mA | 4,09 V | 3,0 V a 3,4 V |
| LED_WHITE_1W | 350 mA | 4,37 V | 3,2 V a 3,4 V |

**Só LED_RED e LED_IR têm a tensão usual.** Os outros têm mais, então um resistor escolhido com eles deixa passar mais corrente em um LED
real. Para um desses LEDs, escolha o modelo e mude IS em "Valores do modelo": IS=2.57e-20 dá 3,15 V ao LED_BLUE.

## Diodos Zener

| Componentes | Potência | Tensões |
|---|---|---|
| 1N4728A, 33A, 35A, 39A, 40A, 42A, 44A, 46A, 49A | 1 W | 3,3; 5,1; 6,2; 9,1; 10; 12; 15; 18; 24 V |
| 1N5226B, 28B, 30B, 31B, 32B, 39B, 42B, 45B | 0,5 W | 3,3; 3,9; 4,7; 5,1; 5,6; 9,1; 12; 15 V |
| BZX55C3V3, 4V7, 5V1, 6V2, 12, 15 | 0,5 W | 3,3; 4,7; 5,1; 6,2; 12; 15 V |
| BZX84C3V3, 5V1, 12, 15, 24 | 0,25 W | 3,3; 5,1; 12; 15; 24 V |

Os modelos não conhecem o limite de potência: o ngspice não avisa quando um diodo esquenta demais. Multiplique tensão e corrente para conferir.

## Quatro LEDs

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
spice plot i(va1) i(va2) i(va3) i(va4) title "Corrente dos LEDs"
.dc V1 0 6 0.02</pre>
```

Cada LED começa a conduzir em uma tensão própria: o infravermelho primeiro, o azul por último. Depois, o resistor define a inclinação.

## LED com resistor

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

O resistor é (12 V - 1,85 V) / 20 mA = 508 ohms. Com 510 ohms, o LED tem 19,9 mA.

## Regulador de tensão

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

Acima de cerca de 7 V na entrada, a saída fica perto de 5,1 V: 5,12 V com 8 V e 5,19 V com 15 V.

## Limitador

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

Dois diodos Zener em oposição limitam a senoide a 5,76 V dos dois lados: um está em ruptura enquanto o outro conduz no sentido direto.
