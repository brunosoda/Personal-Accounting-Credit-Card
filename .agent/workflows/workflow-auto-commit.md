---
description: Ativar Auto-Commit Constante
---

# Workflow: Salvamento Contínuo (Auto-Commit)

Este workflow configura uma rotina em que o agente (Antigravity/IA) será responsável por comitar e enviar proativamente mudanças no projeto sem perguntar constantemente ao usuário ou aguardar aprovação explícita para o passo de salvamento.

**Quando utilizar esse workflow:**
Se você chamá-lo com comandos como *"Antigravity, lembre-se de ir fazendo commits a cada arquivo significativo alterado (ou etapa concluída)"*, o agente assumirá as diretrizes abaixo para todo o desenvolvimento.

## Instruções para o Agente (Comando Proativo):

1. **Reconhecer o Pedido:** O Agente deve registrar nas regras de comportamento temporárias que a tarefa em vigência exige salvamento frequente.
2. **Setup Git Local:** Verificar através do terminal (com `git status`) se o projeto base e a branch atual estão funcionais para um novo commit. 
// turbo
3. **Commit Imediato Opcional:** Caso haja arquivos "pendentes" ou sem rastreio que deveriam ser salvos antes de se iniciar uma nova task (WIP), o Agente rodará as linhas abaixo para limpar a etapa de trabalho prévia.
```powershell
git add .
git commit -m "chore: auto-commit antes de nova etapa de codigo"
git push
```
4. **Acordo de Fluxo (Continuidade Proativa):** Da etapa atual em diante, o Agente, após completar uma mudança substancial no código de 1 ou mais arquivos, rodará proativamente as ferramentas de terminal, efetuando o ciclo `git add, git commit -m` e `git push`. Ele deve registrar a mensagem de commit correspondente de forma semântica (ex: `feat: adiciona componente de navbar`, `fix: erro do header`).

> [!TIP]
> O uso deste workflow em conjunto com ambientes controlados (como a skill de `git worktrees`) permite que você explore opções de design complexas sabendo que tudo foi gravado no histórico passo a passo.
