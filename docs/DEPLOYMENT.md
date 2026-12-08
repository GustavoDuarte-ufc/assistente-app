# Hospedagem do MVP

Guia independente de provedor. A escolha de hospedagem e os comandos definitivos dependem dos manifests e do código, ausentes no ZIP.

## Backend

1. Criar serviço Node.js com acesso ao repositório privado, branch develop e diretório backend.
2. Conferir versão Node, scripts e lockfile. Usar `npm ci` se houver lockfile e `npm start` se o script existir. Não usar nodemon em produção.
3. Configurar `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` e `NODE_ENV=production` no painel de segredos. Usar a porta fornecida pelo provedor (`PORT`), confirmar bind externo e conexão com MongoDB. Verificar demais variáveis, inclusive IA, no código e .env.example antes de publicar.
4. Usar MongoDB Atlas com usuário de privilégio mínimo, rede restrita e suporte a transações (replica set). Separar banco piloto e testes. Não publicar URI ou tokens.
5. Habilitar HTTPS. Verificar `GET /api/health` conforme contrato histórico; confirmar que o banco está acessível. Não expor mensagens de erro internas.

## Mobile

Configurar `EXPO_PUBLIC_API_URL=https://SEU_HOST/api` conforme README anterior. Esta variável é pública. Na pasta mobile, conferir SDK e configuração Expo, executar `npm ci` e `npx expo start --clear` para validar a conexão. Para distribuição interna Android, configurar EAS com `npx eas-cli@latest build:configure`, revisar eas.json e usar um perfil com distribution internal e android.buildType apk; então executar `npx eas-cli@latest build --platform android --profile preview` se o perfil se chamar preview. Mudanças nativas exigem nova build. Não publicar na loja nesta etapa.

## Validação operacional mínima

Com contas fictícias, verificar saúde da API, login, criação/consulta de ambiente, convites, contatos, relatórios, agenda e notificações. Confirmar que outro ambiente não acessa dados alheios. Verificar reinício do backend, conectividade e rascunhos offline. Não é a suíte final de testes.

## Dados sensíveis e operação

Antes de disponibilizar dados reais, revisar LGPD, finalidade e base legal, avisos de privacidade, controle de acesso, retenção e exclusão, contratos de operadores (inclusive IA), logs sem dados pessoais, backups e resposta a incidentes. Limitar o piloto a usuários autorizados; se não houver controles suficientes, usar apenas dados fictícios. Não considerar IA ou lembretes substitutos de orientação profissional.

## Rollback

Registrar commit implantado, variáveis necessárias sem valores secretos e versão da build. Em falha, reimplantar commit anterior compatível com o banco; não restaurar dados sem avaliar perda de alterações. Manter main intacta até decisão de release.
