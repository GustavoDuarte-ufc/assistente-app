# Changelog

Todas as alterações relevantes do projeto serão documentadas neste arquivo.

O formato é baseado no Keep a Changelog e o projeto adotará o versionamento semântico.

## [Unreleased] — preparação do MVP

- Atualização documental e guia de hospedagem.
- Ajustes de teclado nos formulários de contatos e relatórios; merge em develop confirmado pelo responsável.
- Revisão final de testes adiada; nenhuma nova execução registrada.

## Histórico de entregas anteriores (sem tag confirmada)

### Added

- Gerenciamento mobile de convites: criação, cópia, compartilhamento, aceitação e cancelamento.
- Suíte de integração de convites em banco descartável, aguardando execução.
- Respostas de convites com Cache-Control: no-store.
- Inicialização dos índices de usuários e convites antes de aceitar requisições.

- Estrutura inicial do aplicativo mobile com React Native e Expo.
- API backend utilizando Node.js e Express.
- Integração com MongoDB Atlas.
- Cadastro e autenticação de usuários.
- Autenticação utilizando JWT.
- Persistência local da sessão.
- Banco de dados local utilizando SQLite.
- Cadastro, consulta, edição e exclusão de medicamentos.
- Agendamento de notificações locais.
- Suporte offline para a agenda individual.
- Testes automatizados do aplicativo mobile.
- Modelo de cadastro da pessoa idosa.
- Middleware de autenticação.
- Endpoints de cadastro e consulta da pessoa idosa.
- Vinculação inicial entre cuidador principal e pessoa idosa.
- Validação de vínculo único por cuidador.
- Tela de gerenciamento da equipe de cuidado (CareTeamScreen).
- Componentes reutilizáveis CareMemberCard e CareTeamSummary.
- Consulta dos membros vinculados ao ambiente de cuidado.
- Apresentação do resumo de administradores e cuidadores.
- Remoção de cuidadores mediante confirmação administrativa.
- Serviço de comunicação com os endpoints de gerenciamento de cuidadores.
- Validação estrutural das respostas GET e DELETE.
- Validação de consistência entre permissões locais e permissões retornadas pelo servidor.
- Testes automatizados de gerenciamento da equipe, permissões, concorrência e ciclo de vida.
Índice único parcial unique_convite_pendente na coleção convites.
- Estado persistente expirado no model de convites.
- Identificação do ambiente de cuidado na resposta da listagem de convites.
- Scripts de validação de concorrência, duplicidade e isolamento entre ambientes.
- Design System com tokens de tipografia, espaçamento e arredondamento.
- Dashboard com os cinco módulos do aplicativo.
- Componentes visuais reutilizáveis.
- Identificação dos módulos ainda indisponíveis.

### Changed

- Organização do projeto em uma estrutura monorepo.
- Separação das responsabilidades em controllers, services, repositories e validators.
- Padronização da estratégia de branches.
- Reorganização do versionamento Git.
- Atualização automática de convites vencidos durante a criação de novos convites.
- Diferenciação entre convites expirados e cancelados durante a remoção de cuidadores.
- Validação da existência de convites pendentes - válidos antes de novas criações.
- Padronização visual das telas existentes.
- Consistência da navegação.
- Responsividade dos formulários.
- Adaptação das telas de login e cadastro ao teclado virtual.

### Fixed

- Proteção contra reutilização de confirmações de remoção.
- Bloqueio de operações simultâneas de remoção.
- Tratamento de respostas assíncronas pertencentes a ciclos anteriores.
- Correção do bloqueio indevido dos controles após perda de foco.
- Sincronização da equipe após conclusão de remoções pendentes.
- Tratamento de inconsistências entre a resposta de remoção e a consulta posterior da equipe.
- Prevenção de duplicidades decorrentes de requisições concorrentes.
- Tratamento de conflitos de unicidade do MongoDB com resposta HTTP 409.
- Tratamento de convites expirados com resposta HTTP 410 nas operações aplicáveis.

### Security

- Armazenamento seguro da sessão utilizando Expo Secure Store.
- Hash de senhas utilizando bcryptjs.
- Proteção de endpoints utilizando JWT.
- Exclusão de arquivos sensíveis do versionamento.

### Known Issues

- Testes de integração da estrutura colaborativa ainda pendentes.
- Sincronização compartilhada entre cuidadores ainda não implementada.
- Renovação automática de tokens ainda não implementada.
- Distribuição do aplicativo em produção ainda não realizada.

### Tests

- 32 suítes de testes automatizados aprovadas.
- 603 testes automatizados aprovados.
- 31 verificações manuais aprovadas na rodada final de cada entrega.
- Validação manual com TalkBack no Android.
- Validação da ampliação de fontes.
- Funcionamento offline preservado.
- Regras de negócio e backend preservados.

### Tested

- 37 requisições POST de criação de convites nos cenários TC01 a TC06.

- 8 criações bem-sucedidas.

- 29 tentativas de duplicidade bloqueadas.

- 2 tentativas de cancelamento entre ambientes diferentes bloqueadas.

- Testes essenciais de remoção de cuidadores, permissões e preservação do histórico aprovados.

### Pending

- Confirmação quantitativa da auditoria TC07.

- Teste específico do tratamento do erro E11000.

- Testes de aceitação concorrente entre ambientes.

- Testes automatizados de expiração durante a remoção de cuidadores.

- Testes de reversão de transações.
