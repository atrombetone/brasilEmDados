---
applyTo: "**/*.ts, **/*.html, **/*.scss, **/*.css"
---

# Padrões Angular 20+

- Confirme versão instalada e consulte APIs compatíveis com ela.
- Preferir standalone; Angular 20 já adota standalone por padrão. Não declarar `standalone: true` desnecessariamente.
- Preferir `@if`, `@for`, `@switch` em código novo.
- Usar `track` estável em `@for` quando aplicável.
- Preferir Signals para estado local e derivado; usar RxJS para fluxos assíncronos/streams quando fizer sentido.
- Preferir `input()`, `output()`, `computed()` e `inject()` quando compatíveis com a versão.
- Evitar `any`, lógica complexa em templates e chamadas HTTP em componentes visuais.
- Preferir rotas lazy-loaded para features independentes.
- Usar `NgOptimizedImage` para imagens estáticas quando adequado e suportado.
- Seguir lint, naming e organização já existentes.
- Não introduzir padrões exclusivos de Angular 21/22 em projeto Angular 20.
