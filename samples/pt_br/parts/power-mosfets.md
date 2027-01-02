# MOSFETs de potência

Os menus "Modelo" de NMOS e PMOS têm 16 MOSFETs de potência. O quadro mostra o nome ao lado do componente. "Valores do modelo" mostra os
valores dele; uma mudança ali cria um componente com valores próprios.

| Componente | Canal | Limites | VTO | RDS(on) com 5 V | RDS(on) com 10 V |
|---|---|---|---|---|---|
| IRF540N | N | 100 V, 33 A | 3,5 V | 55 mohm | 43 mohm |
| IRFZ44N | N | 55 V, 49 A | 3,5 V | 25 mohm | 17 mohm |
| IRF3205 | N | 55 V, 110 A | 3,0 V | 11 mohm | 8,2 mohm |
| IRF1405 | N | 55 V, 169 A | 3,0 V | 7,6 mohm | 5,4 mohm |
| IRF3710 | N | 100 V, 57 A | 3,5 V | 29 mohm | 22 mohm |
| IRLZ44N | N | 55 V, 47 A | 1,8 V | 23 mohm | 20 mohm |
| FQP30N06L | N | 60 V, 32 A | 1,7 V | 38 mohm | 33 mohm |
| IRF640 | N | 200 V, 18 A | 3,5 V | 185 mohm | 158 mohm |
| IRF740 | N | 400 V, 10 A | 3,5 V | 513 mohm | 463 mohm |
| IRF840 | N | 500 V, 8 A | 3,5 V | 779 mohm | 716 mohm |
| IRFP260N | N | 200 V, 50 A | 3,5 V | 46 mohm | 38 mohm |
| IRFP460 | N | 500 V, 20 A | 3,5 V | 255 mohm | 236 mohm |
| IRF9540 | P | 100 V, 23 A | -3,5 V | 128 mohm | 106 mohm |
| IRF5305 | P | 55 V, 31 A | -3,5 V | 69 mohm | 54 mohm |
| IRF4905 | P | 55 V, 74 A | -3,5 V | 25 mohm | 19 mohm |
| IRF9640 | P | 200 V, 11 A | -3,5 V | 483 mohm | 433 mohm |

As resistências são resultados dos modelos com 1 A e com 5 V ou 10 V entre porta e fonte. IRLZ44N e FQP30N06L são para nível lógico.

**O que estes modelos não têm**

- São valores típicos de uma lista geral, não modelos dos fabricantes.
- Não têm ruptura nem limites. Sem um diodo em paralelo com uma carga indutiva, a tensão sobe muito acima do limite do componente, e o
  ngspice não avisa. Compare seus resultados com os limites da tabela.
- A capacitância de porta não depende da tensão, então os tempos de comutação são estimativas.
- W=1 L=1 em "Valores do modelo" deixa a capacitância de porta correta. Mantenha isso ao mudar outros valores.

## Nível lógico ou não

```html
<pre class="ngspice-draw">part V VDD 33 9 0 12
part GND - 33 11 0
wire 33 7 33 3 v
wire 33 3 15 3 h
part R R1 15 6 1 6
wire 15 3 15 4 v
wire 15 8 15 9 v
part NMOS M1 14 11 0 IRF540N
part GND - 15 13 0
part LABEL - 12 11 0 gate
part LABEL - 15 8 0 std
part R R2 25 6 1 6
wire 25 3 25 4 v
wire 25 8 25 9 v
part NMOS M2 24 11 0 IRLZ44N
part GND - 25 13 0
part LABEL - 22 11 0 gate
part LABEL - 25 8 0 logic
part V VG 7 12 0 5
part GND - 7 14 0
part LABEL - 7 10 0 gate
spice plot v(std) v(logic) title "Tensão no dreno"
spice .meas dc std3 FIND v(std) AT=3.3
spice .meas dc logic3 FIND v(logic) AT=3.3
.dc VG 0 10 0.05</pre>
```

Com 3,3 V o IRF540N ainda está desligado, e o IRLZ44N está ligado com apenas 58 mV. Por isso uma saída de 3,3 V não consegue ligar o IRF540N.

## Resistor de porta

```html
<pre class="ngspice-draw">part V VDD 30 9 0 24
part GND - 30 11 0
wire 30 7 30 3 v
wire 30 3 21 3 h
part R RL 21 5 1 12
wire 21 7 21 8 v
part NMOS M1 20 10 0 IRF540N
part GND - 21 12 0
part LABEL - 21 8 0 drain
part R RG 14 10 0 100
wire 16 10 18 10 h
part LABEL - 17 10 0 gate
part V VG 8 12 0 PULSE(0 10 1u 10n 10n 3u 8u)
wire 8 10 12 10 h
part GND - 8 14 0
spice .meas tran ton TRIG v(drain) VAL=21.6 FALL=1 TARG v(drain) VAL=2.4 FALL=1
spice .meas tran toff TRIG v(drain) VAL=2.4 RISE=1 TARG v(drain) VAL=21.6 RISE=1
spice plot v(gate) v(drain) title "Entrada e saída"
.tran 5n 8u</pre>
```

Com 100 ohms, a tensão de dreno cai em cerca de 81 ns e sobe em cerca de 138 ns. Um RG menor encurta os dois tempos.

## Motor com PWM

```html
<pre class="ngspice-draw">part V VDD 33 10 0 12
part GND - 33 12 0
wire 33 8 33 3 v
wire 33 3 21 3 h
part L LM 21 5 1 5m
part R RM 21 9 1 6
wire 21 11 21 12 v
part NMOS M1 20 14 0 IRFZ44N
part GND - 21 16 0
part D D1 26 7 3 1N5819HW
wire 26 3 26 5 v
wire 26 9 26 12 v
wire 21 12 26 12 h
part LABEL - 21 12 0 drain
part R RG 14 14 0 47
wire 16 14 18 14 h
part V VG 8 16 0 PULSE(0 10 0 50n 50n 60u 100u)
wire 8 14 12 14 h
part GND - 8 18 0
spice .meas tran imotor AVG i(lm) from=4m to=5m
spice plot i(lm) title "Corrente do motor"
.tran 500n 5m</pre>
```

O MOSFET fica ligado 60 % do tempo. A indutância torna a corrente suave: cerca de 1,17 A. Enquanto o MOSFET está desligado, a corrente passa por D1.

## Chave no lado alto

```html
<pre class="ngspice-draw">part V VDD 31 8 0 12
part GND - 31 10 0
wire 31 6 31 3 v
wire 31 3 23 3 h
wire 23 3 23 5 v
part PMOS M1 22 7 2m IRF9540
wire 23 9 23 10 v
part R RL 23 12 1 6
part GND - 23 14 0
part LABEL - 23 10 0 out
part R R1 16 5 1 1k
wire 16 3 23 3 h
wire 16 7 20 7 h
part NMOS M2 15 11 0 2N7002
wire 16 7 16 9 v
part GND - 16 13 0
part V VC 8 13 0 PULSE(0 3.3 20u 100n 100n 50u 100u)
wire 8 11 13 11 h
part GND - 8 15 0
part LABEL - 8 11 0 ctl
spice .meas tran von FIND v(out) AT=60u
spice plot v(ctl) v(out) title "Entrada e saída"
.tran 50n 100u</pre>
```

Um sinal de 3,3 V liga uma carga de 12 V: o 2N7002 puxa a porta do IRF9540 para baixo, e a carga recebe 11,8 V. R1 desliga o IRF9540.
