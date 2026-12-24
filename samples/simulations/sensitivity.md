# Sensitivity: `.sens`

    .sens OUTPUT                               at the operating point
    .sens OUTPUT ac dec POINTS FROM TO         against frequency

How much the output changes when a value changes.

```html
<pre class="ngspice-netlist">Sensitivity of a divider
V1 in 0 12
R1 in out 1k
R2 out 0 2k
.sens v(out)
plot r1
plot r2
plot r1*1k/100
.end</pre>
```

The table has many rows with 0. Sort it by value, or use `plot` lines with the names of the parts, as here:

- `r1` = -2.667 m: 1 Ω more in R1 gives 2.667 mV less.
- `r1*1k/100` = -26.67 m: 1 % more in R1 gives 26.67 mV less.

Against frequency, `.sens v(out) ac dec 10 10 100k` also works, but draws a curve for every property of every part. Add for example
`plot mag(r1)*1k` for the one you need.
