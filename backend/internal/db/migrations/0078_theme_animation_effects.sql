-- +goose Up
CREATE TABLE sharedrive_theme_animation_effects (
    theme_id text PRIMARY KEY,
    effect text NOT NULL CHECK (effect IN ('none', 'snow', 'leaves', 'sun'))
);
INSERT INTO sharedrive_theme_animation_effects (theme_id, effect)
SELECT theme_id, 'none' FROM disabled_theme_animations;

-- +goose Down
DROP TABLE sharedrive_theme_animation_effects;
