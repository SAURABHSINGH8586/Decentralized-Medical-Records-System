import { getKafkaClient, KAFKA_TOPICS, TelemetryEvent } from '@trackit/shared';
import { Producer } from 'kafkajs';
import { createLogger } from '@trackit/shared';

const logger = createLogger('telemetry-service');

let producer: Producer | null = null;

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

export async function publishTelemetryEvent(event: TelemetryEvent): Promise<void> {
  const kafkaProducer = await getKafkaProducer();
  
  await kafkaProducer.send({
    topic: KAFKA_TOPICS.TELEMETRY_RAW,
    messages: [
      {
        key: event.vehicleId,
        value: JSON.stringify(event),
      },
    ],
  });

  logger.debug(`Published telemetry event for vehicle ${event.vehicleId}`);
}

export async function disconnectKafkaProducer(): Promise<void> {
  if (producer) {
    await producer.disconnect();
    producer = null;
    logger.info('Kafka producer disconnected');
  }
}
