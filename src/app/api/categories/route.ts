import { NextResponse } from 'next/server'
import { categoryService } from '@/services'

export async function GET() {
  try {
    const categories = await categoryService.getAll()
    return NextResponse.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
