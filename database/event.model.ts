import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Interface representing the Event document in MongoDB.
 * Ensures strict TypeScript typing across the application.
 */
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema: Schema<IEvent> = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    overview: { type: String, required: true },
    image: { type: String, required: true },
    venue: { type: String, required: true },
    location: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    mode: { type: String, required: true },
    audience: { type: String, required: true },
    agenda: { type: [String], required: true },
    organizer: { type: String, required: true },
    tags: { type: [String], required: true },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

// Add unique index to slug for faster lookups
EventSchema.index({ slug: 1 });

/**
 * Pre-save hook to:
 * 1. Automatically generate a URL-friendly slug from the title if changed.
 * 2. Validate and normalize the date to ISO format.
 * 3. Ensure time is stored in a consistent format (HH:mm).
 */
EventSchema.pre<IEvent>('save', function (next) {
  // Slug generation logic
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }

  // Date normalization to ISO string
  if (this.isModified('date')) {
    const parsedDate = new Date(this.date);
    if (isNaN(parsedDate.getTime())) {
      return next(new Error('Invalid date format. Please use a valid date string.'));
    }
    this.date = parsedDate.toISOString();
  }

  // Time normalization (basic HH:mm validation/formatting)
  if (this.isModified('time')) {
    const timeRegex = /^([01]\d|2[0-3]):?([0-5]\d)$/;
    const match = this.time.match(timeRegex);
    if (!match) {
      return next(new Error('Invalid time format. Please use HH:mm.'));
    }
    this.time = `${match[1]}:${match[2]}`;
  }

  next();
});

// Check if the model already exists to prevent errors during HMR in Next.js
const Event: Model<IEvent> = mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);

export default Event;
