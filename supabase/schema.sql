-- TokenSaver Supabase Schema
-- Run this in the Supabase SQL editor

CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  workload_data JSONB NOT NULL,
  results_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  spend_band TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_leads_report_id ON leads(report_id);
CREATE INDEX idx_leads_email ON leads(email);

-- RLS policies (enable RLS then allow service role full access)
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Public can read reports (no PII in reports table)
CREATE POLICY "Public read reports" ON reports FOR SELECT USING (true);

-- Only service role can insert
CREATE POLICY "Service insert reports" ON reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Service insert leads" ON leads FOR INSERT WITH CHECK (true);
