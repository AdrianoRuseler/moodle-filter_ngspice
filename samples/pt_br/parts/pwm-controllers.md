# Controladores PWM

O componente "Controlador PWM" é um TL494 ou um SG3525A; escolha em "Modelo". Os números dos 16 pinos são os do chip. As saídas, VREF e os pinos de partida suave, compensação, sincronismo e desligamento podem ficar abertos; os outros pinos precisam ser ligados. O modelo encontra sozinho passos de tempo pequenos, por isso basta o tempo final.

| | TL494 | SG3525A |
|---|---|---|
| Frequência do dente de serra | 1,1 / (RT CT) | 1 / (CT (0,7 RT + 3 RD)) |
| Dente de serra em CT | 0 V a 3 V | 0,9 V a 3,2 V |
| Saídas | dois transistores com coletor e emissor livres | duas saídas totem-pole, alimentadas por VC |
| As duas saídas juntas | OC no terra | com dois diodos |
| Pulsos mais longos | com tensão menor em DTC e FB | com tensão maior em COMP |
| Partida suave | capacitor de VREF a DTC | capacitor em SS, 50 µA |

Quando as saídas se alternam, cada uma tem metade da frequência do dente de serra.

## TL494: largura de pulso e duas saídas

```html
<pre class="ngspice-draw">
part PWM XP1 20 11 0 TL494
wire 12 7 15 7 h
part LABEL - 12 7 0 gnd
wire 12 8 15 8 h
part LABEL - 12 8 0 ref
wire 12 10 15 10 h
part LABEL - 12 10 0 ctl
wire 12 11 15 11 h
part LABEL - 12 11 0 ct
wire 12 12 15 12 h
part LABEL - 12 12 0 rt
wire 12 13 15 13 h
part LABEL - 12 13 0 gnd
wire 12 14 15 14 h
part LABEL - 12 14 0 c1
wire 25 14 26 14 h
part LABEL - 26 14 0 gnd
wire 25 13 26 13 h
part LABEL - 26 13 0 gnd
wire 25 12 26 12 h
part LABEL - 26 12 0 c2
wire 25 11 26 11 h
part LABEL - 26 11 0 vcc
wire 25 10 26 10 h
part LABEL - 26 10 0 ref
wire 25 9 26 9 h
part LABEL - 26 9 0 ref
wire 25 8 26 8 h
part LABEL - 26 8 0 ref
wire 25 7 26 7 h
part LABEL - 26 7 0 gnd
part V V1 4 4 0 12
part LABEL - 4 2 0 vcc
part GND - 4 6 0
part V V2 4 11 0 PULSE(0 3 0 1m 1m 1u 2m)
part LABEL - 4 9 0 ctl
part GND - 4 13 0
part R RT 4 18 1 10k
part LABEL - 4 16 0 rt
part GND - 4 20 0
part C CT 8 18 1 10n
part LABEL - 8 16 0 ct
part GND - 8 20 0
part R R1 33 5 1 1k
part LABEL - 33 3 0 vcc
part LABEL - 33 7 0 c1
part R R2 37 5 1 1k
part LABEL - 37 3 0 vcc
part LABEL - 37 7 0 c2
spice plot v(ct) v(ctl) title "Dente de serra e controle do tempo morto"
spice plot v(c1) title "Coletor 1"
spice plot v(c2) title "Coletor 2"
.tran 1u 1m
</pre>
```

A tensão em DTC sobe de 0 V a 3 V. As saídas conduzem enquanto o dente de serra está acima dela, por isso os pulsos ficam mais curtos. Um transistor que conduz puxa o seu coletor para baixo.

## TL494: conversor de 12 V para 5 V

```html
<pre class="ngspice-draw">
part PWM XP1 20 12 0 TL494
wire 12 8 15 8 h
part LABEL - 12 8 0 fbk
wire 12 9 15 9 h
part LABEL - 12 9 0 half
wire 12 10 15 10 h
part LABEL - 12 10 0 comp
wire 12 11 15 11 h
part LABEL - 12 11 0 dtc
wire 12 12 15 12 h
part LABEL - 12 12 0 ct
wire 12 13 15 13 h
part LABEL - 12 13 0 rt
wire 12 14 15 14 h
part LABEL - 12 14 0 gnd
wire 12 15 15 15 h
part LABEL - 12 15 0 g
wire 25 15 26 15 h
part LABEL - 26 15 0 gnd
wire 25 14 26 14 h
part LABEL - 26 14 0 gnd
wire 25 13 26 13 h
part LABEL - 26 13 0 g
wire 25 12 26 12 h
part LABEL - 26 12 0 vin
wire 25 11 26 11 h
part LABEL - 26 11 0 gnd
wire 25 10 26 10 h
part LABEL - 26 10 0 ref
wire 25 9 26 9 h
part LABEL - 26 9 0 ref
wire 25 8 26 8 h
part LABEL - 26 8 0 gnd
part V VIN 3 4 0 12
part LABEL - 3 2 0 vin
part GND - 3 6 0
part R RT 3 11 1 10k
part LABEL - 3 9 0 rt
part GND - 3 13 0
part C CT 7 11 1 2.2n
part LABEL - 7 9 0 ct
part GND - 7 13 0
part C CSS 3 17 1 100n
part LABEL - 3 15 0 ref
part LABEL - 3 19 0 dtc
part R RSS 7 17 1 10k
part LABEL - 7 15 0 dtc
part GND - 7 19 0
part R R1 10 2 0 5.1k
part LABEL - 8 2 0 ref
part R R2 14 4 1 5.1k
part GND - 14 6 0
wire 12 2 14 2 h
part LABEL - 14 2 0 half
part C CF 18 2 0 47n
wire 14 2 16 2 h
part R RF 22 2 0 5.1k
part LABEL - 24 2 0 comp
part R RG 30 4 1 330
wire 30 2 34 4 h
part LABEL - 32 2 0 vin
part PVDMOS M1 33 6 2m VTO=-3 KP=5 RD=50m CGS=300p
wire 30 6 31 6 h
part LABEL - 30 6 0 g
part D D1 34 10 3 IS=1u N=1.05 RS=20m CJO=100p
part GND - 34 12 0
part LABEL - 34 8 0 sw
part L L1 36 8 0 220u
part LABEL - 38 8 0 out
part C CO 31 13 1 100u
part LABEL - 31 11 0 out
part R RC 31 17 1 0.3
part GND - 31 19 0
part R RL 37 17 1 5
part LABEL - 37 15 0 out
part GND - 37 19 0
part R R3 15 19 0 5.1k
part LABEL - 13 19 0 out
part R R4 19 19 0 5.1k
part LABEL - 17 19 0 fbk
part GND - 21 19 0
spice plot v(out)
spice plot v(comp) v(ct) v(dtc) title "Controle"
spice .meas tran vout AVG v(out) FROM=4m TO=5m
.tran 5u 5m uic
</pre>
```

O primeiro amplificador de erro compara a metade da saída com a metade de VREF. A saída sobe devagar por causa de CSS, passa de 5 V por um momento e fica em 5,0 V. Experimente outra carga RL ou outro divisor R3, R4.

## SG3525A: saídas com tempo morto e partida suave

```html
<pre class="ngspice-draw">
part PWM XP1 20 11 0 SG3525A
wire 12 7 15 7 h
part LABEL - 12 7 0 gnd
wire 12 8 15 8 h
part LABEL - 12 8 0 gnd
wire 12 11 15 11 h
part LABEL - 12 11 0 ct
wire 12 12 15 12 h
part LABEL - 12 12 0 rt
wire 12 13 15 13 h
part LABEL - 12 13 0 dch
wire 12 14 15 14 h
part LABEL - 12 14 0 ss
wire 25 14 26 14 h
part LABEL - 26 14 0 comp
wire 25 12 26 12 h
part LABEL - 26 12 0 a
wire 25 11 26 11 h
part LABEL - 26 11 0 gnd
wire 25 10 26 10 h
part LABEL - 26 10 0 vcc
wire 25 9 26 9 h
part LABEL - 26 9 0 b
wire 25 8 26 8 h
part LABEL - 26 8 0 vcc
part V V1 4 4 0 15
part LABEL - 4 2 0 vcc
part GND - 4 6 0
part V V2 4 11 0 1.6
part LABEL - 4 9 0 comp
part GND - 4 13 0
part R RT 4 18 1 10k
part LABEL - 4 16 0 rt
part GND - 4 20 0
part C CT 8 18 1 4.7n
part LABEL - 8 16 0 ct
part GND - 8 20 0
part R RD 11 2 0 47
part LABEL - 9 2 0 ct
part LABEL - 13 2 0 dch
part C CSS 12 18 1 10n
part LABEL - 12 16 0 ss
part GND - 12 20 0
part R RA 33 16 1 1k
part LABEL - 33 14 0 a
part GND - 33 18 0
part R RB 37 16 1 1k
part LABEL - 37 14 0 b
part GND - 37 18 0
spice plot v(ct) v(ss) v(comp) title "Dente de serra, partida suave e controle"
spice plot v(a) title "Saída A"
spice plot v(b) title "Saída B"
.tran 1u 1m uic
</pre>
```

CSS é carregado com 50 µA. Enquanto a sua tensão é menor que a de COMP, ela define a largura dos pulsos. RD alonga a descida do dente de serra e, com ela, o tempo em que as duas saídas estão desligadas.

## SG3525A: velocidade de um motor CC

```html
<pre class="ngspice-draw">
part PWM XP1 20 11 0 SG3525A
wire 12 7 15 7 h
part LABEL - 12 7 0 gnd
wire 12 8 15 8 h
part LABEL - 12 8 0 gnd
wire 12 11 15 11 h
part LABEL - 12 11 0 ct
wire 12 12 15 12 h
part LABEL - 12 12 0 rt
wire 12 13 15 13 h
part LABEL - 12 13 0 dch
wire 25 14 26 14 h
part LABEL - 26 14 0 comp
wire 25 12 26 12 h
part LABEL - 26 12 0 a
wire 25 11 26 11 h
part LABEL - 26 11 0 gnd
wire 25 10 26 10 h
part LABEL - 26 10 0 vin
wire 25 9 26 9 h
part LABEL - 26 9 0 b
wire 25 8 26 8 h
part LABEL - 26 8 0 vin
part V VIN 4 4 0 24
part LABEL - 4 2 0 vin
part GND - 4 6 0
part V VC 4 11 0 2.2
part LABEL - 4 9 0 comp
part GND - 4 13 0
part R RT 4 18 1 10k
part LABEL - 4 16 0 rt
part GND - 4 20 0
part C CT 8 18 1 4.7n
part LABEL - 8 16 0 ct
part GND - 8 20 0
part R RD 11 2 0 47
part LABEL - 9 2 0 ct
part LABEL - 13 2 0 dch
part D D1 28 17 0 
part D D2 28 19 0 
part LABEL - 26 17 0 a
part LABEL - 26 19 0 b
wire 30 17 30 19 v
wire 30 17 33 17 h
part R RG 22 18 1 470
part LABEL - 22 16 0 g
part GND - 22 20 0
part LABEL - 31 17 0 g
part NVDMOS M1 35 17 0 VTO=3 KP=20 RD=20m CGS=1n CGDMAX=300p CGDMIN=50p
part GND - 36 19 0
part L LM 36 4 1 5m
part R RM 36 8 1 12
wire 36 10 36 15 v
part LABEL - 36 2 0 vin
part LABEL - 36 13 0 sw
part D D3 32 8 3 IS=1u N=1.05 RS=20m CJO=100p
wire 32 6 32 2 v
wire 32 2 36 2 h
wire 32 10 36 10 h
spice plot v(g) title "Porta"
spice plot i(lm) title "Corrente do motor"
spice .meas tran current AVG i(lm) FROM=3m TO=4m
.tran 5u 4m uic
</pre>
```

Os dois diodos unem as saídas, de modo que o MOSFET pode ficar ligado quase o tempo todo. LM e RM são o enrolamento do motor, e D3 conduz a corrente enquanto o MOSFET está desligado. A tensão VC em COMP define a corrente média: 0,62 A com 1,5 V, cerca de 1,2 A com 2,2 V.

## Sobre os modelos

O TL494 segue um modelo SPICE que mede o capacitor em CT; aqui o capacitor é carregado de verdade. O SG3525A foi traduzido de um modelo do LTspice. Os dois mostram a função do chip, com valores típicos, sem temperatura nem tolerâncias.
