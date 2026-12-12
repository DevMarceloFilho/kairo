#!/usr/bin/env python3
"""Gera imagens com o Nano Banana (API do Gemini) para os sites do Jarvis.

Uso:
  python gerar_imagem.py --prompt "pote de iogurte grego ..." --saida banco-de-imagens/hero-pote.png
  python gerar_imagem.py --lote prompts.json            # várias imagens de uma vez
  python gerar_imagem.py --prompt "..." --ref foto.jpg --ref logo.png --saida cena.png
  python gerar_imagem.py --testar                        # confere a chave sem gastar imagem

prompts.json: [{"saida": "hero.png", "prompt": "...", "proporcao": "16:9", "refs": ["produto.jpg"]}]

Chave: variável GEMINI_API_KEY ou arquivo .env (GEMINI_API_KEY=...) na pasta atual
ou na pasta do projeto. Pegue a chave em aistudio.google.com/apikey. Nunca coloque a
chave no código nem no Git. A API é cobrada à parte da assinatura do app Gemini.
"""
import argparse
import base64
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

API = "https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent"
MODELOS = {"pro": "gemini-3-pro-image", "flash": "gemini-3.1-flash-image"}
PROPORCOES = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"]


def chave():
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"].strip()
    for pasta in [Path.cwd(), *Path.cwd().parents]:
        env = pasta / ".env"
        if env.is_file():
            for linha in env.read_text(encoding="utf-8").splitlines():
                nome, _, valor = linha.partition("=")
                if nome.strip() == "GEMINI_API_KEY" and valor.strip():
                    return valor.strip().strip("\"'")
    sys.exit("Falta a chave: defina GEMINI_API_KEY ou crie .env com GEMINI_API_KEY=... (e .env no .gitignore).")


def parte_imagem(caminho):
    tipo = mimetypes.guess_type(caminho)[0] or "image/png"
    return {"inline_data": {"mime_type": tipo, "data": base64.b64encode(Path(caminho).read_bytes()).decode()}}


def gerar(prompt, saida, modelo="pro", proporcao="1:1", tamanho="2K", refs=(), busca=True, chave_api=None):
    partes = [parte_imagem(r) for r in refs] + [{"text": prompt}]
    corpo = {
        "contents": [{"role": "user", "parts": partes}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"],
                             "imageConfig": {"aspectRatio": proporcao, "imageSize": tamanho}},
    }
    if busca and modelo == "pro":
        corpo["tools"] = [{"google_search": {}}]  # deixa o modelo achar a foto oficial do produto
    req = urllib.request.Request(API.format(modelo=MODELOS[modelo]), data=json.dumps(corpo).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": chave_api or chave()})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            resp = json.load(r)
    except urllib.error.HTTPError as e:
        detalhe = e.read().decode(errors="replace")[:400]
        sys.exit(f"Erro {e.code} da API: {detalhe}")
    imagens, textos = [], []
    for cand in resp.get("candidates", []):
        for p in cand.get("content", {}).get("parts", []):
            dado = p.get("inline_data") or p.get("inlineData")
            if dado:
                imagens.append(base64.b64decode(dado["data"]))
            elif p.get("text") and not p.get("thought"):
                textos.append(p["text"])
    if not imagens:
        motivo = resp.get("promptFeedback") or (resp.get("candidates") or [{}])[0].get("finishReason")
        sys.exit(f"Nenhuma imagem voltou para {saida}. Motivo: {motivo}. Texto: {' '.join(textos)[:300]}")
    saida = Path(saida)
    saida.parent.mkdir(parents=True, exist_ok=True)
    for i, img in enumerate(imagens):
        destino = saida if i == 0 else saida.with_stem(f"{saida.stem}-{i + 1}")
        destino.write_bytes(img)
        print(f"ok  {destino}  ({len(img) // 1024} KB)")
    return saida


def testar():
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELOS['pro']}",
                                 headers={"x-goog-api-key": chave()})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("Chave ok, modelo disponível:", json.load(r).get("name"))
    except urllib.error.HTTPError as e:
        sys.exit(f"Chave ou acesso com problema ({e.code}): {e.read().decode(errors='replace')[:300]}")
    except urllib.error.URLError as e:
        sys.exit(f"Sem acesso à API daqui ({e.reason}). Rode no seu PC.")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--prompt")
    ap.add_argument("--saida")
    ap.add_argument("--lote", help="JSON com uma lista de pedidos")
    ap.add_argument("--ref", action="append", default=[], help="imagem de referência (pode repetir)")
    ap.add_argument("--modelo", choices=MODELOS, default="pro", help="pro = Nano Banana Pro; flash = Nano Banana 2 (mais barato)")
    ap.add_argument("--proporcao", choices=PROPORCOES, default="1:1")
    ap.add_argument("--tamanho", choices=["1K", "2K", "4K"], default="2K")
    ap.add_argument("--sem-busca", action="store_true", help="não usar a busca do Google")
    ap.add_argument("--testar", action="store_true")
    a = ap.parse_args()
    if a.testar:
        return testar()
    k = chave()
    if a.lote:
        for item in json.loads(Path(a.lote).read_text(encoding="utf-8")):
            gerar(item["prompt"], item["saida"], item.get("modelo", a.modelo), item.get("proporcao", a.proporcao),
                  item.get("tamanho", a.tamanho), item.get("refs", []), not a.sem_busca, k)
    elif a.prompt and a.saida:
        gerar(a.prompt, a.saida, a.modelo, a.proporcao, a.tamanho, a.ref, not a.sem_busca, k)
    else:
        ap.error("use --prompt e --saida, ou --lote, ou --testar")


if __name__ == "__main__":
    main()
