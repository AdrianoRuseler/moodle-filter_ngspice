# Varredura CC: `.dc`

    .dc FONTE DE ATÉ PASSO [FONTE2 DE2 ATÉ2 PASSO2]

Varia uma fonte em passos e plota tudo em função dela. Uma segunda fonte gera uma família de curvas.

## Fonte de tensão: um diodo

```html
<pre class="ngspice-netlist">Curva do diodo
V1 a 0 0
R1 a d 100
D1 d 0 DS
.model DS D(IS=1e-14 N=1)
.dc V1 0 5 0.02
plot -i(v1) vs v(d) title "Curva do diodo" xlabel "Tensão do diodo"
.end</pre>
```

## Fonte de corrente

```html
<pre class="ngspice-netlist">Regulador zener com carga variável
V1 in 0 12
R1 in out 330
D1 0 out DZ
.model DZ D(IS=1e-14 BV=5.1 IBV=5m)
I1 out 0 0
.dc I1 0 30m 0.1m
.end</pre>
```

A saída fica perto de 5,1 V até a carga passar de cerca de 21 mA.

## Duas fontes: um transistor

```html
<pre class="ngspice-netlist">Curvas de saída do NMOS
VDS d 0 5
VGS g 0 3
M1 d g 0 0 NM W=10u L=1u
.model NM NMOS(VTO=1 KP=100u LAMBDA=0.02)
.dc VDS 0 5 0.05 VGS 2 4 1
plot -i(vds) title "Corrente de dreno"
.end</pre>
```

Uma curva para cada tensão de porta, com o valor no fim da curva.

## Resistor

```html
<pre class="ngspice-netlist">Máxima transferência de potência
V1 in 0 10
RS in out 50
RL out 0 50
.dc RL 1 300 1
plot -v(out)*i(v1) title "Potência na carga"
.end</pre>
```

A potência tem o máximo, 0,5 W, quando RL é igual a RS.

## Temperatura

```html
<pre class="ngspice-netlist">Diodo como termômetro
I1 0 d 1m
D1 d 0 DS
.model DS D(IS=1e-14 N=1)
.dc TEMP -40 125 1
.end</pre>
```

A tensão cai quase 2 mV por grau. `TEMP` funciona em netlists. No quadro de desenho, a varredura precisa de um componente do
desenho.

## Fonte e temperatura

```html
<pre class="ngspice-netlist">Diodo em três temperaturas
V1 a 0 0
D1 a 0 DS
.model DS D(IS=1e-14 N=1 RS=1)
.dc V1 0 0.9 0.005 TEMP 0 100 50
plot -i(v1) title "Corrente do diodo" ylimit 0 50m
.end</pre>
```
