# Noise: `.noise`

    .noise v(OUTPUT) SOURCE dec POINTS FROM TO

The plugin makes no plot of its own here, so the `plot` lines are needed. `onoise_spectrum` is the noise at the output and
`inoise_spectrum` the same noise as if it came from the source. The frequency axis would be linear; `vs log10(frequency)` gives a logarithmic
one, where 3 is 1 kHz and 6 is 1 MHz. The total noise is not shown.

## Noise of a resistor behind a filter

```html
<pre class="ngspice-netlist">Noise of an RC low-pass
V1 in 0 DC 0 AC 1
R1 in out 10k
C1 out 0 1n
.noise v(out) V1 dec 20 1 10meg
plot onoise_spectrum vs log10(frequency) title "Output noise in V per root Hz" xlabel "log10 of the frequency in Hz"
plot inoise_spectrum vs log10(frequency) title "Input noise in V per root Hz" xlabel "log10 of the frequency in Hz" ylimit 0 20n
.end</pre>
```

A resistor of 10 kΩ gives 12.9 nV/√Hz at 27 °C.
