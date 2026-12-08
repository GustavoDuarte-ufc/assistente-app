# Guia de contribuição

## Objetivo

Estabelecer padrões de desenvolvimento, organização e qualidade para o Agenda App.

## Estratégia de branches

O projeto utiliza uma estratégia simplificada de Git Flow.

| Branch | Finalidade |
|---|---|
| main | Versões estáveis |
| develop | Integração do desenvolvimento |
| feature/* | Novas funcionalidades |
| fix/* | Correções |
| hotfix/* | Correções urgentes em produção |
| refactor/* | Melhorias estruturais |
| docs/* | Documentação |
| release/* | Preparação de versões |
| agent_dev | Desenvolvimento do agente de IA |

## Fluxo de desenvolvimento

1. Identificar ou criar uma Issue.
2. Atualizar a branch develop.
3. Criar uma branch específica para a tarefa.
4. Implementar as alterações.
5. Executar os testes.
6. Realizar commits seguindo Conventional Commits.
7. Enviar a branch ao GitHub.
8. Abrir um Pull Request para develop.
9. Revisar e validar as alterações.
10. Integrar a funcionalidade.

## Criando uma branch

```bash
git switch develop
git pull origin develop
git switch -c feature/nome-da-funcionalidade
```

## Padrão de commits

```text
tipo(escopo): descrição
```

Tipos permitidos:

- feat: nova funcionalidade.
- fix: correção.
- docs: documentação.
- test: testes.
- refactor: reestruturação.
- chore: manutenção.
- style: formatação.
- perf: desempenho.
- ci: integração contínua.
- build: compilação.

Exemplos:

```text
feat(auth): implement user authentication
feat(medications): add medication reminders
fix(api): validate expired token
test(mobile): add authentication tests
docs: update project documentation
```

## Pull Requests

Todo Pull Request deve apresentar:

- Objetivo da alteração.
- Descrição das modificações.
- Issue relacionada, quando aplicável.
- Testes realizados.
- Impactos conhecidos.
- Evidências visuais, quando necessárias.

## Padrões de qualidade

- Utilizar nomes de variáveis e funções claros.
- Manter responsabilidades separadas.
- Evitar duplicação desnecessária de código.
- Validar os dados recebidos pela API.
- Tratar erros adequadamente.
- Criar ou atualizar testes.
- Atualizar a documentação quando necessário.

## Segurança

- Nunca versionar arquivos .env.
- Nunca armazenar credenciais diretamente no código.
- Nunca utilizar dados reais de pacientes nos testes.
- Validar autenticação e autorização no backend.
- Revisar alterações antes de publicar.

## Critérios de conclusão

Uma funcionalidade será considerada concluída quando estiver implementada, testada, documentada e revisada, sem problemas críticos conhecidos.

## Exceção de escopo do MVP

A hospedagem piloto foi priorizada pelo responsável antes da rodada final de testes. Registrar testes não executados no PR; não declarar aprovação inexistente. Para documentação, usar `docs/mvp-documentation` a partir de develop.
