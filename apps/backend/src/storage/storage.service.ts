import { Injectable, OnModuleInit } from '@nestjs/common'
import { Client } from 'minio'

@Injectable()
export class StorageService implements OnModuleInit {
  private client: Client
  private bucket: string

  constructor() {
    const endpoint = process.env.STORAGE_ENDPOINT || 'http://minio:9000'
    const url = new URL(endpoint)
    const useSSL = url.protocol === 'https:'
    const port = Number(url.port || (useSSL ? 443 : 80))
    const accessKey = process.env.STORAGE_ACCESS_KEY || ''
    const secretKey = process.env.STORAGE_SECRET_KEY || ''
    this.bucket = process.env.STORAGE_BUCKET || 'greennote'
    this.client = new Client({
      endPoint: url.hostname,
      port,
      useSSL,
      accessKey,
      secretKey,
    })
  }

  async onModuleInit() {
    if (process.env.STORAGE_AUTO_INIT !== 'true') return
    try {
      const exists = await this.client.bucketExists(this.bucket)
      if (!exists) {
        await this.client.makeBucket(this.bucket, 'us-east-1')
      }
    } catch (err) {
      console.warn('minio init failed')
    }
  }

  async presignPut(key: string, contentType: string) {
    const url = await this.client.presignedPutObject(this.bucket, key, 60 * 10)
    return url
  }

  async presignGet(key: string) {
    const url = await this.client.presignedGetObject(this.bucket, key, 60 * 10)
    return url
  }
}
