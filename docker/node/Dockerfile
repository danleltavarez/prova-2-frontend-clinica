# Uma imagem para todos os processos Node (web, websocket, workers, mcp, command e o compilador do Vite).
# Cada container do docker-compose escolhe o SEU entrypoint no "command:".
FROM node:24

# nc: usado só para provar as redes (o nodeweb alcança o banco, o Nginx não)
RUN apt-get update && apt-get install -y --no-install-recommends netcat-openbsd && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instala as dependências em tempo de build (camada em cache enquanto o package.json não muda)
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# O código vai junto na imagem: o projeto sobe sem depender de nada na máquina
COPY . .
