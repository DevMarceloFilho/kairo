---
name: site-3d
description: 3D em sites com Three.js ou React Three Fiber, leve no celular.
triggers: [three.js, threejs, 3d, webgl, webgpu, glb, gltf, r3f, react-three-fiber, shader, vitrine 3d, hero 3d]
categoria: site
---

# Site 3D

3D num site é enfeite caro: só entra se vender o produto ou a marca. Leia **só** a referência do assunto da tarefa.

## Regras de site (aprendidas na Vitrine Orbe One)
1. **Meta:** Lighthouse mobile ≥ 90. Meça com `performance.mark` antes de otimizar.
2. **Pôster primeiro:** imagem estática da mesma pose no lugar do canvas; o 3D troca o pôster quando pronto.
3. **Celular (pointer coarse):** carregue o Three.js no primeiro gesto (toque, scroll ou tecla), por `import()` dinâmico.
4. **Shaders:** `renderer.compileAsync(scene, camera)` antes do primeiro frame; nunca compile no meio do scroll.
5. **Ambiente:** HDRI pequeno (512x256, CC0) via PMREM **antes** do compile; nada de `RoomEnvironment` síncrono.
6. **Modelos:** GLB próprio (Blender por script ou primitivas), comprimido com gltf-transform; sem marca de terceiros. Alvo < 500 KB.
7. `setPixelRatio(Math.min(devicePixelRatio, 2))`; pause o loop fora da tela (IntersectionObserver) e com `prefers-reduced-motion`.
8. Botão de pausar animação (WCAG 2.2.2).

## Referências (ler sob demanda)
| Assunto | Arquivo |
|---|---|
| Cena, câmera, renderer, loop, resize | `referencias/fundamentos.md` |
| Geometria, texto 3D, instancing | `referencias/geometria.md` |
| Materiais PBR, toon, vidro | `referencias/materiais.md` |
| Texturas, color space, KTX2 | `referencias/texturas.md` |
| Luzes, sombras, HDRI | `referencias/iluminacao.md` |
| Carregar glTF, Draco, meshopt | `referencias/loaders.md` |
| Comprimir assets (gltf-transform) | `referencias/assets-gltf.md` |
| Animação, morph, clips | `referencias/animacao.md` |
| Raycast, OrbitControls, hover | `referencias/interacao.md` |
| GLSL, TSL, materiais custom | `referencias/shaders.md` |
| Bloom, DOF, composer | `referencias/pos-processamento.md` |
| Draw calls, memória, FPS | `referencias/performance.md` |
| React Three Fiber e drei | `referencias/react-three-fiber.md` |

Abra com `offset`/`limit` na seção que precisa; cada arquivo tem ~25 KB.
