# Small-signal gain: `.tf`

    .tf OUTPUT SOURCE

The DC gain, the input resistance and the output resistance around the operating point.

```html
<pre class="ngspice-netlist">Divider with a load
V1 in 0 10
R1 in out 1k
R2 out 0 3k
.tf v(out) V1
plot transfer_function
plot v1#input_impedance
plot output_impedance_at_v(out)
.end</pre>
```

Read the last three rows: a gain of 0.75, an input resistance of 4 kΩ and an output resistance of 750 Ω. The rows
above them come from the plugin, which takes every result for a voltage. The names in the `plot` lines contain your own source and
output: `v1#input_impedance`, `output_impedance_at_v(out)`.
