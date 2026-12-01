# ReVerde – Frontend

SPA do ReVerde: plataforma de destinação de resíduos orgânicos de feiras, mercados e CEASA de Teresina para a produção agrícola urbana e periurbana.

## Stack

- React 18 + Vite, React Router, Axios
- Leaflet + react-leaflet + OpenStreetMap
- Vitest + React Testing Library, ESLint
- Docker Compose local: contêiner `reverde-frontend`

A especificação completa (telas, contrato da API) está no documento de stack do projeto (`STACK.md`, seções 2, 5 e 6.4). A API (`reverde-backend`) precisa estar rodando em `http://localhost:8000`.

## Executar localmente

```bash
cp .env.example .env
docker compose up --build
```

Acesse http://localhost:5173.
