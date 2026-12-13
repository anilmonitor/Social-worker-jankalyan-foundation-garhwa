import { Schema, model, models } from 'mongoose';

export interface IExpense {
  amount: number;
  purpose: string;
  category?: 'Meals' | 'Groceries' | 'Logistics' | 'Packaging' | 'Community Kitchen';
  peopleServed: number;
  location: string;
  proofImage?: string;
  date: Date;
  createdAt: Date;
}

const ExpenseSchema = new Schema<IExpense>({
  amount: { type: Number, required: true },
  purpose: { type: String, required: true },
  category: {
    type: String,
    enum: ['Meals', 'Groceries', 'Logistics', 'Packaging', 'Community Kitchen'],
    default: 'Meals',
  },
  peopleServed: { type: Number, required: true, default: 0 },
  location: { type: String, required: true },
  proofImage: { type: String },
  date: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

export default models.Expense || model<IExpense>('Expense', ExpenseSchema);
