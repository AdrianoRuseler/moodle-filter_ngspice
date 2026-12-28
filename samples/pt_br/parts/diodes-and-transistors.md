# Diodos e transistores com nome comercial

O menu "Modelo" de um diodo, NPN, PNP ou NMOS tem 95 componentes reais da Diodes Incorporated. O quadro mostra o nome ao lado do componente.
"Valores do modelo" mostra os valores dele; uma mudança ali cria um componente com valores próprios. Os JFETs estão em [jfets](jfets.md).

| Componentes | Tipo | Uso |
|---|---|---|
| 1N4001 a 1N4007, 1N4001G a 1N4007G | retificador | 1 A, 50 V a 1 kV |
| 1N5400, 1, 2, 4, 6, 7, 8 | retificador | 3 A, 50 V a 1 kV |
| 6A05, 6A1, 2, 4, 6, 8, 10 | retificador | 6 A, 50 V a 1 kV |
| 10A01 a 10A07 | retificador | 10 A, 50 V a 1 kV |
| 1N4933 a 1N4937 | retificador rápido | 1 A, 50 V a 600 V |
| 1N4148W, WS, WT, 1N4448W, WS, HWS, HWT, HLP | diodo de sinal | 75 V, 80 V |
| 1N5711WS, 1N6263W | Schottky | 15 mA, 70 V, 60 V |
| 1N5817, 1N5818, 1N5819, 1N5819HW | Schottky | 1 A, 20 V a 40 V |
| 3.0SMCJ22A, 28A, 30A | TVS | conduz a partir de 25 V, 30 V, 32 V |
| BC847A, AT, AW, B, BFA | NPN | 45 V, 0,1 A |
| 2DC2412R, 2DC4617R, 2DC4617QLP | NPN | sinais |
| 2DC4672, 2DD1664R, 2DD1766Q, 2DD2652, 56, 61, 78, 79 | NPN | correntes maiores |
| BC857A, AT, AW, B, BFA | PNP | 45 V, 0,1 A |
| 2DA1774R | PNP | sinais |
| 2DA1201Y, 2DA1797, 2DA1971, 2DB1132R, 2DB1182Q, 2DB1184Q, 2DB1694, 2DB1713, 2DB1714 | PNP | correntes maiores |
| 2N7002, 2N7002A, DW, E, K, T, W | NMOS | 60 V |

O menu mostra tensão e corrente de um diodo, o ganho de corrente hFE de um transistor, e VTO e RDS(on) com 10 V de um MOSFET. Nos
transistores esses números são resultados dos modelos e podem ser diferentes da folha de dados.

**Bom saber**

- O modelo do 2N7002E tem 200 ohms, embora o próprio texto dele diga 4 ohms. Use o 2N7002 ou o 2N7002K.
- 1N5817, 1N5818 e 1N5819 têm o tempo de comutação de um retificador lento (TT=4.32u), o que um diodo Schottky não tem. Em conversores que
  comutam rápido, use o 1N5819HW.
- "Ganho de corrente (BF)" é um valor do modelo, não o ganho que o circuito tem: o BC847B tem BF=1.61k, mas um hFE de cerca de 238 com 2 mA.
- Não há o 1N4148 comum; o 1N4148W é o mesmo tipo de diodo em um encapsulamento pequeno.
- O 3.0SMCJ22A e o 2N7002 são circuitos inteiros, por isso não têm "Valores do modelo".
- Os modelos têm um aviso da Diodes Incorporated com as condições de uso. Ele está em `amd/src/models.js`.

## Três diodos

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
spice plot i(va1) i(va2) i(va3) ylimit 0 0.5 title "Corrente dos diodos"
spice .meas dc v4007 WHEN i(va1)=0.1
spice .meas dc v4148 WHEN i(va2)=0.1
spice .meas dc v5819 WHEN i(va3)=0.1
.dc V1 0 0.9 0.005</pre>
```

Com 100 mA, o 1N5819 tem 0,56 V, o 1N4007 tem 0,79 V e o 1N4148W tem 0,87 V.

## Proteção contra um surto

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
spice plot v(in) v(out) title "Entrada e saída"
spice .meas tran vmax MAX v(out)
.tran 5u 4m</pre>
```

A entrada salta para 60 V. O 3.0SMCJ22A mantém a saída abaixo de 26 V.

## Amplificador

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

RC e RE definem o ganho em cerca de 4,6: os 0,2 V de pico a pico na entrada viram 0,92 V na saída, com o sinal invertido.

## Estágio push-pull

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
spice plot v(in) v(out) title "Entrada e saída"
spice .meas tran top MAX v(out)
.tran 5u 2m</pre>
```

A saída segue a entrada, mas fica em zero enquanto a entrada está abaixo de cerca de 0,6 V: distorção de cruzamento.

## MOSFET liga um LED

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
spice plot -i(vdd) title "Corrente do LED"
spice .meas tran von FIND v(drain) AT=2m
.tran 5u 5m</pre>
```

O LED tem cerca de 20 mA enquanto a porta está em 5 V, e o 2N7002 fica com apenas 60 mV.
