# Escolher sinais: `.save`, `.probe`

## `.save`: só estes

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
spice .save v(out)
.tran 10u 3m 0 10u</pre>
```

`.save all @r1[i]` mantém tudo e acrescenta a corrente de um componente:

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 1 1k)
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 2k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .save all @r1[i] @r2[i]
.tran 10u 3m 0 10u</pre>
```

## `.probe`: correntes sem amperímetro

```html
<pre class="ngspice-draw">part V V1 5 8 0 12
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 2k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .probe i(R1) p(R2)
.op</pre>
```

`i(R1)` é uma corrente e `p(R2)`, uma potência, mostrada como `r2:power`. `.probe alli` dá todas as correntes. As potências aparecem só na
tabela de uma análise `.op`; no tempo, use `plot v(out)*v(out)/2k`.
