# Ganho de pequenos sinais: `.tf`

    .tf SAÍDA FONTE

O ganho CC, a resistência de entrada e a resistência de saída em torno do ponto de operação.

```html
<pre class="ngspice-netlist">Divisor com carga
V1 in 0 10
R1 in out 1k
R2 out 0 3k
.tf v(out) V1
.end</pre>
```

O ganho é 0,75, a resistência de entrada é 4 kΩ e a de saída, 750 Ω. Com uma fonte de corrente na entrada, o "ganho" é uma
resistência.
