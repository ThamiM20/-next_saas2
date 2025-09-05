import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { auth } from '@/lib/auth/options';

// Helper function to get the user ID from the session
async function getUserId(): Promise<string | null> {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return null;
    }
    // Convert to string if it's a number
    return String(userId);
  } catch (error) {
    console.error('Error getting user session:', error);
    return null;
  }
}

/**
 * GET /api/email/forwarding
 * Get user's forwarding email
 */
export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const result = await db
      .select({
        emailForwardingEnabled: users.emailForwardingEnabled,
        emailForwardingAddress: users.emailForwardingAddress,
      })
      .from(users)
      .where(eq(users.id, Number(userId)));

    const user = result[0];
    
    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    return NextResponse.json({ 
      email: user.emailForwardingEnabled ? user.emailForwardingAddress : null,
      isEnabled: user.emailForwardingEnabled || false
    });
  } catch (error) {
    console.error('Error getting forwarding email:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

/**
 * POST /api/email/forwarding
 * Create or update user's forwarding email
 */
export async function POST() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Generate a unique email
    const email = `${uuidv4().substring(0, 8)}@forward.example.com`;
    const now = new Date();

    // Update user's forwarding email
    await db
      .update(users)
      .set({ 
        emailForwardingEnabled: true,
        emailForwardingAddress: email,
        updatedAt: now 
      })
      .where(eq(users.id, Number(userId)));

    return NextResponse.json({ 
      email,
      isEnabled: true
    });
  } catch (error) {
    console.error('Error creating/updating forwarding email:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
