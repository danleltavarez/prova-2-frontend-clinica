# Arquitetura · Clínica

Cada entrypoint é um processo com container próprio e a sua unidade de execução:

| Entrypoint | Container | Unidade | Pasta |
| --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller (+ Middleware) | `app/Http/Controllers` |
| `_websocket.js` | `nodewebsocket-container` | Event | `app/Events/Chat` |
| `_worker.js --queue=save-message` | `nodeworkersavemessage-container` | Job (`SaveMessageJob`) | `app/Jobs` |
| `_worker.js --queue=sync-elastic` | `nodeworkersyncelastic-container` | Job (`SyncElasticJob`) | `app/Jobs` |
| `_command.js` | `nodecommand-container` (efêmero) | Command | `app/Commands` |
| `_mcp.js` | `nodemcp-container` | Tool | `app/Tools` |

```mermaid
flowchart LR
    browser([Navegador]):::ext
    ai([IA / harness MCP]):::ext

    subgraph host[Portas publicadas no host]
        p8080[":8080"]
        p3003[":3003"]
        p3002[":3002"]
        p15672[":15672"]
    end

    vite["nodevitecompiler<br/>vite build --watch<br/>(sem rede)"]
    pubvol[("public-volume")]

    subgraph edge[edge-network · fronteira]
        nginx["nginx<br/>serve public-volume<br/>/api/ → nodeweb<br/>/socket.io/ → websocket"]
        grafana["grafana"]
    end

    subgraph bridge[Ponte: nas DUAS redes]
        web["nodeweb · _web.js<br/>Controllers"]
        ws["nodewebsocket · _websocket.js<br/>Events: chat:join, chat:message, chat:typing"]
        mcp["nodemcp · _mcp.js<br/>Tools: buscar_medicos,<br/>listar_especialidades,<br/>ultimas_mensagens_da_sala"]
    end

    subgraph data[data-network · dados · sem ports]
        pg[("postgres")]
        es[("elasticsearch")]
        redis[("redis")]
        rabbit{{"rabbitmq<br/>exchange fanout 'notifications'<br/>filas save-message, sync-elastic"}}
        wsave["nodeworkersavemessage<br/>SaveMessageJob"]
        wsync["nodeworkersyncelastic<br/>SyncElasticJob"]
        cmd["nodecommand · _command.js<br/>migrate, seed, reindex"]
        prom["prometheus"]
    end

    browser --> p8080 --> nginx
    ai --> p3003 --> mcp
    browser --> p3002 --> grafana
    browser --> p15672 --> rabbit

    vite -- escreve --> pubvol
    pubvol -- lê (ro) --> nginx
    nginx --> web
    nginx --> ws

    web --> pg
    web --> redis
    web --> es
    web -- "dispatch SyncElasticJob" --> rabbit
    mcp --> pg
    mcp --> es
    cmd --> pg
    cmd -- "reindex: dispatch" --> rabbit
    rabbit --> wsync --> es
    rabbit --> wsave --> pg
    prom -- "pull /metrics" --> web
    grafana --> prom

    classDef ext fill:#fff,stroke:#999,stroke-dasharray: 4 3
```

## Caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant N as Nginx
    participant W as nodewebsocket (Event chat:message)
    participant X as RabbitMQ exchange "notifications" (fanout)
    participant Q as Fila dinâmica de cada websocket
    participant B as Navegadores da sala
    participant S as Fila save-message
    participant K as nodeworkersavemessage (SaveMessageJob)
    participant P as Postgres

    A->>N: socket.emit("chat:message", {roomId, text}) + cookie auth_token
    N->>W: /socket.io/ (handshake já validou o JWT)
    W->>X: notify("chat:message", {roomId, userId, name, text, sentAt})
    X->>Q: cópia para a fila de CADA servidor websocket
    Q->>B: io.to("room:<id>").emit("chat:message")
    W->>S: SaveMessageJob.dispatch("save-message", payload)
    S->>K: consume
    K->>P: MessageService.save → INSERT messages
```

## Redes

| Container | edge-network | data-network | Porta publicada |
| --- | --- | --- | --- |
| nginx | sim | não | 8080 |
| nodevitecompiler | não | não | não (`network_mode: none`) |
| nodeweb, nodewebsocket | sim | sim (ponte) | não |
| nodemcp | sim | sim (ponte) | 3003 |
| nodeworkersavemessage, nodeworkersyncelastic, nodecommand | não | sim | não |
| postgres, elasticsearch, redis | não | sim | não |
| rabbitmq | não | sim | só o painel 15672 |
| prometheus | não | sim | não |
| grafana | sim | sim | 3002 |
