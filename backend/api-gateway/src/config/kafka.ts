import { getKafkaClient, KAFKA_TOPICS, TelemetryEvent, AlertEvent } from '@trackit/shared';
import { Consumer } from 'kafkajs';
import { createLogger } from '@trackit/shared';
import { Server as SocketIOServer } from 'socket.io';

const logger = createLogger('api-gateway');

let consumer: Consumer | null = null;

export async function getKafkaConsumer(): Promise<Consumer> {
  if (!consumer) {
    const kafka = getKafkaClient();
    consumer = kafka.consumer({
      groupId: 'gateway-telemetry-consumers',
      sessionTimeout: 30000,
      heartbeatInterval: 3000,
    });

    await consumer.connect();
    await consumer.subscribe({ topic: KAFKA_TOPICS.TELEMETRY_RAW, fromBeginning: false });
    await consumer.subscribe({ topic: KAFKA_TOPICS.ALERTS_EVENTS, fromBeginning: false });
    logger.info('Kafka consumer connected and subscribed to topics');
  }

  return consumer;
}

export async function startKafkaConsumers(io: SocketIOServer) {
  const kafkaConsumer = await getKafkaConsumer();

  await kafkaConsumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        if (!message.value) {
          return;
        }

        if (topic === KAFKA_TOPICS.TELEMETRY_RAW) {
          const event: TelemetryEvent = JSON.parse(message.value.toString());
          io.to('admin').emit('vehicle:update', event);
          logger.debug(`Broadcasted vehicle update for ${event.vehicleId}`);
        } else if (topic === KAFKA_TOPICS.ALERTS_EVENTS) {
          const event: AlertEvent = JSON.parse(message.value.toString());
          io.to('admin').emit('alert:new', event);
          logger.debug(`Broadcasted alert: ${event.type} for vehicle ${event.vehicleId}`);
        }
      } catch (error: any) {
        logger.error('Error processing Kafka message', {
          error: error.message,
          topic,
          partition,
          offset: message.offset,
        });
      }
    },
  });

  logger.info('Kafka consumers started for WebSocket broadcasting');
}

export async function disconnectKafkaConsumer(): Promise<void> {
  if (consumer) {
    await consumer.disconnect();
    consumer = null;
    logger.info('Kafka consumer disconnected');
  }
}
