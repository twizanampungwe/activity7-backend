INSERT INTO records (title, category, description, status)
SELECT * FROM (VALUES
  ('Inter-faculty Football Cup', 'Sport', 'A weekend football tournament between all faculties on the main pitch.', 'Pending'),
  ('Annual Science Fair', 'Academic', 'Students present research projects and prototypes to lecturers and visitors.', 'In progress'),
  ('Cultural Day Showcase', 'Culture', 'Traditional dance, food and music from different student communities.', 'Pending'),
  ('Career Talk Series', 'Academic', 'Guest speakers from industry talk about careers in engineering and ICT.', 'Completed'),
  ('Campus Clean-up Drive', 'Community', 'Volunteers clean hostels, walkways and the lecture block surroundings.', 'In progress'),
  ('Debate Society Finals', 'Academic', 'Final round of the university debate competition in the main hall.', 'Pending'),
  ('Charity Fun Run', 'Sport', 'A 5km fun run to raise money for the local children''s home.', 'Completed'),
  ('Poetry and Music Night', 'Culture', 'An evening of poetry readings and live acoustic performances.', 'Pending')
) AS v(title, category, description, status)
WHERE NOT EXISTS (SELECT 1 FROM records);