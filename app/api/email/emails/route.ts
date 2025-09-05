import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth/options';
import { db } from '@/lib/db/drizzle';
import { emails } from '@/lib/db/schema/emails';
import { eq, and, desc, or, ilike, sql } from 'drizzle-orm';
import { emailAddresses } from '@/lib/db/schema/email-addresses';

/**
 * GET /api/email/emails
 * Get user's forwarded emails with pagination and filtering
 */
export async function GET(request: Request) {
  try {
    // Get the user ID from the session
    const session = await auth();
    const userId = session?.user?.id;
    
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    // Build the base condition
    let whereCondition = and(eq(emails.userId, userId));
    
    // Add search conditions if provided
    if (search) {
      const searchCondition = or(
        ilike(emails.subject, `%${search}%`),
        ilike(emails.from, `%${search}%`),
        ilike(emails.to, `%${search}%`)
      );
      
      whereCondition = and(whereCondition, searchCondition);
    }

    // Get the total count for pagination
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(emails)
      .where(whereCondition);

    const totalCount = countResult[0]?.count || 0;
    const totalPages = Math.ceil(totalCount / limit);

    // Get the paginated results
    const userEmails = await db
      .select()
      .from(emails)
      .where(whereCondition)
      .orderBy(desc(emails.createdAt))
      .limit(limit)
      .offset(offset);
    
    return NextResponse.json({
      data: userEmails,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error getting user emails:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
