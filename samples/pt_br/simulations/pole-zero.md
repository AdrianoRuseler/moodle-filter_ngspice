# Polos e zeros: `.pz`

    .pz ENTRADA REFERÊNCIA_ENTRADA SAÍDA REFERÊNCIA_SAÍDA vol|cur pol|zer|pz

```html
<pre class="ngspice-netlist">Polos de um RLC série
V1 in 0 DC 0 AC 1
R1 in a 100
L1 a out 10m
C1 out 0 1u
.pz in 0 out 0 vol pz
.end</pre>
```

Os polos estão em -5000 ± 8660j, em radianos por segundo. A última coluna é a frequência deles, 1,59 kHz.

`vol` é para uma tensão na entrada e `cur`, para uma corrente. `pol` calcula só os polos e `zer`, só os zeros. Em linhas `plot`, use
`real(pole(1))` e `imag(pole(1))`.
