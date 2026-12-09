import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hostel Management API',
      version: '1.0.0',
      description: 'API documentation for the Hostel Management System',
    },
    servers: [
      {
        url: process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5003}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
          description: 'JWT access token stored in httpOnly cookie'
        }
      }
    },
    security: [
      {
        cookieAuth: []
      }
    ]
  },
  // Look for Swagger comments in all module route files
  apis: ['./src/modules/**/*.Routes.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
