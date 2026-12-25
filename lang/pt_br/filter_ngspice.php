<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Brazilian Portuguese strings.
 *
 * @package    filter_ngspice
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['acamplitude'] = 'Amplitude CA';
$string['amplitude'] = 'Amplitude';
$string['analysis'] = 'Análise';
$string['axisfrequency'] = 'frequência';
$string['axistime'] = 'tempo';
$string['badmodel'] = 'Os valores do modelo de % devem ter a forma IS=1e-14 N=1.';
$string['badname'] = 'O nome "%" não pode ser usado ou está repetido.';
$string['badplot'] = 'Não foi possível ler este comando de gráfico: "%". Exemplo: plot v(in)-v(out) i(v1)';
$string['badvalue'] = '% precisa de um valor, por exemplo 1k, 10u ou 100n.';
$string['board'] = 'Área de desenho do circuito';
$string['chip'] = 'Modelo';
$string['commandanalysis'] = 'Linhas SPICE extras: escolha a análise nos campos acima em vez de escrever "%".';
$string['commanddot'] = 'Linhas SPICE extras: aqui só podem ser usados plot e comandos que começam com ponto, e não "%".';
$string['commandforbidden'] = 'Linhas SPICE extras: "%" não pode ser usado.';
$string['commands'] = 'Linhas SPICE extras (.meas, plot, .ic, .temp, .options...)';
$string['commandsungraded'] = 'Apenas para a simulação aqui. Estas linhas não são usadas na nota.';
$string['copied'] = 'Copiado';
$string['copy'] = 'Copiar';
$string['copyfailed'] = 'Não foi possível copiar';
$string['copynetlist'] = 'Copiar netlist SPICE';
$string['copypagecode'] = 'Copiar código para uma página do Moodle';
$string['current'] = 'Corrente';
$string['cut'] = 'Recortar';
$string['delete'] = 'Excluir';
$string['details'] = 'Detalhes';
$string['downloadcsv'] = 'Baixar CSV';
$string['downloadlog'] = 'Baixar o log';
$string['edit'] = 'Editar';
$string['exitfullscreen'] = 'Sair da tela cheia';
$string['filtername'] = 'Circuitos ngspice';
$string['frequency'] = 'Frequência (Hz)';
$string['from'] = 'De';
$string['fromfrequency'] = 'De (Hz)';
$string['fullscreen'] = 'Tela cheia';
$string['gain'] = 'Ganho de corrente (BF)';
$string['gate'] = 'Porta';
$string['givenpart'] = '% faz parte da tarefa: você pode mover, mas não alterar nem excluir.';
$string['gridhint'] = 'Para copiar para uma planilha, arraste sobre as células ou clique em um título e pressione Ctrl+C. As setas no título ordenam a tabela.';
$string['hidelog'] = 'Ocultar o log';
$string['hidepoints'] = 'Ocultar os pontos de dados';
$string['high'] = 'Nível alto';
$string['hint'] = 'Arraste a partir de um terminal para desenhar um fio. Selecione um componente para alterá-lo; para selecionar vários, arraste sobre eles ou use Shift+clique. Teclas: R girar, M espelhar, Delete excluir, W fio, Esc cancelar, Ctrl+C copiar, Ctrl+X recortar, Ctrl+V colar, Ctrl+A selecionar tudo, Ctrl+Z desfazer. Ctrl+roda do mouse altera o zoom.';
$string['hintempty'] = 'Escolha um componente acima e clique na área de desenho para posicioná-lo. Arraste de um terminal a outro para ligar com um fio. Todo circuito precisa de um terra.';
$string['hintplace'] = 'Clique na área de desenho para posicionar o componente. Esc cancela.';
$string['hintsim'] = 'Clique em um componente para alterar seus valores e execute a simulação. O circuito em si não pode ser alterado. Ctrl+roda do mouse altera o zoom.';
$string['hintwire'] = 'Solte ou clique em um terminal ou fio para conectar. Clique em um ponto vazio para fazer um canto. Esc cancela.';
$string['imaginarypart'] = 'Parte imaginária';
$string['inputnoise'] = 'Ruído referido à entrada';
$string['inputresistance'] = 'Resistência de entrada';
$string['kindac'] = 'CA (para varredura de frequência)';
$string['kindacsweep'] = 'Varredura de frequência (CA)';
$string['kindcustom'] = 'Texto SPICE';
$string['kinddc'] = 'Constante (CC)';
$string['kinddcsweep'] = 'Varredura CC';
$string['kindop'] = 'Ponto de operação (CC)';
$string['kindpulse'] = 'Onda quadrada';
$string['kindsine'] = 'Senoidal';
$string['kindtran'] = 'No tempo (transitório)';
$string['level'] = 'Nível CC';
$string['low'] = 'Nível baixo';
$string['measurements'] = 'Medições';
$string['mirror'] = 'Espelhar';
$string['model'] = 'Valores do modelo';
$string['modelexample'] = 'Exemplo: %';
$string['moveview'] = 'Mover vista';
$string['netlist'] = 'Netlist SPICE';
$string['noacsource'] = 'A varredura de frequência precisa de uma fonte com a forma "CA". Selecione a fonte e mude a forma.';
$string['nodata'] = 'A simulação não gerou resultado. Confira a netlist e a linha de análise (.op, .dc, .ac ou .tran).';
$string['nodename'] = 'Nome do nó';
$string['nodistortion'] = 'Não há distorção para mostrar. A fonte de entrada precisa de DISTOF1 com uma amplitude, e o circuito, de um componente como um diodo ou transistor.';
$string['noground'] = 'O circuito não tem terra. Adicione o símbolo de terra e conecte-o.';
$string['noparts'] = 'A área de desenho está vazia. Escolha um componente acima e posicione-o.';
$string['nopoles'] = 'O ngspice não encontrou polos nem zeros neste circuito.';
$string['nosweepsource'] = 'A varredura CC precisa de uma fonte do circuito. Escolha uma nas configurações da análise.';
$string['nothingtopaste'] = 'Não há circuito para colar. Selecione componentes e copie-os primeiro.';
$string['offset'] = 'Deslocamento (offset)';
$string['ontime'] = 'Tempo em nível alto (s)';
$string['openpin'] = '% tem um terminal não conectado.';
$string['outputnoise'] = 'Ruído na saída';
$string['outputresistance'] = 'Resistência de saída';
$string['partam'] = 'Amperímetro';
$string['partc'] = 'Capacitor';
$string['partd'] = 'Diodo';
$string['partgnd'] = 'Terra';
$string['parti'] = 'Fonte de corrente';
$string['partic'] = 'Chip digital (74HC, 74LS)';
$string['partl'] = 'Indutor';
$string['partlabel'] = 'Nome do nó';
$string['partled'] = 'LED';
$string['partname'] = 'Nome';
$string['partnmos'] = 'Transistor NMOS';
$string['partnpn'] = 'Transistor NPN';
$string['partopamp'] = 'Amplificador operacional';
$string['partpmos'] = 'Transistor PMOS';
$string['partpnp'] = 'Transistor PNP';
$string['partr'] = 'Resistor';
$string['parts'] = 'Componentes';
$string['partv'] = 'Fonte de tensão';
$string['partzener'] = 'Diodo Zener';
$string['paste'] = 'Colar';
$string['pasteskipped'] = '% componentes não foram colados, porque esta tarefa não os permite.';
$string['period'] = 'Período (s)';
$string['pins'] = 'Pinos';
$string['plotfailed'] = 'Gráfico não gerado: %. Confira os nomes dos nós e das fontes.';
$string['pluginname'] = 'Circuitos ngspice';
$string['privacy:metadata'] = 'O filtro ngspice não armazena dados pessoais no servidor. Os circuitos são simulados no navegador, e uma cópia do desenho do estudante fica guardada nesse navegador.';
$string['realpart'] = 'Parte real';
$string['redo'] = 'Refazer';
$string['reset'] = 'Restaurar';
$string['rotate'] = 'Girar';
$string['run'] = 'Executar simulação';
$string['running'] = 'Simulando...';
$string['secondharmonic'] = 'Segundo harmônico';
$string['select'] = 'Selecionar';
$string['selectedcount'] = '% itens selecionados';
$string['sensitivity'] = 'Sensibilidade';
$string['shape'] = 'Forma';
$string['showlog'] = 'Mostrar o log';
$string['showpoints'] = 'Mostrar os pontos de dados';
$string['signal'] = 'Sinal';
$string['source'] = 'Fonte';
$string['sparameters'] = 'Parâmetros S';
$string['spicetext'] = 'Texto SPICE';
$string['startempty'] = 'Iniciar com capacitores descarregados';
$string['step'] = 'Passo';
$string['stoptime'] = 'Tempo final (s)';
$string['supply'] = 'Limite da saída (V)';
$string['thirdharmonic'] = 'Terceiro harmônico';
$string['timeout'] = 'A simulação demorou demais e foi interrompida.';
$string['to'] = 'Até';
$string['tofrequency'] = 'Até (Hz)';
$string['totalnoise'] = 'Ruído total (RMS)';
$string['undo'] = 'Desfazer';
$string['unit'] = 'Unidade';
$string['value'] = 'Valor';
$string['voltage'] = 'Tensão';
$string['wire'] = 'Fio';
$string['zenervoltage'] = 'Tensão Zener (V)';
$string['zoom'] = 'Zoom';
$string['zoomfit'] = 'Ajustar ao circuito';
$string['zoomin'] = 'Ampliar';
$string['zoomout'] = 'Reduzir';
$string['zoomwhole'] = 'Mostrar a área de desenho inteira';
