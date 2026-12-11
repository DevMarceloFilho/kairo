---
name: fixchat-publicacao
description: Distribuição do FixChat — via Slack (zip + texto); GitHub Pages e app do Toqan foram descartados
metadata:
  node_type: memory
  type: project
  originSessionId: 0cdf2bfc-c7c8-477b-9016-c8eed17f40d4
  modified: 2026-12-06T02:18:14.475Z
---

Em 05/12/2026 o usuário decidiu distribuir o FixChat **pelo Slack**: ele mesmo posta o zip e o texto que ficam em `distribuir/` (FixChat-<versão>.zip + mensagem-slack.txt).

Caminhos descartados no mesmo dia:
- **GitHub Pages** (DevMarceloFilho/fixchat): ele não quis o nome dele no endereço público. O repositório ficou privado e com o Pages desligado. Para apagar de vez, falta ele rodar `gh auth refresh -h github.com -s delete_repo`.
- **App no Toqan** (work.toqan.ai → Criar um app): a página abria, mas o download do zip falhava dentro do iframe ("O arquivo não estava disponível no site"), mesmo com o zip embutido em base64 (blob: e data:). O app foi excluído.

**Why:** o FixChat é só para a empresa, e o Slack resolve o acesso sem expor o nome dele nem o endereço do Sudo.
**How to apply:** em versão nova, rode `python empacotar.py`, copie o zip para `distribuir/FixChat-<versão>.zip` e atualize a mensagem. Ele posta no Slack; eu nunca envio em nome dele. Não sugerir hospedar a página no Toqan, porque o download não funciona lá.
