import {Kafka} from "kafkajs"

const kafka = new Kafka({
    clientId:"ledger-app",
    brokers:[]
})