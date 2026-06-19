export interface AppConfig {
  port: number;
  nodeEnv: string;
  database: {
    url: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  assignment: {
    timeoutMs: number;
  };
}

export const configuration = (): AppConfig => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/webwork_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'webwork_co_super_secret_jwt_key_senior_dev_evaluation',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  assignment: {
    timeoutMs: parseInt(process.env.ASSIGNMENT_TIMEOUT_MS || '30000', 10),
  },
});
