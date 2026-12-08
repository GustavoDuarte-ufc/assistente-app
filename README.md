# Agenda App

**Organização e continuidade do cuidado colaborativo de pessoas idosas.**

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Testes](https://img.shields.io/badge/Testes_mobile-698%2F698-brightgreen)
![Status](https://img.shields.io/badge/Status-MVP%20%7C%20APK%20interno-blue)

Aplicativo mobile para organização e continuidade dos cuidados de uma pessoa idosa por uma equipe de cuidadores. Cada cuidador pertence a um ambiente por vez; o administrador gerencia a equipe e os convites.

> Base desta revisão (07/12/2026): documentação v8, formulários de contatos e relatórios disponíveis anteriormente e confirmação do responsável sobre o merge. O ZIP não contém código-fonte, manifests nem configuração de execução; detalhes não verificáveis estão sinalizados. Nenhum teste foi executado nesta revisão.
## Estado do MVP

| Módulo | Situação documentada |
|---|---|
| Medicamentos | Agenda individual offline; API compartilhada e núcleo de sincronização documentados; integração final a confirmar no código. |
| Contatos e endereços | Formulários de cadastro e edição disponíveis; compartilhamento previsto pelo fluxo. |
| Relatórios | Registro por texto ou áudio, revisão e rascunhos locais; publicação remota e processamento previstos nos serviços do formulário. |
| Histórico | Módulo previsto no escopo; implementação atual não verificável com os arquivos fornecidos. |
| Orientações | Módulo previsto no escopo; conteúdo e implementação atuais não verificáveis. |

O responsável pelo projeto considera o MVP funcionalmente suficiente e decidiu avançar para hospedagem. A integração de `feature/ui-polish` em `develop` foi confirmada pelo responsável. A revisão final de testes foi adiada; isso não equivale a certificação de segurança ou prontidão para produção.
## Tecnologias e arquitetura

React Native, Expo, JavaScript, React Navigation, Context API, SQLite, Secure Store e notificações locais no mobile; Node.js, Express, Mongoose, MongoDB Atlas, JWT e bcryptjs no backend. Jest e React Native Testing Library são utilizados nos testes documentados.

```text
mobile/   Aplicativo Expo
backend/  API REST
docs/     Documentação técnica
```

## Funcionamento offline

A sessão previamente armazenada, a agenda individual e os lembretes locais podem funcionar offline. Relatórios podem ser mantidos como rascunhos locais. Login inicial, convites, operações de equipe e publicação remota dependem de internet. Dados locais podem estar desatualizados; o servidor decide permissões remotas.

## Pré-requisitos

Para executar o projeto em ambiente de desenvolvimento, são necessários:

- Git.
- Node.js em versão compatível com as dependências do projeto.
- npm.
- Conta no MongoDB Atlas.
- Banco de dados MongoDB configurado.
- Dispositivo Android ou emulador compatível.
- Expo Go para funcionalidades compatíveis durante o desenvolvimento.

Os exemplos abaixo utilizam PowerShell no Windows. Execute os três serviços em terminais separados.

### 1. Clonar o repositório

```powershell
git clone https://github.com/GustavoDuarte-ufc/assistente-app.git
cd assistente-app
```

Substitua `URL_DO_REPOSITORIO` pela URL do repositório.

Caso o repositório seja privado, será necessário possuir autorização de acesso.

### 2. Configurar o backend

A partir da raiz do projeto:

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

| Variável | Descrição |
|---|---|
| PORT | Porta utilizada pelo servidor. |
| MONGO_URI | URI de conexão com o MongoDB Atlas. |
| JWT_SECRET | Chave secreta utilizada na assinatura dos tokens. |
| JWT_EXPIRES_IN | Tempo de expiração dos tokens. |

Utilize uma chave secreta forte, exclusiva e mantida fora do controle de versão.

Configure também as permissões de acesso à rede e ao banco de dados no MongoDB Atlas.

Execute o servidor:

```powershell
npm run dev
```

### 3. Configurar o mobile

### 4. Mobile (terminal 3)

```powershell
cd mobile
npm ci
ipconfig
```

Crie um arquivo `.env` utilizando o arquivo `.env.example` como referência.

```dotenv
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

## Testes

Na pasta mobile: `npm test -- --runInBand`. Consulte os scripts do package.json antes de executar cobertura ou integração. Resultados históricos não representam a versão atual.

## Versionamento

`feature/*`, `fix/*` e `docs/*` integram em `develop` por Pull Request; `main` recebe versões estáveis. A hospedagem inicial pode utilizar a develop, em ambiente piloto separado.

## Documentação

- [API_MEDICAMENTOS](docs/API_MEDICAMENTOS.md)
- [ARCHITECTURE](docs/ARCHITECTURE.md)
- [ARMAZENAMENTO_COMPARTILHADO](docs/ARMAZENAMENTO_COMPARTILHADO.md)
- [BUSINESS_RULES](docs/BUSINESS_RULES.md)
- [ROADMAP](docs/ROADMAP.md)
- [SINCRONIZACAO_COMPARTILHADA](docs/SINCRONIZACAO_COMPARTILHADA.md)
- [VALIDACAO_CONVITES](docs/VALIDACAO_CONVITES.md)
- [Hospedagem](docs/DEPLOYMENT.md)
- [Contribuição](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## Segurança

Não versionar segredos nem dados reais. Usar HTTPS e acesso restrito; relatórios podem conter dados sensíveis. A IA é auxiliar e exige revisão humana. Lembretes não comprovam administração de medicamentos.
