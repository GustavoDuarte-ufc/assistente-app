# Roadmap do projeto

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
## Próxima entrega — hospedagem do MVP

- [ ] Escolher provedor e ambiente piloto.
- [ ] Configurar MongoDB e segredos do backend.
- [ ] Publicar API HTTPS e verificar disponibilidade.
- [ ] Configurar URL remota no mobile.
- [ ] Gerar build Android de distribuição interna.
- [ ] Verificar login e fluxos essenciais com dados fictícios.
- [ ] Distribuir para usuários piloto autorizados.

## Evolução posterior

- Revisão final de testes e segurança, incluindo concorrência e isolamento.
- Confirmar integração da sincronização compartilhada e dos módulos de histórico e orientações.
- Revisar privacidade, retenção, backups e recuperação.
- Preparar versão estável em main e publicação nas lojas quando apropriado.
