import { NextResponse } from 'next/server';
import {
  createVolunteer,
  getPublicVolunteerSummary,
  listVolunteers,
  removeVolunteer,
  updateVolunteer,
} from '@/lib/dataStore';
import { getAdminSession } from '@/lib/auth';
import type { VolunteerInterest, VolunteerStatus } from '@/types';

export const dynamic = 'force-dynamic';

const ALLOWED_INTERESTS: VolunteerInterest[] = [
  'distribution',
  'verification',
  'awareness',
  'tech',
];

export async function POST(req: Request) {
  try {
    const data = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      city?: string;
      interests?: VolunteerInterest;
      availability?: string;
      website?: string;
    };

    if (data.website) {
      return NextResponse.json({ error: 'Spam detected' }, { status: 400 });
    }

    if (!data.name?.trim() || !data.phone?.trim() || !data.city?.trim()) {
      return NextResponse.json(
        { error: 'Name, phone number, and city are required.' },
        { status: 400 }
      );
    }

    const interests =
      data.interests && ALLOWED_INTERESTS.includes(data.interests)
        ? data.interests
        : 'distribution';

    const result = await createVolunteer({
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      interests,
      availability: data.availability,
    });

    if (result.duplicate) {
      return NextResponse.json(
        { error: 'A volunteer application with this phone number already exists.' },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, volunteer: result.volunteer }, { status: 201 });
  } catch (err) {
    console.error('Volunteer POST Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope');
    const session = await getAdminSession();

    if (scope === 'summary' || !session.authenticated) {
      const summary = await getPublicVolunteerSummary();
      return NextResponse.json({ summary });
    }

    const volunteers = await listVolunteers();
    return NextResponse.json({ volunteers });
  } catch (err) {
    console.error('Volunteer GET Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const body = (await req.json()) as {
      id?: string;
      status?: VolunteerStatus;
      isActive?: boolean;
      city?: string;
      interests?: VolunteerInterest;
    };

    if (!body.id) {
      return NextResponse.json({ error: 'Volunteer ID is required' }, { status: 400 });
    }

    const updates: Partial<{
      status: VolunteerStatus;
      isActive: boolean;
      city: string;
      interests: VolunteerInterest;
    }> = {};

    if (body.status && ['Pending', 'Active', 'Paused'].includes(body.status)) {
      updates.status = body.status;
    }
    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (body.city?.trim()) updates.city = body.city.trim();
    if (body.interests && ALLOWED_INTERESTS.includes(body.interests)) {
      updates.interests = body.interests;
    }

    const volunteer = await updateVolunteer(body.id, updates);
    if (!volunteer) {
      return NextResponse.json({ error: 'Volunteer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, volunteer });
  } catch (err) {
    console.error('Volunteer PATCH Error:', err);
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
      return NextResponse.json({ error: 'Volunteer ID is required' }, { status: 400 });
    }

    const deleted = await removeVolunteer(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Volunteer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Volunteer DELETE Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
