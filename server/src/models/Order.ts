import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IOrderItem {
  productId: Types.ObjectId;
  qty: number;
  unitPriceMinor: number;
  passportId?: Types.ObjectId | null;
}

export interface IShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface IOrder extends Document {
  buyerId: Types.ObjectId;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  currency: string;
  totalMinor: number;
  shippingAddress: IShippingAddress;
  paymentProvider: 'razorpay' | 'upi' | 'stripe' | 'mock';
  paymentRef: string;
  items: IOrderItem[];
  createdAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    qty: { type: Number, required: true, min: 1 },
    unitPriceMinor: { type: Number, required: true, min: 0 },
    passportId: { type: Schema.Types.ObjectId, ref: 'Passport', default: null },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    name: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, default: 'IN', trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'pending',
      required: true,
    },
    currency: { type: String, default: 'INR', uppercase: true, trim: true },
    totalMinor: { type: Number, required: true, min: 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    paymentProvider: {
      type: String,
      enum: ['razorpay', 'upi', 'stripe', 'mock'],
      required: true,
    },
    paymentRef: { type: String, required: true, unique: true, trim: true },
    items: { type: [orderItemSchema], required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

orderSchema.index({ buyerId: 1, createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
