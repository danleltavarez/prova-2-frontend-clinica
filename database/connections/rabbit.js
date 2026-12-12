import dotenv from 'dotenv'
import { connect as amqpConnect } from 'amqplib'
import { sleep } from '../../utils/sleep.js'

dotenv.config({ quiet: true })

const MAX_ATTEMPTS = 15
const RETRY_SECONDS = 3

let connection = null
let channel = null

const options = () => ({
    protocol: 'amqp',
    hostname: process.env.RABBITMQ_HOST ?? 'rabbitmq_host',
    port: Number(process.env.RABBITMQ_PORT ?? 5672),
    username: process.env.RABBITMQ_USER,
    password: process.env.RABBITMQ_PASSWORD
})

const tryConnect = async (attempt) => {
    try {
        return await amqpConnect(options())
    } catch (error) {
        if (attempt >= MAX_ATTEMPTS) {
            throw error
        }
        console.warn(`RabbitMQ indisponível (tentativa ${attempt}/${MAX_ATTEMPTS}), nova tentativa em ${RETRY_SECONDS}s`)
        await sleep(RETRY_SECONDS)
        return tryConnect(attempt + 1)
    }
}

const connect = async () => {
    connection = connection ?? await tryConnect(1)
    return connection
}

const getChannel = async () => {
    const conn = await connect()
    channel = channel ?? await conn.createChannel()
    return channel
}

const isConnected = () => connection !== null

/** Producer do exchange fanout: a mensagem é copiada para TODAS as filas ligadas a ele */
const notify = async (exchange, event, payload) => {
    const ch = await getChannel()
    await ch.assertExchange(exchange, 'fanout', { durable: false })
    return ch.publish(exchange, '', Buffer.from(JSON.stringify({ event, payload })))
}

/** Consumer do exchange: cria uma fila DINÂMICA (nome vazio, exclusiva) só deste processo */
const subscribe = async (exchange, onNotification) => {
    const ch = await getChannel()
    await ch.assertExchange(exchange, 'fanout', { durable: false })
    const { queue } = await ch.assertQueue('', { exclusive: true })
    await ch.bindQueue(queue, exchange, '')

    return ch.consume(queue, (msg) => {
        if (!msg) {
            return
        }
        const { event, payload } = JSON.parse(msg.content.toString())
        onNotification(event, payload)
    }, { noAck: true })
}

/** Entrega uma mensagem numa fila nomeada (durável): é assim que um Job chega ao worker */
const publish = async (queue, message) => {
    const ch = await getChannel()
    await ch.assertQueue(queue, { durable: true })
    return ch.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true })
}

const consume = async (queue, onMessage) => {
    const ch = await getChannel()
    await ch.assertQueue(queue, { durable: true })
    await ch.prefetch(1)

    return ch.consume(queue, async (msg) => {
        if (!msg) {
            return
        }
        await onMessage(msg)
        ch.ack(msg)
    })
}

const close = async () => {
    if (channel) {
        await channel.close()
        channel = null
    }
    if (connection) {
        await connection.close()
        connection = null
    }
}

export default { connect, isConnected, notify, subscribe, publish, consume, close }
