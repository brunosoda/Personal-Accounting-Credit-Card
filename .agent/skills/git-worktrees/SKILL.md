---
name: Git Worktrees
description: Configuração de áreas de trabalho seguras via git worktree para operações paralelas sem risco ao branch original.
---

# Configuração de Áreas de Trabalho Seguras

**Descrição:** Criação de diretórios paralelos e seguros via recurso `git worktree`. Extremamente útil para você salvar seu repositório original enquanto outro "Agente" ou branch opera sem o risco de manchar o branch original. (Baseado em obra/superpowers/using-git-worktrees)

### Importante: Faz Commit ou Push Automático?
**NÃO.** O intuito principal desta skill é isolar a área de desenvolvimento (criando uma pasta apartada `.worktrees/feature-x` contendo uma branch limpa para desenvolver, iniciar servidor e testar). Ela faz todo o fluxo de *setup* (como `npm install`, verificação de testes base), porém ela **NÃO automatiza salvar através de commits/push frequentes**. Para isso, é ideal usar uma rotina de `git commit` / `git push` regularmente durante a execução do agente principal, ou em auxílio com outra instrução finalizadora de entregas do Github.
