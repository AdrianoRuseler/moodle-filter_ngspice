# Poles and zeros: `.pz`

    .pz IN IN_REFERENCE OUT OUT_REFERENCE vol|cur pol|zer|pz

```html
<pre class="ngspice-netlist">Poles of a series RLC
V1 in 0 DC 0 AC 1
R1 in a 100
L1 a out 10m
C1 out 0 1u
.pz in 0 out 0 vol pz
plot real(pole(1))
plot imag(pole(1))
plot real(pole(2))
plot imag(pole(2))
.end</pre>
```

Read the rows of the `plot` lines: the poles are at -5000 ± 8660j, in radians per second. The rows above them show only
the size, as if it were a voltage. Zeros are `zero(1)`, `zero(2)`. Use a `plot` line only for poles and zeros that exist.

`vol` is for a voltage at the input and `cur` for a current. `pol` finds only the poles and `zer` only the zeros.
