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

## 74HC and 74LS

The plugin has 80 chips of these families. On a board, place the digital chip and choose its model and gate: the numbers in the box are
the pins of the real chip. In a netlist, write the name of the chip after the nodes, first the inputs and then the outputs.
Supply pins are not needed. Outputs with an open collector work as normal outputs, without a resistor.

74HC: 00 01 02 03 04 05 08 09 10 11 14 20 21 27 30 32 36 42 51 58 73 74 75 76 77 78 85 86 93

74LS: 00 01 02 03 04 05 07 08 09 10 11 12 13 14 15 17 18 20 21 22 24 26 27 28 30 31 32 33 37 38 40 42 47 48 49 51 54 55 56 57 68 69
75 77 85 86 90 91 92 93 96

A half adder: `s` is the sum and `c` the carry.

```html
<pre class="ngspice-draw">part V V1 4 9 0 PULSE(0 5 1u 10n 10n 2u 4u)
part V V2 8 13 0 PULSE(0 5 2u 10n 10n 4u 8u)
part GND - 4 17 0
part GND - 8 17 0
part LABEL - 4 5 0 a
part LABEL - 8 7 0 b
part IC XIC1 18 6 0 74HC86
part IC XIC2 18 13 0 74HC08
part LABEL - 23 6 0 s
part LABEL - 23 13 0 c
wire 4 11 4 17 h
wire 8 15 8 17 h
wire 4 7 4 5 h
wire 4 5 16 5 h
wire 8 11 8 7 h
wire 8 7 16 7 h
wire 12 5 12 12 h
wire 12 12 16 12 h
wire 10 7 10 14 h
wire 10 14 16 14 h
wire 20 6 23 6 h
wire 20 13 23 13 h
.tran 10n 8u 0 10n</pre>
```

A decade counter in a netlist:

```html
<pre class="ngspice-netlist">Counter from 0 to 9
.param vcc=5
V1 clk 0 PULSE(0 5 1u 10n 10n 0.5u 1u)
V2 zero 0 0
X1 clk qa zero zero zero zero qa qb qc qd 74LS90
.tran 10n 25u 0 10n
plot v(qa)+2*v(qb)+4*v(qc)+8*v(qd)
.end</pre>
```

## Other parts from a library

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
