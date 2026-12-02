import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://kihqlvhgbtfmsyzpnceq.supabase.co"
const supabaseAnonKey = "sb_publishable_o_nMyQ2qfdRMkcWSSKGIDg_w4TWRYYl"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
