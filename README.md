# Agenda App — Gestão Colaborativa de Cuidados

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![React Native](https://img.shields.io/badge/React%20Native-Mobile-blue)
![Expo](https://img.shields.io/badge/Expo-Framework-black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green)
![SQLite](https://img.shields.io/badge/SQLite-Offline-blue)

## Sobre o projeto

O Agenda App é um aplicativo mobile desenvolvido para auxiliar cuidadores na organização e no acompanhamento dos cuidados de pessoas idosas.

A proposta é centralizar informações importantes em um ambiente colaborativo, permitindo que diferentes cuidadores acompanhem uma mesma pessoa idosa.

O aplicativo adota uma abordagem offline-first para funcionalidades essenciais, possibilitando sua utilização mesmo sem conexão com a internet, dentro das funcionalidades locais implementadas.

## Funcionalidades

### Implementadas

- Cadastro de usuários.
- Autenticação utilizando JWT.
- Persistência local da sessão.
- Cadastro, consulta, edição e exclusão de medicamentos.
- Armazenamento local utilizando SQLite.
- Agendamento de lembretes locais.
- Utilização offline da agenda individual.
- Testes automatizados do aplicativo mobile.

### Em desenvolvimento

- Cadastro da pessoa idosa.
- Vinculação entre cuidador e pessoa idosa.
- Gerenciamento de permissões.
- Estrutura colaborativa de cuidados.

### Módulos planejados

| Módulo | Descrição |
|---|---|
| Medicamentos | Organização compartilhada dos medicamentos e horários. |
| Relatórios | Registro e acompanhamento das atividades de cuidado. |
| Contatos e endereços | Centralização de informações importantes. |
| Histórico | Consulta dos registros de cuidados. |
| Orientações | Conteúdos educativos destinados aos cuidadores. |

Está prevista a integração de inteligência artificial para auxiliar na organização de relatórios a partir de áudios registrados pelos cuidadores, com revisão humana antes do armazenamento.

## Tecnologias utilizadas

### Mobile

- React Native
- Expo
- JavaScript
- React Navigation
- Expo SQLite
- Expo Secure Store
- Expo Notifications
- Expo Network
- Jest
- React Native Testing Library

### Backend

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs
- dotenv

## Estrutura do projeto

```text
agenda-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── mobile/
│   ├── assets/
│   ├── src/
│   ├── __tests__/
│   ├── .env.example
│   ├── App.js
│   └── package.json
├── docs/
├── .github/
├── .gitignore
├── README.md
├── CONTRIBUTING.md
└── CHANGELOG.md
```

## Pré-requisitos

- Git
- Node.js
- npm
- Conta no MongoDB Atlas
- Dispositivo Android ou emulador compatível
- Expo Go para funcionalidades compatíveis durante o desenvolvimento

## Instalação

Clone o repositório:

```bash
git clone URL_DO_REPOSITORIO
cd agenda-app
```

### Backend

```bash
cd backend
npm ci
```

Crie um arquivo `.env` utilizando o arquivo `.env.example` como referência.

Configure as seguintes variáveis:

```env
PORT=3000
MONGO_URI=SUA_URI_MONGODB
JWT_SECRET=SUA_CHAVE_SECRETA
JWT_EXPIRES_IN=1h
```

Execute o servidor:

```bash
npm run dev
```

### Mobile

Em outro terminal, a partir da raiz do projeto:

```bash
cd mobile
npm ci
```

Crie um arquivo `.env` utilizando `.env.example` como referência.

```env
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000/api
```

Execute o aplicativo:

```bash
npx expo start
```

Para testes em um dispositivo físico, o computador e o dispositivo deverão conseguir se comunicar pela rede.

## Testes automatizados

```bash
cd mobile
npm run test:coverage -- --runInBand
```

A aplicação possui testes unitários e de componentes relacionados à autenticação, armazenamento, medicamentos, notificações e navegação.

## Estratégia de versionamento

O projeto utiliza uma estratégia simplificada de Git Flow.

- `main`: versões estáveis.
- `develop`: integração do desenvolvimento.
- `feature/*`: novas funcionalidades.
- `fix/*`: correções.
- `refactor/*`: melhorias estruturais.
- `docs/*`: documentação.
- `release/*`: preparação de versões.

Os commits seguem o padrão Conventional Commits.

## Documentação

- [Arquitetura do sistema](docs/ARCHITECTURE.md)
- [Regras de negócio](docs/BUSINESS_RULES.md)
- [Roadmap](docs/ROADMAP.md)
- [Guia de contribuição](CONTRIBUTING.md)
- [Histórico de alterações](CHANGELOG.md)

## Segurança e privacidade

O projeto não deve armazenar no repositório:

- Credenciais de bancos de dados.
- Chaves privadas.
- Tokens de autenticação.
- Arquivos de configuração com informações sensíveis.
- Dados pessoais ou informações reais de saúde dos usuários.

Os lembretes de medicamentos são recursos auxiliares e não substituem o acompanhamento profissional ou a supervisão dos cuidadores.

## Status do projeto

O projeto encontra-se em desenvolvimento ativo.

A estrutura colaborativa ainda possui testes de integração pendentes. A sincronização compartilhada e a distribuição em produção ainda não foram concluídas.