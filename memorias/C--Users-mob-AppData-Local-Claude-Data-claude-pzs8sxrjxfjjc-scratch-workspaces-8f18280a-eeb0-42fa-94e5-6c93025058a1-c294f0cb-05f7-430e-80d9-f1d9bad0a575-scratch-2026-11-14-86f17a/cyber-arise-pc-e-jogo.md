---
name: cyber-arise-pc-e-jogo
description: "PC do usuário (Xeon E5-2680 v2 + RX 590) e o jogo Cyber Arise (NeoX, servidor privado) — o que já foi diagnosticado e mudado"
metadata:
  node_type: memory
  type: project
  originSessionId: bcd3df45-86fa-47bf-8150-e965ae11e4e0
  modified: 2026-11-14T19:08:20.775Z
---

PC: Xeon E5-2680 v2 (10C/20T, turbo medido ~3,1–3,4 GHz), RX 590 GME 8 GB (driver 31.0.21925, Vulkan 2.0.279 sem VK_KHR_load_store_op_none → DXVK 3.x falha com "No adapters found"), 16 GB, SSD WD Green 224 GB quase cheio, monitor 1080p 280 Hz.

Jogo: C:\Jogos\Cyber Arise (servidor privado de battle royale NeoX, client.exe 32 bits D3D9 em bin\). O launcher confere neox.xml por hash e desfaz edições; config.ini é só de instalação (preservado).

Em 2026-11-14: FPS médio 130–200; travamento = carregamento síncrono de entidades na thread principal. DXVK movido para _otimizacao\backup; compat 256COLOR/WIN8RTM tirada do client.exe; criado "Jogar Otimizado.cmd" (prioridade Alta). Depois: view_distance 2→0 no config.ini e overlay antigo do Discord desligado. Sombra = alfa dos lightmaps DXT5 (254 sol, 127 sombra); mod virou _otimizacaomod_leve (sem sombra: alfa 254 em lightmaps + terrain.dds de cada mapa, que é a sombra do chão no shader terrain_ultralow; texturas leves: corta mips acima de 512 personagem/loot/sfx, 1024 armas/veículos/levelsets/lightmaps; 4252 arquivos, 1,7 GB). Override por arquivo solto não piorou travadas (medido); hash do NPK é desconhecido em Documentses_cd_sobrepor (NPK NXPK v2: índice 28 B + nomes no fim, LZ4; pacote X.npk vira pasta X). Lixeira/Temp limpos (30 GB livres). Pendências: exclusão no Defender (usuário), teste do mod em jogo, limite de FPS via RivaTuner (AMD Software não acessível ao controle do PC).

**Why:** evita refazer o diagnóstico e repetir a tentativa de DXVK 3.x.
**How to apply:** em nova queixa de desempenho, ler _otimizacao\jogar_otimizado.log (mostra a afinidade real do client.exe) antes de propor algo.

2026-11-15: marcador de acerto desligado (MARCADOR_ATIVO=False, live). Céu de aurora no mod_leve (CEU_AURORA): skyauto_low usa só o canal G da skybox_haiji02 como máscara entre cor fixa (0.6 Horizon + 0.4 Zenith) e cloud_color; cores ficam em scene\<mapa>\<mapa>_contentnv_info\*.xml (texto). Ponto da mira some ao atirar = lógica da mira (sight_rifle=4), não arquivo.

2026-11-20: 1a partida de cada sessao montava ~50 shaders (ate 6,7 s) porque o launcher restaura effect_precompile\precompile.txt (lido ~18 s apos abrir; formato nivel@shader@variante, CRLF, sem quebra final, linhas validas "2@@0|"). Vigia agora guarda/devolve via _otimizacao\precompile_aprendido.txt, faz prewarm do effect_cache e checa prioridade a cada 1 s (algo do launcher volta para Normal ~40 s). Afinidade medida 0xFFFFF. RAM 2x8GB DDR3-1600, placa X79-VG5 com 2 slots. DXVK descartado (usuario: jogo nao aceita DLL; 2.7+ exige maintenance5). mod_leve tem perfil ultra (instalar ultra).

2026-11-20: construcoes (item\jianzao, item\jiguan, *	ransformers) a 32 px. Ceu = lua de sangue fixa via shader proprio: .pipe = [u32 tamVS][u32 tamPS][16 bytes id que tambem esta no .nfxo][VS][PS]; VS do ceu girava u com FrameTime*cloud_speed; novo VS passa a direcao, PS desenha pelo vetor (compilado com d3dcompiler_47). Modulo day/night do servidor (fases dawn/day/sunset/dusk/night) muda cores em runtime. Perfil ultra ativo.

2026-11-20: perfil maximo ativo (128; construcoes 32; arma 512). Vegetacao reduzida com preservacao de cobertura do alfa (usuario NAO quer arvores sumindo: seria vantagem tipo LOD adjust). Motor carrega DDS 32-bit SEM alfa: ceu usa canal verde em DXT1. Usuario desliga grama pela opcao do jogo.
