import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { routes } from './routes';
import { errorMiddleware } from './middlewares/errorMiddleware';
import { prisma } from './lib/prisma';

import swaggerUi from 'swagger-ui-express';
import swaggerFile from './swagger.json';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Rota da documentação Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.use(routes);

// O errorMiddleware captura o que o seu 'resolve' lançar
app.use(errorMiddleware);

async function bootstrap() {
  try {
    // Tenta conectar ao banco de dados
    await prisma.$connect();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso.');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📄 Documentação disponível em: http://localhost:${PORT}/docs`);
    });
  } catch (error) {
    console.error('❌ Falha ao conectar no banco de dados durante a inicialização:', error);
    await prisma.$disconnect();
    process.exit(1); 
  }
}

bootstrap();