# Parâmetros S: `.sp`

    .sp dec PONTOS DE ATÉ

Cada porta é uma fonte de tensão com `portnum` e `z0`.

```html
<pre class="ngspice-netlist">Passa-baixas LC entre portas de 50 ohms
V1 in 0 DC 0 AC 1 portnum 1 z0 50
L1 in out 100n
C1 out 0 40p
V2 out 0 DC 0 AC 0 portnum 2 z0 50
.sp dec 40 1meg 1g
plot ph(s_2_1) title "Fase de S21"
.end</pre>
```

O primeiro gráfico traz todos os parâmetros S: `s_2_1` é S21. Em linhas `plot`, `y_2_1` e `z_2_1` dão os outros parâmetros do
quadripolo.
