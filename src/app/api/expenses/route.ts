import { NextResponse } from 'next/server';
import {
  createExpense,
  listExpenses,
  removeExpense,
  updateExpense,
} from '@/lib/dataStore';
import { getAdminSession } from '@/lib/auth';
import type { ExpenseCategory } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED_CATEGORIES: ExpenseCategory[] = [
  'Meals',
  'Groceries',
  'Logistics',
  'Packaging',
  'Community Kitchen',
];

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const data = (await req.json()) as {
      amount?: number | string;
      purpose?: string;
      category?: ExpenseCategory;
      peopleServed?: number | string;
      location?: string;
      proofImage?: string;
      date?: string;
    };

    const numericAmount = Number(data.amount);
    const numericServed = Number(data.peopleServed || 0);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !data.purpose?.trim()) {
      return NextResponse.json(
        { error: 'Valid amount and purpose are required' },
        { status: 400 }
      );
    }

    if (!data.location?.trim()) {
      return NextResponse.json({ error: 'Location is required' }, { status: 400 });
    }

    const category =
      data.category && ALLOWED_CATEGORIES.includes(data.category) ? data.category : 'Meals';

    const expense = await createExpense({
      amount: Math.round(numericAmount),
      purpose: data.purpose,
      category,
      peopleServed: Number.isFinite(numericServed) && numericServed >= 0 ? Math.round(numericServed) : 0,
      location: data.location,
      proofImage: data.proofImage,
      date: data.date,
    });

    return NextResponse.json({ success: true, expense }, { status: 201 });
  } catch (err) {
    console.error('Expense POST Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city') || undefined;
    const category = searchParams.get('category') || undefined;

    const expenses = await listExpenses({ city, category });
    return NextResponse.json({ expenses });
  } catch (err) {
    console.error('Expense GET Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const data = (await req.json()) as {
      id?: string;
      amount?: number | string;
      purpose?: string;
      category?: ExpenseCategory;
      peopleServed?: number | string;
      location?: string;
      proofImage?: string;
      date?: string;
    };

    if (!data.id) {
      return NextResponse.json({ error: 'Expense ID is required' }, { status: 400 });
    }

    const updates: Partial<{
      amount: number;
      purpose: string;
      category: ExpenseCategory;
      peopleServed: number;
      location: string;
      proofImage: string;
      date: string;
    }> = {};

    if (data.amount !== undefined) {
      const val = Number(data.amount);
      if (!Number.isFinite(val) || val <= 0) {
        return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
      }
      updates.amount = Math.round(val);
    }
    if (data.purpose !== undefined) updates.purpose = data.purpose.trim();
    if (data.category && ALLOWED_CATEGORIES.includes(data.category)) {
      updates.category = data.category;
    }
    if (data.peopleServed !== undefined) {
      const served = Number(data.peopleServed);
      updates.peopleServed = Number.isFinite(served) && served >= 0 ? Math.round(served) : 0;
    }
    if (data.location !== undefined) updates.location = data.location.trim();
    if (data.proofImage !== undefined) updates.proofImage = data.proofImage.trim();
    if (data.date !== undefined) updates.date = data.date;

    const expense = await updateExpense(data.id, updates);
    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, expense });
  } catch (err) {
    console.error('Expense PATCH Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Expense ID is required' }, { status: 400 });
    }

    const deleted = await removeExpense(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Expense DELETE Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
