 import mongoose, { Schema, Document, Model, Types } from 'mongoose';

/**
 * Interface representing the Booking document in MongoDB.
 */
export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema: Schema<IBooking> = new Schema(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true, // Index for faster queries on eventId
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'], // Email format validation
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

/**
 * Pre-save hook to verify that the referenced eventId exists in the Event collection.
 */
BookingSchema.pre<IBooking>('save', async function (next) {
  if (this.isModified('eventId')) {
    try {
      const Event = mongoose.model('Event');
      const eventExists = await Event.exists({ _id: this.eventId });
      if (!eventExists) {
        throw new Error('Referenced event does not exist.');
      }
    } catch (error: any) {
      return next(error);
    }
  }
  next();
});

// Check if the model already exists to prevent errors during HMR in Next.js
const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

export default Booking;
