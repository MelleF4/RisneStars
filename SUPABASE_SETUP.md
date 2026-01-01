# Supabase Contact Form Setup Instructions

## Problem
You're getting a **401 Unauthorized** error because the `contact_submissions` table doesn't exist yet or the Row Level Security (RLS) policies are blocking anonymous users from inserting data.

## Solution: Run the SQL Script

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project: **ljaohvfbajnemvowoktw**
3. Click on **SQL Editor** in the left sidebar

### Step 2: Run the Fixed SQL Script
Copy and paste the **entire contents** of `supabase-contact-table-fix.sql` into the SQL Editor and click **Run**.

This script will:
- ✅ Create the `contact_submissions` table if it doesn't exist
- ✅ Set up correct RLS policies that allow anonymous users to submit forms
- ✅ Create indexes for better performance
- ✅ Set up automatic timestamp updates

### Step 3: Verify the Setup
After running the script, verify it worked:

1. Go to **Table Editor** in Supabase
2. You should see a new table called `contact_submissions`
3. Click on the table and go to the **Policies** tab
4. You should see these policies:
   - ✅ "Enable insert for anon users" (allows INSERT for anon + authenticated)
   - ✅ "Enable read for authenticated users" (allows SELECT for authenticated)
   - ✅ "Enable update for authenticated users" (allows UPDATE for authenticated)

### Step 4: Test the Contact Form
1. Refresh your contact page: `file:///c:/Users/141061/Downloads/Risne-Hoops/public/contact.html`
2. Fill out and submit the form
3. Check the browser console (F12) for any errors
4. If successful, you should see the success message!

### Step 5: View Submissions
To view contact form submissions:
1. Go to **Table Editor** in Supabase
2. Click on `contact_submissions`
3. You'll see all form submissions with their status

---

## Troubleshooting

### Still getting 401 errors?
- Make sure you ran the **entire** SQL script
- Check that RLS is enabled on the table
- Verify the "Enable insert for anon users" policy exists and targets both `anon` and `authenticated` roles

### Can't see the table?
- The script might have failed - check for error messages in the SQL Editor
- Make sure you're looking at the correct Supabase project

### Form submits but no data appears?
- Check the browser console for JavaScript errors
- Verify your Supabase URL and anon key in `supabase-config.js` are correct

---

## What the RLS Policies Do

**INSERT Policy (for anonymous users):**
- Allows anyone visiting your website to submit the contact form
- No authentication required
- Data is validated and sanitized before insertion

**SELECT Policy (for authenticated users only):**
- Only logged-in admin users can view submissions
- Protects user privacy

**UPDATE Policy (for authenticated users only):**
- Allows admins to mark submissions as "read" or change status
- Regular visitors cannot modify submissions

This setup is secure and follows best practices! 🔒
