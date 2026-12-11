import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Pocket Money – Student Expense Tracker API',
      version: '1.0.0',
      description: 'RESTful API for students to track income, categorize expenses, filter transactions, and generate monthly summaries.',
    },
    servers: [
      {
        url: 'https://pocket-money-api-t7r2.onrender.com/',
        description: 'Live Production Server (Render)',
      },
      {
        url: 'http://localhost:5000',
        description: 'Local Development Server' ,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js'], // Reads @swagger comments from your route files
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
