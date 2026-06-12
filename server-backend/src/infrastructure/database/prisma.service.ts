import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(configService: ConfigService) {
    const databaseUrl = configService.get<string>('DATABASE_URL');

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not configured');
    }

    const pool = new Pool({
      connectionString: databaseUrl,
      max: 20,
    });

    const adapter = new PrismaPg(pool);

    super({ adapter });

    this.logger.log('PrismaClient initialized with PostgreSQL adapter');
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('PrismaClient connected to database');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('PrismaClient disconnected');
  }
}
