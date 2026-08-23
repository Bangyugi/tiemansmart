import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateChatResponseStream, ChatDishContext } from '@/lib/gemini';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getTodayStringGMT7(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const gmt7 = new Date(utc + 7 * 3600000);
  return gmt7.toISOString().split('T')[0];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages = [], date = getTodayStringGMT7() } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages list is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 1. Get current authenticated user profile (if logged in)
    let userFullName: string | undefined;
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { fullName: true }
        });
        if (dbUser) userFullName = dbUser.fullName;
      }
    } catch {
      // Unauthenticated / guest session is fine
    }

    // 2. Fetch daily menu items for context
    const dailyItems = await prisma.dailyMenuItem.findMany({
      where: { date },
      include: {
        dish: {
          include: {
            category: true
          }
        }
      }
    });

    let menuContext: ChatDishContext[] = [];

    if (dailyItems.length > 0) {
      menuContext = dailyItems.map(item => ({
        id: item.dish.id,
        name: item.dish.name,
        price: Number(item.dish.price),
        calories: item.dish.calories,
        protein: item.dish.protein ? Number(item.dish.protein) : null,
        carbs: item.dish.carbs ? Number(item.dish.carbs) : null,
        fat: item.dish.fat ? Number(item.dish.fat) : null,
        tags: item.dish.tags || [],
        categoryName: item.dish.category?.name || 'Khác',
        imageUrl: item.dish.imageUrl,
        isAvailable: item.dish.isAvailable,
        maxQuantity: item.maxQuantity,
        soldQuantity: item.soldQuantity
      }));
    } else {
      // Fallback to active dishes if daily menu isn't explicitly configured yet
      const fallbackDishes = await prisma.dish.findMany({
        where: { isAvailable: true },
        include: { category: true },
        take: 20
      });

      menuContext = fallbackDishes.map(d => ({
        id: d.id,
        name: d.name,
        price: Number(d.price),
        calories: d.calories,
        protein: d.protein ? Number(d.protein) : null,
        carbs: d.carbs ? Number(d.carbs) : null,
        fat: d.fat ? Number(d.fat) : null,
        tags: d.tags || [],
        categoryName: d.category?.name || 'Khác',
        imageUrl: d.imageUrl,
        isAvailable: d.isAvailable,
        soldQuantity: 0
      }));
    }

    // 3. Format history and last user message
    const history = messages.slice(0, -1).map((m: any) => ({
      role: (m.role === 'assistant' || m.role === 'model' ? 'model' : 'user') as 'user' | 'model',
      content: String(m.content || '')
    }));

    const lastMsg = messages[messages.length - 1];
    const newMessage = String(lastMsg?.content || '');

    // 4. Generate stream from Gemini
    const streamResult = await generateChatResponseStream({
      history,
      newMessage,
      menuContext,
      userFullName
    });

    // 5. Stream response via TextEncoder
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResult.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (streamErr) {
          console.error('Gemini stream chunk error:', streamErr);
          controller.error(streamErr);
        }
      }
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Content-Type-Options': 'nosniff'
      }
    });

  } catch (error: any) {
    console.error('AI Chat Route Error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Có lỗi khi kết nối với Trợ lý AI. Vui lòng thử lại sau ít phút.',
        details: error?.message 
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
