import mongoose, { Schema, type Document, type Model } from "mongoose";

export type StockStatus = "in_stock" | "out_of_stock";
export type ProductStockStatus = StockStatus | "deleted";

export interface ProductSelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  shopify_variant_id: string;
  title: string;
  price: number;
  compare_at_price?: number | null;
  inventory_quantity: number;
  stock_status: StockStatus;
  sku?: string;
  selectedOptions: ProductSelectedOption[];
  image?: string;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface IProduct {
  shopify_id?: string;
  shopify_variant_id?: string;
  variants: ProductVariant[];
  options: ProductOption[];
  title: string;
  slug: string;
  price: number;
  compare_at_price?: number | null;
  stock_status: ProductStockStatus;
  inventory_quantity: number;
  shopify_images: string[];
  shopify_updated_at?: Date;
  seoTitle?: string;
  seoDescription?: string;
  category: string;
  categories: string[];
  description?: string;
  features: string[];
  specs: ProductSpec[];
  primaryImage?: string;
  gallery: string[];
  isHidden: boolean;
  priority: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductDocument extends IProduct, Document {}

const SelectedOptionSchema = new Schema<ProductSelectedOption>(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const VariantSchema = new Schema<ProductVariant>(
  {
    id: { type: String, required: true },
    shopify_variant_id: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compare_at_price: { type: Number, default: null },
    inventory_quantity: { type: Number, default: 0 },
    stock_status: {
      type: String,
      enum: ["in_stock", "out_of_stock"],
      default: "in_stock",
    },
    sku: { type: String, default: "" },
    selectedOptions: { type: [SelectedOptionSchema], default: [] },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const OptionSchema = new Schema<ProductOption>(
  {
    name: { type: String, required: true },
    values: { type: [String], default: [] },
  },
  { _id: false }
);

const SpecSchema = new Schema<ProductSpec>(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<ProductDocument>(
  {
    shopify_id: { type: String, unique: true, sparse: true },
    shopify_variant_id: { type: String },
    variants: { type: [VariantSchema], default: [] },
    options: { type: [OptionSchema], default: [] },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compare_at_price: { type: Number, default: null },
    stock_status: {
      type: String,
      enum: ["in_stock", "out_of_stock", "deleted"],
      default: "in_stock",
      index: true,
    },
    inventory_quantity: { type: Number, default: 0 },
    shopify_images: { type: [String], default: [] },
    shopify_updated_at: { type: Date },

    // Storefront / SEO fields
    seoTitle: { type: String },
    seoDescription: { type: String },
    category: { type: String, required: true, default: "all", index: true },
    categories: { type: [String], default: [], index: true },
    description: { type: String, default: "" },
    features: { type: [String], default: [] },
    specs: { type: [SpecSchema], default: [] },
    primaryImage: { type: String },
    gallery: { type: [String], default: [] },
    isHidden: { type: Boolean, default: false, index: true },
    priority: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    collection: "mindovo_products",
  }
);

ProductSchema.index({ priority: -1, createdAt: -1, _id: -1 });
ProductSchema.index({ isHidden: 1, stock_status: 1, categories: 1 });

export const Product: Model<ProductDocument> =
  (mongoose.models.MindovoProduct as Model<ProductDocument>) ||
  mongoose.model<ProductDocument>(
    "MindovoProduct",
    ProductSchema,
    "mindovo_products"
  );

export default Product;
