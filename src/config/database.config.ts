import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs('database', (): TypeOrmModuleOptions => {
  const url = process.env.DATABASE_URL;

  // Common options for both URI and individual config
  const commonOptions = {
    type: 'postgres' as const,
    autoLoadEntities: true,
    // Set to true only in development. In production, use migrations!
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.NODE_ENV !== 'production',
  };

  // If connection URL is provided (e.g. Neon, Heroku, Render)
  if (url) {
    const hasSSL = url.includes('sslmode=require') || process.env.DB_SSL === 'true';
    return {
      ...commonOptions,
      url,
      ssl: hasSSL ? { rejectUnauthorized: false } : false,
    };
  }

  // Fallback to individual parameters (useful for AWS RDS, Local dev, etc.)
  const isSSL = process.env.DB_SSL === 'true';
  return {
    ...commonOptions,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'yotable_db',
    ssl: isSSL ? { rejectUnauthorized: false } : false,
  };
});
