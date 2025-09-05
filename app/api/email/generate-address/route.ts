import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { emailAddresses } from '@/lib/db/schema/email-addresses';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { getSession } from '@/lib/auth/session';

export async function POST() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Generate a unique email address
    const emailId = uuidv4().split('-')[0];
    const domain = process.env.EMAIL_DOMAIN || 'example.com';
    const email = `${emailId}@${domain}`;

    // Save the email address to the database
    const [newEmail] = await db
      .insert(emailAddresses)
      .values({
        email,
        userId: session.user.id,
        isPrimary: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      email: newEmail.email,
    });
  } catch (error) {
    console.error('Error generating email address:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
