# Digital parts and 74xx: `A`, `U`

ngspice calculates digital parts by events, much faster than transistors. These parts work in netlists, and on `ngspice-draw` boards
as extra lines, but not in quizzes and not for students on `ngspice-sim` boards.

ngspice puts the interfaces between analog and digital parts by itself. `.param vcc=5` gives their voltage; without it, it is 3.3 V.
A node with only digital parts has no voltage: it is 0, 1 or 0.5 (unknown). It is shown only when a `plot` line names it.

## Gates: `d_nand`, `d_and`, `d_or`, `d_xor`, `d_inverter`

```html
<pre class="ngspice-netlist">NAND gate with an RC load
.param vcc=5
V1 a 0 PULSE(0 5 1u 10n 10n 2u 4u)
V2 b 0 PULSE(0 5 2u 10n 10n 4u 8u)
A1 [a b] y gate
.model gate d_nand(rise_delay=20n fall_delay=20n)
R1 y out 1k
C1 out 0 100p
.tran 10n 8u 0 10n
plot v(a) v(b) v(out)
.end</pre>
```

## Flip-flops: `d_dff`, `d_jkff`, `d_tff`

The nodes of `d_dff` are data, clock, set, reset, output and inverted output. `null` leaves one out.

```html
<pre class="ngspice-netlist">Counter of two bits
V1 clk 0 PULSE(0 5 1u 10n 10n 1u 2u)
A1 n0 clk null null q0 n0 ff
A2 n1 n0 null null q1 n1 ff
.model ff d_dff(clk_delay=20n ic=0)
.tran 20n 16u 0 20n
plot v(clk) title "clk"
plot v(q0) v(q1) q0+2*q1
.end</pre>
```

## 74xx

Copy the `.subckt` of the part from a PSpice library into the netlist, and use it with `X`. The lines with `U` inside it are the gates.
The library has no file here, so `.include` does not work. RAM, ROM and PLA parts are not supported.

```html
<pre class="ngspice-netlist">XOR gate made of four 74HC00 gates
.param vcc=5
V1 a 0 PULSE(0 5 1u 10n 10n 2u 4u)
V2 b 0 PULSE(0 5 2u 10n 10n 4u 8u)
X1 a b m 74HC00
X2 a m p 74HC00
X3 m b q 74HC00
X4 p q y 74HC00
R1 y 0 10k
.subckt 74HC00 A B Y optional: DPWR=$G_DPWR DGND=$G_DGND params: MNTYMXDLY=0 IO_LEVEL=0
U1 NAND(2) DPWR DGND A B Y D_HC00 IO_HC MNTYMXDLY={MNTYMXDLY} IO_LEVEL={IO_LEVEL}
.model D_HC00 UGATE(TPLHTY=9n TPHLTY=9n)
.ends
.tran 10n 8u 0 10n
plot v(a) v(b) v(y)
.end</pre>
```

```html
<pre class="ngspice-netlist">Divider by two with a JK flip-flop
.param vcc=5
V1 clk 0 PULSE(0 5 1u 10n 10n 1u 2u)
V2 clr 0 PULSE(0 5 0.5u 10n 10n 1 2)
X1 clk clr q nq HALF
R1 q 0 10k
R2 nq 0 10k
.subckt HALF CLK CLR Q QB optional: DPWR=$G_DPWR DGND=$G_DGND params: MNTYMXDLY=0 IO_LEVEL=0
U1 JKFF(1) DPWR DGND $D_HI CLR CLK $D_HI $D_HI Q QB D_HALF IO_HC MNTYMXDLY={MNTYMXDLY} IO_LEVEL={IO_LEVEL}
.model D_HALF UEFF(TPCLKQLHTY=15n TPCLKQHLTY=15n TPPCQLHTY=15n TPPCQHLTY=15n)
.ends
.tran 10n 12u 0 10n
plot v(clk) v(q)
.end</pre>
```
