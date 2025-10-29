-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('club-logos', 'club-logos', true),
  ('event-posters', 'event-posters', true),
  ('profile-photos', 'profile-photos', true),
  ('event-galleries', 'event-galleries', true);

-- Storage policies for club logos
CREATE POLICY "Anyone can view club logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'club-logos');

CREATE POLICY "Faculty and admin can upload club logos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'club-logos' AND
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('faculty', 'admin')
    )
  );

-- Storage policies for event posters
CREATE POLICY "Anyone can view event posters"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-posters');

CREATE POLICY "Faculty can upload event posters"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'event-posters' AND
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'faculty'
    )
  );

-- Storage policies for profile photos
CREATE POLICY "Anyone can view profile photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-photos');

CREATE POLICY "Users can upload their own profile photo"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'profile-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own profile photo"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'profile-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for event galleries
CREATE POLICY "Anyone can view event galleries"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-galleries');

CREATE POLICY "Faculty can upload event gallery images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'event-galleries' AND
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('faculty', 'admin')
    )
  );

-- Add RLS policy for faculty to update their own events
CREATE POLICY "Faculty can update own events"
  ON events FOR UPDATE
  USING (auth.uid() = faculty_id);

-- Add RLS policy for faculty and admin to update notices
CREATE POLICY "Faculty and admin can update notices"
  ON notices FOR UPDATE
  USING (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('faculty', 'admin')
    )
  );

-- Add RLS policy for faculty and admin to delete notices
CREATE POLICY "Faculty and admin can delete notices"
  ON notices FOR DELETE
  USING (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('faculty', 'admin')
    )
  );

-- Add RLS policy for faculty to update registrations (mark attendance)
CREATE POLICY "Faculty can update registrations"
  ON registrations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM events
      WHERE events.id = registrations.event_id
      AND events.faculty_id = auth.uid()
    )
  );