import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const port = config.get<string>('PORT', '3000');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Back-end API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(config.get<string>('SWAGGER_PATH', 'docs'), app, () =>
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  await app.listen(port, async () => {
    console.log(`Swagger UI is enabled at ${await app.getUrl()}/docs`);
    console.log(
      `Application is running on: ${await app.getUrl()} port: ${port}`,
    );
  });
}
await bootstrap();
