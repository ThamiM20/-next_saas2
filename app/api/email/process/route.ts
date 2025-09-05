import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { emails } from '@/lib/db/schema';
import { simpleParser, AddressObject } from 'mailparser';

interface ParsedEmail {
  subject: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  text: string;
  html: string;
  messageId?: string;
  inReplyTo?: string;
  references?: string | string[];
  attachments: Array<{
    filename?: string;
    content: Buffer;
    contentType: string;
    cid?: string;
  }>;
}

type EmailAddress = string | { name?: string; address: string } | AddressObject | AddressObject[] | undefined;

function formatAddresses(addresses: EmailAddress): string[] {
  if (!addresses) return [];
  
  // Handle string
  if (typeof addresses === 'string') return [addresses];
  
  // Handle AddressObject
  if (addresses && 'address' in addresses) {
    return [addresses.address];
  }
  
  // Handle array of addresses
  if (Array.isArray(addresses)) {
    return addresses.flatMap(addr => {
      if (!addr) return [];
      if (typeof addr === 'string') return [addr];
      if ('address' in addr) return [addr.address];
      if ('text' in addr) return [String(addr.text)];
      return [];
    }).filter(Boolean) as string[];
  }
  
  // Fallback for any other case
  return [String(addresses)];
}

async function parseEmailFile(file: File, buffer: Buffer): Promise<ParsedEmail> {
  const fileName = file.name.toLowerCase();
  
  try {
    // Handle .eml files
    if (fileName.endsWith('.eml') || file.type === 'message/rfc822') {
      const parsed = await simpleParser(buffer);
      return {
        subject: parsed.subject || 'No Subject',
        from: parsed.from?.text || 'unknown@example.com',
        to: formatAddresses(parsed.to as any),
        cc: formatAddresses(parsed.cc as any),
        bcc: formatAddresses(parsed.bcc as any),
        text: parsed.text || '',
        html: parsed.html || parsed.textAsHtml || '',
        messageId: parsed.messageId,
        inReplyTo: parsed.inReplyTo,
        references: parsed.references,
        attachments: (parsed.attachments || []).map(att => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
          cid: att.cid
        }))
      };
    }
    
    // Handle .msg files - simplified since we don't have a good parser
    if (fileName.endsWith('.msg') || file.type === 'application/vnd.ms-outlook') {
      const content = buffer.toString('utf-8');
      return {
        subject: file.name.replace(/\.msg$/i, '') || 'Outlook Message',
        from: 'unknown@example.com',
        to: [],
        text: content,
        html: content.replace(/\n/g, '<br>'),
        attachments: []
      };
    }
    
    // Handle .html files
    if (fileName.endsWith('.html') || file.type === 'text/html') {
      const content = buffer.toString('utf-8');
      return {
        subject: file.name.replace(/\.html?$/i, '') || 'HTML Email',
        from: 'unknown@example.com',
        to: [],
        text: content.replace(/<[^>]*>?/gm, ''), // Strip HTML tags for text version
        html: content,
        attachments: []
      };
    }
    
    // Handle .txt files
    if (fileName.endsWith('.txt') || file.type === 'text/plain') {
      const content = buffer.toString('utf-8');
      return {
        subject: file.name.replace(/\.txt$/i, '') || 'Text Email',
        from: 'unknown@example.com',
        to: [],
        text: content,
        html: content.replace(/\n/g, '<br>'), // Convert newlines to <br> for HTML
        attachments: []
      };
    }
    
    // Default fallback for unsupported types
    const content = buffer.toString('utf-8');
    return {
      subject: file.name,
      from: 'unknown@example.com',
      to: [],
      text: content,
      html: content,
      attachments: []
    };
    
  } catch (error) {
    console.error('Error parsing email:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to parse email: ${errorMessage}`);
  }
}

export async function POST(request: Request) {
  try {

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new NextResponse(
        JSON.stringify({ error: 'Bad Request', message: 'No file provided' }), 
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Read the file content
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Parse the email file
    const parsedEmail = await parseEmailFile(file, buffer);

    // Prepare email data for database
    const emailData = {
      userId: 1, // Default user ID or remove if not needed
      subject: parsedEmail.subject,
      from: parsedEmail.from,
      to: parsedEmail.to as string[],
      cc: (parsedEmail.cc as string[]) || [],
      bcc: (parsedEmail.bcc as string[]) || [],
      text: parsedEmail.text,
      html: parsedEmail.html,
      status: 'processed' as const,
      hasAttachments: ((parsedEmail.attachments as any[])?.length ?? 0) > 0,
      attachments: (parsedEmail.attachments as any[]) || [],
      processedAt: new Date(),
    };

    // Save to database
    const [email] = await db
      .insert(emails)
      .values(emailData)
      .returning();

    return new NextResponse(
      JSON.stringify({ 
        success: true, 
        data: { email } 
      }), 
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing email:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    
    return new NextResponse(
      JSON.stringify({ 
        error: 'Internal Server Error',
        message: errorMessage 
      }), 
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}
