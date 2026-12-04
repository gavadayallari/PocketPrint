import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    eyebrow: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Collection',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    image: {
      type: String,
      trim: true,
      default: '/images/hero-printer.jpg',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.index({ isActive: 1, displayOrder: 1 });

export const Category = mongoose.model('Category', categorySchema);

