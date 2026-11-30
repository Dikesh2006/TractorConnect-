const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null
    },
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [100, 'Service name cannot exceed 100 characters']
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: function () {
        return `${this.name} agricultural farming service`;
      }
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      default: 'General Farming',
      index: true
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },
    pricingUnit: {
      type: String,
      required: [true, 'Pricing unit is required'],
      enum: {
        values: ['per_acre', 'per_hour', 'per_trip', 'per_day'],
        message: '{VALUE} is not a valid pricing unit'
      },
      index: true
    },
    currentPrice: {
      type: Number,
      required: [true, 'Current price is required'],
      min: [0, 'Price cannot be negative'],
      set: (val) => Math.round((parseFloat(val) + Number.EPSILON) * 100) / 100
    },
    minimumCharge: {
      type: Number,
      default: 0,
      min: [0, 'Minimum charge cannot be negative'],
      set: (val) => Math.round((parseFloat(val || 0) + Number.EPSILON) * 100) / 100
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Helper function to create slug from name, supporting Unicode Indian scripts (Hindi, Marathi, etc.)
const createSlug = (name) => {
  const cleaned = String(name || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  return cleaned || 'service-' + Date.now().toString(36);
};

serviceSchema.pre('save', async function (next) {
  if (this.isModified('name') || !this.slug) {
    const baseSlug = createSlug(this.name);
    const suffix = this.owner
      ? this.owner.toString().slice(-4)
      : Math.random().toString(36).substring(2, 6);
    let candidateSlug = `${baseSlug}-${suffix}`;

    // Guarantee slug uniqueness within this owner's catalog
    let count = 0;
    while (
      await this.constructor.exists({
        _id: { $ne: this._id },
        owner: this.owner,
        slug: candidateSlug
      })
    ) {
      count++;
      candidateSlug = `${baseSlug}-${suffix}-${count}`;
    }
    this.slug = candidateSlug;
  }
  if (!this.description || !this.description.trim()) {
    this.description = `${this.name} agricultural farming service`;
  }
  next();
});

serviceSchema.index({ owner: 1, name: 1 });
serviceSchema.index({ owner: 1, slug: 1 });
serviceSchema.index({ owner: 1, isActive: 1, category: 1 });

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;

