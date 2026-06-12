import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StorageAdapter } from './storage-adapter.interface';
import { LocalStorageAdapter } from './local-storage.adapter';
import { S3StorageAdapter } from './s3-storage.adapter';

@Global()
@Module({
  providers: [
    {
      provide: 'StorageAdapter',
      inject: [ConfigService],
      useFactory: (configService: ConfigService): StorageAdapter => {
        const endpoint = configService.get<string>('RUSTFS_ENDPOINT_URL');
        if (endpoint) {
          return new S3StorageAdapter(configService);
        }
        return new LocalStorageAdapter(configService);
      },
    },
  ],
  exports: ['StorageAdapter'],
})
export class StorageModule {}
