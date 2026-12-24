# Medidas: `.meas`

    .meas tran|ac|dc NOME O_QUE

`.measure` é a mesma coisa. Os resultados ficam em uma tabela acima dos gráficos.

## No tempo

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
spice .meas tran vmax MAX v(out)
spice .meas tran vmin MIN v(out) from=1m
spice .meas tran vpp PP v(out) from=1m
spice .meas tran tmax MAX_AT v(out)
spice .meas tran tmin MIN_AT v(out)
spice .meas tran mean AVG v(out) from=1m to=5m
spice .meas tran rms RMS v(out) from=1m to=5m
spice .meas tran area INTEG v(in) from=1m to=1.5m
spice .meas tran v2 FIND v(out) AT=2.25m
spice .meas tran vcross FIND v(out) WHEN v(in)=0.5 RISE=2
spice .meas tran tcross WHEN v(out)=0.5 CROSS=2
spice .meas tran delay TRIG v(in) VAL=0 RISE=2 TARG v(out) VAL=0 RISE=2
spice .meas tran half PARAM='vmax/2'
.tran 10u 5m 0 10u</pre>
```

| Palavra | Resultado |
|---|---|
| `MAX`, `MIN`, `PP` | maior valor, menor valor, a diferença |
| `MAX_AT`, `MIN_AT` | o instante do maior ou do menor valor |
| `AVG`, `RMS`, `INTEG` | média, valor eficaz, área. Com `from=` e `to=` para uma parte do tempo |
| `FIND ... AT=` | um valor em um instante |
| `FIND ... WHEN` | um valor quando outro sinal tem um valor dado |
| `WHEN` | o instante em que um sinal tem um valor dado |
| `TRIG ... TARG` | o tempo entre dois eventos |
| `PARAM='...'` | um cálculo com resultados anteriores |

`RISE=2`, `FALL=2` e `CROSS=2` escolhem a segunda vez em que isso acontece. `LAST` escolhe a última. `DERIV` não existe nesta versão
do ngspice.

## Em função da frequência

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
spice .meas ac gain FIND vdb(out) AT=10
spice .meas ac corner WHEN vdb(out)=-3.0103 FALL=1
spice .meas ac phase FIND vp(out) WHEN vdb(out)=-3.0103
.ac dec 40 1 1meg</pre>
```

`vdb()` é em dB e `vp()`, em radianos: -0,785 são -45 graus.

## Em uma varredura CC

```html
<pre class="ngspice-draw">part V V1 5 8 0 0
part GND - 5 12 0
part LABEL - 5 6 0 in
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part D D1 14 10 1
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
spice .meas dc von WHEN i(v1)=-1m
spice .meas dc vd FIND v(out) WHEN i(v1)=-1m
spice .meas dc vmax MAX v(out)
.dc V1 0 5 0.01</pre>
```

`.meas sp` funciona com `.sp`. Não há `.meas` para `.op`, `.noise` e as outras.
