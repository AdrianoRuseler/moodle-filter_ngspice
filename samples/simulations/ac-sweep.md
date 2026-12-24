# Frequency sweep: `.ac`

    .ac dec POINTS FROM TO     points for each factor of ten
    .ac oct POINTS FROM TO     points for each factor of two
    .ac lin POINTS FROM TO     points in the whole range

One source needs an `AC` value, usually 1: then every voltage is the gain. The plots show dB. The frequency axis is logarithmic for
all three forms.

## Low-pass filter

```html
<pre class="ngspice-netlist">RC low-pass
V1 in 0 DC 0 AC 1
R1 in out 1k
C1 out 0 100n
.ac dec 40 1 1meg
plot ph(v(out)) title "Phase"
.meas ac fc WHEN vdb(out)=-3.0103 FALL=1
.end</pre>
```

The corner is at 1.592 kHz. The phase there is -45 degrees.

## Band-pass, points in octaves

```html
<pre class="ngspice-netlist">RLC band-pass
V1 in 0 DC 0 AC 1
L1 in a 10m
C1 a out 100n
R1 out 0 100
.ac oct 40 100 100k
.end</pre>
```

The peak is at 5.03 kHz.

## Notch filter, points in a line

```html
<pre class="ngspice-netlist">Twin-T notch
V1 in 0 DC 0 AC 1
R1 in a 10k
R2 a out 10k
C3 a 0 200n
C1 in b 100n
C2 b out 100n
R3 b 0 5k
RL out 0 10meg
.ac lin 500 10 1k
.end</pre>
```

The notch is at 159 Hz.

## Input impedance

```html
<pre class="ngspice-netlist">Impedance of a parallel resonator
I1 0 in DC 0 AC 1
R1 in 0 1k
L1 in 0 1m
C1 in 0 1u
.ac dec 100 100 100k
plot mag(v(in)) title "Impedance, 1 V for each ohm"
.end</pre>
```

With a current source of 1 A, the voltage is the impedance. Its maximum is 1 kΩ, at 5.03 kHz.
