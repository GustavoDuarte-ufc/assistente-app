# Arquitetura do sistema

## 1. Visão geral

O Agenda App é um sistema mobile de gestão colaborativa de cuidados de pessoas idosas.

A arquitetura é organizada em um monorepo, separando o aplicativo mobile da API backend e adotando armazenamento local para funcionalidades que precisam operar sem conexão com a internet.

## 2. Arquitetura geral

```mermaid
flowchart TD
    A[Cuidador] --> B[React Native + Expo]
    B --> C[SQLite]
    B --> D[Secure Store]
    B --> E[Notificações locais]
    B -->|HTTP REST + JWT| F[Node.js + Express]
    F --> G[MongoDB Atlas]
```

## 3. Tecnologias

| Camada | Tecnologia |
|---|---|
| Aplicativo mobile | React Native e Expo |
| Linguagem | JavaScript |
| Navegação | React Navigation |
| Backend | Node.js e Express |
| Comunicação | API REST |
| Banco de dados remoto | MongoDB Atlas |
| Banco de dados local | SQLite |
| ODM | Mongoose |
| Autenticação | JWT |
| Hash de senhas | bcryptjs |
| Armazenamento da sessão | Expo Secure Store |
| Notificações | Expo Notifications |
| Conectividade | Expo Network |
| Testes mobile | Jest e React Native Testing Library |

## 4. Arquitetura do backend

O backend utiliza uma arquitetura em camadas, separando responsabilidades relacionadas ao recebimento de requisições, autenticação, regras de negócio e persistência de dados.

### Estrutura

```text
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── server.js
├── .env.example
├── package.json
└── package-lock.json
```

### Responsabilidades

| Camada | Responsabilidade |
|---|---|
| Config | Configurações e conexão com o banco de dados |
| Routes | Definição dos endpoints |
| Middlewares | Autenticação e processamento intermediário |
| Controllers | Processamento das requisições e regras de negócio |
| Models | Estrutura e validação dos documentos do MongoDB |
| Server | Inicialização e configuração da aplicação |

### Fluxo de uma requisição autenticada

```mermaid
flowchart TD
    A[Cliente mobile] --> B[Routes]
    B --> C[Middleware de autenticação]
    C --> D[Controller]
    D --> E[Model]
    E --> F[(MongoDB)]
    F --> E
    E --> D
    D --> G[Resposta HTTP]
```

## 5. Arquitetura mobile

O aplicativo mobile utiliza uma arquitetura modular, separando interface, estado global, serviços, validações e acesso ao banco de dados local.

### Estrutura

```text
mobile/
├── assets/
├── src/
│   ├── components/
│   ├── contexts/
│   ├── database/
│   ├── navigation/
│   ├── repositories/
│   ├── screens/
│   ├── services/
│   └── validators/
├── __tests__/
├── App.js
├── app.json
└── package.json
```

### Responsabilidades

| Camada | Responsabilidade |
|---|---|
| Components | Componentes reutilizáveis da interface |
| Contexts | Gerenciamento de estados compartilhados |
| Database | Inicialização e migrações do SQLite |
| Navigation | Gerenciamento das rotas e telas |
| Repositories | Operações de persistência local |
| Screens | Interfaces e interação com o usuário |
| Services | Regras de negócio e integração com serviços |
| Validators | Validação dos dados |
| Tests | Testes automatizados |

### Fluxo de armazenamento local

```mermaid
flowchart TD
    A[Screen] --> B[Service]
    B --> C[Validator]
    B --> D[Repository]
    D --> E[(SQLite)]
    B --> F[Notification Service]
    F --> G[Notificação local]
```

## 6. Modelagem de dados

### MongoDB

Coleções implementadas:

- users
- idosos

Coleção planejada:

- convites

### Relacionamento entre usuários e idosos

```mermaid
erDiagram
    IDOSO o|--o{ USER : vinculo
    IDOSO {
        ObjectId _id
        String nome
        Date dataNascimento
        String observacoes
        ObjectId criadoPor
    }
    USER {
        ObjectId _id
        String nome
        String email
        String senha
        ObjectId idosoId
        String papel
    }
```

Um usuário pode estar vinculado a zero ou uma pessoa idosa. Uma pessoa idosa pode possuir múltiplos cuidadores, respeitando as regras de negócio do sistema.

A vinculação de múltiplos cuidadores ainda está em desenvolvimento.

### SQLite

O banco de dados local armazena os agendamentos individuais de medicamentos.

A tabela medicamentos possui os seguintes campos:

| Campo | Tipo |
|---|---|
| id | INTEGER |
| usuario_id | TEXT |
| nome | TEXT |
| dosagem | TEXT |
| horario | TEXT |
| observacoes | TEXT |
| criado_em | TEXT |
| notificacao_id | TEXT |

A agenda compartilhada entre cuidadores ainda não foi implementada.

## 7. Endpoints implementados

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | /api/health | Verificar disponibilidade da API |
| POST | /api/auth/register | Cadastrar usuário |
| POST | /api/auth/login | Autenticar usuário |
| POST | /api/idosos | Cadastrar idoso e vincular cuidador principal |
| GET | /api/idosos/meu | Consultar o idoso vinculado |

Os endpoints relacionados ao idoso exigem autenticação.

## 8. Autenticação

A autenticação utiliza JSON Web Token.

O fluxo consiste em:

1. Envio das credenciais para a API.
2. Validação das credenciais.
3. Geração do token JWT.
4. Armazenamento local da sessão utilizando Secure Store.
5. Envio do token nas requisições protegidas.
6. Validação do token e identificação do usuário pelo backend.

A sessão local pode permanecer disponível sem conexão com a internet. Entretanto, as operações remotas exigem um token válido.

A renovação automática de tokens ainda não foi implementada.

## 9. Estratégia offline-first

As funcionalidades locais de medicamentos utilizam SQLite e notificações agendadas no dispositivo.

### Funcionalidades disponíveis offline

- Consulta de medicamentos armazenados localmente.
- Cadastro de medicamentos.
- Edição de medicamentos.
- Exclusão de medicamentos.
- Lembretes locais previamente configurados.
- Recuperação da sessão armazenada no dispositivo.

### Funcionalidades dependentes de internet

- Cadastro de usuários.
- Autenticação inicial.
- Cadastro remoto da pessoa idosa.
- Consulta dos dados remotos da pessoa idosa.

### Funcionalidades planejadas

- Sincronização de dados entre cuidadores.
- Armazenamento local de operações pendentes.
- Identificação de conflitos de sincronização.
- Atualização dos dados compartilhados.
- Indicação de informações desatualizadas.

A sincronização deverá considerar situações em que múltiplos cuidadores realizam operações simultaneamente ou permanecem desconectados.

## 10. Segurança e privacidade

Medidas implementadas:

- Hash de senhas com bcryptjs.
- Autenticação utilizando JWT.
- Armazenamento da sessão com Secure Store.
- Validação dos dados recebidos.
- Consultas parametrizadas no SQLite.
- Separação dos medicamentos locais por usuário.
- Utilização de variáveis de ambiente.

Medidas planejadas:

- Renovação segura de tokens.
- Controle completo de permissões.
- Auditoria de operações.
- Comunicação HTTPS em produção.
- Proteção adicional dos dados locais.
- Revogação de acessos.
- Adequação aos requisitos aplicáveis da LGPD.

## 11. Testes

O projeto utiliza Jest e React Native Testing Library para testes automatizados do mobile.

Os testes abrangem componentes, telas, serviços, repositórios, validações, autenticação e navegação.

A última execução relatada durante o desenvolvimento individual registrou 18 suítes e 205 testes aprovados.

Os testes da estrutura colaborativa ainda estão em andamento.

## 12. Limitações atuais

- A agenda de medicamentos ainda é individual.
- O sistema de convites ainda não foi implementado.
- Não existe sincronização compartilhada.
- A renovação automática de tokens está pendente.
- O banco SQLite ainda não possui criptografia adicional implementada.
- A entrega de notificações depende das configurações e restrições do sistema operacional.
- A distribuição do aplicativo em produção ainda não foi realizada.

## 13. Evolução arquitetural

A arquitetura será expandida progressivamente conforme a implementação dos módulos de medicamentos compartilhados, relatórios, contatos e endereços, histórico e orientações.

A integração de inteligência artificial será destinada à organização de relatórios, com revisão obrigatória do cuidador antes do armazenamento.

Este documento deverá ser atualizado sempre que houver mudanças relevantes na arquitetura.

## Gerenciamento da equipe de cuidado

O gerenciamento da equipe permite consultar os membros vinculados ao mesmo ambiente de cuidado e realizar a remoção de cuidadores por usuários com permissão administrativa.

### Estrutura mobile

```text
mobile/
├── src/
│   ├── screens/
│   │   └── CareTeamScreen.js
│   ├── components/
│   │   ├── CareMemberCard.js
│   │   └── CareTeamSummary.js
│   ├── services/
│   │   └── cuidadorService.js
│   └── utils/
│       └── equipeValidator.js
└── __tests__/
    ├── screens/
    │   └── CareTeamScreen.test.js
    ├── components/
    │   ├── CareMemberCard.test.js
    │   └── CareTeamSummary.test.js
    ├── services/
    │   └── cuidadorService.test.js
    └── utils/
        └── equipeValidator.test.js
```

### Responsabilidades

| Componente | Responsabilidade |
|---|---|
| CareTeamScreen | Orquestração da interface, consultas, remoções e estados de carregamento. |
| CareMemberCard | Apresentação individual dos membros da equipe. |
| CareTeamSummary | Apresentação dos indicadores da equipe. |
| cuidadorService | Comunicação com a API REST. |
| equipeValidator | Validação estrutural, identidade e consistência das permissões. |
| AuthContext | Disponibilização da sessão autenticada. |
| CareContext | Disponibilização do ambiente de cuidado e das permissões locais. |

### Endpoints utilizados

| Método | Endpoint | Autorização |
|---|---|---|
| GET | /api/cuidadores | Administrador e cuidador vinculados |
| DELETE | /api/cuidadores/:id | Administrador |

### Controle de concorrência e ciclo de vida

A tela utiliza referências persistentes com `useRef` para controlar consultas, confirmações e operações de remoção.

O gerenciamento de foco é realizado com `useFocusEffect`, permitindo invalidar operações pertencentes a ciclos anteriores da tela.

As confirmações de remoção são vinculadas ao ciclo de vida e à consulta que originou a apresentação da equipe.

Quando uma remoção iniciada em um ciclo anterior termina com a tela novamente focada, uma nova consulta é realizada utilizando a função de consulta do ciclo atual.

Os controles permanecem bloqueados durante a remoção e a atualização correspondente.

### Segurança

- A autenticação utiliza JWT.
- A autorização definitiva é responsabilidade do backend.
- As respostas da API são validadas antes de serem disponibilizadas à interface.
- Inconsistências de identidade, estrutura ou permissões impedem a apresentação da equipe.
- Respostas antigas não devem sobrescrever consultas mais recentes.
- A remoção não utiliza atualização otimista da lista.

### Conectividade

A consulta e a remoção de membros exigem conexão com a internet.

Em caso de indisponibilidade de rede, a interface informa a falha e permite uma nova tentativa quando a conexão for restabelecida.

### Limitações conhecidas

- O gerenciamento da equipe não possui persistência offline própria.
- A proteção contra operações concorrentes está limitada à instância da tela.
- A revogação de permissões em tempo real não está implementada.
- Os testes automatizados da interface utilizam serviços e navegação simulados.
- A cobertura automatizada de autorização do backend permanece como atividade futura.

## Integridade e concorrência dos convites

A coleção `convites` utiliza os seguintes índices:

| Índice | Responsabilidade |
|---|---|
| `_id_` | Identificação única dos documentos |
| `tokenHash_1` | Unicidade dos hashes |
| `idosoId_1_email_1_status_1` | Otimização das consultas |
| `unique_convite_pendente` | Prevenção de convites pendentes duplicados |

O índice `unique_convite_pendente` é composto pelos campos `idosoId` e `email`, com unicidade aplicada exclusivamente aos documentos cujo status é `pendente`.

A prevenção de duplicidades ocorre em duas camadas:

1. Validação de negócio no controller.
2. Restrição de unicidade no MongoDB.

Conflitos de unicidade relacionados ao índice composto são tratados com HTTP 409.

O índice não realiza expiração automática. Convites pendentes vencidos são atualizados durante as operações previstas pelas regras de negócio.

A aceitação de convites e a remoção de cuidadores utilizam transações do MongoDB para preservar a consistência dos registros.

### Scripts de validação

- `backend/scripts/testarConcorrenciaConvites.js`
- `backend/scripts/testarDestinatariosDiferentes.js`
- `backend/scripts/testarIsolamentoConvites.js`

Os scripts executam requisições reais contra a API e devem ser utilizados exclusivamente com contas e ambientes de teste. Os registros criados não são removidos automaticamente.