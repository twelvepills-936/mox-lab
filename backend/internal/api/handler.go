package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"html"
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
	r.Get("/api/sessions/{id}/og.svg", h.getSessionOG)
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

func (h *Handler) getSessionOG(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if len(id) < 4 || len(id) > 32 {
		http.NotFound(w, r)
		return
	}
	s, err := h.store.GetSession(r.Context(), id)
	if err != nil {
		http.NotFound(w, r)
		return
	}

	name := html.EscapeString(s.VisitorName)
	if name == "" {
		name = "Гость MOX Studio"
	}
	ux := "Глазами человека"
	if s.Reason2UXMode == "tz" {
		ux = "Формально по ТЗ"
	}
	arch := "Пересобрать основу"
	if s.Reason3ArchChoice == "legacy" {
		arch = "Оставить как есть"
	}
	comm := "Честный диалог"
	if s.Reason4CommChoice == "silent" {
		comm = "Согласиться молча"
	}

	svg := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#1423b5"/>
  <text x="80" y="120" fill="#f5e663" font-family="system-ui, sans-serif" font-size="24" font-weight="700" letter-spacing="4">MOX STUDIO // ПРОЙДЕННЫЙ ПУТЬ #%s</text>
  <text x="80" y="240" fill="#ffffff" font-family="system-ui, sans-serif" font-size="64" font-weight="800">%s</text>
  <line x1="80" y1="300" x2="1120" y2="300" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
  <text x="80" y="380" fill="#f5e663" font-family="monospace" font-size="28">02 UX: %s</text>
  <text x="80" y="440" fill="#f5e663" font-family="monospace" font-size="28">03 Основа: %s</text>
  <text x="80" y="500" fill="#f5e663" font-family="monospace" font-size="28">04 Диалог: %s</text>
</svg>`, html.EscapeString(s.ID), name, ux, arch, comm)

	w.Header().Set("Content-Type", "image/svg+xml; charset=utf-8")
	w.Header().Set("Cache-Control", "public, max-age=3600")
	_, _ = w.Write([]byte(svg))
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
