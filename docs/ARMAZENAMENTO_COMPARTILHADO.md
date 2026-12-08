# Entrega 5.2 — fundação local

> Registro técnico histórico da entrega indicada. Pendências e resultados abaixo referem-se àquela entrega, não constituem auditoria do MVP atual.

As três tabelas são criadas sob demanda, no agenda.db, sem alterar a tabela antiga. Repositórios recebem contexto derivado da sessão e CareContext, nunca de formulário. O papel local não é uma barreira de segurança contra adulteração; servidor revalida. UUID v4 deve ser fornecido pelo chamador; geração será integrada posteriormente. Edição recebe os quatro campos completos. Versão zero significa cadastro nunca enviado. A fila consolida alterações anteriores ao primeiro envio; exclusão de cadastro não enviado remove a fila. Não conectar esta fila a uma rotina de envio antes de implementar controle de operações em trânsito, reconciliação e conflitos na 5.3. Preferências sem registro significam ainda não configuradas. Nenhum alarme é agendado aqui. Snapshot remoto, resolução de conflitos, limpeza após revogação, importação e UI são pendentes. Transações exclusivas são destinadas ao Android/iOS, não à web. Testes Jest usam mocks e não comprovam rollback nativo.

Na pasta mobile: `npm test -- --runInBand`. Nenhuma dependência nova.
