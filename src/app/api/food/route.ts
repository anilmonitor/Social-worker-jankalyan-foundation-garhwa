import { NextResponse } from 'next/server';
import {
  claimFoodListing,
  createFoodListing,
  listFoodListings,
  removeFoodListing,
  updateFoodListing,
} from '@/lib/dataStore';
import { getAdminSession } from '@/lib/auth';
import type { FoodStatus, FoodType } from '@/types';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const data = (await req.json()) as {
      website?: string;
      donorName?: string;
      foodType?: FoodType;
      description?: string;
      quantity?: number | string;
      location?: { address?: string; city?: string; lat?: number; lng?: number };
      pickupStartTime?: string;
      pickupEndTime?: string;
      contactNumber?: string;
    };

    if (data.website) {
      return NextResponse.json({ error: 'Spam detected' }, { status: 400 });
    }

    const quantity = Number(data.quantity);
    if (
      !data.donorName?.trim() ||
      !data.description?.trim() ||
      !Number.isFinite(quantity) ||
      quantity < 1 ||
      !data.location?.address?.trim() ||
      !data.pickupStartTime ||
      !data.pickupEndTime ||
      !data.contactNumber?.trim()
    ) {
      return NextResponse.json(
        { error: 'Please complete all required food listing details.' },
        { status: 400 }
      );
    }

    const start = new Date(data.pickupStartTime);
    const end = new Date(data.pickupEndTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return NextResponse.json(
        { error: 'Pickup end time must be after pickup start time.' },
        { status: 400 }
      );
    }

    const session = await getAdminSession();
    const listing = await createFoodListing({
      donorName: data.donorName,
      foodType: data.foodType === 'Non-Veg' ? 'Non-Veg' : 'Veg',
      description: data.description,
      quantity: Math.round(quantity),
      location: {
        address: data.location.address,
        city: data.location.city,
        lat: Number(data.location.lat) || 19.076,
        lng: Number(data.location.lng) || 72.8777,
      },
      pickupStartTime: start,
      pickupEndTime: end,
      contactNumber: data.contactNumber,
      isVerified: session.authenticated,
    });

    return NextResponse.json({ success: true, listing }, { status: 201 });
  } catch (err) {
    console.error('Food POST Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city') || undefined;
    const foodType = searchParams.get('foodType') || undefined;
    const all = searchParams.get('all') === 'true';

    if (all) {
      const session = await getAdminSession();
      if (!session.authenticated) {
        return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
      }
      const listings = await listFoodListings({
        city,
        foodType,
        includeUnverified: true,
        includeAllStatuses: true,
      });
      return NextResponse.json({ listings });
    }

    const listings = await listFoodListings({
      city,
      foodType,
      includeUnverified: false,
      includeAllStatuses: false,
    });
    return NextResponse.json({ listings });
  } catch (err) {
    console.error('Food GET Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      id?: string;
      action?: 'claim';
      claimedBy?: string;
      claimedContact?: string;
      isVerified?: boolean;
      status?: FoodStatus;
    };

    if (!body.id) {
      return NextResponse.json({ error: 'Listing ID is required' }, { status: 400 });
    }

    // Public recipient/NGO claim flow on verified Available listings
    if (body.action === 'claim') {
      if (!body.claimedBy?.trim() || !body.claimedContact?.trim()) {
        return NextResponse.json(
          { error: 'Please provide your name/NGO and contact number to claim pickup.' },
          { status: 400 }
        );
      }
      const result = await claimFoodListing(body.id, body.claimedBy, body.claimedContact);
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, listing: result.listing });
    }

    // Admin modifications require admin session
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const updates: Partial<{ isVerified: boolean; status: FoodStatus }> = {};
    if (typeof body.isVerified === 'boolean') updates.isVerified = body.isVerified;
    if (body.status && ['Available', 'Accepted', 'Completed'].includes(body.status)) {
      updates.status = body.status;
    }

    const listing = await updateFoodListing(body.id, updates);
    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, listing });
  } catch (err) {
    console.error('Food PATCH Error:', err);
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
      return NextResponse.json({ error: 'Listing ID is required' }, { status: 400 });
    }

    const deleted = await removeFoodListing(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Food DELETE Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
