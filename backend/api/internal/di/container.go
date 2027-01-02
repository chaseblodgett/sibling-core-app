// Package di wires together config, the database pool, repositories,
// services, and handlers using plain constructor-based dependency injection.
// There's no reflection-based DI library here on purpose: at this size,
// explicit constructors in one place are easier to trace than a container
// that resolves dependencies for you.
package di

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"sibling-core/api/internal/config"
	"sibling-core/api/internal/googleauth"
	"sibling-core/api/internal/handler"
	"sibling-core/api/internal/mailer"
	"sibling-core/api/internal/repository"
	"sibling-core/api/internal/service"
	"sibling-core/api/internal/storage"
)

// Container holds every wired dependency needed to run the API server.
type Container struct {
	Config             *config.Config
	DB                 *pgxpool.Pool
	Handlers           *handler.Handlers
	DigestService      service.DigestService
	DemoCleanupService service.DemoCleanupService
}

// Build loads config, connects to the database, and constructs the full
// repository -> service -> handler dependency graph.
func Build(ctx context.Context) (*Container, error) {
	cfg, err := config.Load()
	if err != nil {
		return nil, fmt.Errorf("loading config: %w", err)
	}

	db, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("connecting to database: %w", err)
	}

	userRepo := repository.NewUserRepository(db)
	familyRepo := repository.NewFamilyRepository(db)
	memberRepo := repository.NewMemberRepository(db)
	parentRepo := repository.NewParentRepository(db)
	taskRepo := repository.NewTaskRepository(db)
	taskNoteRepo := repository.NewTaskNoteRepository(db)
	expenseRepo := repository.NewExpenseRepository(db)
	documentRepo := repository.NewDocumentRepository(db)
	activityRepo := repository.NewActivityRepository(db)
	passwordResetRepo := repository.NewPasswordResetRepository(db)
	notificationPrefsRepo := repository.NewNotificationPreferencesRepository(db)
	accountRepo := repository.NewAccountRepository(db)

	var mailService mailer.Mailer
	if cfg.ResendAPIKey != "" {
		mailService = mailer.NewResendMailer(cfg.ResendAPIKey, cfg.ResendFromEmail, cfg.AppURL)
	} else {
		mailService = mailer.NewNoopMailer(cfg.Env)
	}

	googleVerifier := googleauth.NewVerifier(cfg.GoogleClientID)
	authService := service.NewAuthService(userRepo, passwordResetRepo, cfg.JWTSecret, googleVerifier)
	passwordResetService := service.NewPasswordResetService(userRepo, passwordResetRepo, mailService, cfg.AppURL, time.Now)
	familyService := service.NewFamilyService(familyRepo, memberRepo, userRepo, mailService, activityRepo)
	parentService := service.NewParentService(parentRepo, activityRepo)
	taskService := service.NewTaskService(taskRepo, taskNoteRepo, memberRepo, parentRepo, activityRepo, notificationPrefsRepo, mailService, userRepo)
	expenseService := service.NewExpenseService(expenseRepo, memberRepo, parentRepo, documentRepo, activityRepo)
	fileStorage := storage.NewSupabaseStorage(cfg.SupabaseURL, cfg.SupabaseServiceKey)
	documentService := service.NewDocumentService(documentRepo, parentRepo, fileStorage, activityRepo)
	activityService := service.NewActivityService(activityRepo)
	contributionService := service.NewContributionService(memberRepo, expenseRepo, activityRepo)
	exportService := service.NewExportService(expenseRepo, taskRepo, memberRepo, parentRepo)
	notificationPrefsService := service.NewNotificationPreferencesService(notificationPrefsRepo)
	digestService := service.NewDigestService(notificationPrefsRepo, memberRepo, familyRepo, activityRepo, mailService, userRepo)
	demoService := service.NewDemoService(userRepo, familyRepo, memberRepo, parentRepo, taskRepo, taskNoteRepo, expenseRepo, documentRepo, activityRepo, fileStorage, authService)
	accountService := service.NewAccountService(userRepo, memberRepo, familyRepo, accountRepo, fileStorage, authService)
	demoCleanupService := service.NewDemoCleanupService(userRepo, memberRepo, familyRepo, documentRepo, taskRepo, expenseRepo, fileStorage)

	// Handlers
	authHandler := handler.NewAuthHandler(authService)
	handlers := &handler.Handlers{
		Auth:                    authHandler,
		Account:                 handler.NewAccountHandler(accountService, authService, authHandler.PasswordFailures()),
		Password:                handler.NewPasswordHandler(passwordResetService, authHandler.LoginFailures()),
		Family:                  handler.NewFamilyHandler(familyService, authService),
		Parent:                  handler.NewParentHandler(parentService, familyService, authService),
		Task:                    handler.NewTaskHandler(taskService, familyService, authService),
		Expense:                 handler.NewExpenseHandler(expenseService, familyService, authService),
		Document:                handler.NewDocumentHandler(documentService, familyService, authService),
		Activity:                handler.NewActivityHandler(activityService, familyService, authService),
		Contribution:            handler.NewContributionHandler(contributionService, familyService, authService),
		Export:                  handler.NewExportHandler(exportService, familyService, authService),
		NotificationPreferences: handler.NewNotificationPreferencesHandler(notificationPrefsService, authService),
		Demo:                    handler.NewDemoHandler(demoService, authService),
	}

	return &Container{
		Config:             cfg,
		DB:                 db,
		Handlers:           handlers,
		DigestService:      digestService,
		DemoCleanupService: demoCleanupService,
	}, nil
}

// Close releases resources held by the container (e.g. the DB pool).
func (c *Container) Close() {
	if c.DB != nil {
		c.DB.Close()
	}
}
