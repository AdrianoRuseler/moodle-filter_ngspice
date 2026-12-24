# Ruído: `.noise`

    .noise v(SAÍDA) FONTE dec PONTOS DE ATÉ

A primeira tabela é o ruído total em toda a faixa de frequências. Os gráficos mostram o ruído na saída e o mesmo ruído como se viesse da
fonte.

## Ruído de um resistor em um filtro

```html
<pre class="ngspice-netlist">Ruído de um passa-baixas RC
V1 in 0 DC 0 AC 1
R1 in out 10k
C1 out 0 1n
.noise v(out) V1 dec 20 1 10meg
.end</pre>
```

Um resistor de 10 kΩ gera 12,9 nV/√Hz a 27 °C. O total na saída, 2,03 µV, é a raiz de kT/C: depende só do capacitor. Em linhas
`plot`, os nomes são `onoise_spectrum` e `inoise_spectrum`.
