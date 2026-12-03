import {Kafka} from "kafkajs"

export const kafka = new Kafka({
    clientId:"ledger-app",
    brokers:['localhost:9092']
})

export const producer = kafka.producer()

export async function connectProducer() {
  await producer.connect()
  console.log('✅ Kafka producer connected')
}

export async function sendAuditLog(action, data,user) {
    // action: AUDIT_ACTIONS.USER_REGISTERED,
    //     actor: user._id, // self-registration: the new user is the actor
    //     actorEmail: user.email,
    //     resource: { type: "User", id: user._id },
    //     description: `New account created for ${user.email}`,
    //     metadata: { name: user.name },
  try {
    await producer.send({
      topic: 'audit-logs',
      messages: [
        {
          key: data.userId ? String(data.userId) : null,
          value: JSON.stringify({
            action,
            data,
            resource: { type: "User", id: user._id },
            metadata: user.name,
            description: `New account created for ${user.email}`
          }),
        },
      ],
    })
  } catch (err) {
    console.error('❌ Kafka audit log failed:', err.message)
  }
}
