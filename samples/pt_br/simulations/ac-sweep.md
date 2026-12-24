# Varredura em frequência: `.ac`

    .ac dec PONTOS DE ATÉ     pontos por fator de dez
    .ac oct PONTOS DE ATÉ     pontos por fator de dois
    .ac lin PONTOS DE ATÉ     pontos em toda a faixa

Uma fonte precisa de um valor `AC`, normalmente 1: assim, cada tensão é o ganho. Os gráficos são em dB. O eixo de frequência é logarítmico
nas três formas.

## Filtro passa-baixas

```html
<pre class="ngspice-netlist">Passa-baixas RC
V1 in 0 DC 0 AC 1
R1 in out 1k
C1 out 0 100n
.ac dec 40 1 1meg
plot ph(v(out)) title "Fase"
.meas ac fc WHEN vdb(out)=-3.0103 FALL=1
.end</pre>
```

A frequência de corte é 1,592 kHz. Ali a fase é -45 graus.

## Passa-faixa, pontos em oitavas

```html
<pre class="ngspice-netlist">Passa-faixa RLC
V1 in 0 DC 0 AC 1
L1 in a 10m
C1 a out 100n
R1 out 0 100
.ac oct 40 100 100k
.end</pre>
```

O pico está em 5,03 kHz.

## Filtro notch, pontos lineares

```html
<pre class="ngspice-netlist">Filtro notch duplo T
V1 in 0 DC 0 AC 1
R1 in a 10k
R2 a out 10k
C3 a 0 200n
C1 in b 100n
C2 b out 100n
R3 b 0 5k
RL out 0 10meg
.ac lin 500 10 1k
.end</pre>
```

A rejeição está em 159 Hz.

## Impedância de entrada

```html
<pre class="ngspice-netlist">Impedância de um ressonador paralelo
I1 0 in DC 0 AC 1
R1 in 0 1k
L1 in 0 1m
C1 in 0 1u
.ac dec 100 100 100k
plot mag(v(in)) title "Impedância, 1 V para cada ohm"
.end</pre>
```

Com uma fonte de corrente de 1 A, a tensão é a impedância. O máximo é 1 kΩ, em 5,03 kHz.
