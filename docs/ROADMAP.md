# Roadmap do projeto

## Objetivo

Orientar a evolução do Agenda App por meio de entregas incrementais, priorizando funcionalidades essenciais, qualidade de software, segurança, confiabilidade e experiência do usuário.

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

**\*\*Status:\*\*** Em desenvolvimento.

### 3.1 — Modelagem e regras de negócio

- [x] Definição das regras de negócio iniciais.
- [x] Criação do modelo da pessoa idosa.
- [x] Atualização do modelo de usuário.
- [x] Definição dos papéis de administrador e cuidador.
- [x] Definição das regras de vinculação ao ambiente de cuidado.
- [x] Definição das permissões de gerenciamento da equipe.
- [x] Definição das regras de criação, aceitação e cancelamento de convites.

### 3.2 — Backend

#### Ambiente de cuidado

- [x] Implementação do middleware de autenticação.
- [x] Endpoint de cadastro da pessoa idosa.
- [x] Endpoint de consulta da pessoa idosa.
- [x] Vinculação inicial do cuidador principal.
- [x] Controle de múltiplos cadastros.
- [x] Controle de acesso ao ambiente de cuidado.

#### Sistema de convites

- [x] Modelagem dos convites.
- [x] Endpoint de criação de convites.
- [x] Geração segura de códigos de convite.
- [x] Armazenamento protegido dos códigos.
- [x] Controle de expiração dos convites.
- [x] Endpoint de aceitação de convites.
- [x] Vinculação de novos cuidadores.
- [x] Endpoint de consulta de convites.
- [x] Endpoint de cancelamento de convites.
- [x] Controle de permissões administrativas.
- [x] Utilização de transações nas operações críticas.
- [x] Identificação do ambiente e resumo por status na listagem.
- [x] Estado persistente `expirado` e expiração sob demanda.
- [x] Prevenção de duplicidades por ambiente e destinatário.
- [x] Índice único parcial `unique_convite_pendente`.
- [x] Tratamento de conflitos de unicidade com HTTP 409.
- [x] Tratamento de convites vencidos com HTTP 410 nas operações aplicáveis.
- [x] Testes de concorrência na criação e isolamento entre ambientes (TC01 a TC06).
- [x] Validação essencial do backend.
- [ ] Confirmação quantitativa da auditoria TC07 (critérios complementares confirmados).
- [ ] Finalização da documentação e versionamento do backend de convites.

#### Gerenciamento da equipe

- [x] Endpoint de consulta dos membros.
- [x] Resumo quantitativo da equipe.
- [x] Identificação dos papéis dos membros.
- [x] Identificação do usuário autenticado na equipe.
- [x] Endpoint de remoção de cuidadores.
- [x] Proteção contra remoção do administrador.
- [x] Desvinculação do cuidador sem exclusão da conta.
- [x] Tratamento transacional de convites válidos e vencidos durante a remoção.
- [x] Validação essencial da remoção após a alteração.
- [x] Controle de acesso por ambiente de cuidado.
- [x] Validação manual dos endpoints.
- [ ] Ampliação da cobertura automatizada do backend.

### 3.3 — Mobile

#### Criação do ambiente de cuidado

- [x] Interface de criação do ambiente.
- [x] Interface de cadastro da pessoa idosa.
- [x] Integração com o backend.
- [x] Vinculação do administrador.
- [x] Tratamento de erros e estados de carregamento.

#### Participação em um ambiente

- [x] Interface de participação em um ambiente.
- [x] Entrada e validação do código de convite.
- [x] Integração com o endpoint de aceitação.
- [x] Atualização do ambiente após aceitação.
- [x] Tratamento de erros.

#### Contexto de cuidado

- [x] Implementação do CareContext.
- [x] Identificação do ambiente de cuidado.
- [x] Identificação do papel do usuário.
- [x] Disponibilização das permissões.
- [x] Persistência local das informações do ambiente.
- [x] Recuperação das informações em modo offline.
- [x] Tratamento de falhas de conexão.
- [x] Tratamento de sessões expiradas.
- [x] Revalidação do ambiente sob demanda.

#### Navegação

- [x] Integração da navegação com o CareContext.
- [x] Separação das rotas públicas e autenticadas.
- [x] Direcionamento de usuários sem vínculo.
- [x] Direcionamento de usuários vinculados.
- [x] Interface de recuperação de conexão.
- [x] Apresentação das informações do ambiente na Home.
- [x] Testes automatizados de navegação.

#### Gerenciamento da equipe de cuidado

- [x] Implementação do cuidadorService.
- [x] Implementação da CareTeamScreen.
- [x] Implementação do CareMemberCard.
- [x] Implementação do CareTeamSummary.
- [x] Consulta dos membros da equipe.
- [x] Apresentação do resumo da equipe.
- [x] Identificação de administradores e cuidadores.
- [x] Controle de permissões na interface.
- [x] Remoção de cuidadores mediante confirmação.
- [x] Atualização da equipe após remoção.
- [x] Tratamento de ausência de conexão.
- [x] Tratamento de erros HTTP.
- [x] Implementação do equipeValidator.
- [x] Validação estrutural das respostas GET e DELETE.
- [x] Validação de identidade e ambiente de cuidado.
- [x] Validação de consistência das permissões.
- [x] Proteção contra operações duplicadas.
- [x] Invalidação de confirmações antigas.
- [x] Controle de concorrência na instância da tela.
- [x] Proteção contra respostas assíncronas antigas.
- [x] Tratamento de mudanças de permissões.
- [x] Tratamento de perda e recuperação de foco.
- [x] Sincronização após remoções pendentes.
- [x] Testes unitários.
- [x] Testes automatizados de integração da interface.
- [x] Análise de cobertura.
- [x] Testes manuais no Android.
- [x] Revisão final da documentação.
- [x] Integração da funcionalidade à branch develop.

#### Gerenciamento de convites de cuidadores

**Implementação mobile validada: 602 testes automatizados e 15 testes manuais de aceitação/cancelamento reportados. Revisão final de integração pendente.**

- [x] Ampliação do serviço de convites (aceitação já implementada).
- [x] Implementação da tela de gerenciamento de convites.
- [x] Apresentação do resumo dos convites.
- [x] Consulta dos convites existentes.
- [x] Identificação dos estados dos convites.
- [x] Interface de criação de convites.
- [x] Apresentação do código gerado pelo backend.
- [x] Compartilhamento do código de convite.
- [x] Cancelamento de convites pendentes.
- [x] Controle de permissões administrativas.
- [x] Tratamento de expiração.
- [x] Tratamento de erros e ausência de conexão.
- [ ] Validação integral das respostas da API (criação e cancelamento validados estruturalmente).
- [x] Controle de concorrência.
- [x] Testes automatizados.
- [x] Testes manuais.
- [ ] Documentação e versionamento final (merge pendente).

### 3.4 — Persistência e funcionamento offline

- [x] Persistência local da sessão.
- [x] Persistência local das informações do ambiente de cuidado.
- [x] Recuperação do ambiente em modo offline.
- [x] Separação das informações armazenadas por usuário.
- [ ] Revisão da consistência das informações locais.
- [ ] Revisão do comportamento após perda de vínculo.
- [ ] Revisão do comportamento após alterações de permissões.
- [ ] Revisão da revalidação do ambiente ao recuperar conexão.
- [ ] Revisão de segurança das informações armazenadas.
- [ ] Testes complementares de funcionamento offline.

### 3.5 — Segurança e testes finais de integração

- [x] Teste de cadastro da pessoa idosa.
- [x] Teste de consulta da pessoa idosa.
- [x] Teste de bloqueio de múltiplos cadastros.
- [x] Testes de autenticação e navegação mobile.
- [x] Testes do contexto de cuidado.
- [x] Testes de consulta e remoção de membros.
- [x] Testes de permissões na interface de gerenciamento da equipe.
- [x] Testes de consistência das respostas da API.
- [x] Testes de concorrência e ciclo de vida da tela.
- [ ] Validação automatizada de acesso sem autenticação no backend.
- [ ] Validação automatizada de acesso com token inválido no backend.
- [x] Validação de isolamento de convites entre ambientes por scripts de integração.
- [ ] Validação automatizada complementar de isolamento entre ambientes no backend.
- [ ] Teste específico do tratamento do erro E11000.
- [ ] Testes de aceitação concorrente de convites entre ambientes.
- [ ] Testes automatizados de expiração durante a remoção de cuidadores.
- [ ] Testes de reversão de transações.
- [ ] Revisão final das permissões colaborativas.
- [ ] Revisão da consistência entre backend e mobile.
- [ ] Testes finais com múltiplos cuidadores.
- [ ] Testes finais do fluxo de convites.
- [ ] Testes completos de integração do ambiente colaborativo.
- [ ] Revisão final da documentação.
- [ ] Aprovação da etapa colaborativa.

### 3.6 — Indicadores de qualidade

Última validação registrada: 27/11/2026.

Os resultados do backend foram confirmados pelo responsável pelo projeto e são contabilizados separadamente dos testes automatizados mobile.

| Indicador | Resultado |
|---|---:|
| Suítes automatizadas mobile | 23 |
| Testes automatizados aprovados | 470 |
| Testes da CareTeamScreen | 84 |
| Testes unitários do equipeValidator | 134 |
| Testes manuais finais da equipe | 25 |
| Cenários de concorrência e isolamento aprovados | 6 (TC01 a TC06) |
| Requisições POST de criação nos cenários TC01 a TC06 | 37 |
| Convites criados nesses cenários | 8 |
| Duplicidades bloqueadas | 29 |
| Cancelamentos indevidos entre ambientes bloqueados | 2 |
| Critérios complementares da auditoria TC07 | 6/6 |
| Auditoria quantitativa TC07 | Pendente de confirmação |
| Validação essencial do backend após revisão | Aprovada |

#### Cobertura dos arquivos de gerenciamento da equipe

| Métrica | Meta | Resultado |
|---|---:|---:|
| Statements | 90% | 93,30% |
| Branches | 85% | 93,53% |
| Functions | 90% | 97,22% |
| Lines | 90% | 93,69% |

Todos os indicadores de cobertura selecionados atingiram as metas estabelecidas.

Os percentuais correspondem aos arquivos selecionados do gerenciamento da equipe, não à cobertura integral do aplicativo.

### 3.7 — Resumo do progresso mobile

| Funcionalidade | Status |
|---|---|
| Criação do ambiente de cuidado | Concluída |
| Cadastro da pessoa idosa | Concluída |
| Aceitação de convites | Concluída |
| Contexto de cuidado | Concluída |
| Navegação definitiva | Concluída |
| Gerenciamento da equipe | Concluído e integrado à develop |
| Gerenciamento de convites | Implementado; integração final pendente |
| Revisão da persistência e funcionamento offline | Planejada |
| Testes finais de integração | Planejada |

## Etapa 04 — Interface principal e identidade visual

- [x] Definição conceitual da identidade visual.
- [x] Definição conceitual do dashboard principal.
- [ ] Implementar a identidade visual definitiva.
- [ ] Implementar o dashboard principal.
- [ ] Exibir informações da pessoa idosa no dashboard.
- [ ] Exibir informações da equipe no dashboard.
- [ ] Exibir os próximos lembretes.
- [ ] Implementar a navegação entre os cinco módulos.
- [ ] Padronizar componentes visuais.
- [ ] Validar usabilidade e acessibilidade.

## Etapa 05 — Agenda compartilhada de medicamentos

- [ ] Modelagem dos medicamentos no backend.
- [ ] Vinculação dos medicamentos ao ambiente de cuidado.
- [ ] Endpoints de gerenciamento.
- [ ] Controle de permissões.
- [ ] Integração com armazenamento local.
- [ ] Sincronização de dados.
- [ ] Tratamento de conflitos.
- [ ] Revisão dos registros individuais existentes.
- [ ] Atualização dos lembretes.
- [ ] Testes com múltiplos cuidadores.
- [ ] Testes de funcionamento offline.
- [ ] Documentação e versionamento.

## Etapa 06 — Contatos e endereços importantes

- [ ] Definição dos requisitos.
- [ ] Modelagem dos dados.
- [ ] Implementação do backend.
- [ ] Implementação das interfaces.
- [ ] Controle de acesso.
- [ ] Integração com o ambiente de cuidado.
- [ ] Testes.
- [ ] Documentação e versionamento.

## Etapa 07 — Relatórios de cuidados

- [ ] Definição da estrutura dos relatórios.
- [ ] Cadastro manual de relatórios.
- [ ] Armazenamento dos registros.
- [ ] Consulta de relatórios.
- [ ] Identificação do cuidador responsável pelo registro.
- [ ] Integração com o ambiente de cuidado.
- [ ] Controle de acesso.
- [ ] Testes.
- [ ] Documentação e versionamento.

## Etapa 08 — Histórico de cuidados

- [ ] Definição dos registros históricos.
- [ ] Modelagem dos dados.
- [ ] Implementação dos endpoints.
- [ ] Interface de consulta.
- [ ] Identificação dos responsáveis pelos registros.
- [ ] Controle de acesso.
- [ ] Testes.
- [ ] Documentação e versionamento.

## Etapa 09 — Painel de orientações

- [ ] Organização dos conteúdos educativos.
- [ ] Definição das categorias.
- [ ] Seleção e revisão dos materiais.
- [ ] Implementação da interface.
- [ ] Integração de vídeos e explicações.
- [ ] Testes.
- [ ] Documentação e versionamento.

## Etapa 10 — Integração de inteligência artificial

- [ ] Definição da arquitetura do assistente.
- [ ] Registro de áudio pelo cuidador.
- [ ] Processamento e transcrição de áudio.
- [ ] Organização das informações.
- [ ] Geração de relatórios preliminares.
- [ ] Interface de revisão pelo cuidador.
- [ ] Confirmação antes do armazenamento.
- [ ] Integração com o módulo de relatórios.
- [ ] Validação de segurança e privacidade.
- [ ] Definição dos limites de atuação do assistente.
- [ ] Testes de qualidade das respostas.
- [ ] Documentação e versionamento.

## Etapa 11 — Validação, segurança e hospedagem

- [ ] Revisão da arquitetura.
- [ ] Revisão da segurança.
- [ ] Renovação segura de tokens.
- [ ] Revisão da proteção de dados locais.
- [ ] Revisão das dependências.
- [ ] Revisão do gerenciamento de sessões.
- [ ] Revisão da revogação de permissões.
- [ ] Testes unitários complementares.
- [ ] Testes de integração.
- [ ] Testes em dispositivos físicos.
- [ ] Testes de funcionamento offline.
- [ ] Validação de permissões.
- [ ] Testes de desempenho.
- [ ] Revisão de acessibilidade.
- [ ] Configuração da hospedagem.
- [ ] Configuração de HTTPS.
- [ ] Revisão dos requisitos aplicáveis da LGPD.

## Etapa 12 — Geração e distribuição do aplicativo

- [ ] Configuração do build Android.
- [ ] Geração do APK.
- [ ] Testes do aplicativo independente do Expo Go.
- [ ] Validação de notificações no aplicativo instalado.
- [ ] Validação da inicialização offline.
- [ ] Correções finais.
- [ ] Preparação da documentação da versão.
- [ ] Publicação da primeira versão estável.

## Frente transversal — Engenharia de software

Esta frente acompanha todas as etapas do desenvolvimento.

### Versionamento

- [x] Diagnóstico do versionamento anterior.
- [x] Preservação dos históricos Git antigos.
- [x] Organização em monorepo.
- [x] Inicialização do novo repositório.
- [x] Configuração do gitignore.
- [x] Primeiro commit.
- [x] Publicação no GitHub.
- [x] Organização das branches.
- [x] Utilização de branches de funcionalidades.
- [x] Utilização de Conventional Commits.
- [x] Utilização de Pull Requests.
- [x] Integração incremental à branch develop.
- [ ] Proteção das branches, conforme disponibilidade.
- [ ] Versionamento semântico das releases.
- [ ] Gerenciamento de releases.

### Documentação

- [x] Preparação do README.
- [x] Preparação do CHANGELOG.
- [x] Preparação do CONTRIBUTING.
- [x] Preparação da documentação de arquitetura.
- [x] Preparação da documentação de regras de negócio.
- [x] Preparação do roadmap.
- [ ] Revisão final da documentação técnica.

### Gestão do desenvolvimento

- [ ] Templates de Issues.
- [ ] Template de Pull Request.
- [ ] GitHub Projects.
- [ ] Integração contínua com GitHub Actions.

### Qualidade de software

- [x] Configuração do ambiente de testes mobile.
- [x] Implementação de testes unitários mobile.
- [x] Implementação de testes de componentes.
- [x] Implementação de testes de serviços.
- [x] Implementação de testes de navegação.
- [x] Implementação de testes de integração da interface.
- [x] Geração de relatórios de cobertura.
- [x] Definição de metas de cobertura.
- [x] Utilização de testes de regressão.
- [x] Validação manual incremental.
- [ ] Ampliação dos testes automatizados do backend.
- [ ] Automatização da execução dos testes no GitHub.
- [ ] Testes completos de ponta a ponta.
- [ ] Revisão final de qualidade.

## Critérios de conclusão

Cada funcionalidade deverá atender aos seguintes critérios antes de ser considerada concluída:

- Implementação funcional.

- Validação das regras de negócio.

- Tratamento adequado de erros.

- Controle de acesso proporcional à funcionalidade.

- Testes automatizados aplicáveis.

- Testes manuais aplicáveis.

- Ausência de regressões conhecidas nos fluxos validados.

- Documentação atualizada.

- Revisão de segurança proporcional à funcionalidade.

- Registro das limitações conhecidas.

- Commit seguindo o padrão estabelecido.

- Pull Request revisado.

- Integração ao fluxo de desenvolvimento.

### Metas de cobertura

Para funcionalidades mobile críticas, serão utilizadas as seguintes metas de referência:

| Métrica | Meta |
|---|---:|
| Statements | 90% |
| Branches | 85% |
| Functions | 90% |
| Lines | 90% |

As metas deverão ser avaliadas considerando a criticidade dos arquivos e dos comportamentos testados.

A cobertura de código não substitui a validação das regras de negócio, a revisão de segurança ou os testes manuais.

## Manutenção

O roadmap deverá ser atualizado conforme o andamento do projeto.

Novos módulos ou alterações significativas de escopo deverão ser avaliados antes de sua inclusão.

As funcionalidades deverão ser desenvolvidas incrementalmente, priorizando estabilidade, segurança e manutenção do código.

As limitações técnicas identificadas durante o desenvolvimento deverão ser registradas e acompanhadas até sua resolução.

A geração e distribuição do aplicativo deverão ocorrer após a conclusão e validação das funcionalidades previstas para a primeira versão estável.
