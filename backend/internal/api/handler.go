package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"

	"mox-lab/internal/store"
)

type Handler struct {
	store store.Store
}

func NewHandler(s store.Store) *Handler {
	return &Handler{store: s}
}

func (h *Handler) Register(r chi.Router) {
	r.Get("/api/health", h.health)
	r.Post("/api/sessions", h.createSession)
	r.Get("/api/sessions/{id}", h.getSession)
	r.Get("/api/stats", h.getStats)
}

func (h *Handler) health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status":  "ok",
		"storage": h.store.StorageName(),
		"time":    time.Now().UTC().Format(time.RFC3339),
	})
}

func (h *Handler) createSession(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 16*1024)
	var req store.Session
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON payload"})
		return
	}

	req.StudioMode = normalizeEnum(req.StudioMode, "brand", "brand", "product", "experiment")
	req.ThemeMode = normalizeEnum(req.ThemeMode, "dark", "dark", "light")
	req.Reason1Challenge = normalizeEnum(req.Reason1Challenge, "migration", "migration", "api", "new_stack")
	req.Reason2UXMode = normalizeEnum(req.Reason2UXMode, "product", "tz", "product")
	if req.Reason2Density < 1 || req.Reason2Density > 3 {
		req.Reason2Density = 2
	}
	req.Reason3ArchChoice = normalizeEnum(req.Reason3ArchChoice, "refactor", "legacy", "refactor")
	req.Reason4CommChoice = normalizeEnum(req.Reason4CommChoice, "negotiate", "silent", "negotiate")

	req.VisitorName = truncateString(strings.TrimSpace(req.VisitorName), 60)
	req.VerdictNote = truncateString(strings.TrimSpace(req.VerdictNote), 280)

	created, err := h.store.CreateSession(r.Context(), req)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to save session"})
		return
	}
	writeJSON(w, http.StatusCreated, created)
}

func (h *Handler) getSession(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if len(id) < 4 || len(id) > 32 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid session id"})
		return
	}
	s, err := h.store.GetSession(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "session not found"})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to load session"})
		return
	}
	writeJSON(w, http.StatusOK, s)
}

func (h *Handler) getStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.store.GetStats(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to load stats"})
		return
	}
	writeJSON(w, http.StatusOK, stats)
}

func normalizeEnum(val, fallback string, allowed ...string) string {
	for _, a := range allowed {
		if val == a {
			return val
		}
	}
	return fallback
}

func truncateString(s string, maxRunes int) string {
	runes := []rune(s)
	if len(runes) <= maxRunes {
		return s
	}
	return string(runes[:maxRunes])
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}
