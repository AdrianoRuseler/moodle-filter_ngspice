# Noise: `.noise`

    .noise v(OUTPUT) SOURCE dec POINTS FROM TO

The first table is the total noise over the whole range of frequencies. The plots show the noise at the output and the same noise as if it
came from the source.

## Noise of a resistor behind a filter

```html
<pre class="ngspice-netlist">Noise of an RC low-pass
V1 in 0 DC 0 AC 1
R1 in out 10k
C1 out 0 1n
.noise v(out) V1 dec 20 1 10meg
.end</pre>
```

A resistor of 10 kΩ gives 12.9 nV/√Hz at 27 °C. The total at the output, 2.03 µV, is the root of kT/C: it depends only on
the capacitor. In `plot` lines the names are `onoise_spectrum` and `inoise_spectrum`.
