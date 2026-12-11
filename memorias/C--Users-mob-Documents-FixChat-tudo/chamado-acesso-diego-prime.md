---
name: chamado-acesso-diego-prime
description: "Chamado do Diêgo Monteiro (Prime Soluções), erro de ReadAccess em conta — em 11/12/2026 o usuário mandou compartilhar; falta retirar depois"
metadata:
  node_type: memory
  type: project
  originSessionId: 96d53990-518d-45dd-ba55-79aa8603a276
  modified: 2026-12-11T14:18:12.782Z
---

Em 11/12/2026 o usuário decidiu compartilhar em leitura, com o Diêgo, a conta da oportunidade dele, sem consultar a área comercial e ciente de que os registros ligados vão junto.

- Conta: https://neogrid.crm2.dynamics.com/main.aspx?appid=05df4091-827e-ea11-a811-000d3ac188eb&pagetype=entityrecord&etn=account&id=4cd98961-1aeb-e611-80fb-2c59e53ad368

**Falta:** o Diêgo confirmar que editou; depois, perguntar ao usuário se retira o compartilhamento.

**Why:** a conta é de outro canal, então o acesso era para ser temporário.
**How to apply:** em erro de ReadAccess na Conta, comparar o dono da conta com o dono da oportunidade. Compartilhar a conta arrasta oportunidades, ocorrências e contatos, e não dá para retirar só eles (acesso herdado): avisar antes. Ver [[crm-fluxo-chamados]].
