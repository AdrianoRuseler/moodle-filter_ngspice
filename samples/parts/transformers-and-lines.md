# Transformers and transmission lines

| Part | SPICE | Value |
|---|---|---|
| Transformer | two `L` and `K` | `L1`, `L2`, and the coupling `K` |
| Line without losses | `T` | impedance `Z0`, delay `TD` |
| Line with losses | `O` (LTRA), `Y` (TXL) | `R`, `L`, `C` for each unit of length, and the length |
| Two coupled lines | `P` (CPL) | the same, and `LM` and `CM` between the lines |
| Distributed RC line | `U` (URC) | `RPERL`, `CPERL`, length `L`, `N` sections |

## Transformer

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

Four times the inductance is twice the turns: 10 V become almost 20 V. Both sides need a connection to ground.

## Open line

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

The end sees twice the voltage of the wave. At the beginning the reflection arrives after 20 ns.
