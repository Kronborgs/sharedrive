package auth

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/yourname/privatedrive/internal/httputil"
	"github.com/yourname/privatedrive/internal/middleware"
)

// GetMailFolderState returns the current user's collapsed IMAP folders.
func (h *Handler) GetMailFolderState(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	u := middleware.UserFromContext(r.Context())
	if u == nil {
		httputil.RespondError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	rows, err := h.db.Query(r.Context(), `SELECT folder_path FROM user_mail_folder_state WHERE user_id = $1 ORDER BY folder_path`, u.ID)
	if err != nil {
		httputil.RespondError(w, http.StatusInternalServerError, errInternal)
		return
	}
	defer rows.Close()
	paths := []string{}
	for rows.Next() {
		var path string
		if err := rows.Scan(&path); err != nil {
			httputil.RespondError(w, http.StatusInternalServerError, errInternal)
			return
		}
		paths = append(paths, path)
	}
	if rows.Err() != nil {
		httputil.RespondError(w, http.StatusInternalServerError, errInternal)
		return
	}
	httputil.Respond(w, http.StatusOK, paths)
}

// SaveMailFolderState updates one folder without overwriting changes to other folders.
func (h *Handler) SaveMailFolderState(w http.ResponseWriter, r *http.Request) {
	u := middleware.UserFromContext(r.Context())
	if u == nil {
		httputil.RespondError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	var input struct {
		Path      string `json:"path"`
		Collapsed *bool  `json:"collapsed"`
	}
	r.Body = http.MaxBytesReader(w, r.Body, 8192)
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&input); err != nil || input.Collapsed == nil || len(input.Path) == 0 || len(input.Path) > 4096 || strings.ContainsRune(input.Path, 0) {
		httputil.RespondError(w, http.StatusBadRequest, "invalid folder state")
		return
	}
	var err error
	if *input.Collapsed {
		_, err = h.db.Exec(r.Context(), `INSERT INTO user_mail_folder_state (user_id, folder_path) VALUES ($1, $2) ON CONFLICT DO NOTHING`, u.ID, input.Path)
	} else {
		_, err = h.db.Exec(r.Context(), `DELETE FROM user_mail_folder_state WHERE user_id = $1 AND folder_path = $2`, u.ID, input.Path)
	}
	if err != nil {
		httputil.RespondError(w, http.StatusInternalServerError, errInternal)
		return
	}
	httputil.Respond(w, http.StatusOK, map[string]bool{"ok": true})
}
