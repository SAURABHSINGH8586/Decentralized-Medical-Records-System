import { getKafkaConsumer } from '../config/kafka';
import { TelemetryEvent } from '@trackit/shared';
import { AlertService } from '../service/alert.service';
import { createLogger } from '@trackit/shared';

const logger = createLogger('alert-service');
const alertService = new AlertService();

export async function startTelemetryConsumer() {
  const consumer = await getKafkaConsumer();

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        if (!message.value) {
          return;
        }

        const event: TelemetryEvent = JSON.parse(message.value.toString());
        logger.debug(`Received telemetry event for vehicle ${event.vehicleId}`);

        await alertService.processTelemetryEvent(event);
      } catch (error: any) {
        logger.error('Error processing telemetry event', {
          error: error.message,
          topic,
          partition,
          offset: message.offset,
        });
      }
    },
  });

  logger.info('Telemetry consumer started');
}
