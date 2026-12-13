import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
  createAdminUser,
  listAdminUsers,
  removeAdminUser,
  updateAdminUser,
} from '@/lib/dataStore';
import { sendAdminAccessEmail } from '@/lib/mailer';
import type { AdminRole } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const admins = await listAdminUsers();
    return NextResponse.json({
      admins,
      currentEmail: session.email,
      currentRole: session.role || 'admin',
    });
  } catch (err) {
    console.error('Admin users GET error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated || !session.email) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: AdminRole;
    };

    const name = body.name?.trim() || '';
    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';
    const requestedRole: AdminRole =
      body.role === 'super_admin' && session.role === 'super_admin'
        ? 'super_admin'
        : 'admin';

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid name and email address are required.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Passcode must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const created = await createAdminUser({
      name,
      email,
      password,
      role: requestedRole,
      addedBy: session.email,
    });

    if (created.duplicate || !created.admin) {
      return NextResponse.json(
        { error: 'An admin with this email already exists.' },
        { status: 409 }
      );
    }

    const emailResult = await sendAdminAccessEmail({
      toEmail: created.admin.email,
      name: created.admin.name,
      password,
      role: created.admin.role,
      addedBy: session.email,
    });

    if (emailResult.sent) {
      await updateAdminUser(created.admin._id, { lastNotifiedAt: new Date() });
    }

    return NextResponse.json(
      {
        success: true,
        admin: created.admin,
        emailResult,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Admin users POST error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated || !session.email) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const body = (await req.json()) as {
      id?: string;
      isActive?: boolean;
      role?: AdminRole;
      newPassword?: string;
      resendEmail?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 });
    }

    const admins = await listAdminUsers();
    const target = admins.find((a) => a._id === body.id);
    if (!target) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    if (
      target.email.toLowerCase() === session.email.toLowerCase() &&
      body.isActive === false
    ) {
      return NextResponse.json(
        { error: 'You cannot deactivate your own currently signed-in account.' },
        { status: 400 }
      );
    }

    if (target.role === 'super_admin' && body.isActive === false) {
      const activeSuperCount = admins.filter(
        (a) => a.role === 'super_admin' && a.isActive
      ).length;
      if (activeSuperCount <= 1) {
        return NextResponse.json(
          { error: 'At least one active Super Admin must remain.' },
          { status: 400 }
        );
      }
    }

    const updates: Partial<{
      isActive: boolean;
      role: AdminRole;
      password: string;
      lastNotifiedAt: Date;
    }> = {};

    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (
      body.role &&
      ['admin', 'super_admin'].includes(body.role) &&
      session.role === 'super_admin'
    ) {
      updates.role = body.role;
    }
    if (body.newPassword && body.newPassword.length >= 6) {
      updates.password = body.newPassword;
    }

    const updated = await updateAdminUser(body.id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Failed to update admin user' }, { status: 500 });
    }

    let emailResult = null;
    if (body.resendEmail && body.newPassword && body.newPassword.length >= 6) {
      emailResult = await sendAdminAccessEmail({
        toEmail: updated.email,
        name: updated.name,
        password: body.newPassword,
        role: updated.role,
        addedBy: session.email,
      });
      if (emailResult.sent) {
        await updateAdminUser(updated._id, { lastNotifiedAt: new Date() });
      }
    }

    return NextResponse.json({ success: true, admin: updated, emailResult });
  } catch (err) {
    console.error('Admin users PATCH error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated || !session.email) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 });
    }

    const admins = await listAdminUsers();
    const target = admins.find((a) => a._id === id);
    if (!target) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    if (target.email.toLowerCase() === session.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'You cannot delete your own active session account.' },
        { status: 400 }
      );
    }

    if (target.role === 'super_admin' && session.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only a Super Admin can remove another Super Admin.' },
        { status: 403 }
      );
    }

    await removeAdminUser(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin users DELETE error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
