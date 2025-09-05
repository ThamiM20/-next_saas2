import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export const maxDuration = 300; // 5 minutes

export async function POST(req: Request) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { emailHtml, devices = [] } = await req.json();

    if (!emailHtml) {
      return NextResponse.json(
        { error: 'Email HTML is required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(devices) || devices.length === 0) {
      return NextResponse.json(
        { error: 'At least one device must be selected' },
        { status: 400 }
      );
    }

    // In a real implementation, you would test the email on each device here
    // For now, we'll simulate the response with mock data
    const results = devices.map((device: string) => {
      // Simulate different results based on device
      const success = Math.random() > 0.2; // 80% success rate for demo
      const warnings = success && Math.random() > 0.5 
        ? ['Minor rendering issue detected'] 
        : [];
      
      return {
        device,
        success,
        warnings,
        screenshot: success ? `/images/email-previews/${device.toLowerCase().replace(/\s+/g, '-')}.png` : null,
        error: success ? undefined : 'Failed to render email on this device',
      };
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Error in device-test API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
