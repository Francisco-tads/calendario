# Project memory

## Product intent & audience

- Aplicação de calendário com visão anual (2027), focada no público brasileiro: feriados nacionais, pontos facultativos e datas comemorativas (Carnaval, Cinzas, Corpus Christi).
- Usuário trabalha a partir de um modelo/referência visual e APIs públicas (BrasilAPI para feriados).
- Objetivo: calendário completo e confiável, incluindo eventos pessoais além dos feriados oficiais.

## Brand personality & voice

- Interface em português brasileiro; tom funcional e claro.
- Estética escura, moderna, inspirada em modelo fornecido pelo usuário.

## Visual design & UX direction

- Visão anual com os 12 meses em grade; destaque visual para feriados (cores distintas para feriados oficiais vs. pontos facultativos).
- Dias clicáveis com seleção; lista de detalhes dos feriados/eventos acompanhando a grade.
- Tema escuro como padrão da referência.

## Decisions, constraints & rationale

- Feriados sincronizados via BrasilAPI, com base local (fallback) para funcionar offline/sem conexão — resiliência priorizada.
- Datas calculadas localmente para 2027: Carnaval, Quarta-feira de Cinzas e Corpus Christi (27/05/2027, confirmado).
- Correção de fuso horário aplicada na inclusão de eventos para evitar deslocamento de datas (usar datas locais, não UTC).
- Preexistente: erros de lint/estilo em arquivos auxiliares fora do escopo do calendário; mantidos sem refatorar.

## Open questions & assumptions

- Assumido que feriados são do Brasil (nacionais + pontos facultativos); confirmação de escopo estadual/municipal pendente.
- Eventos pessoais existentes do projeto antigo foram preservados; modelo de persistência local ainda a validar.
- Navegação entre anos (ex.: 2026/2028) não implementada; possível evolução futura.