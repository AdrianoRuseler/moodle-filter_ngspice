# Transitório: `.tran`

    .tran PASSO FIM [INÍCIO [PASSO_MÁXIMO]] [uic]

Tudo em função do tempo. Um `PASSO_MÁXIMO` deixa as curvas suaves; cerca de 1/500 de `FIM` é um bom valor. `uic` começa com os
capacitores descarregados, ou com os valores de `IC=`, em vez do ponto de operação.

## Degrau: `PULSE(baixo alto atraso subida descida largura período)`

```html
<pre class="ngspice-netlist">Resposta ao degrau do RC
V1 in 0 PULSE(0 5 0 1u 1u 5m 10m)
R1 in out 1k
C1 out 0 1u
.tran 10u 20m 0 20u
.end</pre>
```

Depois de 1 ms, uma constante de tempo, a saída está em 63 % de 5 V.

## Senoide: `SIN(deslocamento amplitude frequência atraso amortecimento)`

```html
<pre class="ngspice-netlist">Retificador de meia onda
V1 in 0 SIN(0 10 50)
D1 in out DR
.model DR D(IS=1e-9 N=1.8 RS=0.05)
C1 out 0 100u
R1 out 0 1k
.tran 100u 80m 0 100u
.end</pre>
```

## Pontos: `PWL(tempo valor tempo valor ...)`

```html
<pre class="ngspice-netlist">Rampa em um diferenciador
V1 in 0 PWL(0 0 1m 0 2m 5 4m 5 5m 0 6m 0)
C1 in out 100n
R1 out 0 1k
.tran 10u 6m 0 10u
.end</pre>
```

## Exponencial: `EXP(baixo alto atraso1 tau1 atraso2 tau2)`

```html
<pre class="ngspice-netlist">Pulso exponencial
V1 in 0 EXP(0 5 1m 0.5m 4m 1m)
R1 in 0 1k
.tran 10u 10m 0 20u
.end</pre>
```

## Modulação em frequência: `SFFM(deslocamento amplitude portadora índice sinal)`

Até o ngspice 45, a frequência do sinal vinha antes da frequência da portadora. Troque as duas em circuitos antigos.

```html
<pre class="ngspice-netlist">Sinal FM
V1 out 0 SFFM(0 1 10k 5 500)
R1 out 0 1k
.tran 1u 4m 0 2u
.end</pre>
```

## Modulação em amplitude: `AM(deslocamento amplitude_portadora amplitude_sinal sinal portadora)`

Aqui a frequência do sinal vem antes da frequência da portadora. Outros programas SPICE usam outra ordem.

```html
<pre class="ngspice-netlist">Sinal AM
V1 out 0 AM(0 2 1 500 20k)
R1 out 0 1k
.tran 1u 4m 0 1u
.end</pre>
```

## Começar com valores dados: `uic`

```html
<pre class="ngspice-netlist">Circuito LC oscilando
C1 a 0 1u IC=5
L1 a b 10m
R1 b 0 10
.tran 5u 10m 0 10u uic
.end</pre>
```
