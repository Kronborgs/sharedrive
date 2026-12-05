package admin

import (
	"bytes"
	"context"
	"image"
	"image/png"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
)

func TestValidateThemeImageRejectsActiveOrTruncatedUploads(t *testing.T) {
	var valid bytes.Buffer
	if err := png.Encode(&valid, image.NewRGBA(image.Rect(0, 0, 2, 2))); err != nil {
		t.Fatal(err)
	}
	mime, err := validateThemeImage(valid.Bytes())
	if err != nil || mime != "image/png" {
		t.Fatalf("valid PNG returned %q, %v", mime, err)
	}
	for name, data := range map[string][]byte{
		"active SVG": []byte(`<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>`),
		"truncated":  valid.Bytes()[:33],
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := validateThemeImage(data); err == nil {
				t.Fatal("invalid upload was accepted")
			}
		})
	}
}

func TestUpdateThemeColorsRejectsInvalidColors(t *testing.T) {
	h := &Handler{}
	for _, body := range []string{
		`{"accent":"red","background":"#010203","panel":"#040506"}`,
		`{"accent":"#010203","background":"#xyzxyz","panel":"#040506"}`,
		`{"accent":"#010203","background":"#040506","panel":""}`,
	} {
		recorder := httptest.NewRecorder()
		request := httptest.NewRequest(http.MethodPut, "/", strings.NewReader(body))
		h.UpdateThemeAccent(recorder, request)
		if recorder.Code != http.StatusBadRequest {
			t.Errorf("invalid colors %s: got %d, want 400", body, recorder.Code)
		}
	}
}
func TestUpdateThemeAnimationRejectsInvalidRequests(t *testing.T) {
	h := &Handler{}
	for _, tc := range []struct {
		id, body string
		status   int
	}{
		{"winter-night", `{}`, http.StatusBadRequest},
		{"winter-night", `{"effect":"invalid"}`, http.StatusBadRequest},
		{"unknown", `{"enabled":true}`, http.StatusNotFound},
	} {
		request := httptest.NewRequest(http.MethodPut, "/", strings.NewReader(tc.body))
		route := chi.NewRouteContext()
		route.URLParams.Add("id", tc.id)
		request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, route))
		recorder := httptest.NewRecorder()
		h.UpdateThemeAnimation(recorder, request)
		if recorder.Code != tc.status {
			t.Errorf("%s %s: got %d, want %d", tc.id, tc.body, recorder.Code, tc.status)
		}
	}
}

func TestValidThemeDay(t *testing.T) {
	for _, tc := range []struct {
		day string
		valid bool
	}{
		{"02-29", true}, {"12-31", true}, {"02-30", false}, {"13-01", false}, {"1-01", false}, {"", false},
	} {
		if got := validThemeDay(tc.day); got != tc.valid {
			t.Errorf("validThemeDay(%q) = %v, want %v", tc.day, got, tc.valid)
		}
	}
}
