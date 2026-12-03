-- +goose Up
CREATE TABLE disabled_theme_animations (theme_id text PRIMARY KEY);

-- +goose Down
DROP TABLE disabled_theme_animations;
