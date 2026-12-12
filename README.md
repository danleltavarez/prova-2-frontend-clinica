# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Daniel de Oliveira Tavares Junior | 6325032 | https://github.com/danleltavarez | projeto individual: API, websocket, workers, MCP, Docker, observabilidade e telas |

## Tema

Clínica médica: pacientes acompanham médicos, marcam consultas e conversam no chat da sala de cada médico.
Entidades: usuário, especialidade, médico, consulta (e mensagem). Relação N×N: usuário ↔ médico (pivô `user_doctors`).
1×N: especialidade → médicos e usuário → consultas. Imagem: campo `photo` da entidade médico.

## Como rodar (do zero)

```sh
git clone https://github.com/danleltavarez/prova-2-frontend-clinica.git
cd prova-2-frontend-clinica
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

A primeira subida baixa as imagens e leva alguns minutos (o Elasticsearch é o mais lento). O `docker compose run`
espera Postgres, RabbitMQ, Elasticsearch e Redis ficarem saudáveis (healthcheck) antes de rodar o comando.

Rodando, os containers somam cerca de 1,3 GB de memória; deixe pelo menos 2 GB livres para o Docker. O
`nodecommand-container` aparece como `Exited (0)` depois do `up`: é o esperado, ele só mostra a ajuda e termina.

Variáveis do `.env` que **precisam ser preenchidas**: nenhuma. O `.env.example` já vem com valores que funcionam
localmente; troque as senhas e o `JWT_SECRET` se for publicar.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha `admin`) · painel "Clínica · Observabilidade" |
| Painel do RabbitMQ | http://localhost:15672 (usuário `clinica`, senha `troque-esta-senha`) |
| Servidor MCP | http://localhost:3003/mcp |

Portas publicadas: só Nginx, MCP, Grafana e o painel do RabbitMQ (a porta 5672 da fila **não** é publicada).
Opcional, para desenvolvimento: `docker compose --profile dev up -d` sobe também o servidor de HMR do Vite em
http://localhost:5173. Ele publica a porta 5173 porque é o navegador do desenvolvedor que precisa chegar nele; não
sobe no `up` normal.

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`
(também existem `maria@exemplo.com` e `joao@exemplo.com`, mesma senha: use para testar o chat em duas abas/janelas anônimas)

## Telas

| View | URL |
| --- | --- |
| V1 Login e cadastro | `/login` |
| V2 Lista paginada de médicos (selo HIT/MISS) e CRUD de médicos | `/doctors` |
| V3 Meu perfil | `/profile` |
| V4 Upload da foto do médico | `/photo` |
| V5 Minhas consultas (`/me/appointments`) | `/appointments` |
| V6 Especialidades (CRUD) | `/specialties` |
| V7 Meus médicos (N×N) | `/my-doctors` |
| V8 Busca (Elasticsearch, debounce 300 ms) | `/search` |
| V9 Chat da sala do médico | `/chat` |

## API

O frontend chama `/api/...`; o Nginx remove o prefixo e repassa ao `nodeweb`. Tudo, menos `POST /login` e
`POST /users`, exige o cookie `auth_token`.

| Método e rota | Faz |
| --- | --- |
| `POST /login` | confere a senha com bcrypt e devolve `{ token, expiresIn }` (o frontend grava o cookie) |
| `POST /users` | cadastro público (senha com bcrypt) |
| `GET/PUT/DELETE /me` | o próprio perfil (id vem do token) |
| `GET/POST /me/appointments`, `PUT/DELETE /me/appointments/:id` | consultas do usuário |
| `GET /me/doctors`, `POST /me/doctors` (`{ doctorIds: [] }`), `DELETE /me/doctors/:id` | N×N |
| `GET /doctors?page=&limit=` (cache, `X-Cache`), `GET/PUT/DELETE /doctors/:id`, `POST /doctors` | médicos |
| `POST /doctors/:id/photo` (multipart, campo `image`), `GET /doctors/:id/photo` | upload e download da imagem |
| `GET /specialties?page=&limit=` (cache, `X-Cache`), `GET/PUT/DELETE /specialties/:id`, `POST /specialties` | especialidades |
| `GET /search/doctors?q=` | busca no Elasticsearch (`multi_match` + `fuzziness`), paginada |
| `GET /rooms/:id/messages` | histórico do chat da sala (só quem acompanha o médico) |
| `GET /metrics` | só o Prometheus, pela data-network |

## Como provar cada servidor

Para os `curl` da API, pegue um token e guarde num cookie:

```sh
TOKEN=$(curl -s -X POST http://localhost:8080/api/login -d "email=teste@exemplo.com&password=123456" | sed 's/.*"token":"\([^"]*\)".*/\1/')
```

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira) | `docker network inspect $(basename $PWD)_edge-network --format '{{range .Containers}}{{.Name}} {{end}}'` | nginx, nodeweb, nodewebsocket, nodemcp, grafana |
| Redes (dados) | `docker network inspect $(basename $PWD)_data-network --format '{{range .Containers}}{{.Name}} {{end}}'` | nodeweb, nodewebsocket, nodemcp, workers, postgres, rabbitmq, elasticsearch, redis, prometheus, grafana |
| Banco escondido | `nc -zv localhost 5432`, `nc -zv localhost 9200`, `nc -zv localhost 6379` | recusa |
| Nginx não alcança o banco | `docker compose exec nginx-container nc -zv postgres_host 5432` | falha (bad address) |
| nodeweb é a ponte | `docker compose exec nodeweb-container nc -zv postgres_host 5432` | succeeded |
| `/metrics` fechado | `curl -i http://localhost:8080/api/metrics` | 404 |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` (depois rode migrate/seed/reindex de novo) | o site volta sozinho em :8080 |
| Fila e worker (Elastic) | crie/edite um médico em `/doctors` e rode `docker compose logs nodeworkersyncelastic-container` | `SyncElasticJob: médico N -> created/updated` |
| Sem worker, sem índice | `docker compose stop nodeworkersyncelastic-container`, crie um médico, busque por ele em `/search` (não aparece); `docker compose start nodeworkersyncelastic-container` e ele aparece | o índice só muda pelo Job |
| Fila e worker (chat) | mande uma mensagem no chat e rode `docker compose logs nodeworkersavemessage-container` | `SaveMessageJob: mensagem N ... gravada` |
| Websocket | `teste@` numa janela e `maria@` numa janela anônima, os dois em `/chat` na "Sala de Ana Beatriz Souza" | mensagem, lista de online e "digitando…" nas duas |
| Websocket sem token | `curl -s "http://localhost:8080/socket.io/?EIO=4&transport=polling"` | `{"message":"Token ausente"}` no pacote de erro |
| Elasticsearch | tela `/search` (tente `cardiolgia`) ou `curl -s -b "auth_token=$TOKEN" "http://localhost:8080/api/search/doctors?q=pediatra"` | resultados paginados |
| Cache Redis | `curl -s -o /dev/null -D - -b "auth_token=$TOKEN" "http://localhost:8080/api/doctors?page=1&limit=5" \| grep -i x-cache` duas vezes | `X-Cache: MISS` e depois `HIT` |
| MCP `tools/list` | ver abaixo | as 3 Tools |
| MCP `tools/call` | ver abaixo | médicos encontrados |
| Observabilidade | Grafana (:3002) → Dashboards → "Clínica · Observabilidade" | req/s por rota, taxa de erro 4xx/5xx, taxa de acerto do cache, jobs despachados |

### MCP

```sh
curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_medicos","arguments":{"termo":"cardio","limite":3}}}'
```

Para conectar no Claude Code: `claude mcp add --transport http clinica http://localhost:3003/mcp`.
Pergunta de exemplo: *"O que foi conversado na sala da Dra. Ana Beatriz?"*. A IA chama `buscar_medicos` para achar o
id e depois `ultimas_mensagens_da_sala`.

### Resultados obtidos

Saídas reais, de uma subida do zero numa pasta limpa em 12/12/2026, seguindo só este README.

**Redes** (nomes sem o prefixo do projeto e o sufixo `-container-1`):

```text
edge-network: nginx nodeweb nodewebsocket nodemcp grafana
data-network: nodeweb nodewebsocket nodemcp nodeworkersavemessage nodeworkersyncelastic
              postgres rabbitmq elasticsearch redis prometheus grafana

$ docker compose exec nginx-container nc -zv postgres_host 5432
nc: bad address 'postgres_host'

$ docker compose exec nodeweb-container nc -zv postgres_host 5432
Connection to postgres_host (172.23.0.3) 5432 port [tcp/postgresql] succeeded!
```

Do host, as portas 9200 e 6379 recusam. Se a 5432 responder, é um Postgres instalado na própria máquina: o do projeto
não publica porta, e `docker compose ps postgres-container` mostra só `5432/tcp`, sem `->`.

**Workers:**

```text
nodeworkersyncelastic   | SyncElasticJob: médico 10 -> created
nodeworkersyncelastic   | SyncElasticJob: médico 10 -> deleted
nodeworkersavemessage   | SaveMessageJob: mensagem 4 do usuário 1 gravada na sala 1
```

Com o worker `sync-elastic` parado, um médico novo não aparece na busca (total 0); religado, aparece (total 1).

**Cache:** `X-Cache: MISS` na primeira leitura e `X-Cache: HIT` na segunda.

**MCP, `tools/list`:** `buscar_medicos`, `listar_especialidades`, `ultimas_mensagens_da_sala`.

**MCP, `tools/call`** de `buscar_medicos` com `{"termo":"cardio"}`: total 2, Ana Beatriz Souza e Carlos Eduardo Lima.

**Pergunta feita à IA (Claude):** *"O que foi conversado na sala da Dra. Ana Beatriz?"*

1. Escolheu `buscar_medicos` com `{"termo":"Ana Beatriz"}` e achou o id 1.
2. Escolheu `ultimas_mensagens_da_sala` com `{"sala":1}`.
3. Resposta: Maria perguntou se alguém já tinha feito o exame de esforço com a Dra. Ana; João disse que fez na semana
   passada e foi tranquilo; o Usuário de Teste agradeceu pelas dicas.

## Estrutura

```text
docker-compose.yml  .env.example  docker/           # Dockerfile Node, Nginx (do curso), Prometheus, Grafana
_web.js _websocket.js _worker.js _command.js _mcp.js # os 5 entrypoints
app/Http/Controllers  app/Http/Middlewares          # Controllers (um por arquivo) e o AuthMiddleware único
app/Events/Chat                                     # chat:join, chat:message, chat:typing
app/Jobs                                            # SaveMessageJob, SyncElasticJob
app/Commands                                        # migrate, seed, reindex
app/Tools                                           # buscar_medicos, listar_especialidades, ultimas_mensagens_da_sala
app/Services                                        # regra de negócio compartilhada
app/Models  database/                               # Sequelize, migrations, seed, conexões
utils/                                              # createEvent/Job/Tool/Command e loadEvents/Jobs/Commands/Tools
resources/                                          # Vite: páginas .html e js/ (api, components, hooks, pages, types)
docs/modelo.md  docs/arquitetura.md                 # diagramas
```

Verificação dos tipos: `npx tsc --noEmit` (strict, sem `any`).

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada.
