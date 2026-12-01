# Agenda App — Gestão Colaborativa de Cuidados

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![React Native](https://img.shields.io/badge/React%20Native-Mobile-blue)
![Expo](https://img.shields.io/badge/Expo-Framework-black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green)
![SQLite](https://img.shields.io/badge/SQLite-Offline-blue)
![Tests](https://img.shields.io/badge/tests-470%20passed-brightgreen)
![License](https://img.shields.io/badge/distribuição-não%20publicada-lightgrey)

## Sobre o projeto

O Agenda App é um aplicativo mobile desenvolvido para auxiliar cuidadores na organização, no acompanhamento e no compartilhamento de informações relacionadas aos cuidados de pessoas idosas.

A proposta é centralizar informações importantes em um ambiente colaborativo, permitindo que diferentes cuidadores acompanhem uma mesma pessoa idosa, contribuindo para a organização das atividades, a continuidade dos cuidados e a comunicação entre os responsáveis.

O aplicativo adota uma abordagem offline-first para funcionalidades essenciais, possibilitando sua utilização mesmo sem conexão com a internet, dentro das funcionalidades locais implementadas.

## Objetivos

- Centralizar informações relacionadas aos cuidados de pessoas idosas.
- Facilitar a organização das atividades dos cuidadores.
- Promover a colaboração entre os responsáveis pelo cuidado.
- Auxiliar no gerenciamento de medicamentos e horários.
- Facilitar o registro e a consulta de informações importantes.
- Disponibilizar funcionalidades essenciais mesmo sem conexão com a internet.
- Garantir segurança, privacidade e controle de acesso às informações.

## Funcionalidades

### Autenticação e gerenciamento de sessão

- Cadastro de usuários.
- Autenticação utilizando JWT.
- Armazenamento seguro da sessão utilizando Expo Secure Store.
- Recuperação da sessão armazenada.
- Verificação de conectividade.
- Encerramento da sessão.
- Controle de acesso às rotas autenticadas.
- Tratamento de sessões expiradas.

### Agenda individual de medicamentos

- Cadastro de medicamentos.
- Consulta de medicamentos.
- Edição de medicamentos.
- Exclusão de medicamentos.
- Validação dos horários cadastrados.
- Armazenamento local utilizando SQLite.
- Separação dos registros por usuário.
- Agendamento de notificações locais.
- Atualização e cancelamento de lembretes.
- Funcionamento offline.

A agenda de medicamentos atualmente implementada possui caráter individual. O compartilhamento e a sincronização dos registros entre cuidadores serão implementados em uma etapa posterior.

### Ambiente colaborativo de cuidados

- Criação de ambientes de cuidado.
- Cadastro da pessoa idosa.
- Vinculação do cuidador principal como administrador.
- Participação em um ambiente mediante código de convite.
- Identificação do ambiente de cuidado do usuário.
- Identificação dos papéis e permissões.
- Persistência local das informações do ambiente.
- Recuperação das informações armazenadas em modo offline.
- Navegação condicionada à existência de vínculo.
- Revalidação do ambiente de cuidado sob demanda.

### Gerenciamento da equipe

- Consulta dos membros vinculados ao ambiente de cuidado.
- Identificação de administradores e cuidadores.
- Apresentação do resumo quantitativo da equipe.
- Identificação do usuário autenticado na lista de membros.
- Remoção de cuidadores mediante autorização administrativa.
- Confirmação explícita antes da remoção.
- Atualização da equipe após operações de remoção.
- Validação estrutural das respostas da API.
- Validação de identidade e permissões.
- Proteção contra operações duplicadas.
- Invalidação de confirmações antigas.
- Controle de concorrência na instância da tela.
- Tratamento de perda e recuperação de foco.
- Tratamento de erros de conexão e autorização.

### Sistema de convites — Backend

- Criação de convites por administradores.
- Geração segura de códigos de convite.
- Armazenamento protegido dos códigos.
- Controle de expiração.
- Aceitação de convites.
- Vinculação de novos cuidadores.
- Consulta dos convites do ambiente.
- Cancelamento de convites pendentes.
- Controle de permissões administrativas.

A interface mobile de aceitação de convites está implementada. A interface administrativa de criação, consulta e cancelamento de convites será desenvolvida na próxima etapa.

### Gerenciamento de convites — Backend

- Criação de convites por administradores.
- Listagem de convites por ambiente de cuidado.
- Resumo quantitativo dos convites por status.
- Cancelamento de convites pendentes válidos.
- Expiração de convites após 24 horas.
- Armazenamento seguro dos códigos utilizando SHA-256.
- Prevenção de convites pendentes duplicados por índice único parcial no MongoDB.
- Isolamento de convites entre ambientes de cuidado.
- Tratamento de requisições concorrentes.
- Atualização transacional dos convites durante a remoção de cuidadores.

Endpoints

| Método | Endpoint | Funcionalidade
|---|---|---|
| POST | /api/convites | Criar convite
GET | /api/convites | Listar convites
POST | /api/convites/aceitar | Aceitar convite
PATCH | /api/convites/:id/cancelar | Cancelar convite

A criação, a listagem e o cancelamento são restritos aos administradores do respectivo ambiente de cuidado.

A implementação da interface mobile de gerenciamento de convites está em desenvolvimento.

## Modelo colaborativo

Cada ambiente de cuidado está associado a uma pessoa idosa e pode possuir múltiplos cuidadores.

O usuário responsável pela criação do ambiente assume inicialmente o papel de administrador.

Cada usuário pode estar vinculado a um único ambiente de cuidado por vez.

### Papéis e permissões

| Funcionalidade | Administrador | Cuidador |
|---|---|---|
| Consultar o ambiente de cuidado | Sim | Sim |
| Consultar a equipe | Sim | Sim |
| Criar convites pela API | Sim | Não |
| Consultar convites pela API | Sim | Não |
| Cancelar convites pela API | Sim | Não |
| Remover cuidadores | Sim | Não |
| Remover o próprio administrador | Não | Não |

O backend é responsável pela validação definitiva das permissões e dos vínculos.

As restrições implementadas na interface mobile complementam, mas não substituem, os mecanismos de autorização do servidor.

A remoção de um cuidador encerra seu vínculo com o ambiente, sem excluir sua conta de usuário.

## Módulos do aplicativo

O Agenda App será organizado em cinco módulos principais.

| Módulo | Descrição | Status |
|---|---|---|
| Medicamentos | Organização compartilhada dos medicamentos e horários. | Versão individual implementada |
| Relatórios | Registro e acompanhamento das atividades de cuidado. | Planejado |
| Contatos e endereços | Centralização de informações importantes. | Planejado |
| Histórico | Consulta dos registros de cuidados. | Planejado |
| Orientações | Conteúdos educativos destinados aos cuidadores. | Planejado |

Está prevista a integração de inteligência artificial para auxiliar na organização de relatórios a partir de áudios registrados pelos cuidadores.

As informações produzidas pela inteligência artificial deverão ser revisadas e confirmadas pelo cuidador antes do armazenamento.

A inteligência artificial terá caráter auxiliar, não substituindo avaliações profissionais ou decisões clínicas.

## Tecnologias utilizadas

### Mobile

| Tecnologia | Finalidade |
|---|---|
| React Native | Desenvolvimento da aplicação mobile. |
| Expo | Ferramentas e infraestrutura de desenvolvimento. |
| JavaScript | Linguagem de programação. |
| React Navigation | Gerenciamento da navegação. |
| React Context API | Gerenciamento de estados compartilhados. |
| Expo SQLite | Persistência local de dados. |
| Expo Secure Store | Armazenamento seguro de informações da sessão e do ambiente. |
| Expo Notifications | Agendamento de notificações locais. |
| Expo Network | Verificação de conectividade. |
| Jest | Execução de testes automatizados. |
| React Native Testing Library | Testes de componentes e interfaces. |

### Backend

| Tecnologia | Finalidade |
|---|---|
| Node.js | Ambiente de execução JavaScript. |
| Express | Desenvolvimento da API REST. |
| MongoDB Atlas | Banco de dados remoto. |
| Mongoose | Modelagem e acesso ao banco de dados. |
| JWT | Autenticação e identificação de sessões. |
| bcryptjs | Proteção das senhas por hashing. |
| dotenv | Gerenciamento de variáveis de ambiente. |
| Nodemon | Reinicialização do servidor durante o desenvolvimento. |

### Engenharia de software

- Git.
- GitHub.
- Conventional Commits.
- Pull Requests.
- Desenvolvimento incremental.
- Testes automatizados.
- Testes de regressão.
- Análise de cobertura.
- Documentação técnica.

## Arquitetura do sistema

O projeto utiliza uma arquitetura cliente-servidor, organizada em um monorepo que reúne a aplicação mobile, o backend e a documentação.

```text
┌─────────────────────────────────────┐
│           Aplicação Mobile          │
│         React Native + Expo         │
├─────────────────────────────────────┤
│ Interfaces, componentes e navegação │
│ AuthContext e CareContext           │
│ Serviços e validadores             │
└───────────┬──────────────┬──────────┘
            │              │
            │              ▼
            │      Armazenamento local
            │      SQLite / Secure Store
            │      Notificações locais
            │
            ▼
       API REST
       Node.js + Express
            │
            ▼
       MongoDB Atlas
```

### Aplicação mobile

Responsável pela apresentação das interfaces, interação com o usuário, armazenamento local, gerenciamento de sessão, contexto de cuidado, notificações e comunicação com o backend.

### Backend

Responsável pela autenticação, autorização, validação das regras de negócio, gerenciamento dos ambientes de cuidado, gerenciamento dos convites e persistência remota.

### Armazenamento local

Responsável pela persistência dos medicamentos individuais, informações da sessão e informações essenciais do ambiente de cuidado.

### Banco de dados remoto

Responsável pelo armazenamento dos usuários, pessoas idosas, vínculos e convites.

A sincronização dos medicamentos entre o armazenamento local e o banco de dados remoto ainda não foi implementada.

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
│
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── navigation/
│   │   ├── screens/
│   │   ├── services/
│   │   └── utils/
│   ├── __tests__/
│   ├── .env.example
│   ├── App.js
│   └── package.json
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── BUSINESS_RULES.md
│   └── ROADMAP.md
│
├── .github/
├── .gitignore
├── README.md
├── CONTRIBUTING.md
└── CHANGELOG.md
```

A estrutura apresentada é uma representação simplificada dos principais diretórios do projeto.

## Principais endpoints da API

### Ambiente de cuidado

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/idosos | Cadastrar a pessoa idosa e criar o vínculo inicial. |
| GET | /api/idosos/meu | Consultar o ambiente de cuidado do usuário autenticado. |

### Convites

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/convites | Criar um convite. |
| GET | /api/convites | Consultar os convites do ambiente. |
| POST | /api/convites/aceitar | Aceitar um convite e estabelecer vínculo. |
| PATCH | /api/convites/:id/cancelar | Cancelar um convite pendente. |

### Cuidadores

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/cuidadores | Consultar os membros da equipe. |
| DELETE | /api/cuidadores/:id | Remover um cuidador do ambiente. |

Os endpoints protegidos exigem o envio do token de autenticação no cabeçalho HTTP:

```http
Authorization: Bearer SEU_TOKEN
```

A disponibilidade das operações depende das permissões e do vínculo do usuário autenticado.

## Funcionamento offline

O Agenda App utiliza armazenamento local para permitir o acesso a determinadas funcionalidades sem conexão com a internet.

| Funcionalidade | Offline |
|---|---|
| Recuperação da sessão previamente armazenada | Sim |
| Recuperação das informações locais do ambiente | Sim |
| Cadastro de medicamentos individuais | Sim |
| Consulta de medicamentos individuais | Sim |
| Edição de medicamentos individuais | Sim |
| Exclusão de medicamentos individuais | Sim |
| Notificações locais previamente agendadas | Sim, conforme condições do sistema operacional |
| Cadastro de usuários | Não |
| Autenticação inicial | Não |
| Criação de ambientes de cuidado | Não |
| Aceitação de convites | Não |
| Consulta atualizada da equipe | Não |
| Remoção de cuidadores | Não |
| Gerenciamento de convites | Não |

As informações recuperadas localmente podem estar desatualizadas em relação ao servidor.

A utilização offline de uma sessão armazenada não representa uma confirmação atualizada da validade do token ou das permissões do usuário.

As operações remotas exigem conexão com a internet e autorização válida no backend.

## Pré-requisitos

Para executar o projeto em ambiente de desenvolvimento, são necessários:

- Git.
- Node.js em versão compatível com as dependências do projeto.
- npm.
- Conta no MongoDB Atlas.
- Banco de dados MongoDB configurado.
- Dispositivo Android ou emulador compatível.
- Expo Go para funcionalidades compatíveis durante o desenvolvimento.

## Instalação

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd agenda-app
```

Substitua `URL_DO_REPOSITORIO` pela URL do repositório.

Caso o repositório seja privado, será necessário possuir autorização de acesso.

### 2. Configurar o backend

A partir da raiz do projeto:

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

| Variável | Descrição |
|---|---|
| PORT | Porta utilizada pelo servidor. |
| MONGO_URI | URI de conexão com o MongoDB Atlas. |
| JWT_SECRET | Chave secreta utilizada na assinatura dos tokens. |
| JWT_EXPIRES_IN | Tempo de expiração dos tokens. |

Utilize uma chave secreta forte, exclusiva e mantida fora do controle de versão.

Configure também as permissões de acesso à rede e ao banco de dados no MongoDB Atlas.

Execute o servidor:

```bash
npm run dev
```

### 3. Configurar o mobile

Em outro terminal, a partir da raiz do projeto:

```bash
cd mobile
npm ci
```

Crie um arquivo `.env` utilizando o arquivo `.env.example` como referência.

```env
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000/api
```

Substitua `SEU_IP_LOCAL` pelo endereço IPv4 do computador que está executando o backend.

No Windows, o endereço IP pode ser consultado utilizando:

```powershell
ipconfig
```

Execute o aplicativo:

```bash
npx expo start
```

Abra o aplicativo utilizando o Expo Go em um dispositivo compatível.

Para testes em um dispositivo físico, o computador e o dispositivo deverão conseguir se comunicar pela rede.

A variável `EXPO_PUBLIC_API_URL` é disponibilizada ao código cliente e não deve conter credenciais ou informações secretas.

## Testes automatizados

O projeto utiliza Jest e React Native Testing Library para validar os comportamentos da aplicação mobile.

### Executar todos os testes

A partir da raiz do projeto:

```bash
cd mobile
npm test -- --runInBand
```

### Executar os testes com cobertura

```bash
npm run test:coverage -- --runInBand
```

### Executar os testes de gerenciamento da equipe

```bash
npm test -- --runInBand CareTeamScreen.test.js
```

### Executar os testes do validador da equipe

```bash
npm test -- --runInBand equipeValidator.test.js
```

### Áreas cobertas pelos testes

- Autenticação.
- Persistência da sessão.
- Armazenamento local.
- Gerenciamento de medicamentos.
- Notificações locais.
- Navegação.
- Contexto de cuidado.
- Serviços de comunicação com a API.
- Componentes reutilizáveis.
- Gerenciamento da equipe.
- Validação de respostas da API.
- Controle de permissões.
- Tratamento de erros.
- Controle de concorrência.
- Ciclo de vida das interfaces.

## Indicadores de qualidade

Última validação registrada: 27/11/2026.

| Indicador | Resultado |
|---|---:|
| Suítes automatizadas aprovadas | 23/23 |
| Testes automatizados aprovados | 470/470 |
| Testes da CareTeamScreen | 84 |
| Testes unitários do equipeValidator | 134 |
| Testes manuais finais da equipe no Android | 25/25 |

### Cobertura dos arquivos de gerenciamento da equipe

| Métrica | Meta | Resultado |
|---|---:|---:|
| Statements | 90% | 93,30% |
| Branches | 85% | 93,53% |
| Functions | 90% | 97,22% |
| Lines | 90% | 93,69% |

Todos os indicadores de cobertura selecionados atingiram as metas estabelecidas.

Os percentuais apresentados correspondem aos arquivos selecionados do gerenciamento da equipe, não à cobertura integral do aplicativo.

Os testes automatizados da interface utilizam serviços e navegação simulados. A funcionalidade também foi validada manualmente em um dispositivo Android conectado ao backend.

Os testes automatizados completos do backend e os testes finais de integração do ambiente colaborativo permanecem como atividades futuras.

## Estratégia de versionamento

O projeto utiliza uma estratégia simplificada de Git Flow.

| Branch | Finalidade |
|---|---|
| main | Versões estáveis. |
| develop | Integração do desenvolvimento. |
| feature/* | Desenvolvimento de novas funcionalidades. |
| fix/* | Correção de problemas. |
| refactor/* | Melhorias estruturais. |
| docs/* | Atualização da documentação. |
| release/* | Preparação de versões. |

### Fluxo de desenvolvimento

```text
feature/*
    │
    ▼
Pull Request
    │
    ▼
develop
    │
    ▼
Validação da versão
    │
    ▼
main
```

Cada funcionalidade deverá ser implementada, testada, documentada e revisada antes da integração à branch de desenvolvimento.

### Padrão de commits

Os commits seguem o padrão Conventional Commits.

Exemplos:

```text
feat(mobile): implement care team management
feat(backend): implement caregiver invitations
fix(mobile): handle outdated team responses
test(mobile): add care team validation tests
docs: update project documentation
refactor(backend): improve authorization logic
```

Mais informações sobre o processo de desenvolvimento estão disponíveis no guia de contribuição.

## Segurança e privacidade

O projeto considera a segurança e a privacidade como requisitos transversais ao desenvolvimento.

### Mecanismos implementados

- Autenticação utilizando JWT.
- Hashing de senhas utilizando bcryptjs.
- Armazenamento seguro da sessão.
- Controle de acesso por ambiente de cuidado.
- Controle de permissões administrativas.
- Validação das informações recebidas da API.
- Validação de identidade e vínculos.
- Armazenamento protegido dos códigos de convite.
- Expiração dos convites.
- Utilização de transações em operações críticas do backend.
- Proteção contra operações duplicadas na interface de gerenciamento da equipe.

### Informações que não devem ser versionadas

O projeto não deve armazenar no repositório:

- Credenciais de bancos de dados.
- Chaves privadas.
- Chaves secretas utilizadas na assinatura de tokens.
- Tokens de autenticação.
- Arquivos de configuração com informações sensíveis.
- Códigos de convite reais.
- Dados pessoais ou informações reais de saúde dos usuários.
- Bancos de dados locais contendo informações de usuários.

### Proteção de dados

O tratamento de informações pessoais e informações relacionadas à saúde deverá considerar os requisitos aplicáveis da Lei Geral de Proteção de Dados Pessoais (LGPD).

A revisão completa de segurança, privacidade e conformidade deverá ocorrer antes da disponibilização do aplicativo em produção.

O armazenamento local dos medicamentos utiliza SQLite, sem uma camada adicional de criptografia do banco de dados implementada pelo projeto.

## Limitações conhecidas

O Agenda App encontra-se em desenvolvimento e apresenta as seguintes limitações:

- A agenda de medicamentos ainda não possui sincronização entre cuidadores.
- O gerenciamento administrativo de convites ainda não possui interface mobile.
- A consulta e a remoção de membros exigem conexão com a internet.
- As informações locais do ambiente podem estar desatualizadas.
- A revogação de permissões em tempo real ainda não foi implementada.
- A renovação segura e automática dos tokens permanece como atividade futura.
- O controle de concorrência da tela de gerenciamento da equipe está limitado à sua própria instância.
- A cobertura automatizada do backend precisa ser ampliada.
- Os testes completos de ponta a ponta ainda não foram concluídos.
- O aplicativo ainda não foi disponibilizado em produção.
- A geração e validação do APK independente do Expo Go ainda não foram concluídas.

Os lembretes de medicamentos dependem das permissões, configurações e condições de funcionamento do sistema operacional.

O aplicativo não garante a entrega de todas as notificações em horários exatos e não substitui a supervisão dos cuidadores ou o acompanhamento profissional.

## Roadmap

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

O acompanhamento detalhado das atividades está disponível no [Roadmap do projeto](docs/ROADMAP.md).

## Documentação

| Documento | Descrição |
|---|---|
| [Arquitetura do sistema](docs/ARCHITECTURE.md) | Estrutura técnica, componentes e responsabilidades. |
| [Regras de negócio](docs/BUSINESS_RULES.md) | Regras, restrições e comportamentos do sistema. |
| [Roadmap](docs/ROADMAP.md) | Planejamento e acompanhamento das etapas de desenvolvimento. |
| [Guia de contribuição](CONTRIBUTING.md) | Orientações para contribuir com o projeto. |
| [Histórico de alterações](CHANGELOG.md) | Registro das funcionalidades, melhorias e correções. |

## Contribuição

As contribuições deverão seguir as orientações estabelecidas no arquivo [CONTRIBUTING.md](CONTRIBUTING.md).

Alterações deverão ser realizadas em branches específicas, acompanhadas dos testes e das atualizações de documentação aplicáveis.

Novas funcionalidades ou alterações significativas de escopo deverão ser avaliadas antes da implementação.

## Status do projeto

O projeto encontra-se em desenvolvimento ativo.

Atualmente, o desenvolvimento está concentrado na conclusão da estrutura colaborativa de cuidados.

A criação de ambientes, o cadastro da pessoa idosa, a aceitação de convites, o contexto de cuidado e o gerenciamento da equipe já foram implementados.

O gerenciamento da equipe foi aprovado nos testes automatizados e manuais, encontrando-se na etapa de documentação e integração à branch de desenvolvimento.

A próxima funcionalidade será o gerenciamento administrativo de convites no aplicativo mobile.

A sincronização compartilhada de medicamentos, os demais módulos, a hospedagem em produção e a distribuição do aplicativo serão desenvolvidos nas etapas posteriores.

---

**Agenda App — Tecnologia para auxiliar na organização e na continuidade dos cuidados.**