import dotenv from 'dotenv'
import axios from 'axios'

dotenv.config({ quiet: true })

/** O Elasticsearch é uma API REST: o cliente é só um Axios apontado para elasticsearch_host:9200 (data-network) */
export default axios.create({
    baseURL: `http://${process.env.ELASTIC_HOST ?? 'elasticsearch_host'}:${process.env.ELASTIC_PORT ?? 9200}`,
    headers: { 'Content-Type': 'application/json' }
})
