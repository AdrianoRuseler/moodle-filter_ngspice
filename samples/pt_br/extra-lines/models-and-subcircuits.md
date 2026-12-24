# Modelos e subcircuitos: `.model`, `.subckt`, `.global`

No quadro, eles precisam também de linhas de componentes, como `D1 ...` ou `X1 ...`. Essas só funcionam em quadros `ngspice-draw` de uma
página, não em questionários nem para estudantes em quadros `ngspice-sim`. Veja [parts.md](parts.md). Para mudar o modelo de um
componente desenhado, use o campo "Valores do modelo" dele.

## `.model`

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 5 1k)
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 100k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice D1 out 0 clip
spice D2 0 out clip
spice .model clip D(IS=1e-14 N=2)
.tran 10u 3m 0 5u</pre>
```

Tipos: `R C L D NPN PNP NMOS PMOS NJF PJF SW CSW`, entre outros.

Uma chave:

```html
<pre class="ngspice-netlist">Chave controlada por tensão
V1 in 0 10
VC ctl 0 PULSE(0 5 1m 1u 1u 1m 2m)
S1 in out ctl 0 SW1
.model SW1 SW(VT=2.5 VH=0.1 RON=1 ROFF=1meg)
R1 out 0 1k
.tran 10u 6m 0 10u
.end</pre>
```

## `.subckt` e `.ends`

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
spice X1 out out2 stage
spice X2 out2 out3 stage
spice .subckt stage a b
spice R1 a b 10k
spice C1 b 0 10n
spice .ends
.tran 10u 5m 0 10u</pre>
```

Mais dois estágios de filtro. Os nós dentro de um subcircuito não são plotados.

## `.global`

```html
<pre class="ngspice-netlist">Uma alimentação para todos os subcircuitos
VDD vdd 0 5
V1 in 0 PULSE(0 5 0 1u 1u 1m 2m)
X1 in a inverter
X2 a out inverter
.global vdd
.subckt inverter in out
M1 out in 0 0 NM W=10u L=1u
M2 out in vdd vdd PM W=20u L=1u
.ends
.model NM NMOS(VTO=1 KP=100u)
.model PM PMOS(VTO=-1 KP=50u)
.tran 10u 4m 0 10u
.end</pre>
```
