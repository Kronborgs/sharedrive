-- +goose Up
ALTER TABLE sharedrive_theme_animation_effects
    ADD COLUMN start_day text,
    ADD COLUMN end_day text;

-- Preserve the visible variant's settings when its canonical counterpart was hidden.
INSERT INTO sharedrive_theme_animation_effects (theme_id, effect, start_day, end_day)
SELECT CASE theme_id WHEN 'christmas-forest' THEN 'christmas-night' ELSE 'winter-night' END, effect, start_day, end_day
FROM sharedrive_theme_animation_effects
WHERE (theme_id = 'christmas-forest' AND EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'christmas-night') AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'christmas-forest'))
   OR (theme_id = 'winter-forest' AND EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'winter-night') AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'winter-forest'))
ON CONFLICT (theme_id) DO UPDATE SET effect = EXCLUDED.effect, start_day = EXCLUDED.start_day, end_day = EXCLUDED.end_day;
INSERT INTO sharedrive_theme_accents (theme_id, accent, background, panel)
SELECT CASE theme_id WHEN 'christmas-forest' THEN 'christmas-night' ELSE 'winter-night' END, accent, background, panel
FROM sharedrive_theme_accents
WHERE (theme_id = 'christmas-forest' AND EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'christmas-night') AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'christmas-forest'))
   OR (theme_id = 'winter-forest' AND EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'winter-night') AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'winter-forest'))
ON CONFLICT (theme_id) DO UPDATE SET accent = EXCLUDED.accent, background = EXCLUDED.background, panel = EXCLUDED.panel;

-- Keep an active duplicate available when its canonical theme was hidden.
DELETE FROM hidden_sharedrive_themes h
WHERE (h.id = 'christmas-night' AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'christmas-forest'))
   OR (h.id = 'winter-night' AND NOT EXISTS (SELECT 1 FROM hidden_sharedrive_themes WHERE id = 'winter-forest'));

-- +goose Down
ALTER TABLE sharedrive_theme_animation_effects DROP COLUMN start_day, DROP COLUMN end_day;
