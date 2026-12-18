# Project memory

## Product intent & audience

- Aplicação de calendário para público brasileiro (início em 2027): feriados nacionais, pontos facultativos e datas comemorativas (Carnaval, Cinzas, Corpus Christi), além de eventos pessoais.
- Cada feriado inclui explicação do significado (“O que é”), exibida na ficha do dia e na listagem mensal.

## Brand personality & voice

- Interface em português brasileiro; tom funcional e claro.
- Estética escura, moderna, baseada em modelo de referência fornecido pelo usuário.

## Visual design & UX direction

- Visão mensal: um mês por vez, com navegação por setas entre janeiro e dezembro.
- Cabeçalho do mês destacado; dias grandes; domingos e feriados em vermelho; número da semana exibido.
- Cada mês tem seção própria listando feriados com tipo da data e explicação “O que é”.
- Ficha do dia selecionado mostra título, categoria e descrição.
- (Histórico) Houve versão anterior em grade anual dos 12 meses; substituída pelo formato mensal a pedido do usuário.

## Decisions, constraints & rationale

- Feriados via BrasilAPI com base local (fallback offline); descrições incluídas na base local (ex.: Tiradentes, Natal, Consciência Negra), pois a API nem sempre traz descrição.
- Datas calculadas localmente: Carnaval, Cinzas, Corpus Christi (27/05/2027).
- Correção de fuso: usar datas locais, não UTC, na inclusão de eventos.
- Preexistente: erros de lint/estilo em arquivos auxiliares fora do escopo, mantidos.
- “Erro de contexto global” anterior era renderização antiga em hot reload; código estava correto.

## Open questions & assumptions

- Assumido escopo nacional + pontos facultativos; abrangência estadual/municipal pendente de confirmação.
- Modelo de persistência de eventos pessoais ainda a validar.
- Navegação entre anos (2026/2028) não implementada; possível evolução.