import type { APIRoute } from 'astro';
import { fetchMoonPhase } from '../../lib/api-service';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  console.log('\n========== MOON PHASE API ROUTE ==========');

  try {
    const text = await context.request.text();
    console.log('Raw body:', text);

    if (!text) {
      return new Response(
        JSON.stringify({ error: 'Request body is empty' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = JSON.parse(text);
    const { latitude, longitude, date } = body;

    console.log('Parsed body:', body);
    console.log('Parameters:', { latitude, longitude, date });
    console.log('====================================\n');

    if (latitude === undefined || longitude === undefined || !date) {
      return new Response(
        JSON.stringify({
          error: 'Missing required parameters: latitude, longitude, date'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const moonData = await fetchMoonPhase(latitude, longitude, date);

    if (!moonData) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch moon phase data' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify(moonData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('❌ Error in moon phase API route:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
