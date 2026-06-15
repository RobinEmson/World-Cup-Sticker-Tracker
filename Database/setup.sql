-- ============================================================
-- Panini World Cup 2026 Tracker - SQL Server Setup Script
-- Run this ONLY if you prefer manual setup over EF migrations
-- Otherwise, let the app run migrations automatically on startup
-- ============================================================

USE master;
GO

-- Create database (adjust path if needed)
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'PaniniTracker')
BEGIN
    CREATE DATABASE PaniniTracker;
END
GO

USE PaniniTracker;
GO

-- Users table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type = 'U')
BEGIN
    CREATE TABLE [dbo].[Users] (
        [Id]           INT           IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Username]     NVARCHAR(100) NOT NULL,
        [DisplayName]  NVARCHAR(200) NOT NULL,
        [PasswordHash] NVARCHAR(500) NOT NULL,
        [Role]         NVARCHAR(50)  NOT NULL DEFAULT 'User',
        [IsActive]     BIT           NOT NULL DEFAULT 1,
        [CreatedAt]    DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT UQ_Users_Username UNIQUE ([Username])
    );
END
GO

-- Stickers table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Stickers]') AND type = 'U')
BEGIN
    CREATE TABLE [dbo].[Stickers] (
        [Id]          INT           IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Code]        NVARCHAR(20)  NOT NULL,
        [Section]     NVARCHAR(20)  NOT NULL,
        [Number]      INT           NOT NULL,
        [SectionName] NVARCHAR(200) NOT NULL,
        [GroupName]   NVARCHAR(100) NULL,
        CONSTRAINT UQ_Stickers_Code UNIQUE ([Code])
    );
END
GO

-- UserStickers junction table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[UserStickers]') AND type = 'U')
BEGIN
    CREATE TABLE [dbo].[UserStickers] (
        [Id]          INT       IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserId]      INT       NOT NULL,
        [StickerId]   INT       NOT NULL,
        [CollectedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_UserStickers_Users    FOREIGN KEY ([UserId])    REFERENCES [Users]([Id])    ON DELETE CASCADE,
        CONSTRAINT FK_UserStickers_Stickers FOREIGN KEY ([StickerId]) REFERENCES [Stickers]([Id]) ON DELETE CASCADE,
        CONSTRAINT UQ_UserSticker UNIQUE ([UserId], [StickerId])
    );
END
GO

-- EF Migrations history table (required if using auto-migrations)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[__EFMigrationsHistory]') AND type = 'U')
BEGIN
    CREATE TABLE [dbo].[__EFMigrationsHistory] (
        [MigrationId]    NVARCHAR(150) NOT NULL PRIMARY KEY,
        [ProductVersion] NVARCHAR(32)  NOT NULL
    );
END
GO

PRINT 'Schema created successfully.';
PRINT 'The application will seed stickers and the default admin user on first startup.';
PRINT 'Default admin credentials: username=admin, password=Admin123!';
PRINT 'IMPORTANT: Change the admin password immediately after first login!';
