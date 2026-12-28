# Temporizador 555

O componente "Temporizador 555" é o UA555 com os seus oito pinos. OUT, CONT e DISCH podem ficar abertos. O modelo tem os transistores do chip real, por isso a saída alta fica cerca de 1 V abaixo de VCC. Um circuito com este componente é simulado com `.options method=gear`, o que evita uma ondulação numérica.

| Pino | Nome | Função |
|---|---|---|
| 1 | GND | terra |
| 2 | TRIG | abaixo de um terço de VCC, a saída vai a nível alto |
| 3 | OUT | saída |
| 4 | RESET | em nível baixo mantém a saída baixa; em geral ligado a VCC |
| 5 | CONT | tensão de controle, dois terços de VCC quando aberto |
| 6 | THRES | acima da tensão de controle, a saída vai a nível baixo |
| 7 | DISCH | ligado ao terra enquanto a saída está baixa |
| 8 | VCC | alimentação, de 5 V a 15 V |

## Oscilador

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 1k
part LABEL - 12 5 0 vcc
part R RB 12 11 1 10k
wire 12 9 16 9 h
part C C1 12 15 1 100n
part GND - 12 17 0
wire 12 13 16 13 h
wire 16 11 16 13 v
part LABEL - 12 13 0 cap
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(out) v(cap)
spice .meas tran period TRIG v(out) VAL=6 RISE=2 TARG v(out) VAL=6 RISE=3
spice .meas tran high TRIG v(out) VAL=6 RISE=2 TARG v(out) VAL=6 FALL=2
.tran 5u 10m uic
</pre>
```

O capacitor sobe e desce entre 4 V e 8 V, um terço e dois terços de VCC. O período é 0,693 (RA + 2 RB) C1 = 1,46 ms, e a saída fica alta por 0,693 (RA + RB) C1 = 0,76 ms. A simulação dá 1,40 ms e 0,75 ms.

`uic` ("Iniciar com capacitores descarregados") dá a partida no oscilador.

## Um pulso (monoestável)

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 10k
part LABEL - 12 5 0 vcc
wire 12 9 16 9 h
wire 16 9 16 11 v
part C C1 12 11 1 100n
part GND - 12 13 0
part LABEL - 12 9 0 cap
part V VT 3 18 0 PULSE(12 0 1m 1u 1u 100u 5m)
part GND - 3 20 0
part LABEL - 3 16 0 trig
wire 14 13 16 13 h
part LABEL - 14 13 0 trig
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(trig) v(cap) v(out)
spice .meas tran width TRIG v(out) VAL=6 RISE=1 TARG v(out) VAL=6 FALL=1
.tran 5u 10m
</pre>
```

Cada vez que TRIG vai a nível baixo, a saída fica alta por 1,1 RA C1 = 1,1 ms.

## LED piscando

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 9
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part R RA 12 7 1 10k
part LABEL - 12 5 0 vcc
part R RB 12 11 1 68k
wire 12 9 16 9 h
part C C1 12 15 1 4.7u
part GND - 12 17 0
wire 12 13 16 13 h
wire 16 11 16 13 v
part LABEL - 12 13 0 cap
part R RL 28 13 1 330
wire 24 11 28 11 h
part LED D1 28 17 1
part GND - 28 19 0
spice plot i(vcc) title "Corrente da fonte"
spice plot v(out) v(cap)
spice .meas tran period TRIG v(out) VAL=4 RISE=2 TARG v(out) VAL=4 RISE=3
.tran 1m 2.5 uic
</pre>
```

O LED pisca cerca de duas vezes por segundo: 0,693 (RA + 2 RB) C1 = 0,48 s.

## Modulação por largura de pulso

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part R RA 12 7 1 5.1k
part LABEL - 12 5 0 vcc
wire 12 9 16 9 h
wire 16 9 16 11 v
part C C1 12 11 1 100n
part GND - 12 13 0
part LABEL - 12 9 0 cap
part V VT 3 18 0 PULSE(12 0 0 1u 1u 20u 1m)
part GND - 3 20 0
part LABEL - 3 16 0 trig
wire 14 13 16 13 h
part LABEL - 14 13 0 trig
part V VM 24 18 0 SIN(7 3 200)
part GND - 24 20 0
wire 21 15 24 16 h
part LABEL - 24 16 0 control
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(control) v(out)
.tran 5u 10m
</pre>
```

Um disparo inicia um pulso a cada milissegundo. A tensão em CONT define a largura, aqui de 0,24 ms a 0,81 ms.

## Schmitt trigger

```html
<pre class="ngspice-draw">
part TIMER XT1 20 11 0 UA555
part V VCC 3 12 0 12
part GND - 3 14 0
part LABEL - 3 10 0 vcc
part GND - 19 16 0
wire 19 15 19 16 v
part LABEL - 19 5 0 vcc
wire 19 5 19 7 v
wire 19 6 21 7 h
part LABEL - 24 11 0 out
part C C2 21 17 1 10n
part GND - 21 19 0
part V VI 9 15 0 SIN(6 6 1k)
part GND - 9 17 0
wire 9 13 16 13 h
wire 16 11 16 13 v
part LABEL - 9 13 0 in
part R RL 28 13 1 1k
wire 24 11 28 11 h
part GND - 28 15 0
spice plot v(in) v(out)
spice plot v(out) vs v(in)
spice .meas tran vhigh FIND v(in) WHEN v(out)=6 FALL=1
spice .meas tran vlow FIND v(in) WHEN v(out)=6 RISE=1
.tran 2u 3m
</pre>
```

Com TRIG e THRES ligados juntos, a saída é um inversor com histerese. Ela desce em cerca de 8 V e sobe em cerca de 4 V; as medidas mostram um pouco mais porque a saída leva algum tempo para mudar.
