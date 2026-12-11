# Comandos que alteraram o vault original (histórico)

## 2026-11-19T16:17

````
cat > "$TEMP/claude/7fdd0e2cb76212f7/56db6435-5a0d-4a0a-81fe-30fb04a1bfce/scratchpad/fill_vault.py" <<'EOF'
import sys
from pathlib import Path
V = Path(r"C:\Jogos\Cyber Arise\Documents\Jarvis\vault")
D = {
 "decisions/Modelo do celular feito por script no Blender.md": (
  "O usuário pediu celular realista, não um 3D feio. Não há modelo genérico gratuito de qualidade, e de marca real não pode.",
  "- Modelo pronto de loja: licença e marca.\n- Geometria em Three.js: o visual que foi rejeitado.",
  "Rodar `blender -b -P blender/orbe-one.py -- --out ...` regenera o GLB. Materiais: alumínio metal 1/rough 0,28, vidro traseiro rough 0,35 com coat 0,5, lentes IOR 1,52."),
 "decisions/HDRI pequeno carregado antes do compile na vitrine.md": (
  "Só com luzes diretas o metal parecia de plástico. Ligar o ambiente depois do compile recompilava todos os materiais no meio do scroll (~1,2 s), e o HDRI de 1k demorava 11 s em 4G lento.",
  "- Manter só luzes diretas: visual pobre.\n- HDRI 1k: pesado demais no celular.",
  "Lighthouse mobile 99, desktop 80: o PMREM ainda custa ~450 ms no desktop. Próximo passo: pré-calcular o ambiente no build. Use o HDRLoader, porque o RGBELoader está obsoleto."),
 "decisions/3D da vitrine liga no primeiro toque no celular.md": (
  "No celular, o TBT simulado do Lighthouse pune o WebGL: a nota era 48.",
  "- 3D no load: TBT alto.\n- Só pôster no celular: perde a experiência.",
  "Com o grão em PNG e sem blend no header, o mobile foi a 99. Nos testes E2E, `ready3D` dispara pointerdown antes de esperar `data-stage=ready`."),
 "decisions/Direção editorial premium nos dois sites.md": (
  "O usuário achou os dois sites extremamente simples e pediu inspiração em grandes sites.",
  "- Escuro minimalista anterior: genérico.\n- Visual maximalista: competiria com o 3D.",
  "O grão via filtro SVG custava ~850 ms de TBT e foi trocado por PNG. O SplitText usa `aria: \"none\"`, e o axe roda depois das animações finitas."),
 "decisions/Ativar o Pages depois do primeiro push.md": (
  "Em 2026-11-19 o primeiro deploy de DevMarceloFilho.github.io falhou com \"Branch main is not allowed to deploy to github-pages\". A regra liberava um branch \"DevMarceloFilho\".",
  "- Push primeiro, depois `gh api -X POST repos/O/R/pages -f build_type=workflow`.\n- Corrigir a regra: POST em `environments/github-pages/deployment-branch-policies` com name=main e rerun.",
  "Corrigido com a segunda opção. Em repositórios novos, prefira a primeira."),
}
for rel, (ctx, alt, cons) in D.items():
    p = V / rel; t = p.read_text(encoding="utf-8")
    t = t.replace("## Contexto\n\n", f"## Contexto\n{ctx}\n\n", 1).replace("## Alternativas\n\n", f"## Alternativas\n{alt}\n\n", 1).replace("## Consequências\n\n", f"## Consequências\n{cons}\n\n", 1)
    p.write_text(t, encoding="utf-8")
P = {
 "projects/Portfolio Dev.md": (
  "Mostrar o perfil Full Stack (PHP 8.4, MVC, MariaDB, Docker) com projetos reais e interfaces animadas.",
  "Astro 7 (pt/en), GSAP + SplitText, Lenis só com mouse, Playwright + axe.",
  "Publicado em 2026-11-19: https://devmarcelofilho.github.io/ (repo DevMarceloFilho/DevMarceloFilho.github.io, deploy por Actions). 60 testes; Lighthouse mobile 94, desktop 100. Quatro projetos: Orbe One, LUXE Tarefas, Snake Luxury e Calculadora Premium."),
 "projects/Vitrine Orbe One.md": (
  "Vitrine de lançamento realista contada pelo scroll; é o projeto principal do portfólio.",
  "Astro 7, Three.js r187 (GLB do Blender + HDRI), GSAP ScrollTrigger/SplitText, Lenis.",
  "Publicada em https://devmarcelofilho.github.io/vitrine-celular/. 86 testes; Lighthouse mobile 99, desktop 80. Pendente: pré-calcular o PMREM no build para subir o desktop."),
}
for rel, (obj, stack, state) in P.items():
    p = V / rel; t = p.read_text(encoding="utf-8")
    t = t.replace("## Objetivo\n\n", f"## Objetivo\n{obj}\n\n", 1).replace("## Stack\n\n", f"## Stack\n{stack}\n\n", 1).replace("## Estado atual\n\n", f"## Estado atual\n{state}\n\n", 1)
    p.write_text(t, encoding="utf-8")
old = V / "decisions/Luzes diretas em vez de PMREM na vitrine.md"
t = old.read_text(encoding="utf-8").replace("status: accepted", "status: superseded", 1)
t = t.replace("# Luzes diretas em vez de PMREM na vitrine\n", "# Luzes diretas em vez de PMREM na vitrine\n\n> Substituída em 2026-11-19 por [[HDRI pequeno carregado antes do compile na vitrine]].\n", 1)
old.write_text(t, encoding="utf-8")
print("ok")
EOF
python -I "$TEMP/claude/7fdd0e2cb76212f7/56db6435-5a0d-4a0a-81fe-30fb04a1bfce/scratchpad/fill_vault.py" && grep -c "^- \[\[" "/c/Jogos/Cyber Arise/Documents/Jarvis/vault/projects/Vitrine Orbe One.md" && sed -n '/## Contexto/,/## Relacionados/p' "/c/Jogos/Cyber Arise/Documents/Jarvis/vault/decisions/Ativar o Pages depois do primeiro push.md"
````

## 2026-11-19T17:03

````
cd ~ && python ~/.claude/scripts/sync_vault.py note --type decision --title "Ambiente PMREM pré-calculado na vitrine" --tags threejs,performance,webgl,lighthouse --links "Vitrine Orbe One,HDRI pequeno carregado antes do compile na vitrine" --body "O PMREM é gerado uma vez por scripts/bake-environment.mjs (Chromium) e gravado num .hdr; o site carrega como CompressedCubeTexture com isPMREMTexture, sem PMREMGenerator. O stage só renderiza depois do compileAsync." 2>&1 | tail -1; python - <<'EOF'
from pathlib import Path
V = Path(r"C:\Jogos\Cyber Arise\Documents\Jarvis\vault")
p = V / "decisions/Ambiente PMREM pré-calculado na vitrine.md"; t = p.read_text(encoding="utf-8")
t = t.replace("## Contexto\n\n", "## Contexto\nLighthouse desktop 69–75 com Chrome frio: PMREM síncrono (~0,9 s) e um render durante o compileAsync que usava programas incompletos (getProgramInfoLog bloqueava ~0,5 s).\n\n", 1)
t = t.replace("## Alternativas\n\n", "## Alternativas\n- 3D só na 1ª interação também no desktop: esconde, não resolve.\n- Guardar os níveis em 256 px: 1 MB com gzip.\n\n", 1)
t = t.replace("## Consequências\n\n", "## Consequências\nr187: PMREM é cubemap 256 px com 6 níveis; níveis guardados com metade do lado (320 KB gzip). CubeTexture comum é lido espelhado em X: o bake troca ±X e inverte as linhas. Rode `npm run bake:env` ao atualizar o three. Desktop 84–100 frio.\n\n", 1)
p.write_text(t, encoding="utf-8")
p = V / "projects/Vitrine Orbe One.md"; t = p.read_text(encoding="utf-8")
t = t.replace("86 testes; Lighthouse mobile 99, desktop 80. Pendente: pré-calcular o PMREM no build para subir o desktop.", "93 testes; Lighthouse 99–100 mobile e desktop (desktop 84–100 com Chrome frio). Ambiente PMREM pré-calculado desde 2026-11-19.")
p.write_text(t, encoding="utf-8")
p = V / "decisions/HDRI pequeno carregado antes do compile na vitrine.md"; t = p.read_text(encoding="utf-8")
t = t.replace("Próximo passo: pré-calcular o ambiente no build.", "Resolvido em [[Ambiente PMREM pré-calculado na vitrine]].")
p.write_text(t, encoding="utf-8")
print("vault ok")
EOF
````

## 2026-11-19T17:34

````
cd ~ && python ~/.claude/scripts/sync_vault.py note --type decision --title "Gravações em WebP animado na lista de projetos" --tags portfolio,frontend,acessibilidade,performance --links "Portfolio Dev,Direção editorial premium nos dois sites" --body "Cada projeto mostra um WebP animado do site publicado em uso, gravado por scripts/record-demos.mjs (screencast do CDP + sharp); baixa e toca só quando visível, com botão de pausar." 2>&1 | tail -1; python - <<'EOF'
from pathlib import Path
V = Path(r"C:\Jogos\Cyber Arise\Documents\Jarvis\vault")
p = V / "decisions/Gravações em WebP animado na lista de projetos.md"; t = p.read_text(encoding="utf-8")
t = t.replace("## Contexto\n\n", "## Contexto\nO usuário pediu GIFs mostrando as telas. Sem ffmpeg na máquina (instalar exige aprovação); o sharp já vem com o Astro.\n\n", 1)
t = t.replace("## Alternativas\n\n", "## Alternativas\n- GIF: 5–10× maior.\n- Vídeo MP4: precisa de ffmpeg; o Chromium do Playwright não codifica H.264.\n- Prévia seguindo o cursor: invisível no toque (removida).\n\n", 1)
t = t.replace("## Consequências\n\n", "## Consequências\n1,5 MB no total, nada no carregamento (Lighthouse mobile 94 → 99). WCAG 2.2.2: botão pausar; movimento reduzido ou saveData não tocam sozinhos. Snake: piloto automático injetado via page.route só na gravação.\n\n", 1)
p.write_text(t, encoding="utf-8")
p = V / "projects/Portfolio Dev.md"; t = p.read_text(encoding="utf-8")
t = t.replace("60 testes; Lighthouse mobile 94, desktop 100.", "70 testes; Lighthouse mobile 99, desktop 100. Projetos com gravações animadas (2026-11-19).")
p.write_text(t, encoding="utf-8")
print("vault ok")
EOF
````

## 2026-11-27T21:30

````
cd ~/.claude && python scripts/sync_vault.py note --type doc --title "hypit - uso" --tags hypit,video --links "Jarvis" --body "Skill de direção e produção de vídeo; o executável Hypit é separado e ainda não foi instalado." && python scripts/sync_vault.py note --type decision --title "Instalar skill hypit sem o executável" --tags skill,video --links "Jarvis,hypit,hypit - uso" --body "Copiada a pasta skills/hypit (commit e4abc8b) para ~/.claude/skills, sem npx skills; executável, contas e serviços pagos aguardam aprovação." && python - <<'EOF'
from pathlib import Path
p = Path.home()/'.claude/skills/skill-hunter/candidates.md'
t = p.read_text(encoding='utf-8')
row = "| hypit | Skill (71 arquivos de texto, sem hooks/MCP/scripts) | Dirigir e produzir vídeo: clonar referência, mídia gerada, componentes SVML, legendas | github.com/hypit-ai/hypit (commit e4abc8b, 2026-11-25; licença Apache-2.0 modificada) | instalado 2026-11-27, ~/.claude/skills/hypit (cópia manual; frontmatter com triggers e descrição curta); executável @hypit/hypit, contas e serviços pagos NÃO instalados |\n"
p.write_text(t.rstrip('\n') + '\n' + row, encoding='utf-8')
EOF
tail -n 1 skills/skill-hunter/candidates.md | cut -c1-80; V="C:/Jogos/Cyber Arise/Documents/Jarvis/vault"; cat "$V/docs/hypit - uso.md"; echo ----; cat "$V/decisions/Instalar skill hypit sem o executável.md"
````
