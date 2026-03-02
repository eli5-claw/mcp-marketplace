import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('MCP Protocol Compliance (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Server Discovery', () => {
    it('should return list of servers', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/servers')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return server details by slug', async () => {
      // First get a list of servers
      const listResponse = await request(app.getHttpServer())
        .get('/api/v1/servers')
        .expect(200);

      if (listResponse.body.data.length === 0) {
        console.log('No servers available for testing');
        return;
      }

      const server = listResponse.body.data[0];
      const response = await request(app.getHttpServer())
        .get(`/api/v1/servers/${server.slug}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('slug');
      expect(response.body).toHaveProperty('capabilities');
      expect(response.body).toHaveProperty('installCommand');
    });

    it('should return 404 for non-existent server', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/servers/non-existent-server-12345')
        .expect(404);
    });
  });

  describe('Semantic Search', () => {
    it('should search servers with natural language query', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/search')
        .send({
          query: 'I need to query PostgreSQL databases',
          limit: 5,
        })
        .expect(201);

      expect(response.body).toHaveProperty('queryId');
      expect(response.body).toHaveProperty('results');
      expect(Array.isArray(response.body.results)).toBe(true);
      expect(response.body).toHaveProperty('totalResults');
    });

    it('should include confidence scores in search results', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/search')
        .send({
          query: 'file system operations',
          limit: 3,
        })
        .expect(201);

      if (response.body.results.length > 0) {
        const result = response.body.results[0];
        expect(result).toHaveProperty('scores');
        expect(result.scores).toHaveProperty('relevance');
        expect(result.scores).toHaveProperty('quality');
        expect(result.scores).toHaveProperty('popularity');
        expect(result.scores).toHaveProperty('confidence');
        expect(result).toHaveProperty('explanation');
      }
    });

    it('should filter search by categories', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/search')
        .send({
          query: 'database',
          filters: {
            categories: ['database'],
          },
          limit: 5,
        })
        .expect(201);

      expect(response.body).toHaveProperty('results');
    });
  });

  describe('Categories', () => {
    it('should return all categories', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/servers/categories')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      if (response.body.length > 0) {
        expect(response.body[0]).toHaveProperty('name');
        expect(response.body[0]).toHaveProperty('count');
      }
    });
  });

  describe('Trending', () => {
    it('should return trending servers', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/servers/trending?limit=5')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('MCP Gateway Compatibility', () => {
    it('should return servers with required MCP fields', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/servers?perPage=5')
        .expect(200);

      if (response.body.data.length > 0) {
        const server = response.body.data[0];
        // Required fields for MCP gateway
        expect(server).toHaveProperty('id');
        expect(server).toHaveProperty('slug');
        expect(server).toHaveProperty('name');
        expect(server).toHaveProperty('transport');
        expect(server).toHaveProperty('runtime');
      }
    });

    it('should support pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/servers?page=1&perPage=10')
        .expect(200);

      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('perPage');
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('totalPages');
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
    });
  });
});
