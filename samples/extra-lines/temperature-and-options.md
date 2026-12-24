# Temperature and options: `.temp`, `.options`

## `.temp`

```html
<pre class="ngspice-draw">part V V1 5 8 0 5
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part D D1 14 10 1
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .temp 100
.op</pre>
```

At 100 °C the diode has a lower voltage than at 27 °C, the normal temperature. One temperature for each run; for a curve see the
temperature sweep in [dc-sweep.md](../simulations/dc-sweep.md).

## `.options`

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
spice .options savecurrents
spice .options reltol=1e-4 method=gear
.tran 10u 3m 0 10u</pre>
```

`savecurrents` adds the current of every part, such as `@r1[i]`, to the plots. `.option` is the same.

| Option | What it does |
|---|---|
| `savecurrents` | the currents of all parts |
| `temp=50`, `tnom=25` | temperature of the circuit, and at which the models were measured |
| `reltol=1e-4`, `abstol=1e-12`, `vntol=1e-6` | exactness: relative, of currents, of voltages |
| `method=gear`, `maxord=3` | calms false ringing. Normal is `method=trap` |
| `trtol=1` | smaller time steps |
| `gmin=1e-12`, `rshunt=1e9`, `cshunt=1e-15` | help when there is no solution |
| `itl1=500`, `itl2=200`, `itl4=50` | more attempts: operating point, DC sweep, each time step |
| `interp` | evenly spaced points in time |
| `klu` | another method for large circuits |
