const mongoose = require("mongoose");
const { DELIVERY_PRIORITY } = require("../constants");

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    documentType: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
  },
  { _id: false },
);

const deliverySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    courier: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    priority: {
      type: String,
      enum: Object.values(DELIVERY_PRIORITY),
      default: DELIVERY_PRIORITY.MEDIUM,
    },
    status: { type: String, default: "PENDING" },
    documents: { type: [documentSchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Delivery", deliverySchema);
