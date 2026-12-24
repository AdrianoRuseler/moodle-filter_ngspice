# Transient: `.tran`

    .tran STEP STOP [START [MAXSTEP]] [uic]

Everything against time. A `MAXSTEP` gives smooth curves; about a 500th of `STOP` is good. `uic` starts with empty capacitors,
or with their `IC=` values, instead of the operating point.

## Step: `PULSE(low high delay rise fall width period)`

```html
<pre class="ngspice-netlist">RC step response
V1 in 0 PULSE(0 5 0 1u 1u 5m 10m)
R1 in out 1k
C1 out 0 1u
.tran 10u 20m 0 20u
.end</pre>
```

After 1 ms, one time constant, the output is at 63 % of 5 V.

## Sine: `SIN(offset amplitude frequency delay damping)`

```html
<pre class="ngspice-netlist">Half-wave rectifier
V1 in 0 SIN(0 10 50)
D1 in out DR
.model DR D(IS=1e-9 N=1.8 RS=0.05)
C1 out 0 100u
R1 out 0 1k
.tran 100u 80m 0 100u
.end</pre>
```

## Points: `PWL(time value time value ...)`

```html
<pre class="ngspice-netlist">Ramp into a differentiator
V1 in 0 PWL(0 0 1m 0 2m 5 4m 5 5m 0 6m 0)
C1 in out 100n
R1 out 0 1k
.tran 10u 6m 0 10u
.end</pre>
```

## Exponential: `EXP(low high delay1 tau1 delay2 tau2)`

```html
<pre class="ngspice-netlist">Exponential pulse
V1 in 0 EXP(0 5 1m 0.5m 4m 1m)
R1 in 0 1k
.tran 10u 10m 0 20u
.end</pre>
```

## Frequency modulation: `SFFM(offset amplitude carrier index signal)`

Up to ngspice 45 the frequency of the signal came before the frequency of the carrier. Exchange the two in older circuits.

```html
<pre class="ngspice-netlist">FM signal
V1 out 0 SFFM(0 1 10k 5 500)
R1 out 0 1k
.tran 1u 4m 0 2u
.end</pre>
```

## Amplitude modulation: `AM(offset carrier_amplitude signal_amplitude signal carrier)`

Here the frequency of the signal comes before the frequency of the carrier. Other SPICE programs use another order.

```html
<pre class="ngspice-netlist">AM signal
V1 out 0 AM(0 2 1 500 20k)
R1 out 0 1k
.tran 1u 4m 0 1u
.end</pre>
```

## Start from given values: `uic`

```html
<pre class="ngspice-netlist">LC circuit that rings
C1 a 0 1u IC=5
L1 a b 10m
R1 b 0 10
.tran 5u 10m 0 10u uic
.end</pre>
```
