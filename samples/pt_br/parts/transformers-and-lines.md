# Transformadores e linhas de transmissão

| Componente | SPICE | Valor |
|---|---|---|
| Transformador | dois `L` e `K` | `L1`, `L2` e o acoplamento `K` |
| Linha sem perdas | `T` | impedância `Z0`, atraso `TD` |
| Linha com perdas | `O` (LTRA), `Y` (TXL) | `R`, `L`, `C` por unidade de comprimento, e o comprimento |
| Duas linhas acopladas | `P` (CPL) | o mesmo, e `LM` e `CM` entre as linhas |
| Linha RC distribuída | `U` (URC) | `RPERL`, `CPERL`, comprimento `L`, `N` seções |

## Transformador

```html
<pre class="ngspice-draw">part K K1 20 10 0 L1=10m L2=40m K=0.99
part V V1 12 10 0 SIN(0 10 1k)
part R R1 28 10 1 100
part GND - 18 12 0
part LABEL - 12 8 0 prim
part LABEL - 28 8 0 sec
wire 12 8 18 8 h
wire 12 12 18 12 h
wire 22 8 28 8 h
wire 22 12 28 12 h
wire 18 12 22 12 h
.tran 5u 3m 0 5u</pre>
```

Quatro vezes a indutância é o dobro de espiras: 10 V viram quase 20 V. Os dois lados precisam de uma ligação ao terra.

## Linha aberta

```html
<pre class="ngspice-draw">part T T1 20 10 0 Z0=50 TD=10n
part V V1 6 11 0 PULSE(0 2 0 0.1n 0.1n 100n 200n)
part R R1 11 9 0 50
part R R2 28 11 1 1meg
part GND - 17 13 0
part LABEL - 13 9 0 a
part LABEL - 28 9 0 b
wire 6 9 9 9 h
wire 13 9 17 9 h
wire 17 11 17 13 h
wire 6 13 17 13 h
wire 23 9 28 9 h
wire 23 11 23 13 h
wire 23 13 28 13 h
wire 17 13 23 13 h
.tran 0.1n 60n 0 0.1n</pre>
```

O fim da linha vê o dobro da tensão da onda. No início, a reflexão chega depois de 20 ns.
