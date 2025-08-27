import { NextRequest, NextResponse } from 'next/server';

// Mock data - will be replaced with actual database operations
const mockGroups = [
  {
    id: '1',
    name: 'Trip to Japan',
    description: 'Summer vacation 2024',
    creator_id: 'user1',
    created_at: new Date().toISOString(),
  },
];

export async function GET() {
  try {
    return NextResponse.json(mockGroups);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, creator_id } = body;

    if (!name || !creator_id) {
      return NextResponse.json({ error: 'Name and creator_id are required' }, { status: 400 });
    }

    const newGroup = {
      id: Date.now().toString(),
      name,
      description,
      creator_id,
      created_at: new Date().toISOString(),
    };

    mockGroups.push(newGroup);
    return NextResponse.json(newGroup, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
  }
}
