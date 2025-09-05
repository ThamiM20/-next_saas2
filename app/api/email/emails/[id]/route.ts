import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth/options';
import { db } from '@/lib/db/drizzle';
import { emails } from '@/lib/db/schema/emails';
import { eq, and } from 'drizzle-orm';

/**
 * GET /api/email/emails/[id]
 * Get a specific forwarded email
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const email = await db.query.emails.findFirst({
      where: and(
        eq(emails.id, params.id),
        eq(emails.userId, userId)
      ),
    });

    if (!email) {
      return new NextResponse('Email not found', { status: 404 });
    }

    return NextResponse.json(email);
  } catch (error) {
    console.error('Error getting email:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

/**
 * DELETE /api/email/emails/[id]
 * Delete a forwarded email
 */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // First verify the email belongs to the user
    const [email] = await db
      .select()
      .from(emails)
      .where(and(
        eq(emails.id, params.id),
        eq(emails.userId, userId)
      ));

    if (!email) {
      return new NextResponse('Email not found', { status: 404 });
    }

    // Delete the email
    await db
      .delete(emails)
      .where(eq(emails.id, params.id));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting email:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
