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
plot r1*1k/100 r2*2k/100
.end</pre>
```

- `r1` = -2.667 mV/Ω: 1 Ω more in R1 gives 2.667 mV less.
- `r1*1k/100` = -26.67 m: 1 % more in R1 gives 26.67 mV less. In a `plot` line the name of a part is its sensitivity.

For transistors and diodes the table also has the values of their models, such as `q1:bf`, when they have an effect.

## Against frequency

```html
<pre class="ngspice-netlist">Sensitivity of a low-pass
V1 in 0 DC 1 AC 1
R1 in out 1k
C1 out 0 100n
.sens v(out) ac dec 20 10 100k
plot mag(r1)*1k mag(c1)*100n title "Effect of R1 and C1"
.end</pre>
```

The last plot is the size times the value of each part. Both curves are the same: only the product of R1 and C1 matters.
