# Distorção: `.disto`

    .disto dec PONTOS DE ATÉ [F2SOBREF1]

Os harmônicos gerados por uma característica levemente curva, em função da frequência de entrada. A fonte de entrada precisa de `DISTOF1`
com a amplitude do sinal.

```html
<pre class="ngspice-netlist">Distorção de um amplificador
VCC vcc 0 12
V1 in 0 DC 0 AC 1 DISTOF1 10m
C1 in b 10u
RB1 vcc b 47k
RB2 b 0 10k
RC vcc c 2.2k
RE e 0 100
Q1 c b e QN
.model QN NPN(BF=150 IS=1e-14 VAF=100)
.disto dec 10 100 1meg
plot mag(disto1.v(c)) mag(disto2.v(c)) title "Harmônicos no coletor"
.end</pre>
```

Há um gráfico para o segundo harmônico e um para o terceiro, em dB. O último gráfico traz os dois em volts: em linhas `plot`,
`disto1.` é o segundo harmônico e `disto2.`, o terceiro.

Com `F2SOBREF1`, por exemplo `.disto dec 10 100 1meg 0.9`, e `DISTOF2` na fonte, dois sinais são misturados. Então os gráficos são da
soma das frequências, da diferença e de 2 F1 - F2.
