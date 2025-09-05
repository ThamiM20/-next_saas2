import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';

export function withSubscription(handler: Function) {
  return async function (request: Request) {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized', message: 'You must be logged in to perform this action' }), 
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // In a real implementation, you would check the user's subscription status here
    // For now, we'll just pass through to the handler
    return handler(request);
  };
}
