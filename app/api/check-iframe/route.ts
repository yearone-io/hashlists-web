// /app/api/check-iframe/route.ts

import { NextRequest, NextResponse } from 'next/server';

// For Node versions prior to 18, you may need to import 'node-fetch'
// import fetch from 'node-fetch';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url || typeof url !== 'string') {
    return NextResponse.json(
      { canEmbed: false, reason: 'Invalid URL' },
      { status: 400 }
    );
  }

  try {
    // Validate the URL to prevent SSRF attacks
    const parsedUrl = new URL(url);

    // Optionally, restrict to specific protocols
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { canEmbed: false, reason: 'Invalid protocol' },
        { status: 400 }
      );
    }

    // Perform a HEAD request to the URL
    const response = await fetch(url, { method: 'HEAD' });

    // Get the headers
    const xFrameOptions = response.headers.get('x-frame-options');
    const contentSecurityPolicy = response.headers.get(
      'content-security-policy'
    );

    let canEmbed = true;
    let reason = '';

    if (xFrameOptions && xFrameOptions.toUpperCase() !== 'ALLOWALL') {
      canEmbed = false;
      reason = `X-Frame-Options: ${xFrameOptions}`;
    }

    if (
      contentSecurityPolicy &&
      contentSecurityPolicy.includes('frame-ancestors')
    ) {
      canEmbed = false;
      reason = `Content-Security-Policy: ${contentSecurityPolicy}`;
    }

    return NextResponse.json({ canEmbed, reason });
  } catch (error) {
    console.error('Error fetching URL headers:', error);
    return NextResponse.json(
      { canEmbed: false, reason: 'Error fetching URL headers' },
      { status: 500 }
    );
  }
}
