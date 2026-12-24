# Distortion: `.disto`

    .disto dec POINTS FROM TO [F2OVERF1]

The harmonics that a slightly curved characteristic makes, against the frequency of the input. The input source needs `DISTOF1` with the
amplitude of the signal.

```html
<pre class="ngspice-netlist">Distortion of an amplifier
VCC vcc 0 12
V1 in 0 DC 0 AC 1 DISTOF1 10m
C1 in b 10u
RB1 vcc b 47k
RB2 b 0 10k
RC vcc c 2.2k
RE e 0 100
Q1 c b e QN
.model QN NPN(BF=150 IS=1e-14 VAF=100)
.disto dec 10 100 1meg
plot mag(disto1.v(c)) mag(disto2.v(c)) title "Harmonics at the collector"
.end</pre>
```

There is one plot for the second harmonic and one for the third, in dB. The last plot has both in volts: in `plot` lines
`disto1.` is the second harmonic and `disto2.` the third.

With `F2OVERF1`, for example `.disto dec 10 100 1meg 0.9`, and `DISTOF2` at the source, two signals are mixed. Then the plots are for the
sum of the frequencies, their difference, and 2 F1 - F2.
