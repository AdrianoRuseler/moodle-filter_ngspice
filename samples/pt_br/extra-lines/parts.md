# Linhas de componentes

Uma linha que não começa com ponto acrescenta um componente que não está no desenho. Isso funciona em quadros `ngspice-draw` de uma página
e em netlists. **Questionários e estudantes em quadros `ngspice-sim` não podem usar essas linhas**: elas mudariam o circuito.

## Indutores acoplados: `K`

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 10 1k)
part GND - 5 12 0
part LABEL - 14 8 0 prim
part LABEL - 23 8 0 sec
part R R1 9 6 0 1
part L L1 14 10 1 10m
part L L2 18 10 1 40m
part R R2 23 10 1 1k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
wire 14 12 18 12 h
wire 18 12 23 12 h
wire 18 8 23 8 h
spice K1 L1 L2 0.999
.tran 10u 3m 0 5u</pre>
```

Quatro vezes a indutância é o dobro de espiras: a saída tem o dobro da tensão.

## Uma fonte com fórmula: `B`

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 1 1k)
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part C C1 14 10 1 100n
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice B1 square 0 V=v(in)*v(in)
spice R9 square 0 1k
.tran 10u 3m 0 10u</pre>
```

## Fontes controladas: `E`, `G`, `F`, `H`

```html
<pre class="ngspice-netlist">As quatro fontes controladas
V1 a 0 1
R1 a 0 1k
E1 e 0 a 0 10
R2 e 0 1k
G1 0 g a 0 2m
R3 g 0 1k
F1 0 f V1 -3
R4 f 0 1k
H1 h 0 V1 -4k
R5 h 0 1k
.op
.end</pre>
```

`v(e)` = 10 V (tensão a partir de uma tensão), `v(g)` = 2 V (corrente a partir de uma tensão), `v(f)` = 3 V (corrente a partir de uma
corrente), `v(h)` = 4 V (tensão a partir de uma corrente).

## Linha de transmissão: `T`

```html
<pre class="ngspice-netlist">Reflexões em uma linha aberta
V1 in 0 PULSE(0 2 0 0.1n 0.1n 100n 200n)
R1 in a 50
T1 a 0 b 0 Z0=50 TD=10n
R2 b 0 1meg
.tran 0.1n 60n 0 0.1n
.end</pre>
```
