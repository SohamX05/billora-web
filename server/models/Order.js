import mongoose from 'mongoose';
import { VALID_PLATFORM_IDS } from '../config/platforms.js';

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, sparse: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    businessName: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    gstin: { type: String, uppercase: true, trim: true, default: undefined },
    platform: { type: String, required: true, enum: VALID_PLATFORM_IDS },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true, default: 'INR' },
    gateway: { type: String, required: true, enum: ['razorpay', 'sandbox'], default: 'razorpay' },
    gatewayOrderId: { type: String, sparse: true, index: true },
    paymentId: { type: String, sparse: true },
    paymentSignature: { type: String },
    paymentReference: { type: String, required: true },
    status: { type: String, required: true, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    licenceKey: { type: String, sparse: true, unique: true },
    paidAt: { type: Date, default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

orderSchema.methods.toAdminRecord = function toAdminRecord() {
  return {
    id: this.orderId,
    name: this.name,
    email: this.email,
    phone: this.phone,
    businessName: this.businessName,
    state: this.state,
    gstin: this.gstin,
    platform: this.platform,
    amount: this.amount,
    status: this.status,
    licenceKey: this.licenceKey,
    invoiceNumber: this.invoiceNumber,
    createdAt: this.createdAt.toISOString(),
    reference: this.paymentId || this.paymentReference || this.gatewayOrderId || this.orderId,
  };
};

export const Order = mongoose.model('Order', orderSchema);
