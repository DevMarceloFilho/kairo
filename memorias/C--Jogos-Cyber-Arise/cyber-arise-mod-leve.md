---
name: cyber-arise-mod-leve
description: "Cyber Arise (NeoX, servidor BR privado) - mod leve em _otimizacao\\mod_leve, onde ficam kill marks, loading, fontes e ceu; fatos do jogo nao obvios"
metadata:
  node_type: memory
  type: project
  originSessionId: bcd3df45-86fa-47bf-8150-e965ae11e4e0
  modified: 2026-11-20T20:32:33.161Z
---

Mod do usuario em `C:\Jogos\Cyber Arise\_otimizacao\mod_leve\mod_leve.py`; grava copias em `Documents\res_cd\_sobrepor` (lido antes dos .npk). Perfil ativo: maximo (perfil.txt).

- `python -I mod_leve.py extras` (ou "Atualizar kill marks, loading e fontes.cmd") refaz so kill marks/loading/fontes/ceu em ~1,5 min; `instalar maximo` refaz tudo (~3 min).
- Kill marks: `mod_leve\killmarks\headshot.png` (ouro) e `corpo.png` (prata); aceita fundo branco (o mod recorta).
- Loading: o mod da equipe poe `ui\resource\ca_start\loading_bg.png` (solto em Documents\res_fix) por cima de todas as telas; arte do usuario em `mod_leve\loading\loading.png`. Originais 1024x960 sao espremidos e esticados pelo jogo.
- Mira: o usuario quer a arte `mod_leve\mira\mira_original.png` NO LUGAR DE TODAS as miras (normal e lunetas), hoje SO O PONTO, sem o desenho dourado (MIRA_SO_PONTO=True, pedido 20/11). Reticula das lunetas = textura na LENTE do modelo 3D (sfx	extureay\yuan_0*_yd_*.dds via .mtg/beijing.sfx), nao a UI. Pecas de UI sao ImageView de tamanho fixo: o mod edita o .csb (flatbuffers). Corpo 3D da luneta nao da para tirar so com imagem.
- Fonte dos textos = `ui\font\g94latin.ttf` (Oswald Medium); trocada por Cinzel Decorative Regular (pedido 20/11/2026). Numeros do HUD (g94number) mantidos por escolha do usuario.
- Ceu de lua de sangue (shader skyauto_low trocado) AINDA bugado em 20/11/2026: de dia aparece so um borrao vermelho sem lua nem nuvens; de noite o ceu fica azul-marinho liso (o day/night do mod da equipe sobrepoe). Nao resolvido.
- O usuario faz parte da equipe do Arise, mas o codigo do mod da equipe (scripts .nxs) e criptografado: nao mexer.

**Why:** evita redescobrir caminhos e formatos a cada sessao.
**How to apply:** para trocar arte, so substituir os PNG e rodar extras; para o ceu, continuar a investigacao (ver [[cyber-arise-ceu]] se existir).
- Vulkan: launcher v104 tem DXVK 3.1.1 (nao roda na RX 590: falta VK_KHR_load_store_op_none). DXVK 2.6.1 x32 passa no VulkanCheck; instalado em bin\d3d9.dll em 23/11/2026 (copia + cmds Ligar/Desligar em _otimizacao). Launcher deixa d3d9.dll alheio em bin intacto. Log do motor agora so erros (modulo engine_log da equipe): medir pelo bin\client_d3d9.log e pela sensacao do usuario.
- Clique continuo (25/11/2026): usuario quis segurar o clique esquerdo = rajada em TODAS as armas (escolheu "sempre no clique esquerdo"). Script AHK v2 em _otimizacao\clique_continuo, aberto pelo vigia (elevado) e fechado no fim; so com janela "Cyber Arise ahk_exe client.exe" e cursor escondido; 100 ms por ciclo, solta 20 ms (30 ms fazia armas lentas atirarem sozinhas pela fila de cliques, 28/11); trava solta o botao ao sair/perder foco. Nao mexer em dados de armas do jogo.
- Hardware (26/11/2026): 5 apagoes sem tela azul (Kernel-Power 41, bugcheck 0), ate sem jogo aberto; fonte GENERICA 500 W + RX 590 + Xeon. Varredura de malware limpa. FPS limitado em 144 no dxvk.conf, plano de energia Equilibrado. Usuario quer UNDERCLOCK (nao overclock): placa de video e o maior consumo.
