'use server'

import {createClient} from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addDish(formData: FormData) {
  // 1. Server-side Supabase client banayein
  const supabase = await createClient()

  // 2. User ka session check karein
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: "Please login to add dishes." }
  }

  // 3. Form se data nikalien
  const dish_name = formData.get('dish_name') as string
  const price = formData.get('price') as string
  const delivery_days = formData.get("delivery_days") as string
  const delivery_areas = formData.get("delivery_areas") as string

  // Input Validation
  if (!dish_name || !price) {
    return { error: "Dish name and price are required!" }
  }

  // 4. Database mein insert karein
  const { error } = await supabase
    .from('dishes')
    .insert({
      profile_id: user.id,
      dish_name,
      price: parseInt(price),
      delivery_days,
      delivery_areas,
    })

  if (error) {
    console.error("Database Insert Error:", error.message)
    return { error: error.message }
  }

  // 5. Dashboard ka data refresh karein
  revalidatePath('/dashboard')
  return { success: true }
}