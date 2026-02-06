import { Request, Response } from "express";
import { Category, CreateProductDto } from "./product.model.js";
import { ProductService } from "./product.service.js";

export class ProductController {
  constructor(private productService: ProductService) {}

  getAllProducts = (req: Request, res: Response) => {
    try {
      const category = req.query.category as Category;
      const products = this.productService.findAll(category);
      res.json(products);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Internal server error";
      res.status(500).json({ message });
    }
  };

  createProduct = (req: Request, res: Response) => {
    try {
      const dto: CreateProductDto = req.body;

      // Manual Validation
      const errors = [];
      if (!dto.name) errors.push("Name is required");
      if (!dto.sku || dto.sku.length < 3)
        errors.push("SKU is required and must be at least 3 characters");
      if (dto.price === undefined || dto.price <= 0)
        errors.push("Price must be greater than 0");
      if (dto.stock === undefined || dto.stock < 0)
        errors.push("Stock must be at least 0");
      if (
        !["อาหาร", "เครื่องดื่ม", "ของใช้", "เสื้อผ้า"].includes(dto.category)
      ) {
        errors.push("Invalid category");
      }

      if (errors.length > 0) {
        return res.status(400).json({ errors });
      }

      const product = this.productService.create(dto);
      res.status(201).json(product);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create product";
      res.status(400).json({ message });
    }
  };

  sellProduct = (req: Request, res: Response) => {
    try {
      const { productId, quantity } = req.body;
      if (!productId || quantity === undefined) {
        return res
          .status(400)
          .json({ message: "productId and quantity are required" });
      }

      if (quantity <= 0) {
        return res
          .status(400)
          .json({ message: "Quantity must be greater than 0" });
      }

      const product = this.productService.sell(productId, quantity);
      res.json(product);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to sell product";
      res.status(400).json({ message });
    }
  };

  searchProducts = (req: Request, res: Response) => {
    try {
      const keyword = req.query.keyword as string;
      if (!keyword) {
        return res.json(this.productService.findAll());
      }
      const products = this.productService.search(keyword);
      res.json(products);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Internal server error";
      res.status(500).json({ message });
    }
  };

  bulkPriceUpdate = (req: Request, res: Response) => {
    try {
      const updates = req.body.updates; // Array of { id, price }
      if (!Array.isArray(updates)) {
        return res.status(400).json({ message: "updates must be an array" });
      }
      const products = this.productService.bulkPriceUpdate(updates);
      res.json({
        successCount: products.length,
        updatedProducts: products,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update prices";
      res.status(400).json({ message });
    }
  };
}
