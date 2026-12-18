# Project memory

## Product intent & audience

- Aplicação de calendário com visão anual (2027), focada no público brasileiro: feriados nacionais, pontos facultativos e datas comemorativas (Carnaval, Cinzas, Corpus Christi).
- Objetivo: calendário completo e confiável, incluindo eventos pessoais além dos feriados oficiais.
- Cada feriado inclui uma explicação do seu significado (“O que é”), exibida na ficha do dia selecionado.

## Brand personality & voice

- Interface em português brasileiro; tom funcional e claro.
- Estética escura, moderna, inspirada em modelo fornecido pelo usuário.

## Visual design & UX direction

- Visão anual com os 12 meses em grade; destaque visual para feriados (cores distintas para feriados oficiais vs. pontos facultativos).
- Dias clicáveis com seleção; ficha lateral do dia mostra título, categoria e campo “O que é” (descrição/significado do feriado).
- Tema escuro como padrão da referência.

## Decisions, constraints & rationale

- Feriados sincronizados via BrasilAPI, com base local (fallback) para funcionar offline — resiliência priorizada.
- Datas calculadas localmente para 2027: Carnaval, Quarta-feira de Cinzas e Corpus Christi (27/05/2027), cada uma com descrição própria.
- Correção de fuso horário aplicada na inclusão de eventos (usar datas locais, não UTC).
- Explicações dos feriados incluídas na base de dados local (ex.: Tiradentes, Natal, Consciência Negra) em vez de depender só da API, que nem sempre traz descrição.
- Preexistente: erros de lint/estilo em arquivos auxiliares fora do escopo; mantidos sem refatorar.
- Um erro de “contexto global” reportado no navegador era renderização antiga durante hot reload; código verificado estava correto.

## Open questions & assumptions

- Assumido escopo de feriados nacionais + pontos facultativos; confirmação de abrangência estadual/municipal pendente.
- Modelo de persistência de eventos pessoais ainda a validar.
- Navegação entre anos (2026/2028) não implementada; possível evolução futura.