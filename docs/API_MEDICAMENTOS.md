# Entrega 5.1 — API de medicamentos

> Registro técnico histórico da entrega indicada. Pendências e resultados abaixo referem-se àquela entrega, não constituem auditoria do MVP atual.


JWT obrigatório. GET permitido a ambos os papéis vinculados; POST/PATCH/DELETE apenas administrador. Escopo obtido do usuário autenticado, nunca do corpo.

- GET /api/medicamentos: `{idosoId, medicamentos}` (snapshot completo, inclusive exclusões lógicas).
- GET /api/medicamentos/:id: `{medicamento}`; ID MongoDB.
- POST /api/medicamentos: `{clientId, nome, dosagem, horario, observacoes}`; UUID v4 gerado pelo cliente; observações opcionais. 201 novo, 200 repetição do mesmo conteúdo inicial, 409 UUID reutilizado com conteúdo diferente. Repetição retorna estado atual, inclusive excluído.
- PATCH /api/medicamentos/:id: `{versao, horario}` ou outros campos editáveis; atualização parcial, versão obrigatória.
- DELETE /api/medicamentos/:id: corpo JSON `{versao}`; exclusão lógica, incremento de versão.
- 409 em versão desatualizada ou registro excluído; resposta contém medicamento atual. Não repetir automaticamente uma edição conflitante.
- 400 entrada inválida; 401 autenticação; 403 permissão; 404 registro fora do escopo ou inexistente.

O cliente deverá filtrar excluidoEm antes de mostrar ou agendar lembretes. Snapshot completo é decisão inicial; paginação e retenção de exclusões ficam para evolução. Reenvios de PATCH/DELETE após perda de resposta podem gerar 409; reconciliação será implementada em 5.3. Autorização usa o usuário carregado pelo middleware em cada requisição; não é uma transação com mudanças de papel concorrentes. Mobile, importação e preferências de lembrete ainda não implementados nesta entrega. Nenhum dado antigo é migrado.

## Testes

Na pasta backend: `node --test tests/medicamentoValidator.test.js`. Para integração, iniciar servidor com NODE_ENV=test, TEST_MONGO_URI exclusivo de testes e JWT_SECRET; porta 3001. Em outro terminal configurar a mesma TEST_MONGO_URI e executar `node --test tests/medicamentos.integration.test.js tests/convites.integration.test.js`. Usar banco descartável agenda_app_test. Os testes criam contas fictícias e tentam limpar seus registros.
