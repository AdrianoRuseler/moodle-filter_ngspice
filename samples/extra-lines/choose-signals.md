# Choose signals: `.save`, `.probe`

## `.save`: only these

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
spice .save v(out)
.tran 10u 3m 0 10u</pre>
```

`.save all @r1[i]` keeps everything and adds the current of a part:

```html
<pre class="ngspice-draw">part V V1 5 8 0 SIN(0 1 1k)
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 2k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .save all @r1[i] @r2[i]
.tran 10u 3m 0 10u</pre>
```

## `.probe`: currents without an ammeter

```html
<pre class="ngspice-draw">part V V1 5 8 0 12
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 2k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .probe i(R1) p(R2)
.op</pre>
```

`i(R1)` is a current and `p(R2)` a power, shown as `r2:power`. `.probe alli` gives all currents. Powers are only in the table of an `.op`
analysis; in time, use `plot v(out)*v(out)/2k`.
