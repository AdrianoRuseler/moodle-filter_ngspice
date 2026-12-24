# Poles and zeros: `.pz`

    .pz IN IN_REFERENCE OUT OUT_REFERENCE vol|cur pol|zer|pz

```html
<pre class="ngspice-netlist">Poles of a series RLC
V1 in 0 DC 0 AC 1
R1 in a 100
L1 a out 10m
C1 out 0 1u
.pz in 0 out 0 vol pz
.end</pre>
```

The poles are at -5000 ± 8660j, in radians per second. The last column is their frequency, 1.59 kHz.

`vol` is for a voltage at the input and `cur` for a current. `pol` finds only the poles and `zer` only the zeros. In `plot` lines use
`real(pole(1))` and `imag(pole(1))`.
