# Sensibilidade: `.sens`

    .sens SAÍDA                              no ponto de operação
    .sens SAÍDA ac dec PONTOS DE ATÉ         em função da frequência

Quanto a saída muda quando um valor muda.

```html
<pre class="ngspice-netlist">Sensibilidade de um divisor
V1 in 0 12
R1 in out 1k
R2 out 0 2k
.sens v(out)
plot r1*1k/100 r2*2k/100
.end</pre>
```

- `r1` = -2,667 mV/Ω: 1 Ω a mais em R1 dá 2,667 mV a menos.
- `r1*1k/100` = -26,67 m: 1 % a mais em R1 dá 26,67 mV a menos. Em uma linha `plot`, o nome de um componente é a sua sensibilidade.

Para transistores e diodos, a tabela traz também os valores dos modelos, como `q1:bf`, quando têm efeito.

## Em função da frequência

```html
<pre class="ngspice-netlist">Sensibilidade de um passa-baixas
V1 in 0 DC 1 AC 1
R1 in out 1k
C1 out 0 100n
.sens v(out) ac dec 20 10 100k
plot mag(r1)*1k mag(c1)*100n title "Efeito de R1 e C1"
.end</pre>
```

O último gráfico é o módulo vezes o valor de cada componente. As duas curvas são iguais: só importa o produto de R1 e C1.
