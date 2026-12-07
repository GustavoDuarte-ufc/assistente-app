# Regras de negócio

> Base desta revisão (07/12/2026): documentação v8, formulários de contatos e relatórios disponíveis anteriormente e confirmação do responsável sobre o merge. O ZIP não contém código-fonte, manifests nem configuração de execução; detalhes não verificáveis estão sinalizados. Nenhum teste foi executado nesta revisão.


## 1. Objetivo

Estabelecer as regras que orientam o funcionamento do Agenda App, garantindo consistência nas operações e nos relacionamentos entre cuidadores e pessoas idosas.

As regras estão organizadas por identificadores para facilitar sua associação com requisitos, Issues e testes.

## 2. Entidades principais

| Entidade | Descrição |
|---|---|
| Cuidador | Usuário responsável pelo acompanhamento da pessoa idosa |
| Pessoa idosa | Pessoa que recebe os cuidados |
| Ambiente de cuidado | Espaço colaborativo associado a uma pessoa idosa |
| Administrador | Cuidador principal responsável pelo gerenciamento da equipe |
| Convite | Mecanismo planejado para vincular novos cuidadores |

## 3. Cadastro e autenticação

| ID | Regra | Status |
|---|---|---|
| RN001 | Cada usuário deverá possuir um e-mail único. | Implementada |
| RN002 | O usuário deverá informar nome, e-mail e senha para realizar o cadastro. | Implementada |
| RN003 | As senhas não deverão ser armazenadas em texto puro. | Implementada |
| RN004 | Operações remotas protegidas exigem autenticação válida. | Implementada; validação complementar pendente |
| RN005 | A autenticação inicial exige conexão com a internet. | Implementada |
| RN006 | A sessão local deverá permanecer disponível até o encerramento voluntário, considerando as limitações de segurança e armazenamento do dispositivo. | Implementada |
| RN007 | O encerramento da sessão deverá impedir o acesso às funcionalidades autenticadas. | Implementada |

## 4. Ambiente de cuidado

| ID | Regra | Status |
|---|---|---|
| RN008 | Cada ambiente de cuidado deverá estar associado a uma única pessoa idosa. | Implementação inicial |
| RN009 | Um cuidador poderá estar vinculado a apenas uma pessoa idosa por vez. | Implementação inicial |
| RN010 | Uma pessoa idosa poderá possuir múltiplos cuidadores. | Implementação documentada |
| RN011 | Cada ambiente deverá possuir um cuidador principal com papel de administrador. | Implementação inicial |
| RN012 | O cuidador que cadastrar a pessoa idosa será definido como administrador do ambiente. | Implementada |
| RN013 | Um cuidador já vinculado não poderá cadastrar outra pessoa idosa. | Implementada e validada |
| RN014 | Um cuidador não deverá acessar informações de ambientes aos quais não pertence. | Validação complementar pendente |

## 5. Cadastro da pessoa idosa

| ID | Regra | Status |
|---|---|---|
| RN015 | O cadastro deverá possuir nome e data de nascimento. | Implementada |
| RN016 | A data de nascimento não poderá ser futura ou inválida. | Implementada |
| RN017 | O cadastro poderá possuir observações adicionais. | Implementada |
| RN018 | O cadastro e a vinculação do cuidador deverão ocorrer de maneira consistente. | Implementada |
| RN019 | O usuário autenticado deverá consultar a pessoa idosa por meio de seu vínculo. | Implementada e validada |

## 6. Gerenciamento de cuidadores

| ID | Regra | Status |
|---|---|---|
| RN020 | O administrador poderá convidar novos cuidadores. | Implementação documentada |
| RN021 | O administrador poderá remover cuidadores do ambiente. | Implementação documentada |
| RN022 | Um cuidador já vinculado não poderá aceitar outro vínculo simultâneo. | Implementação documentada |
| RN023 | A aceitação de um convite deverá validar sua autenticidade e disponibilidade. | Implementação documentada |

### Decisões pendentes

- Transferência da função de administrador.
- Saída voluntária de um cuidador.
- Encerramento de um ambiente de cuidado.
- Permissões específicas de edição dos dados da pessoa idosa.
- Distribuição dos convites; validade documentada de 24 horas.

## 7. Medicamentos

| ID | Regra | Status |
|---|---|---|
| RN024 | O cadastro de um medicamento deverá possuir nome, dosagem e horário. | Implementada |
| RN025 | O horário deverá ser válido no formato HH:MM. | Implementada |
| RN026 | O medicamento poderá possuir observações adicionais. | Implementada |
| RN027 | A agenda individual deverá funcionar sem conexão com a internet. | Implementada |
| RN028 | O usuário poderá consultar, cadastrar, editar e excluir seus agendamentos individuais. | Implementada |
| RN029 | O aplicativo deverá tentar programar lembretes locais conforme os horários cadastrados. | Implementada |
| RN030 | A alteração de um horário deverá atualizar o lembrete correspondente. | Implementada |
| RN031 | A exclusão de um agendamento deverá cancelar seu lembrete. | Implementada |
| RN032 | O aplicativo deverá informar quando um lembrete não puder ser programado. | Implementada |
| RN033 | Os cuidadores vinculados deverão compartilhar a agenda de medicamentos da pessoa idosa. | API e núcleo documentados; integração a confirmar |

Os lembretes são recursos auxiliares e não garantem que um medicamento foi administrado.

A administração de medicamentos deverá respeitar as orientações dos profissionais responsáveis.

## 8. Relatórios

| ID | Regra | Status |
|---|---|---|
| RN034 | O ambiente deverá permitir o registro de relatórios de cuidados. | Formulário disponível |
| RN035 | O cuidador poderá registrar informações por áudio para auxiliar a elaboração de relatórios. | Formulário disponível |
| RN036 | A inteligência artificial poderá organizar as informações fornecidas pelo cuidador. | Integração prevista no formulário; serviço a confirmar |
| RN037 | O cuidador deverá revisar o relatório gerado antes de seu armazenamento definitivo. | Revisão prevista no formulário |
| RN038 | A inteligência artificial não deverá substituir avaliações, diagnósticos ou prescrições de profissionais de saúde. | Requisito permanente |

## 9. Contatos e endereços importantes

| ID | Regra | Status |
|---|---|---|
| RN039 | O ambiente deverá permitir a centralização de contatos importantes. | Formulário disponível |
| RN040 | O ambiente deverá permitir o armazenamento de endereços relevantes para os cuidados. | Formulário disponível |

## 10. Histórico

| ID | Regra | Status |
|---|---|---|
| RN041 | O sistema deverá permitir a consulta de registros anteriores de cuidados. | A confirmar |
| RN042 | Os registros deverão permanecer associados ao ambiente de cuidado correspondente. | A confirmar |

## 11. Painel de orientações

| ID | Regra | Status |
|---|---|---|
| RN043 | O aplicativo deverá disponibilizar conteúdos educativos relacionados aos cuidados. | A confirmar |
| RN044 | Os conteúdos poderão incluir vídeos e explicações. | A confirmar |
| RN045 | Os conteúdos deverão possuir caráter educativo e não substituir orientação profissional. | Requisito permanente |

## 12. Segurança e privacidade

| ID | Regra | Status |
|---|---|---|
| RN046 | O backend deverá validar as permissões independentemente da interface mobile. | Implementação parcial |
| RN047 | Credenciais e tokens não deverão ser publicados no repositório. | Regra de desenvolvimento |
| RN048 | Dados pessoais reais não deverão ser utilizados em testes públicos. | Regra de desenvolvimento |
| RN049 | O tratamento de dados pessoais deverá respeitar os requisitos legais aplicáveis. | Planejada |

## 13. Sincronização

| ID | Regra | Status |
|---|---|---|
| RN050 | Funcionalidades locais essenciais deverão permanecer disponíveis offline. | Implementação parcial |
| RN051 | Operações compartilhadas pendentes deverão ser sincronizadas quando houver conexão. | Núcleo documentado; integração a confirmar |
| RN052 | O sistema deverá indicar quando informações compartilhadas estiverem desatualizadas. | A confirmar |
| RN053 | Conflitos de sincronização deverão ser tratados sem sobrescrever silenciosamente informações críticas. | Núcleo documentado; integração a confirmar |

## 14. Manutenção das regras

Toda alteração relevante no comportamento do aplicativo deverá ser acompanhada pela atualização deste documento.

As regras de negócio deverão servir como referência para implementação de funcionalidades, elaboração de testes e revisão de Pull Requests.

## Regras de negócio — Gerenciamento da equipe

| Identificador | Regra |
|---|---|
| RN-EQ-01 | Cada ambiente de cuidado deve possuir exatamente um administrador. |
| RN-EQ-02 | Um ambiente de cuidado pode possuir múltiplos cuidadores. |
| RN-EQ-03 | Os membros podem consultar apenas a equipe do ambiente ao qual estão vinculados. |
| RN-EQ-04 | Somente o administrador pode remover cuidadores. |
| RN-EQ-05 | O administrador não pode remover a si mesmo por meio do gerenciamento da equipe. |
| RN-EQ-06 | A remoção de um cuidador encerra seu vínculo com o ambiente, sem excluir sua conta. |
| RN-EQ-07 | A remoção exige confirmação explícita do administrador. |
| RN-EQ-08 | A consulta e a remoção de membros exigem conexão com a internet. |
| RN-EQ-09 | As permissões retornadas pelo servidor devem ser consistentes com as permissões do contexto local para apresentação da equipe. |
| RN-EQ-10 | Uma confirmação antiga não pode autorizar uma remoção após mudança de ciclo, consulta ou permissão. |
| RN-EQ-11 | A interface deve impedir remoções simultâneas dentro da mesma instância da tela. |
| RN-EQ-12 | A conclusão de uma remoção deve ser seguida de uma tentativa de atualização da equipe. |
| RN-EQ-13 | O sucesso completo da remoção exige confirmação da resposta do servidor e da ausência do cuidador na equipe atualizada. |
| RN-EQ-14 | Resultados não confirmados não devem provocar repetição automática da solicitação DELETE. |
| RN-EQ-15 | O backend é a autoridade definitiva para validar permissões e vínculos. |

## Regras de gerenciamento de convites

| ID | Regra |
|---|---|
| CONV-01 | Apenas administradores vinculados podem criar, listar e cancelar convites do próprio ambiente. |
| CONV-02 | O destinatário deve possuir uma conta cadastrada. |
| CONV-03 | O destinatário não pode possuir um vínculo ativo durante a criação do convite. |
| CONV-04 | O administrador não pode convidar a si mesmo. |
| CONV-05 | Os convites possuem validade de 24 horas. |
| CONV-06 | O código original é disponibilizado somente na resposta de criação. |
| CONV-07 | O banco armazena o hash SHA-256 do código. |
| CONV-08 | Existe no máximo um convite com status pendente por ambiente e destinatário. |
| CONV-09 | Um destinatário sem vínculo pode receber convites de ambientes diferentes. |
| CONV-10 | Um cuidador pode possuir apenas um vínculo ativo. |
| CONV-11 | Convites vencidos não podem ser aceitos ou cancelados. |
| CONV-12 | Registros aceitos, cancelados e expirados devem ser preservados. |
| CONV-13 | A remoção de um cuidador cancela seus convites pendentes válidos no ambiente. |
| CONV-14 | A remoção de um cuidador atualiza seus convites pendentes vencidos para expirado. |
| CONV-15 | A remoção do cuidador e a atualização dos convites ocorrem na mesma transação. |

### Estados dos convites

- `pendente`: convite aguardando aceitação.
- `aceito`: convite utilizado pelo destinatário.
- `cancelado`: convite invalidado antes do vencimento.
- `expirado`: convite cujo prazo de validade terminou.

A expiração é tratada sob demanda. Um convite vencido pode permanecer temporariamente com status pendente no banco, mas deve ser apresentado como expirado pela API e não pode ser utilizado.
