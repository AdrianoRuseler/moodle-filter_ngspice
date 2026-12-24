# S-parameters: `.sp`

    .sp dec POINTS FROM TO

Each port is a voltage source with `portnum` and `z0`.

```html
<pre class="ngspice-netlist">LC low-pass between 50-ohm ports
V1 in 0 DC 0 AC 1 portnum 1 z0 50
L1 in out 100n
C1 out 0 40p
V2 out 0 DC 0 AC 0 portnum 2 z0 50
.sp dec 40 1meg 1g
plot ph(s_2_1) title "Phase of S21"
.end</pre>
```

The first plot has all S-parameters: `s_2_1` is S21. In `plot` lines, `y_2_1` and `z_2_1` give the other two-port parameters.
