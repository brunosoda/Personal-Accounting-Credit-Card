---
name: Brainstorming
description: Ajuda a transformar ideias em designs e especificações completas através de diálogo colaborativo natural.
---

# Brainstorming

**Descrição:** Ajuda a transformar ideias em designs e especificações completas através de diálogo colaborativo natural. (Baseado em obra/superpowers/brainstorming)

### Processo e Checklist
Você DEVE criar uma tarefa para cada um destes itens e completá-los em ordem:
1. **Explorar o contexto do projeto** — verificar arquivos, documentações, commits recentes.
2. **Fazer perguntas esclarecedoras** — uma por vez, para entender propósito, restrições e critérios de sucesso.
3. **Propor 2-3 abordagens** — com trade-offs e a sua recomendação.
4. **Apresentar o design** — em seções dimensionadas de acordo com a complexidade, pedindo aprovação do usuário após cada seção.
5. **Escrever documento de design** — salvar em `docs/plans/YYYY-MM-DD-<topic>-design.md` e fazer o commit.
6. **Transição para implementação** — invocar a skill `writing-plans` (ou equivalente) para criar o plano de implementação.

### Anti-padrão: "Isso é muito simples para precisar de um design"
Todo projeto passa por este processo. Um projeto "simples" é onde suposições não examinadas causam maior desperdício de trabalho. O design pode ser curto, mas você DEVE apresentá-lo e obter aprovação primeiro.
