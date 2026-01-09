import { NextRequest, NextResponse } from 'next/server'
import { hackathonService } from '@/services'
import { hackathonFiltersSchema } from '@/lib/validations'
import { ZodError } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parse filters from query params
    const filters = hackathonFiltersSchema.parse({
      search: searchParams.get('search') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      categories: searchParams.get('categories')?.split(',').filter(Boolean) || undefined,
      country: searchParams.get('country') || undefined,
      city: searchParams.get('city') || undefined,
      format: searchParams.get('format') || undefined,
      formats: searchParams.get('formats')?.split(',').filter(Boolean) || undefined,
      level: searchParams.get('level') || undefined,
      isFree: searchParams.get('isFree') === 'true' ? true : searchParams.get('isFree') === 'false' ? false : undefined,
      isFeatured: searchParams.get('isFeatured') === 'true' ? true : undefined,
      startDateFrom: searchParams.get('startDateFrom') || undefined,
      startDateTo: searchParams.get('startDateTo') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '12'),
      sortBy: (searchParams.get('sortBy') as any) || 'newest',
    })
    
    const result = await hackathonService.list(filters)
    
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Error fetching hackathons:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
