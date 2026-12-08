# Agenda App

**Organização e continuidade do cuidado colaborativo de pessoas idosas.**

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Testes](https://img.shields.io/badge/Testes_mobile-698%2F698-brightgreen)
![Status](https://img.shields.io/badge/Status-MVP%20%7C%20APK%20interno-blue)

## Sobre o projeto

O Agenda App é um aplicativo mobile desenvolvido para auxiliar cuidadores familiares e profissionais na organização da rotina de cuidado de uma pessoa idosa. Centraliza informações relevantes, facilita a comunicação indireta entre cuidadores por meio de registros compartilhados e apoia a continuidade do cuidado entre diferentes turnos.

O sistema combina uma arquitetura cliente-servidor, armazenamento local, sincronização de dados e inteligência artificial aplicada à organização de relatos. A agenda e os lembretes locais foram concebidos para reduzir a dependência de conexão permanente à internet.

O aplicativo é uma ferramenta de apoio à organização do cuidado, não um dispositivo médico nem um substituto de orientação profissional.

## Funcionalidades

| Módulo | Descrição |
| --- | --- |
| Agenda de medicamentos | Cadastro, consulta, edição e exclusão de medicamentos, horários, lembretes locais e sincronização da agenda compartilhada. |
| Relatórios | Registro da rotina por texto ou áudio, interpretação assistida por IA, revisão pelo cuidador e publicação de registros. |
| Contatos e endereços | Organização de informações de pessoas e locais relevantes para o cuidado. |
| Histórico | Consulta aos registros do ambiente de cuidado para apoiar a continuidade do acompanhamento. |
| Orientações | Consulta a conteúdos educativos relacionados às responsabilidades do cuidador. |

### Regras de negócio

- Cada cuidador pertence a um único ambiente de cuidado por vez.
- Uma pessoa assistida pode possuir vários cuidadores.
- O cuidador administrador gerencia convites e a equipe; cuidadores comuns não possuem as mesmas permissões administrativas.
- O servidor deve validar identidade, vínculo e autorização nas operações remotas; esconder um botão no mobile não constitui controle de acesso.
- O primeiro login exige internet. Uma sessão local previamente estabelecida pode permitir acesso offline, conforme sua validade e as regras do aplicativo.
- A interpretação da IA deve ser revisada pelo cuidador antes da publicação; não deve ser utilizada para prescrever ou alterar medicamentos.

## Tecnologias

| Camada | Tecnologias | Responsabilidade |
| --- | --- | --- |
| Mobile | JavaScript, React 19.3, React Native 0.88, Expo SDK 58 | Interface multiplataforma, com foco atual em Android |
| Navegação e estado | React Navigation, Context API | Fluxos de telas, autenticação e contexto de cuidado |
| Persistência local | Expo SQLite, Expo SecureStore | Dados locais e armazenamento protegido da sessão |
| Recursos nativos | Expo Notifications, Audio, Speech, Network, FileSystem, Font, Vector Icons | Lembretes, áudio, conectividade, arquivos e interface |
| Backend | Node.js 22, Express 5 | API REST e regras de negócio |
| Banco remoto | MongoDB Atlas, Mongoose | Persistência compartilhada |
| Segurança da API | JWT, bcryptjs, Helmet, CORS, express-rate-limit | Autenticação, hash de senhas e controles HTTP |
| Upload | Multer | Recebimento de arquivos no backend |
| Agente de IA | Python 3.13, FastAPI, Pydantic, Uvicorn | API de interpretação e transcrição |
| Modelos de IA | Groq API, GPT-OSS 120B, Whisper large-v3 | Organização de relatos e transcrição de áudio |
| Testes | Jest, jest-expo, React Native Testing Library, Node.js test runner | Testes de interface, serviços e integração |
| Infraestrutura | Render, MongoDB Atlas, Expo EAS Build | Hospedagem e compilação Android |
| Versionamento | Git e GitHub | Controle de versões e colaboração |

As versões exatas das dependências devem ser consultadas nos manifests e lockfiles do repositório.

## Arquitetura

```mermaid
flowchart TD
    M[Mobile: React Native + Expo] <-->|HTTPS / REST / JWT| B[Backend: Node.js + Express / Render]
    M <--> L[(SQLite local)]
    M <--> S[SecureStore]
    M --> N[Notificações locais Android]
    B <--> D[(MongoDB Atlas)]
    B <-->|HTTP / chave interna| A[Agente FastAPI / Render]
    A <-->|API| G[Groq: GPT-OSS e Whisper]
```

O mobile acessa o backend, e não diretamente o MongoDB ou a API de IA. O backend coordena a autenticação, as operações compartilhadas e as chamadas ao agente. O agente processa os relatos, retornando informações para revisão. Os segredos dos serviços permanecem no servidor.

### Organização do monorepo

```text
assistente-app/
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── database/
│   │   ├── hooks/
│   │   ├── navigation/
│   │   ├── repositories/
│   │   ├── screens/
│   │   ├── services/
│   │   └── validators/
│   ├── __tests__/
│   ├── app.json
│   ├── eas.json
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── server.js
│   ├── data/
│   ├── scripts/
│   ├── tests/
│   └── package.json
├── agent_de_ia/
│   ├── app/
│   │   ├── api_endpoints/
│   │   ├── core/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
├── docs/
└── README.md
```

Árvore resumida; não representa todos os arquivos. No mobile, telas consomem contextos e serviços, enquanto repositórios encapsulam operações locais. No backend, rotas encaminham requisições aos middlewares e controladores. No agente, schemas definem contratos de dados e serviços encapsulam o processamento.

### Online e offline

| Operação | Conectividade |
| --- | --- |
| Login inicial, cadastro, convites e gestão da equipe | Internet necessária |
| Agenda local e lembretes já agendados | Podem funcionar offline |
| Rascunhos locais de relatórios | Podem funcionar offline |
| Transcrição e interpretação por IA | Internet necessária |
| Publicação de relatórios e sincronização entre cuidadores | Internet necessária |

Dados locais podem ficar desatualizados enquanto o dispositivo estiver offline. A sincronização e a resolução de conflitos devem respeitar os contratos do backend. A entrega de alarmes depende também das permissões e políticas de energia do Android; deve ser validada em aparelhos físicos.

## Executando localmente

### Pré-requisitos

- Git, Node.js 22 e npm.
- Python 3.13 e pip.
- Conta e banco de desenvolvimento no MongoDB Atlas.
- Chave de API do Groq.
- Expo Go compatível ou ambiente Android de desenvolvimento.
- Conta Expo e EAS CLI para compilar APKs.

Os exemplos abaixo utilizam PowerShell no Windows. Execute os três serviços em terminais separados.

### 1. Clonar o projeto

```powershell
git clone https://github.com/GustavoDuarte-ufc/assistente-app.git
cd assistente-app
```

Selecione a branch que contém a versão desejada. Caso o repositório seja privado, será necessário acesso autorizado.

### 2. Agente de IA (terminal 1, na raiz)

```powershell
python -m venv agent_de_ia/.venv
.\agent_de_ia\.venv\Scripts\Activate.ps1
python -m pip install -r agent_de_ia/requirements.txt
```

Crie `agent_de_ia/.env`:

```dotenv
GROQ_API_KEY=SUA_CHAVE_GROQ
GROQ_MODEL=openai/gpt-oss-120b
INTERNAL_API_KEY=SUA_CHAVE_INTERNA_FORTE
```

Inicie a partir da raiz do repositório, preservando o caminho de importação Python:

```powershell
python -m uvicorn agent_de_ia.app.main:app --reload --host 127.0.0.1 --port 8000
```

- Health check: `http://127.0.0.1:8000/health`
- Swagger local: `http://127.0.0.1:8000/docs`

### 3. Backend (terminal 2)

```powershell
cd backend
npm ci
```

Crie `backend/.env` com base no `.env.example`:

```dotenv
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb+srv://USUARIO:SENHA@CLUSTER.mongodb.net/
JWT_SECRET=SUA_CHAVE_JWT_FORTE
JWT_EXPIRES_IN=1h
CORS_ALLOWED_ORIGINS=
AI_AGENT_URL=http://127.0.0.1:8000
AI_AGENT_KEY=SUA_CHAVE_INTERNA_FORTE
```

`AI_AGENT_KEY` deve corresponder a `INTERNAL_API_KEY` do agente, e não à chave Groq. Configure o acesso de rede e as credenciais do Atlas. Para acesso pelo navegador, configure as origens CORS autorizadas conforme o middleware do backend.

```powershell
npm run dev
```

Health check: `http://127.0.0.1:3000/api/health`.

### 4. Mobile (terminal 3)

```powershell
cd mobile
npm ci
ipconfig
```

Identifique o IPv4 da interface de rede utilizada e crie `mobile/.env`:

```dotenv
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000/api
```

```powershell
npx expo start --clear
```

Abra o Expo Go e escaneie o QR Code. O computador e o celular devem estar em uma rede que permita a comunicação; verifique o firewall se necessário. `localhost` no celular não representa o computador.

Para testar somente o mobile com os serviços hospedados, substitua a URL local pela URL HTTPS real do backend no Render, incluindo `/api`. Nesse caso, não é necessário iniciar os outros dois serviços localmente. Use dados fictícios e um ambiente de testes isolado sempre que possível.

## Referência da API

Base local: `http://127.0.0.1:3000/api`.

| Método ou prefixo | Finalidade |
| --- | --- |
| `GET /health` | Estado do backend |
| `POST /auth/register` | Cadastro de usuário |
| `POST /auth/login` | Autenticação |
| `/idosos` | Cadastro e consulta da pessoa assistida |
| `/cuidadores` | Consulta e gestão da equipe |
| `/convites` | Criação, aceitação, listagem e cancelamento de convites |
| `/medicamentos` | CRUD da agenda compartilhada |
| `/contatos-enderecos` | Gestão de contatos e endereços |
| `/relatorios` | Registro, interpretação e gestão de relatórios |
| `/historico` | Consulta de histórico |
| `/orientacoes` | Catálogo e operações de orientações |

A tabela apresenta os grupos de rotas, não todos os métodos e payloads. Consulte `backend/src/routes/`, os controladores e a documentação específica para os contratos completos. Rotas protegidas utilizam `Authorization: Bearer <token>`.

O agente expõe `GET /health` e rotas sob `/api/v1` para mensagens, áudio e interpretações. As chamadas de processamento exigem o cabeçalho `X-Internal-API-Key`; essa chave não deve estar no mobile.

## Testes e qualidade

### Mobile

```powershell
cd mobile
npm run test:ci
npm run test:coverage
npx expo-doctor
```

Para executar uma suíte específica:

```powershell
npm run test:ci -- SettingsScreen.test.js
```

Última execução reportada (07/12/2026): **38 suítes e 698 testes aprovados, zero falhas**, em 20,279 segundos. Expo Doctor: 20/20 verificações aprovadas. Esses resultados não representam percentual de cobertura nem certificação de segurança.

### Backend

```powershell
cd backend
npm run test:unit
npm run test:integration
npm run test:all
```

Os testes de integração requerem `TEST_MONGO_URI` e um banco isolado de testes. Não utilize credenciais ou dados reais de produção. Consulte os scripts atuais antes da execução. Não há resultado recente de toda a suíte do backend ou do agente confirmado nesta documentação.

## Hospedagem e distribuição

O backend e o agente são serviços independentes no Render, com persistência no MongoDB Atlas. Configuração utilizada no deploy inicial:

| Serviço | Root Directory | Build Command | Start Command | Health Check |
| --- | --- | --- | --- | --- |
| Backend (Node) | `backend` | `npm ci` | `npm start` | `/api/health` |
| Agente (Python) | raiz do repositório (vazio) | `pip install -r agent_de_ia/requirements.txt` | `python -m uvicorn agent_de_ia.app.main:app --host 0.0.0.0 --port $PORT` | `/health` |

Configure as variáveis de ambiente diretamente no Render, incluindo `NODE_ENV=production` no backend, a URL HTTPS do agente e a chave interna correspondente. Autorize os IPs de saída necessários no Atlas. Planos gratuitos podem apresentar inicialização a frio e limites de capacidade.

### Gerar APK Android

```powershell
cd mobile
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

O perfil `preview` do `eas.json` usa distribuição interna e `android.buildType: apk`. A variável `EXPO_PUBLIC_API_URL` deve apontar para o backend hospedado. O APK pode ser instalado diretamente em aparelhos Android compatíveis sem Expo Go.

- Nome: Agenda App; versão inicial: 1.0.0.
- Identificador Android: `com.gustavoduarte.agendaapp`.
- Preserve o identificador e o keystore para futuras atualizações; gerencie o versionCode conforme a configuração remota do EAS.
- O perfil `production` está destinado à futura geração de AAB para Google Play.

O primeiro APK já foi gerado. Alterações locais não modificam o APK existente. Para distribuir uma versão atualizada no fluxo atual, gere uma nova compilação. A publicação na Google Play ainda não foi realizada.

## Segurança e privacidade

O sistema trata informações potencialmente sensíveis, inclusive dados de saúde. Antes de uso com dados reais, é necessário revisar a conformidade com a LGPD, finalidade e base legal do tratamento, retenção, exclusão, controle de acesso e compartilhamento com provedores de IA.

- Nunca versione `.env` reais, senhas, URIs com credenciais, tokens, chaves de API ou keystores.
- A URL pública da API e o `projectId` do EAS não são segredos. Variáveis `EXPO_PUBLIC_*` são acessíveis no aplicativo compilado.
- Valide autorização e isolamento entre ambientes de cuidado, inclusive por ID de recurso.
- Revise CORS, rate limiting, configuração de proxy do Render, dependências e endpoints de diagnóstico do agente antes da distribuição.
- Verifique armazenamento local, proteção de backups, logs e tratamento de áudios e relatórios enviados ao provedor de IA.
- Utilize HTTPS e credenciais separadas por ambiente; revogue imediatamente segredos expostos.
- Valide permissões de notificação e alarmes exatos, tela bloqueada, segundo plano, reinicialização e restrições de bateria. O aplicativo não deve ser a única fonte de lembretes críticos.

## Contribuição

1. Clone o repositório e atualize a branch de desenvolvimento.
2. Crie uma branch específica para a mudança (`feature/...`, `fix/...` ou `docs/...`).
3. Implemente alterações pequenas, mantendo as regras de negócio e os contratos da API.
4. Execute os testes relevantes e revise o diff para evitar credenciais e regressões.
5. Abra um pull request para revisão antes da integração.

A estratégia utilizada no desenvolvimento inclui `develop`, branches de trabalho e `chore/deployment` para preparação da hospedagem. A integração à `main` deve seguir a política de releases do projeto.

## Documentação complementar

- [Arquitetura](docs/ARCHITECTURE.md)
- [Regras de negócio](docs/BUSINESS_RULES.md)
- [API de medicamentos](docs/API_MEDICAMENTOS.md)
- [Armazenamento compartilhado](docs/ARMAZENAMENTO_COMPARTILHADO.md)
- [Sincronização](docs/SINCRONIZACAO_COMPARTILHADA.md)
- [Validação de convites](docs/VALIDACAO_CONVITES.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Roadmap](docs/ROADMAP.md)
- [Contribuição](CONTRIBUTING.md)
- [Histórico de alterações](CHANGELOG.md)

## Estado atual e próximos passos

- [x] MVP funcional e integração mobile com serviços hospedados.
- [x] Backend e agente de IA hospedados no Render.
- [x] MongoDB Atlas conectado.
- [x] Testes mobile aprovados (698/698).
- [x] Primeiro APK de distribuição interna gerado.
- [ ] Validação completa do APK em dispositivos físicos, incluindo alarmes, áudio, offline e sincronização.
- [ ] Revisão final de segurança, privacidade e confiabilidade.
- [ ] Piloto controlado após validação dos requisitos aplicáveis.
- [ ] Publicação futura na Google Play.

## Autoria e licença

Projeto mantido por [Gustavo Duarte](https://github.com/GustavoDuarte-ufc).

A licença do projeto como um todo deve ser definida pelo responsável. A declaração de licença de um pacote individual não implica automaticamente a mesma licença para todo o monorepo.
