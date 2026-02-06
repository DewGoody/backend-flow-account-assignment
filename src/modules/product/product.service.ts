import { Category, CreateProductDto, Product } from "./product.model.js";

export class ProductService {
  private products: Product[] = [
    {
      id: "1",
      name: "นมสด",
      sku: "MILK001",
      price: 25,
      stock: 10,
      category: "อาหาร",
      createdAt: new Date(),
    },
    {
      id: "2",
      name: "น้ำเปล่า",
      sku: "WATER001",
      price: 10,
      stock: 50,
      category: "เครื่องดื่ม",
      createdAt: new Date(),
    },
  ];

  findAll(category?: Category): Product[] {
    if (category) {
      return this.products.filter((p) => p.category === category);
    }
    return this.products;
  }

  create(dto: CreateProductDto): Product {
    // Validation is handled at controller level, but we can do a quick check here too
    if (this.products.find((p) => p.sku === dto.sku)) {
      throw new Error(`Product with SKU ${dto.sku} already exists`);
    }

    const newProduct: Product = {
      id: Math.random().toString(36).substr(2, 9),
      ...dto,
      createdAt: new Date(),
    };
    this.products.push(newProduct);
    return newProduct;
  }

  sell(productId: string, quantity: number): Product {
    const product = this.products.find((p) => p.id === productId);
    if (!product) {
      throw new Error("Product not found");
    }

    if (product.stock < quantity) {
      throw new Error("Insufficient stock");
    }

    product.stock -= quantity;
    return product;
  }

  search(keyword: string): Product[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.products.filter(
      (p) =>
        p.name.toLowerCase().includes(lowerKeyword) ||
        p.sku.toLowerCase().includes(lowerKeyword),
    );
  }

  bulkPriceUpdate(updates: { id: string; price: number }[]): Product[] {
    const updatedProducts: Product[] = [];
    for (const update of updates) {
      const product = this.products.find((p) => p.id === update.id);
      if (product) {
        product.price = update.price;
        updatedProducts.push(product);
      }
    }
    return updatedProducts;
  }
}
