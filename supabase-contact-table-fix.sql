-- SQL Script to Fix Contact Submissions Table RLS Policies
-- Run this in your Supabase SQL Editor

-- First, drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public insert" ON contact_submissions;
DROP POLICY IF EXISTS "Allow authenticated read" ON contact_submissions;
DROP POLICY IF EXISTS "Allow authenticated update" ON contact_submissions;

-- Create the table if it doesn't exist
CREATE TABLE IF NOT EXISTS contact_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    voornaam VARCHAR(50) NOT NULL,
    achternaam VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telefoon VARCHAR(20),
    onderwerp VARCHAR(100) NOT NULL,
    bericht TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'unread',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- CRITICAL: Allow anonymous users to INSERT (for contact form submissions)
-- This policy allows anyone (including unauthenticated users) to insert records
CREATE POLICY "Enable insert for anon users" 
ON contact_submissions
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Allow authenticated users to SELECT all records (for admin viewing)
CREATE POLICY "Enable read for authenticated users" 
ON contact_submissions
FOR SELECT 
TO authenticated
USING (true);

-- Allow authenticated users to UPDATE records (for marking as read, etc.)
CREATE POLICY "Enable update for authenticated users" 
ON contact_submissions
FOR UPDATE 
TO authenticated
USING (true)
WITH CHECK (true);

-- Allow authenticated users to DELETE records if needed
CREATE POLICY "Enable delete for authenticated users" 
ON contact_submissions
FOR DELETE 
TO authenticated
USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at 
ON contact_submissions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_status 
ON contact_submissions(status);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_email 
ON contact_submissions(email);

-- Create or replace the updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS update_contact_submissions_updated_at ON contact_submissions;

CREATE TRIGGER update_contact_submissions_updated_at
    BEFORE UPDATE ON contact_submissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Verify the policies are set correctly
-- Run this to see all policies:
-- SELECT * FROM pg_policies WHERE tablename = 'contact_submissions';
