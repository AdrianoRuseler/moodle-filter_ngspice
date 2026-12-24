# Gráficos: `plot`

    plot EXPRESSÃO ... [vs EXPRESSÃO] [title "..."] [xlabel "..."] [ylabel "..."] [xlimit A B] [ylimit A B]

Deixe um espaço entre duas expressões, mas não antes de um sinal de menos: `v(a) -v(b)` é uma só expressão, `v(a)-v(b)`. Não escreva
unidades em títulos e rótulos quando o plugin as conhece; ele as acrescenta, com um prefixo como m ou k.

Cada linha acrescenta um gráfico abaixo das tensões e correntes. Em netlists, `plot` e `.plot` funcionam. Até 10 linhas, com até
12 expressões cada.

## Cálculos no tempo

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
spice .save all @r1[i]
spice plot v(in)-v(out) title "Tensão em R1"
spice plot @r1[i] title "Corrente em R1"
spice plot -v(in)*i(v1) title "Potência da fonte"
spice plot v(in) v(out) xlimit 2m 4m ylimit -1 1 title "Dois períodos"
spice plot abs(v(in)) sqrt(abs(v(in))) title "Funções"
spice plot deriv(v(out)) title "Inclinação da saída"
spice plot v(out) > 0.5 title "Acima de 0,5 V"
.tran 10u 5m 0 10u</pre>
```

## Um sinal em função de outro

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
spice plot v(out) vs v(in) title "Figura de Lissajous" xlabel "Entrada"
.tran 10u 5m 0 10u</pre>
```

## Em função da frequência

```html
<pre class="ngspice-draw">part V V1 5 8 0 DC 0 AC 1
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part C C1 14 10 1 100n
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice plot db(v(out)) title "Ganho"
spice plot ph(v(out)) title "Fase"
spice plot mag(v(out)) real(v(out)) imag(v(out)) title "Módulo e partes"
spice plot mag(v(in)/i(v1)) title "Impedância de entrada" ylimit 0 20k
spice plot group_delay(v(out)) title "Atraso de grupo em segundos"
.ac dec 40 1 1meg</pre>
```

## O que pode haver em uma expressão

| | |
|---|---|
| Sinais | `v(out)`, `v(a,b)`, `i(v1)`, `@r1[i]` (corrente de um componente; precisa de `.save all @r1[i]` ou `.options savecurrents`), `time`, `frequency`, `pi` |
| Operadores | `+ - * / ^ ( )` |
| Comparações, 1 ou 0 | `gt` ou `>`, `lt` ou `<`, `ge` ou `>=`, `le` ou `<=`, `eq`, `ne`, `and`, `or` |
| Funções | `abs sqrt exp ln log log10 sin cos atan floor ceil nint max min pos deriv integ norm` |
| Um valor para toda a simulação | `mean avg vecmax vecmin maximum minimum` |
| Varreduras em frequência | `db mag ph cph real imag conj group_delay`, `vdb(out)`, `vm(out)`, `vp(out)`, `vr(out)`, `vi(out)` |

No código HTML de uma página, escreva `gt` e `lt`, ou `&gt;` e `&lt;`. No campo abaixo do quadro, `>` e `<` funcionam.

Os números sempre têm ponto decimal, como em `0.5`, também com o Moodle em português.
