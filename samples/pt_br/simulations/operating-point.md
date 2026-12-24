# Ponto de operação: `.op`

As tensões e correntes do circuito em repouso. Capacitores ficam abertos e indutores são fios. O resultado é uma tabela.

## Divisor de tensão

```html
<pre class="ngspice-netlist">Divisor de tensão
V1 in 0 12
R1 in out 1k
R2 out 0 2k
.op
.end</pre>
```

Espere `v(out)` = 8 V e `i(v1)` = -4 mA. A corrente de uma fonte é negativa quando a fonte fornece potência.

## Polarização de um transistor

```html
<pre class="ngspice-netlist">Polarização de emissor comum
VCC vcc 0 12
RB1 vcc b 47k
RB2 b 0 10k
RC vcc c 2.2k
RE e 0 470
Q1 c b e QN
.model QN NPN(BF=150 IS=1e-14 VAF=100)
.op
plot v(c)-v(e)
plot -v(vcc)*i(vcc)
.end</pre>
```

As linhas `plot` acrescentam duas linhas à tabela: a tensão coletor-emissor e a potência da alimentação.
