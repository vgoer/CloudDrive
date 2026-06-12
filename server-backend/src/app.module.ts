import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { DatabaseModule } from './infrastructure/database/database.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { AuthModule } from './modules/auth/auth.module';
import { FilesModule } from './modules/files/files.module';
import { FoldersModule } from './modules/folders/folders.module';
import { PreviewModule } from './modules/preview/preview.module';
import { SharesModule } from './modules/shares/shares.module';
import { TrashModule } from './modules/trash/trash.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const isProduction = configService.get('NODE_ENV') === 'production';

        return {
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                winston.format.colorize({ all: !isProduction }),
                winston.format.printf(({ timestamp, level, message, context, trace }) => {
                  const ctx = context ? `[${context}]` : '';
                  const trc = trace ? `\n${trace}` : '';
                  return `${timestamp} ${level} ${ctx} ${message}${trc}`;
                }),
              ),
            }),
            ...(isProduction
              ? [
                  new winston.transports.File({
                    filename: 'logs/error.log',
                    level: 'error',
                    format: winston.format.json(),
                  }),
                  new winston.transports.File({
                    filename: 'logs/combined.log',
                    format: winston.format.json(),
                  }),
                ]
              : []),
          ],
        };
      },
    }),
    AuthModule,
    StorageModule,
    FilesModule,
    FoldersModule,
    PreviewModule,
    SharesModule,
    TrashModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
