# Roadmap do projeto

## Objetivo

Orientar a evolução do Agenda App por meio de entregas incrementais, priorizando funcionalidades essenciais, qualidade de software, segurança e experiência do usuário.

## Visão geral

| Etapa | Descrição | Status |
|---|---|---|
| 01 | Infraestrutura e autenticação | Concluída |
| 02 | Agenda individual de medicamentos | Concluída |
| 03 | Estrutura colaborativa | Em desenvolvimento |
| 04 | Interface principal e identidade visual | Planejada |
| 05 | Agenda compartilhada de medicamentos | Planejada |
| 06 | Contatos e endereços importantes | Planejada |
| 07 | Relatórios de cuidados | Planejada |
| 08 | Histórico de cuidados | Planejada |
| 09 | Painel de orientações | Planejada |
| 10 | Integração de inteligência artificial | Planejada |
| 11 | Validação, segurança e hospedagem | Planejada |
| 12 | Geração e distribuição do aplicativo | Planejada |

## Etapa 01 — Infraestrutura e autenticação

- [x] Configuração do React Native e Expo.
- [x] Estrutura inicial do aplicativo.
- [x] Configuração da navegação.
- [x] Configuração do Node.js e Express.
- [x] Integração com MongoDB Atlas.
- [x] Cadastro de usuários.
- [x] Autenticação com JWT.
- [x] Persistência local da sessão.
- [x] Verificação de conectividade.
- [x] Encerramento da sessão.

## Etapa 02 — Agenda individual de medicamentos

- [x] Configuração do SQLite.
- [x] Cadastro de medicamentos.
- [x] Consulta de medicamentos.
- [x] Edição de medicamentos.
- [x] Exclusão de medicamentos.
- [x] Separação dos dados por usuário.
- [x] Validação dos horários.
- [x] Notificações locais.
- [x] Atualização e cancelamento de lembretes.
- [x] Funcionamento offline.
- [x] Testes automatizados.

## Etapa 03 — Estrutura colaborativa

- [x] Definição das regras de negócio iniciais.
- [x] Criação do modelo da pessoa idosa.
- [x] Atualização do modelo de usuário.
- [x] Implementação do middleware de autenticação.
- [x] Endpoint de cadastro da pessoa idosa.
- [x] Endpoint de consulta da pessoa idosa.
- [x] Vinculação inicial do cuidador principal.
- [x] Teste de cadastro da pessoa idosa.
- [x] Teste de consulta da pessoa idosa.
- [x] Teste de bloqueio de múltiplos cadastros.
- [ ] Teste de acesso sem autenticação.
- [ ] Teste de acesso com token inválido.
- [ ] Teste de isolamento entre cuidadores.
- [ ] Implementação completa das permissões.
- [ ] Sistema de convites.
- [ ] Vinculação de novos cuidadores.
- [ ] Gerenciamento da equipe.
- [ ] Interface de criação do ambiente.
- [ ] Interface de participação em um ambiente.
- [ ] Testes de integração.

## Etapa 04 — Interface principal

- [ ] Implementar a identidade visual.
- [ ] Implementar o dashboard principal.
- [ ] Exibir informações da pessoa idosa.
- [ ] Exibir informações da equipe.
- [ ] Exibir os próximos lembretes.
- [ ] Implementar a navegação entre os cinco módulos.
- [ ] Validar usabilidade e acessibilidade.

## Etapa 05 — Agenda compartilhada de medicamentos

- [ ] Modelagem dos medicamentos no backend.
- [ ] Endpoints de gerenciamento.
- [ ] Controle de permissões.
- [ ] Integração com armazenamento local.
- [ ] Sincronização de dados.
- [ ] Tratamento de conflitos.
- [ ] Atualização dos lembretes.
- [ ] Testes com múltiplos cuidadores.

## Etapa 06 — Contatos e endereços importantes

- [ ] Definição dos requisitos.
- [ ] Modelagem dos dados.
- [ ] Implementação do backend.
- [ ] Implementação das interfaces.
- [ ] Controle de acesso.
- [ ] Testes.

## Etapa 07 — Relatórios de cuidados

- [ ] Definição da estrutura dos relatórios.
- [ ] Cadastro manual de relatórios.
- [ ] Armazenamento dos registros.
- [ ] Consulta de relatórios.
- [ ] Integração com o ambiente de cuidado.
- [ ] Testes.

## Etapa 08 — Histórico de cuidados

- [ ] Definição dos registros históricos.
- [ ] Modelagem dos dados.
- [ ] Implementação dos endpoints.
- [ ] Interface de consulta.
- [ ] Controle de acesso.
- [ ] Testes.

## Etapa 09 — Painel de orientações

- [ ] Organização dos conteúdos educativos.
- [ ] Definição das categorias.
- [ ] Seleção e revisão dos materiais.
- [ ] Implementação da interface.
- [ ] Integração de vídeos e explicações.
- [ ] Testes.

## Etapa 10 — Inteligência artificial

- [ ] Definição da arquitetura do assistente.
- [ ] Registro de áudio pelo cuidador.
- [ ] Processamento e transcrição de áudio.
- [ ] Organização das informações.
- [ ] Geração de relatórios preliminares.
- [ ] Interface de revisão pelo cuidador.
- [ ] Confirmação antes do armazenamento.
- [ ] Validação de segurança e privacidade.
- [ ] Testes de qualidade das respostas.

## Etapa 11 — Validação e hospedagem

- [ ] Revisão da arquitetura.
- [ ] Revisão da segurança.
- [ ] Renovação segura de tokens.
- [ ] Revisão da proteção de dados locais.
- [ ] Revisão das dependências.
- [ ] Testes unitários complementares.
- [ ] Testes de integração.
- [ ] Testes em dispositivos físicos.
- [ ] Testes de funcionamento offline.
- [ ] Validação de permissões.
- [ ] Configuração da hospedagem.
- [ ] Configuração de HTTPS.
- [ ] Revisão dos requisitos aplicáveis da LGPD.

## Etapa 12 — Distribuição

- [ ] Configuração do build Android.
- [ ] Geração do APK.
- [ ] Testes do aplicativo independente do Expo Go.
- [ ] Validação de notificações no aplicativo instalado.
- [ ] Validação da inicialização offline.
- [ ] Correções finais.
- [ ] Publicação da primeira versão estável.

## Frente transversal — Engenharia de software

Esta frente acompanha todas as etapas do desenvolvimento.

- [x] Diagnóstico do versionamento anterior.
- [x] Preservação dos históricos Git antigos.
- [x] Organização em monorepo.
- [x] Inicialização do novo repositório.
- [x] Configuração do gitignore.
- [x] Preparação dos arquivos de documentação.
- [ ] Revisão final da documentação técnica.
- [ ] Primeiro commit.
- [ ] Publicação no GitHub.
- [ ] Organização das branches.
- [ ] Templates de Issues.
- [ ] Template de Pull Request.
- [ ] GitHub Projects.
- [ ] Integração contínua com GitHub Actions.
- [ ] Proteção das branches, conforme disponibilidade.
- [ ] Versionamento semântico.
- [ ] Gerenciamento de releases.

## Critérios de conclusão

Cada funcionalidade deverá atender aos seguintes critérios antes de ser considerada concluída:

- Implementação funcional.
- Validação das regras de negócio.
- Tratamento adequado de erros.
- Testes realizados.
- Documentação atualizada.
- Revisão de segurança proporcional à funcionalidade.
- Integração ao fluxo de desenvolvimento.

## Manutenção

O roadmap deverá ser atualizado conforme o andamento do projeto.

Novos módulos ou alterações significativas de escopo deverão ser avaliados antes de sua inclusão.