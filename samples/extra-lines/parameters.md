# Parameters: `.param`, `.func`, `.if`

A parameter is used in braces, `{name}`. The fields for part values on a board take only numbers, so on a board parameters
are for the extra lines. In netlists they can be used everywhere.

## On a board

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 1 1k)
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part C C1 14 10 1 100n
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .param level=0.5
spice .func half(x) {x/2}
spice .meas tran t1 WHEN v(out)={level} RISE=1
spice B1 sum 0 V={half(v(in)+v(out))}
spice RB sum 0 1k
.tran 10u 3m 0 10u</pre>
```

## In a netlist

```html
<pre class="ngspice-netlist">Filter from its corner frequency
.param fc=1k r=1.6k c={1/(6.2832*fc*r)}
.func parallel(x,y) {x*y/(x+y)}
V1 in 0 DC 0 AC 1
R1 in out {r}
C1 out 0 {c}
R2 out 0 {parallel(1meg,1meg)}
.ac dec 40 10 100k
.meas ac corner WHEN vdb(out)=-3.0103 FALL=1
.end</pre>
```

In braces, write 3.14159 for pi: ngspice knows the word `pi` only in `plot` lines.

## Choose between circuits: `.if`, `.elseif`, `.else`, `.endif`

```html
<pre class="ngspice-netlist">Two loads
.param load=2
V1 a 0 10
R1 a out 1k
.if (load==1)
R2 out 0 1k
.elseif (load==2)
R2 out 0 3k
.else
R2 out 0 9k
.endif
.op
.end</pre>
```

`v(out)` is 7.5 V. With `load=1` it is 5 V.

## Parts with tolerances

```html
<pre class="ngspice-netlist">Divider with random parts
.param r1={agauss(1k,50,1)} r2={agauss(1k,50,1)}
V1 in 0 10
R1 in out {r1}
R2 out 0 {r2}
.op
.end</pre>
```

`agauss(value, spread, sigma)`: each run gives another result, near 5 V.
