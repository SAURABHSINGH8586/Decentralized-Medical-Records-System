import { getKafkaClient, KAFKA_TOPICS, TelemetryEvent, AlertEvent } from '@trackit/shared';
import { Producer, Consumer } from 'kafkajs';
import { createLogger } from '@trackit/shared';

const logger = createLogger('alert-service');

let producer: Producer | null = null;
let consumer: Consumer | null = null;

export async function getKafkaProducer(): Promise<Producer> {
  if (!producer) {
    const kafka = getKafkaClient();
    producer = kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });

    await producer.connect();
    logger.info('Kafka producer connected');
  }

  return producer;
}

export async function getKafkaConsumer(): Promise<Consumer> {
  if (!consumer) {
    const kafka = getKafkaClient();
    consumer = kafka.consumer({
      groupId: 'alert-service-telemetry-consumers',
      sessionTimeout: 30000,
      heartbeatInterval: 3000,
    });

    await consumer.connect();
    await consumer.subscribe({ topic: KAFKA_TOPICS.TELEMETRY_RAW, fromBeginning: false });
    logger.info('Kafka consumer connected and subscribed to telemetry.raw');
  }

  return consumer;
}

export async function publishAlertEvent(event: AlertEvent): Promise<void> {
  const kafkaProducer = await getKafkaProducer();
  
  await kafkaProducer.send({
    topic: KAFKA_TOPICS.ALERTS_EVENTS,
    messages: [
      {
        key: event.vehicleId,
        value: JSON.stringify(event),
      },
    ],
  });

  logger.debug(`Published alert event: ${event.type} for vehicle ${event.vehicleId}`);
}

export async function disconnectKafka(): Promise<void> {
  if (producer) {
    await producer.disconnect();
    producer = null;
    logger.info('Kafka producer disconnected');
  }
  if (consumer) {
    await consumer.disconnect();
    consumer = null;
    logger.info('Kafka consumer disconnected');
  }
}
