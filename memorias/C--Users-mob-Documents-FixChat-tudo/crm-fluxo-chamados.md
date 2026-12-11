---
name: crm-fluxo-chamados
description: "Passo a passo no CRM Hub de Vendas (Dynamics 365) — conectar, incluir cláusula em proposta, gerar proposta de teste e erros já vistos"
metadata:
  node_type: memory
  type: reference
  originSessionId: 96d53990-518d-45dd-ba55-79aa8603a276
  modified: 2026-12-11T12:56:20.844Z
---

Testado em 11/12/2026. Se a tela estiver diferente, confie na tela. Não guardar aqui dados de clientes, valores nem textos de contrato: buscar no CRM na hora.

## Conectar
- Dynamics 365. Lista de produtos: https://neogrid.crm2.dynamics.com/main.aspx?appid=05df4091-827e-ea11-a811-000d3ac188eb&pagetype=entitylist&etn=product&viewid=44aeb57e-840f-4026-b898-24b261493c3c&viewType=1039
- Usar o Claude in Chrome (já tem o login dele). Só vejo abas do meu grupo: abrir o endereço acima em vez de pedir a aba. Se der "not connected", ele reconecta a extensão.
- `Xrm.WebApi` via javascript_tool lê dados rápido. A saída corta em cerca de 1000 caracteres (fatiar) e bloqueia texto com `=`/`&`/`;` (trocar antes de retornar). `const` não passa de uma chamada para outra: usar `window.x`.

## Incluir cláusula em proposta
1. O texto fica em **Cláusulas da proposta comercial** (`smt_clausulasdapropostacomercial`): nome, tipo, ordem, "representada por letra" e texto em PT, EN e ES (os três obrigatórios).
2. A ligação fica em **Cláusulas de produtos** (`smt_clausulasdeprodutos`): cláusula + produto. Sem ligação, a cláusula não sai.
3. "Representada por letra" = Sim: vira letra própria na seção 3 (a ordem define a posição). Não: entra como item dentro da e).
4. `{Conta}` vira o nome do cliente; há também `{Nomes dos Produtos}` e `{Condição de Pagamento}`.
5. Códigos como NRET01 são a configuração do produto (`ptr_configuration`) e cobrem centenas de itens. Ligar primeiro só ao produto de TESTE.

## Gerar proposta de teste
1. Oportunidades → Criar: conta da própria Neogrid, tipo Padrão, tópico "Teste". Salvar.
2. Aba Itens da linha de produtos: lista de preços TESTE → Adicionar produtos → Salvar.
3. Classificação Up-Sell, contato, e uma Solução Potencial (é ela que preenche o MRR, que é travado).
4. Data estimada de fechamento (fica escondida no fim do painel da etapa; se digitar não pegar, usar `setValue`) → Próximo Estágio.
5. Em Oportunidade Qualificada: validade 30 dias e contato técnico.
6. Setinha ao lado de Gerar Proposta → Pré-Visualizar (pt-BR) → TODOS. Cai em Downloads, demora uns 20 s. Conferir com `pdftotext -layout`.
7. Depois, lembrar de encerrar a oportunidade: ela soma receita no funil.

## Erros já vistos
- "Precisa estar no estágio 20% ou superior": ainda está em Pré Oportunidade.
- "Condição Especial de parcelamento não está aprovada": depende de aprovação de outra pessoa; usar parcelamento padrão.
- "Você deve selecionar uma lista de preços": preencher a lista antes de adicionar produto.

Modo de trabalhar: [[feedback-chamados-crm]]. Exemplo real: [[chamado-clausula-neoretail]].
