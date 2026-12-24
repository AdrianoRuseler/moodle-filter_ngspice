# Temperatura e opções: `.temp`, `.options`

## `.temp`

```html
<pre class="ngspice-draw">part V V1 5 8 0 5
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part D D1 14 10 1
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .temp 100
.op</pre>
```

A 100 °C, o diodo tem uma tensão menor do que a 27 °C, a temperatura normal. Uma temperatura por simulação; para uma curva, veja a
varredura de temperatura em [dc-sweep.md](../simulations/dc-sweep.md).

## `.options`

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
spice .options savecurrents
spice .options reltol=1e-4 method=gear
.tran 10u 3m 0 10u</pre>
```

`savecurrents` acrescenta aos gráficos a corrente de cada componente, como `@r1[i]`. `.option` é a mesma coisa.

| Opção | O que faz |
|---|---|
| `savecurrents` | as correntes de todos os componentes |
| `temp=50`, `tnom=25` | temperatura do circuito, e aquela em que os modelos foram medidos |
| `reltol=1e-4`, `abstol=1e-12`, `vntol=1e-6` | precisão: relativa, das correntes, das tensões |
| `method=gear`, `maxord=3` | acalma oscilações falsas. O normal é `method=trap` |
| `trtol=1` | passos de tempo menores |
| `gmin=1e-12`, `rshunt=1e9`, `cshunt=1e-15` | ajudam quando não há solução |
| `itl1=500`, `itl2=200`, `itl4=50` | mais tentativas: ponto de operação, varredura CC, cada passo de tempo |
| `interp` | pontos igualmente espaçados no tempo |
| `klu` | outro método, para circuitos grandes |
