# Blocos XSPICE

O componente "Bloco XSPICE" tem uma lista com 68 blocos. Cada um tem campos para os seus valores, com os nomes que o ngspice usa.

| Grupo | Blocos |
|---|---|
| Analógicos | ganho, soma, produto, quociente, integrador, diferenciador, função de transferência, limitadores, histerese, atraso, osciladores, monoestável, OTA |
| Digitais | portas, tristate, flip-flops, latches, divisor de frequência, tabelas-verdade, memória, oscilador, PWM, números reais |
| Dispositivos | chaves, potenciômetro, memristor, diodo ideal, núcleo magnético e enrolamentos, medidores de C e L |
| Linhas de alta frequência | linhas, microfitas, linhas acopladas |

Um valor com vários números é escrito `[1 2 3]`. Blocos digitais podem ser ligados a componentes analógicos e a chips 74xx; a alimentação é
5 V, ou a de uma linha extra como `.param vcc=3.3`. Blocos `real` só funcionam entre si, entre `d_to_real` e `real_to_v`.

## Função de transferência

```html
<pre class="ngspice-draw">part XS A1 20 10 0 s_xfer den_coeff=[2.533e-8 9.55e-5 1] int_ic=[0 0]
part V V1 12 12 0 DC 0 AC 1
part R R1 28 12 1 1k
part GND - 12 14 0
part LABEL - 12 10 0 in
part LABEL - 28 10 0 out
wire 12 10 17 10 h
wire 23 10 28 10 h
wire 28 14 12 14 h
.ac dec 40 10 100k</pre>
```

O filtro 1 / (s²/ω² + 0,6 s/ω + 1) com corte em 1 kHz. `den_coeff` começa pela maior potência.

## Degrau com histerese

```html
<pre class="ngspice-draw">part XS A1 20 10 0 hyst
part V V1 12 12 0 SIN(2.5 2.5 100)
part R R1 28 12 1 1k
part GND - 12 14 0
part LABEL - 12 10 0 in
part LABEL - 28 10 0 out
wire 12 10 17 10 h
wire 23 10 28 10 h
wire 28 14 12 14 h
spice plot v(out) vs v(in) title "Histerese"
.tran 50u 20m 0 50u</pre>
```

A saída sobe em 3 V e desce em 2 V. `in_low` e `in_high` são onde o degrau começa e termina, e `hyst` desloca os dois.

## Oscilador e divisores

```html
<pre class="ngspice-draw">part V V1 5 12 0 5
part GND - 5 14 0
part XS A1 12 10 0 d_osc
part XS A2 22 10 0 d_fdiv div_factor=3
part XS A3 32 10 0 d_fdiv
part LABEL - 15 10 0 clk
part LABEL - 25 10 0 third
part LABEL - 35 10 0 sixth
wire 5 10 9 10 h
wire 15 10 19 10 h
wire 25 10 29 10 h
.tran 1u 2m 0 1u</pre>
```

O oscilador gera 10 kHz a partir de 5 V.
