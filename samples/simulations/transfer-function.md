# Small-signal gain: `.tf`

    .tf OUTPUT SOURCE

The DC gain, the input resistance and the output resistance around the operating point.

```html
<pre class="ngspice-netlist">Divider with a load
V1 in 0 10
R1 in out 1k
R2 out 0 3k
.tf v(out) V1
.end</pre>
```

The gain is 0.75, the input resistance 4 kΩ and the output resistance 750 Ω. With a current source as the input, the "gain" is a
resistance.
