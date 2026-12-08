# Validação final de convites

> Registro técnico histórico da entrega indicada. Pendências e resultados abaixo referem-se àquela entrega, não constituem auditoria do MVP atual.


Base reportada: 602 testes mobile, 32 suítes e 15 testes manuais de aceitação/cancelamento aprovados.

## Integração isolada

Use um cluster MongoDB de testes separado, com replica set e usuário autorizado somente no banco agenda_app_test. Não use credenciais de produção. Em dois terminais PowerShell na pasta backend, configure TEST_MONGO_URI com a mesma URI de testes. No primeiro, configure NODE_ENV=test e JWT_SECRET com uma chave exclusiva de testes; execute npm start. O servidor escuta apenas 127.0.0.1:3001. No segundo, execute node --test tests/convites.integration.test.js. A suíte cria contas fictícias e tenta remover somente seus próprios registros ao terminar. Se interrompida, podem restar registros fictícios. Não execute scripts antigos contra esse servidor sem ajustar a porta.

## Limitações

- A suíte nova não foi executada durante a revisão; exige dependências e MongoDB de testes.
- Cadastro não comprova propriedade do e-mail. Antes de produção, implementar verificação de e-mail, HTTPS, limites de requisições e política de retenção.
- Permissões offline podem estar desatualizadas; sincronização compartilhada ainda não implementada.
- Não há prova automatizada específica de rollback por falha injetada ou do ramo E11000; concorrência é verificada por resultado observável.
- Código pode permanecer na área de transferência ou aplicativo de compartilhamento.
- Não marcar integração final ou merge como aprovados antes da execução local.
