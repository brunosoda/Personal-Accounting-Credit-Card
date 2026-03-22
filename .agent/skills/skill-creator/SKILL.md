---
name: Skill Creator
description: Guia e automatiza o processo de captura de intenções para criar e estruturar um novo documento SKILL.md de alta qualidade.
---

# Criador de Skills

**Descrição:** Guia e automatiza o processo de "captura" de intenções, conversas e fluxos de trabalho do usuário para criar e estruturar um novo documento oficial `SKILL.md` de alta qualidade. (Baseado em anthropics/skills/skill-creator)

### Processo Principal
1. **Capturar a Intenção:** Extrair detalhes do histórico da conversa para inferir os comandos e etapas lógicas que o usuário costuma seguir e deseja replicar.
2. **Entrevista e Pesquisa:** Perguntar proativamente os últimos detalhes: em que situação o usuário quer que a skill seja ativada (seus gatilhos/contexto)? Qual o formato de resposta desejado? A skill tem exceções (*edge cases*) ou são necessários scripts de suporte/arquivos auxiliares?
3. **Escrever a Skill (`SKILL.md`):** Consolidar o markdown final. A escrita deve ser muito descritiva nos "gatilhos" (encorajando a IA a realmente ativar e puxar a regra quando necessário) e ter formatações estruturadas imperativas simples (com foco em exemplos e estrutura com checklist). O arquivo principal deve manter-se de preferência sob a faixa de 500 linhas, movendo exceções complexas e documentos para subpastas de referências.
