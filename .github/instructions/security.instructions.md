---
applyTo: "**/*.ts, **/*.html, **/*.json, **/*.env*"
---

# Segurança frontend

- Nunca incluir segredos, chaves privadas ou credenciais no código cliente.
- Tratar respostas de API, query params, conteúdo do usuário e arquivos como não confiáveis.
- Evitar `innerHTML`, `bypassSecurityTrust*` e manipulação direta do DOM.
- Não armazenar tokens em localStorage por conveniência sem análise explícita de risco.
- Não registrar tokens, dados pessoais ou payloads sensíveis.
- Guards e ocultação de elementos são UX; autorização real deve ser feita no backend.
- Validar redirecionamentos e URLs externas.
- Não implementar CORS no cliente nem tratar CORS como autorização.
- Revisar dependências e scripts externos.
