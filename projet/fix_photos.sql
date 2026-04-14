-- Clean broken photo records in players table
-- This will remove Windows temp paths and tmp paths from photo column

UPDATE players SET photo = NULL 
WHERE photo LIKE 'C:\\%' 
   OR photo LIKE '/tmp/%' 
   OR photo LIKE 'C:/%'
   OR photo LIKE '%\\Temp\\%'
   OR photo LIKE '%\\temp\\%';

-- Show affected records for verification
SELECT id, name, photo FROM players WHERE photo IS NULL;
