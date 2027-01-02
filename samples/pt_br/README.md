# Exemplos

[English](../README.md)

Circuitos para copiar para uma página do Moodle, para cada simulação e cada linha SPICE extra que funciona com o ngspice 47 deste plugin.

1. Copie um bloco, de `<pre` até `</pre>`.
2. No Moodle, edite uma página e abra o código HTML (no TinyMCE: Ferramentas > Código fonte).
3. Cole, salve e clique em "Executar simulação" na página.

Blocos com `ngspice-netlist` mostram uma netlist. Blocos com `ngspice-draw` mostram um quadro de desenho; as linhas `spice` são o conteúdo do
campo "Linhas SPICE extras" abaixo do quadro, onde a palavra `spice` não é necessária. Para uma análise diferente de `.op`, `.tran`, `.ac` e
`.dc` em um quadro, escolha "Texto SPICE" como análise.

O teste `tests/js/samples.test.mjs` executa todos os blocos desta pasta.

## Simulações

| Exemplo | Comando | Mostra |
|---|---|---|
| [Ponto de operação](simulations/operating-point.md) | `.op` | tensões e correntes em repouso |
| [Varredura CC](simulations/dc-sweep.md) | `.dc` | fonte, duas fontes, resistor, temperatura |
| [Transitório](simulations/transient.md) | `.tran` | tempo, com todos os tipos de sinal |
| [Varredura em frequência](simulations/ac-sweep.md) | `.ac` | frequência: `dec`, `oct`, `lin` |
| [Ruído](simulations/noise.md) | `.noise` | espectro de ruído |
| [Ganho de pequenos sinais](simulations/transfer-function.md) | `.tf` | ganho e resistências |
| [Sensibilidade](simulations/sensitivity.md) | `.sens` | efeito de cada valor |
| [Polos e zeros](simulations/pole-zero.md) | `.pz` | polos e zeros |
| [Distorção](simulations/distortion.md) | `.disto` | harmônicos |
| [Parâmetros S](simulations/s-parameters.md) | `.sp` | parâmetros de quadripolos |

Use uma só análise em cada circuito. Com várias, só o último resultado aparece.

## Componentes do quadro

| Exemplo | Componentes |
|---|---|
| [Transistores](parts/transistors.md) | JFET, MESFET, MOSFET com substrato, MOSFET de potência, e os modelos BSIM, HiSIM, VBIC, HICUM |
| [Chaves e fontes](parts/switches-and-sources.md) | chaves, fontes controladas, fontes com fórmula |
| [Amplificadores operacionais](parts/op-amps.md) | personalizado, LM324, LM358, TL072, TL082, OPA171 |
| [Diodos e transistores](parts/diodes-and-transistors.md) | 95 componentes reais: 1N4007, 1N5819, BC847B, 2N7002 e outros |
| [LEDs e Zeners](parts/leds-and-zeners.md) | 8 LEDs e 28 diodos Zener: curvas, resistor, regulador, limitador |
| [MOSFETs de potência](parts/power-mosfets.md) | 16 MOSFETs de potência: nível lógico, resistor de porta, motor com PWM, chave no lado alto |
| [JFETs](parts/jfets.md) | 29 JFETs com nome comercial: curvas, amplificador, chave, corrente constante |
| [Controladores PWM](parts/pwm-controllers.md) | TL494 e SG3525A: saídas, conversor de 12 V para 5 V, velocidade de motor |
| [Temporizador 555](parts/timer-555.md) | oscilador, um pulso, LED piscando, modulação por largura de pulso, Schmitt trigger |
| [Transformadores e linhas](parts/transformers-and-lines.md) | transformador, linhas de transmissão |
| [Blocos XSPICE](parts/xspice-blocks.md) | 68 blocos analógicos e digitais |

Estes componentes estão em "Mais componentes" no quadro. Também funcionam em questionários, quando a questão os permite.

## Linhas SPICE extras

| Exemplo | Linhas | Quadros em questionários, e estudantes em `ngspice-sim` |
|---|---|---|
| [Medidas](extra-lines/measurements.md) | `.meas`, `.measure` | sim |
| [Gráficos](extra-lines/plots.md) | `plot`, `.plot` | sim |
| [Valores iniciais](extra-lines/starting-values.md) | `.ic`, `.nodeset` | sim |
| [Temperatura e opções](extra-lines/temperature-and-options.md) | `.temp`, `.options`, `.option` | sim |
| [Parâmetros](extra-lines/parameters.md) | `.param`, `.func`, `.if`, `.elseif`, `.else`, `.endif` | sim, sem linhas de componentes |
| [Escolher sinais](extra-lines/choose-signals.md) | `.save`, `.probe` | sim |
| [Modelos e subcircuitos](extra-lines/models-and-subcircuits.md) | `.model`, `.subckt`, `.ends`, `.global` | não: precisam de linhas de componentes |
| [Componentes](extra-lines/parts.md) | `K`, `B`, `E`, `F`, `G`, `H`, `T`, `X` e outros componentes | não |
| [Digitais](extra-lines/digital.md) | componentes `A` e `U`, 74xx | não |

Uma linha que começa com `*` é um comentário, e uma que começa com `+` continua a linha anterior. As linhas extras nunca contam para a nota
de um questionário.

## O que não funciona

| Linha | O que acontece |
|---|---|
| `NMOS(LEVEL=60)` em uma netlist com menos de seis nós | encerra o ngspice. Escreva `M1 dreno porta fonte porta_traseira corpo calor modelo`; o quadro faz isso sozinho |
| `PMF(LEVEL=5)`, `PMF(LEVEL=6)`, `PMOS(LEVEL=60)` em uma netlist | são do tipo N sem `PHFET=1` ou `PSOI=1`; o quadro acrescenta isso |
| `.step`, `.pss` | não existem neste ngspice. Para passos, use uma varredura `.dc` com duas fontes, um resistor ou a temperatura |
| `.op`, `.tran`, `.ac`, `.dc`, `.noise`, `.tf`, `.pz`, `.disto`, `.sens`, `.sp` como linha extra | recusadas: escolha a análise nos campos do quadro. "Texto SPICE" aceita qualquer uma |
| `.include`, `.inc`, `.lib`, `.endl` | recusadas nos quadros: não há arquivos. Cole as linhas `.model` ou `.subckt` |
| `.control`, `.endc`, `.end`, `.title` | recusadas nos quadros |
| `.print`, `.four`, `.width`, `.csparam` | aceitas, mas nada aparece |
| `.meas ... DERIV` | não existe neste ngspice. Use `plot deriv(v(out))` |
