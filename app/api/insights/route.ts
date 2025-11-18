import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { insightService } from '@/lib/services/insight.service';

// GET /api/insights - List insights for a member
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    if (!memberId) {
      return NextResponse.json(
        { error: 'memberId is required' },
        { status: 400 }
      );
    }

    const insights = await prisma.practiceInsight.findMany({
      where: {
        memberId,
        ...(unreadOnly && {
          isRead: false,
          isDismissed: false,
        }),
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json(insights);
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json(
      { error: 'Failed to fetch insights' },
      { status: 500 }
    );
  }
}

// POST /api/insights - Generate new insights for a member
export async function POST(request: NextRequest) {
  try {
    const { memberId } = await request.json();

    if (!memberId) {
      return NextResponse.json(
        { error: 'memberId is required' },
        { status: 400 }
      );
    }

    await insightService.generateInsightsForMember(memberId);

    const insights = await insightService.getUnreadInsights(memberId);

    return NextResponse.json({
      generated: insights.length,
      insights,
    }, { status: 201 });
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
