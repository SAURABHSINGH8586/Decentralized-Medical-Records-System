import { Kafka, KafkaConfig } from 'kafkajs';
import { getEnv } from '../config/env';
import { createLogger } from '../logging/logger';

const logger = createLogger('kafka');

let kafkaInstance: Kafka | null = null;

export function getKafkaClient(): Kafka {
  if (!kafkaInstance) {
    const env = getEnv();
    const brokers = env.KAFKA_BROKERS.split(',').map(b => b.trim());
    
    const config: KafkaConfig = {
      clientId: `trackit-${process.env.SERVICE_NAME || 'unknown'}`,
      brokers,
      retry: {
        retries: 8,
        initialRetryTime: 100,
        multiplier: 2,
      },
    };
    
    kafkaInstance = new Kafka(config);
    logger.info(`Kafka client initialized with brokers: ${brokers.join(', ')}`);
  }
  
  return kafkaInstance;
}
