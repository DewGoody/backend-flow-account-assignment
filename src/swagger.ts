import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "SME Project API",
      version: "1.0.0",
      description: "API documentation for the Product Management System",
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Development server",
      },
    ],
  },
  apis: ["./src/**/*.ts"], // Files containing annotations
};

export const swaggerSpec = swaggerJsdoc(options);
