# Operating point: `.op`

The voltages and currents of the circuit at rest. Capacitors are open and inductors are wires. The result is a table.

## Voltage divider

```html
<pre class="ngspice-netlist">Voltage divider
V1 in 0 12
R1 in out 1k
R2 out 0 2k
.op
.end</pre>
```

Expect `v(out)` = 8 V and `i(v1)` = -4 mA. The current of a source is negative when the source gives power.

## Bias of a transistor

```html
<pre class="ngspice-netlist">Common-emitter bias
VCC vcc 0 12
RB1 vcc b 47k
RB2 b 0 10k
RC vcc c 2.2k
RE e 0 470
Q1 c b e QN
.model QN NPN(BF=150 IS=1e-14 VAF=100)
.op
plot v(c)-v(e)
plot -v(vcc)*i(vcc)
.end</pre>
```

The `plot` lines add two rows to the table: the collector-emitter voltage and the power of the supply.
