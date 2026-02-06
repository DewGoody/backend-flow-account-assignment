import bodyParser from "body-parser";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { ProductController } from "./modules/product/product.controller.js";
import { ProductService } from "./modules/product/product.service.js";
import { swaggerSpec } from "./swagger.js";

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Swagger Documentation Route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         sku:
 *           type: string
 *         price:
 *           type: number
 *         stock:
 *           type: integer
 *         category:
 *           type: string
 *           enum: ["อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"]
 *         createdAt:
 *           type: string
 *           format: date-time
 *     CreateProductDto:
 *       type: object
 *       required:
 *         - name
 *         - sku
 *         - price
 *         - stock
 *         - category
 *       properties:
 *         name:
 *           type: string
 *         sku:
 *           type: string
 *           minLength: 3
 *         price:
 *           type: number
 *           minimum: 0.01
 *         stock:
 *           type: integer
 *           minimum: 0
 *         category:
 *           type: string
 *           enum: ["อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"]
 *     SellProductDto:
 *       type: object
 *       required:
 *         - productId
 *         - quantity
 *       properties:
 *         productId:
 *           type: string
 *         quantity:
 *           type: integer
 *           minimum: 1
 *     BulkPriceUpdateDto:
 *       type: object
 *       required:
 *         - updates
 *       properties:
 *         updates:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               price:
 *                 type: number
 */

// "Module" Registration - mimicking Nest.js structure manually
const initProductModule = () => {
  const productService = new ProductService();
  const productController = new ProductController(productService);

  const router = express.Router();

  /**
   * @swagger
   * /api/products:
   *   get:
   *     summary: List all products
   *     tags: [Products]
   *     parameters:
   *       - in: query
   *         name: category
   *         schema:
   *           type: string
   *           enum: ["อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"]
   *         description: Filter by category
   *     responses:
   *       200:
   *         description: List of products
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Product'
   */
  router.get("/", productController.getAllProducts);

  /**
   * @swagger
   * /api/products:
   *   post:
   *     summary: Create a new product
   *     tags: [Products]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateProductDto'
   *     responses:
   *       201:
   *         description: The created product
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Product'
   *       400:
   *         description: Validation error
   */
  router.post("/", productController.createProduct);

  /**
   * @swagger
   * /api/products/sell:
   *   post:
   *     summary: Sell a product (deduct stock)
   *     tags: [Products]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/SellProductDto'
   *     responses:
   *       200:
   *         description: The sold product with updated stock
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Product'
   *       400:
   *         description: Invalid input or insufficient stock
   */
  router.post("/sell", productController.sellProduct);

  /**
   * @swagger
   * /api/products/search:
   *   get:
   *     summary: Search products
   *     tags: [Products]
   *     parameters:
   *       - in: query
   *         name: keyword
   *         schema:
   *           type: string
   *         description: Keyword to search in name or SKU
   *     responses:
   *       200:
   *         description: Search results
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Product'
   */
  router.get("/search", productController.searchProducts);

  /**
   * @swagger
   * /api/products/bulk-price-update:
   *   put:
   *     summary: Bulk update product prices
   *     tags: [Products]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/BulkPriceUpdateDto'
   *     responses:
   *       200:
   *         description: Update summary
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 successCount:
   *                   type: integer
   *                 updatedProducts:
   *                   type: array
   *                   items:
   *                     $ref: '#/components/schemas/Product'
   */
  router.put("/bulk-price-update", productController.bulkPriceUpdate);

  app.use("/api/products", router);
};

// Initialize Modules
initProductModule();

// Start Server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
  console.log(`Swagger UI available at http://localhost:${port}/api-docs`);
});
