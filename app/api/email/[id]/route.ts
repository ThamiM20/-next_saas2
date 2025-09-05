import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { emails } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const email = await db.query.emails.findFirst({
      where: (emails, { and, eq }) => 
        and(
          eq(emails.id, params.id),
          eq(emails.userId, session.user.id)
        ),
    });

    if (!email) {
      return new NextResponse('Email not found', { status: 404 });
    }

    return NextResponse.json({
      id: email.id,
      subject: email.subject,
      from: email.from,
      to: email.to,
      date: email.receivedAt,
      html: email.html || '',
      text: email.text || '',
    });
  } catch (error) {
    console.error('Error fetching email:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
