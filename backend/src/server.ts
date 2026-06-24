import { createApp } from './app';
import { env } from './config/env';
import { testConnection } from './config/database';

async function bootstrap() {
  try {
    await testConnection();
    console.log('✅ Conexión a PostgreSQL establecida');
  } catch (error) {
    console.error('❌ No se pudo conectar a PostgreSQL:', error);
    console.error('   Verifica tu archivo .env y que la base de datos esté corriendo.');
    process.exit(1);
  }

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${env.PORT}`);
    console.log(`📡 API disponible en http://localhost:${env.PORT}${env.API_PREFIX}`);
    console.log(`🏥 Health check: http://localhost:${env.PORT}/health`);
  });
}

bootstrap();
