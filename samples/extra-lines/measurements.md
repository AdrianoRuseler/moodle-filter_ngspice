# Measurements: `.meas`

    .meas tran|ac|dc NAME WHAT

`.measure` is the same. The results are in a table above the plots.

## In time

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
spice .meas tran vmax MAX v(out)
spice .meas tran vmin MIN v(out) from=1m
spice .meas tran vpp PP v(out) from=1m
spice .meas tran tmax MAX_AT v(out)
spice .meas tran tmin MIN_AT v(out)
spice .meas tran mean AVG v(out) from=1m to=5m
spice .meas tran rms RMS v(out) from=1m to=5m
spice .meas tran area INTEG v(in) from=1m to=1.5m
spice .meas tran v2 FIND v(out) AT=2.25m
spice .meas tran vcross FIND v(out) WHEN v(in)=0.5 RISE=2
spice .meas tran tcross WHEN v(out)=0.5 CROSS=2
spice .meas tran delay TRIG v(in) VAL=0 RISE=2 TARG v(out) VAL=0 RISE=2
spice .meas tran half PARAM='vmax/2'
.tran 10u 5m 0 10u</pre>
```

| Word | Gives |
|---|---|
| `MAX`, `MIN`, `PP` | largest value, smallest value, the difference |
| `MAX_AT`, `MIN_AT` | the time of the largest or smallest value |
| `AVG`, `RMS`, `INTEG` | mean, effective value, area. With `from=` and `to=` for a part of the time |
| `FIND ... AT=` | a value at a time |
| `FIND ... WHEN` | a value when another signal has a given value |
| `WHEN` | the time when a signal has a given value |
| `TRIG ... TARG` | the time between two events |
| `PARAM='...'` | a calculation with earlier results |

`RISE=2`, `FALL=2` and `CROSS=2` choose the second time that it happens. `LAST` chooses the last. `DERIV` is not in this version of ngspice.

## Against frequency

```html
<pre class="ngspice-draw">part V V1 5 8 0 DC 0 AC 1
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part C C1 14 10 1 100n
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .meas ac gain FIND vdb(out) AT=10
spice .meas ac corner WHEN vdb(out)=-3.0103 FALL=1
spice .meas ac phase FIND vp(out) WHEN vdb(out)=-3.0103
.ac dec 40 1 1meg</pre>
```

`vdb()` is in dB and `vp()` in radians: -0.785 is -45 degrees.

## In a DC sweep

```html
<pre class="ngspice-draw">part V V1 5 8 0 0
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part D D1 14 10 1
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .meas dc von WHEN i(v1)=-1m
spice .meas dc vd FIND v(out) WHEN i(v1)=-1m
spice .meas dc vmax MAX v(out)
.dc V1 0 5 0.01</pre>
```

`.meas sp` works with `.sp`. There is no `.meas` for `.op`, `.noise` and the others.
