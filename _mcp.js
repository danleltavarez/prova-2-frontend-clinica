import { Command } from 'commander'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import bootstrap from './bootstrap/app.js'
import loadTools from './utils/loadTools.js'

/** Entrypoint MCP: expõe as Tools (app/Tools) para uma IA. Não conhece nenhuma Tool. */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
    .name('mcp')
    .option('--transport <transport>', '"http" (rede) ou "stdio" (processo local)', 'http')
    .option('--port <port>', 'Porta do servidor MCP (http)', '3003')
    .parse(process.argv)

const { transport, port } = program.opts()
const tools = await loadTools(path.join(__dirname, 'app', 'Tools'))

// No stdio a saída padrão é o protocolo: log só no stderr
const log = (...args) => console.error(...args)

const createMcpServer = () => {
    const server = new McpServer({ name: 'clinica', version: '1.0.0' })

    for (const tool of tools) {
        server.registerTool(tool.name, { description: tool.description, inputSchema: tool.input }, async (args) => {
            try {
                const result = await tool.handle(args)
                return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
            } catch (error) {
                log(`Erro na Tool ${tool.name}:`, error)
                return { isError: true, content: [{ type: 'text', text: `Erro em ${tool.name}: ${error.message}` }] }
            }
        })
    }

    return server
}

const startStdio = async () => {
    await createMcpServer().connect(new StdioServerTransport())
    log(`MCP (stdio) com ${tools.length} Tools`)
}

const startHttp = () => {
    const app = express()
    app.use(express.json())

    // Sem sessão: cada POST /mcp é uma chamada JSON-RPC independente
    app.post('/mcp', async (request, response) => {
        const server = createMcpServer()
        const httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

        response.on('close', () => {
            httpTransport.close()
            server.close()
        })

        await server.connect(httpTransport)
        await httpTransport.handleRequest(request, response, request.body)
    })

    app.all('/mcp', (request, response) => {
        response.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Método não permitido' }, id: null })
    })

    app.listen(Number(port), () => log(`MCP (http) com ${tools.length} Tools em http://0.0.0.0:${port}/mcp`))
}

const starters = { stdio: startStdio, http: startHttp }
await (starters[transport] ?? startHttp)()
