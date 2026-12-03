package store

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"sync"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrNotFound = errors.New("session not found")

type Session struct {
	ID                string    `json:"id"`
	StudioMode        string    `json:"studioMode"`
	ThemeMode         string    `json:"themeMode"`
	Reason1Challenge  string    `json:"reason1Challenge"`
	Reason2UXMode     string    `json:"reason2UxMode"`
	Reason2Density    int       `json:"reason2Density"`
	Reason3ArchChoice string    `json:"reason3ArchChoice"`
	Reason4CommChoice string    `json:"reason4CommChoice"`
	VisitorName       string    `json:"visitorName"`
	VerdictNote       string    `json:"verdictNote"`
	CreatedAt         time.Time `json:"createdAt"`
}

type Stats struct {
	TotalSessions   int            `json:"totalSessions"`
	Storage         string         `json:"storage"`
	StudioModes     map[string]int `json:"studioModes"`
	ArchChoices     map[string]int `json:"archChoices"`
	CommChoices     map[string]int `json:"commChoices"`
	RecentVerdicts  []Session      `json:"recentVerdicts"`
}

type Store interface {
	StorageName() string
	CreateSession(ctx context.Context, s Session) (Session, error)
	GetSession(ctx context.Context, id string) (Session, error)
	GetStats(ctx context.Context) (Stats, error)
	Close()
}

func GenerateID() (string, error) {
	b := make([]byte, 4)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// PostgresStore persists sessions in PostgreSQL using pgxpool.
type PostgresStore struct {
	pool *pgxpool.Pool
}

func NewPostgresStore(ctx context.Context, databaseURL string) (*PostgresStore, error) {
	cfg, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		return nil, err
	}
	cfg.MaxConns = 5
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, err
	}
	s := &PostgresStore{pool: pool}
	if err := s.migrate(ctx); err != nil {
		pool.Close()
		return nil, err
	}
	return s, nil
}

func (s *PostgresStore) migrate(ctx context.Context) error {
	const ddl = `
	CREATE TABLE IF NOT EXISTS sessions (
		id TEXT PRIMARY KEY,
		studio_mode TEXT NOT NULL,
		theme_mode TEXT NOT NULL,
		reason1_challenge TEXT NOT NULL,
		reason2_ux_mode TEXT NOT NULL,
		reason2_density INT NOT NULL,
		reason3_arch_choice TEXT NOT NULL,
		reason4_comm_choice TEXT NOT NULL,
		visitor_name TEXT NOT NULL DEFAULT '',
		verdict_note TEXT NOT NULL DEFAULT '',
		created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	);`
	_, err := s.pool.Exec(ctx, ddl)
	return err
}

func (s *PostgresStore) StorageName() string { return "postgres" }
func (s *PostgresStore) Close()              { s.pool.Close() }

func (s *PostgresStore) CreateSession(ctx context.Context, in Session) (Session, error) {
	id, err := GenerateID()
	if err != nil {
		return Session{}, err
	}
	in.ID = id
	in.CreatedAt = time.Now().UTC()

	const q = `
	INSERT INTO sessions (
		id, studio_mode, theme_mode, reason1_challenge,
		reason2_ux_mode, reason2_density, reason3_arch_choice,
		reason4_comm_choice, visitor_name, verdict_note, created_at
	) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`
	_, err = s.pool.Exec(ctx, q,
		in.ID, in.StudioMode, in.ThemeMode, in.Reason1Challenge,
		in.Reason2UXMode, in.Reason2Density, in.Reason3ArchChoice,
		in.Reason4CommChoice, in.VisitorName, in.VerdictNote, in.CreatedAt,
	)
	if err != nil {
		return Session{}, err
	}
	return in, nil
}

func (s *PostgresStore) GetSession(ctx context.Context, id string) (Session, error) {
	const q = `
	SELECT id, studio_mode, theme_mode, reason1_challenge,
	       reason2_ux_mode, reason2_density, reason3_arch_choice,
	       reason4_comm_choice, visitor_name, verdict_note, created_at
	FROM sessions WHERE id = $1`
	var out Session
	err := s.pool.QueryRow(ctx, q, id).Scan(
		&out.ID, &out.StudioMode, &out.ThemeMode, &out.Reason1Challenge,
		&out.Reason2UXMode, &out.Reason2Density, &out.Reason3ArchChoice,
		&out.Reason4CommChoice, &out.VisitorName, &out.VerdictNote, &out.CreatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return Session{}, ErrNotFound
	}
	return out, err
}

func (s *PostgresStore) GetStats(ctx context.Context) (Stats, error) {
	stats := Stats{
		Storage:        "postgres",
		StudioModes:    map[string]int{},
		ArchChoices:    map[string]int{},
		CommChoices:    map[string]int{},
		RecentVerdicts: []Session{},
	}

	if err := s.pool.QueryRow(ctx, `SELECT COUNT(*) FROM sessions`).Scan(&stats.TotalSessions); err != nil {
		return stats, err
	}

	rows, err := s.pool.Query(ctx, `SELECT studio_mode, COUNT(*) FROM sessions GROUP BY studio_mode`)
	if err != nil {
		return stats, err
	}
	for rows.Next() {
		var k string
		var c int
		if err := rows.Scan(&k, &c); err == nil {
			stats.StudioModes[k] = c
		}
	}
	rows.Close()

	rows, err = s.pool.Query(ctx, `SELECT reason3_arch_choice, COUNT(*) FROM sessions GROUP BY reason3_arch_choice`)
	if err != nil {
		return stats, err
	}
	for rows.Next() {
		var k string
		var c int
		if err := rows.Scan(&k, &c); err == nil {
			stats.ArchChoices[k] = c
		}
	}
	rows.Close()

	rows, err = s.pool.Query(ctx, `SELECT reason4_comm_choice, COUNT(*) FROM sessions GROUP BY reason4_comm_choice`)
	if err != nil {
		return stats, err
	}
	for rows.Next() {
		var k string
		var c int
		if err := rows.Scan(&k, &c); err == nil {
			stats.CommChoices[k] = c
		}
	}
	rows.Close()

	rows, err = s.pool.Query(ctx, `
		SELECT id, studio_mode, theme_mode, reason1_challenge,
		       reason2_ux_mode, reason2_density, reason3_arch_choice,
		       reason4_comm_choice, visitor_name, verdict_note, created_at
		FROM sessions
		ORDER BY created_at DESC
		LIMIT 5`)
	if err != nil {
		return stats, err
	}
	defer rows.Close()
	for rows.Next() {
		var item Session
		if err := rows.Scan(
			&item.ID, &item.StudioMode, &item.ThemeMode, &item.Reason1Challenge,
			&item.Reason2UXMode, &item.Reason2Density, &item.Reason3ArchChoice,
			&item.Reason4CommChoice, &item.VisitorName, &item.VerdictNote, &item.CreatedAt,
		); err == nil {
			stats.RecentVerdicts = append(stats.RecentVerdicts, item)
		}
	}
	return stats, nil
}

// MemoryStore is used only when DATABASE_URL is not configured (local preview).
type MemoryStore struct {
	mu       sync.RWMutex
	sessions map[string]Session
	order    []string
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{
		sessions: make(map[string]Session),
	}
}

func (m *MemoryStore) StorageName() string { return "memory" }
func (m *MemoryStore) Close()              {}

func (m *MemoryStore) CreateSession(_ context.Context, in Session) (Session, error) {
	id, err := GenerateID()
	if err != nil {
		return Session{}, err
	}
	in.ID = id
	in.CreatedAt = time.Now().UTC()

	m.mu.Lock()
	defer m.mu.Unlock()
	m.sessions[id] = in
	m.order = append(m.order, id)
	return in, nil
}

func (m *MemoryStore) GetSession(_ context.Context, id string) (Session, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	s, ok := m.sessions[id]
	if !ok {
		return Session{}, ErrNotFound
	}
	return s, nil
}

func (m *MemoryStore) GetStats(_ context.Context) (Stats, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	stats := Stats{
		TotalSessions:  len(m.order),
		Storage:        "memory",
		StudioModes:    map[string]int{},
		ArchChoices:    map[string]int{},
		CommChoices:    map[string]int{},
		RecentVerdicts: []Session{},
	}
	for _, id := range m.order {
		s := m.sessions[id]
		stats.StudioModes[s.StudioMode]++
		stats.ArchChoices[s.Reason3ArchChoice]++
		stats.CommChoices[s.Reason4CommChoice]++
	}
	for i := len(m.order) - 1; i >= 0 && len(stats.RecentVerdicts) < 5; i-- {
		stats.RecentVerdicts = append(stats.RecentVerdicts, m.sessions[m.order[i]])
	}
	return stats, nil
}
