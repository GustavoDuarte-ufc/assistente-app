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