package mockservice

import (
	"context"

	"sibling-core/api/internal/models"
	"sibling-core/api/internal/service"
)

// MockDemoService is a test double for service.DemoService. Assign the
// *Func fields your test exercises; unset ones return zero values.
type MockDemoService struct {
	StartDemoFunc   func(ctx context.Context) (*models.AuthResponse, error)
	ConvertDemoFunc func(ctx context.Context, userID string, input service.ConvertDemoInput) (*models.AuthResponse, error)
}

func (m *MockDemoService) StartDemo(ctx context.Context) (*models.AuthResponse, error) {
	if m.StartDemoFunc == nil {
		return nil, nil
	}
	return m.StartDemoFunc(ctx)
}

func (m *MockDemoService) ConvertDemo(ctx context.Context, userID string, input service.ConvertDemoInput) (*models.AuthResponse, error) {
	if m.ConvertDemoFunc == nil {
		return nil, nil
	}
	return m.ConvertDemoFunc(ctx, userID, input)
}
