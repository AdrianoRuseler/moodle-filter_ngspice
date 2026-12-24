# Valores iniciais: `.ic` e `.nodeset`

## `.ic`: a tensão no instante zero

```html
<pre class="ngspice-draw">part V V1 5 8 0 0
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part C C1 14 10 1 100n
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .ic v(out)=5
spice .meas tran tau WHEN v(out)=1.839 FALL=1
.tran 1u 0.5m 0 1u</pre>
```

O capacitor começa com 5 V e está vazio depois de cerca de 0,5 ms. Depois de 100 µs, uma constante de tempo, restam 1,84 V.

## `.nodeset`: um primeiro palpite

Um circuito com dois estados estáveis vai para o estado próximo do palpite.

```html
<pre class="ngspice-netlist">Flip-flop com dois transistores
VCC vcc 0 5
R1 vcc q 1k
R2 vcc nq 1k
RB1 nq b1 10k
RB2 q b2 10k
Q1 q b1 0 QN
Q2 nq b2 0 QN
.model QN NPN(BF=100)
.nodeset v(q)=5 v(nq)=0
.op
.end</pre>
```

`v(q)` fica alto. Com `.nodeset v(q)=0 v(nq)=5`, fica baixo.
