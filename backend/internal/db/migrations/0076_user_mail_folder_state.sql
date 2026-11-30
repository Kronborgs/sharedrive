-- +goose Up
CREATE TABLE user_mail_folder_state (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    folder_path TEXT NOT NULL,
    PRIMARY KEY (user_id, folder_path)
);

-- +goose Down
DROP TABLE user_mail_folder_state;
