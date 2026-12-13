import { NextResponse } from 'next/server';
import { createDonation, listDonations, removeDonation } from '@/lib/dataStore';
import { getAdminSession } from '@/lib/auth';
import type { PaymentMethod } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED_METHODS: PaymentMethod[] = ['UPI', 'Card', 'NetBanking', 'Cash'];

export async function POST(req: Request) {
  try {
    const data = (await req.json()) as {
      name?: string;
      amount?: number | string;
      city?: string;
      profileImage?: string;
      message?: string;
      paymentMethod?: PaymentMethod;
      isAnonymous?: boolean;
      website?: string;
    };

    if (data.website) {
      return NextResponse.json({ error: 'Spam detected' }, { status: 400 });
    }

    const numericAmount = Number(data.amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      return NextResponse.json({ error: 'Minimum donation is ₹10' }, { status: 400 });
    }

    if (!data.city || !data.city.trim()) {
      return NextResponse.json({ error: 'City is required' }, { status: 400 });
    }

    const paymentMethod =
      data.paymentMethod && ALLOWED_METHODS.includes(data.paymentMethod)
        ? data.paymentMethod
        : 'UPI';

    const donation = await createDonation({
      name: data.name,
      amount: Math.round(numericAmount),
      city: data.city,
      profileImage: data.profileImage,
      message: data.message,
      paymentMethod,
      isAnonymous: Boolean(data.isAnonymous),
    });

    return NextResponse.json({ success: true, donation }, { status: 201 });
  } catch (err) {
    console.error('Donation POST Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limitParam = Number(searchParams.get('limit') || '50');
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 200) : 50;
    const city = searchParams.get('city') || undefined;
    const search = searchParams.get('search') || undefined;

    const result = await listDonations({ limit, city, search });
    return NextResponse.json(result);
  } catch (err) {
    console.error('Donation GET Error:', err);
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
      return NextResponse.json({ error: 'Donation ID is required' }, { status: 400 });
    }

    const deleted = await removeDonation(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Donation DELETE Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
