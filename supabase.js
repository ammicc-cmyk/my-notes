import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'https://ifwbvpbwtdbgtpeyjsqk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlmd2J2cGJ3dGRiZ3RwZXlqc3FrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNzY3MjYsImV4cCI6MjA5Mzg1MjcyNn0.CgJotPAvLBwSIoHcsKI76t7R_ZkKe4WCbFjmlxd3RfM'
)

const { data: selectData, error: selectError } = await supabase
  .from('tasks')
  .select('*')

console.log(selectData, selectError)

const { data: insertData, error: insertError } = await supabase
  .from('tasks')
  .insert([{ title: 'Новая задача', is_done: false }])
  .select()


console.log(insertData, insertError)

const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'strong-password-123'
})
console.log(signUpData, signUpError)

const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'strong-password-123'
})
console.log(signInData, signInError)