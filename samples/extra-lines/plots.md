# Plots: `plot`

    plot EXPRESSION ... [vs EXPRESSION] [title "..."] [xlabel "..."] [ylabel "..."] [xlimit A B] [ylimit A B]

Leave a space between two expressions, but not before a minus: `v(a) -v(b)` is one expression, `v(a)-v(b)`. Do not write units
in titles and labels when the plugin knows them; it adds them, with a prefix such as m or k.

Each line adds a plot below the voltages and currents. In netlists both `plot` and `.plot` work. Up to 10 lines, with up to
12 expressions each.

## Calculations in time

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
spice .save all @r1[i]
spice plot v(in)-v(out) title "Voltage of R1"
spice plot @r1[i] title "Current of R1"
spice plot -v(in)*i(v1) title "Power of the source"
spice plot v(in) v(out) xlimit 2m 4m ylimit -1 1 title "Two periods"
spice plot abs(v(in)) sqrt(abs(v(in))) title "Functions"
spice plot deriv(v(out)) title "Slope of the output"
spice plot v(out) > 0.5 title "Above 0.5 V"
.tran 10u 5m 0 10u</pre>
```

## One signal against another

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
spice plot v(out) vs v(in) title "Lissajous figure" xlabel "Input"
.tran 10u 5m 0 10u</pre>
```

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
spice plot db(v(out)) title "Gain"
spice plot ph(v(out)) title "Phase"
spice plot mag(v(out)) real(v(out)) imag(v(out)) title "Size and parts"
spice plot mag(v(in)/i(v1)) title "Input impedance" ylimit 0 20k
spice plot group_delay(v(out)) title "Group delay in seconds"
.ac dec 40 1 1meg</pre>
```

## What can be in an expression

| | |
|---|---|
| Signals | `v(out)`, `v(a,b)`, `i(v1)`, `@r1[i]` (current of a part; needs `.save all @r1[i]` or `.options savecurrents`), `time`, `frequency`, `pi` |
| Signs | `+ - * / ^ ( )` |
| Comparisons, 1 or 0 | `gt` or `>`, `lt` or `<`, `ge` or `>=`, `le` or `<=`, `eq`, `ne`, `and`, `or` |
| Functions | `abs sqrt exp ln log log10 sin cos atan floor ceil nint max min pos deriv integ norm` |
| One value for the whole run | `mean avg vecmax vecmin maximum minimum` |
| Frequency sweeps | `db mag ph cph real imag conj group_delay`, `vdb(out)`, `vm(out)`, `vp(out)`, `vr(out)`, `vi(out)` |

In the HTML source of a page, write `gt` and `lt`, or `&gt;` and `&lt;`. In the field under a board, `>` and `<` are fine.
