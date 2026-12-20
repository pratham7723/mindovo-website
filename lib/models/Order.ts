import mongoose, { Schema, type Document, type Model } from "mongoose";

export type OrderStatus = "created" | "paid" | "failed";

export interface OrderShippingAddress {
  name?: string;
  first_name?: string;
  last_name?: string;
  address1?: string;
  address2?: string;
  city?: string;
  province?: string;
  country?: string;
  zip?: string;
  phone?: string;
}

export interface OrderLineItem {
  shopify_product_id?: string;
  shopify_variant_id?: string;
  title: string;
  variant_title?: string;
  sku?: string;
  quantity: number;
  price: number;
}

export interface IOrder {
  checkout_id: string;
  order_number?: string;
  payment_id?: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  customer_email?: string;
  customer_phone?: string;
  customer_name?: string;
  shipping_address?: OrderShippingAddress;
  line_items: OrderLineItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderDocument extends IOrder, Document {}

const ShippingAddressSchema = new Schema<OrderShippingAddress>(
  {
    name: { type: String },
    first_name: { type: String },
    last_name: { type: String },
    address1: { type: String },
    address2: { type: String },
    city: { type: String },
    province: { type: String },
    country: { type: String },
    zip: { type: String },
    phone: { type: String },
  },
  { _id: false }
);

const LineItemSchema = new Schema<OrderLineItem>(
  {
    shopify_product_id: { type: String },
    shopify_variant_id: { type: String },
    title: { type: String, required: true },
    variant_title: { type: String },
    sku: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<OrderDocument>(
  {
    checkout_id: { type: String, required: true, unique: true },
    order_number: { type: String, unique: true, sparse: true },
    payment_id: { type: String },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "INR" },
    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
      index: true,
    },
    customer_email: { type: String },
    customer_phone: { type: String },
    customer_name: { type: String },
    shipping_address: { type: ShippingAddressSchema },
    line_items: { type: [LineItemSchema], default: [] },
  },
  {
    timestamps: true,
    collection: "mindovo_orders",
  }
);

export const Order: Model<OrderDocument> =
  (mongoose.models.MindovoOrder as Model<OrderDocument>) ||
  mongoose.model<OrderDocument>("MindovoOrder", OrderSchema, "mindovo_orders");

export default Order;
