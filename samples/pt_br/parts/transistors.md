# Transistores e seus modelos

Estes componentes estão em "Mais componentes" no quadro de desenho. "Modelo" escolhe um dos modelos que o ngspice tem; cada um começa com
valores que funcionam, e "Valores do modelo" aceita os parâmetros de uma folha de dados ou de uma foundry.

| Componente | Modelos |
|---|---|
| NMOS, PMOS, com ou sem pino de substrato | nível 1, 2, 3, 6, 9, BSIM1, BSIM2, BSIM3 (3.0 a 3.3), BSIM4 (4.5 a 4.8), BSIMSOI, STAG SOI3, HiSIM2, HiSIM_HV |
| NPN, PNP | Gummel-Poon, VBIC, e HICUM para NPN |
| JFET | Shichman-Hodges, Parker-Skellern |
| MESFET | Statz, HFET 1 e 2, e MESA 1 a 3 para o canal N |
| MOSFET de potência | VDMOS, com o diodo interno |

## Curvas de um JFET

```html
<pre class="ngspice-draw">part NJF J1 20 10 0 VTO=-2 BETA=1m LAMBDA=10m
part V VDS 30 10 0 5
part V VGS 12 12 0 0
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Corrente de dreno"
.dc VDS 0 10 0.1 VGS -2 0 0.5</pre>
```

Com 0 V na porta, a corrente é 4 mA. Ela para em -2 V.

## O substrato de um MOSFET

```html
<pre class="ngspice-draw">part NMOS4 M1 20 10 0 VTO=1 KP=2m GAMMA=0.5 PHI=0.7
part V VBS 25 12 0 0
wire 22 10 25 10 h
part V VDS 30 10 0 5
part V VGS 12 12 0 0
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Corrente de dreno"
.dc VGS 0 3 0.02 VBS -3 0 1</pre>
```

Uma tensão negativa no substrato leva a tensão de limiar de 1 V para cerca de 1,5 V.

## BSIM4

```html
<pre class="ngspice-draw">part NMOS M1 20 10 0 LEVEL=14 W=10u L=1u
part V VDS 30 10 0 5
part V VGS 12 12 0 1
part GND - 21 14 0
wire 21 8 30 8 h
wire 30 12 30 14 h
wire 30 14 21 14 h
wire 21 12 21 14 h
wire 12 14 21 14 h
wire 12 10 18 10 h
spice plot -i(vds) title "Corrente de dreno"
.dc VDS 0 1.8 0.02 VGS 0.6 1.8 0.4</pre>
```

O modelo está escolhido, e todos os parâmetros têm os valores iniciais.

## MOSFET de potência como chave

```html
<pre class="ngspice-draw">part NVDMOS M1 20 10 0 VTO=3 KP=5 RD=20m RS=10m CGS=1n CGDMAX=1n CGDMIN=0.1n
part R R1 21 4 1 12
part V V1 28 6 0 24
part V VG 8 12 0 PULSE(0 10 1u 10n 10n 5u 10u)
part R RG 13 10 0 100
part LABEL - 21 6 0 drain
part LABEL - 15 10 0 gate
part GND - 21 14 0
wire 21 6 21 8 h
wire 21 2 28 2 h
wire 28 2 28 4 h
wire 28 8 28 14 h
wire 28 14 21 14 h
wire 21 12 21 14 h
wire 8 14 21 14 h
wire 8 10 11 10 h
wire 15 10 18 10 h
.tran 10n 20u 0 10n</pre>
```

O degrau na tensão da porta enquanto o dreno cai é o platô de Miller.
