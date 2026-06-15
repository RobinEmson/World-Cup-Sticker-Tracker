namespace PaniniTracker.DTOs;

// Auth
public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string Username, string DisplayName, string Role);
public record ChangePasswordRequest(string CurrentPassword, string NewPassword);

// Users (admin)
public record CreateUserRequest(string Username, string DisplayName, string Password, string Role = "User");
public record ResetPasswordRequest(string NewPassword);
public record UpdateUserRequest(string DisplayName, string Role, bool IsActive);

public record UserDto(int Id, string Username, string DisplayName, string Role, bool IsActive, DateTime CreatedAt);

// Stickers
public record StickerDto(int Id, string Code, string Section, int Number, string SectionName, string? GroupName, bool Collected);

public record ToggleStickerRequest(string Code);

// Stats
public record SectionStatsDto(
    string Section,
    string SectionName,
    string? GroupName,
    int Total,
    int Collected,
    double Percentage
);

public record UserStatsDto(
    int UserId,
    string Username,
    string DisplayName,
    int TotalCollected,
    int TotalStickers,
    double OverallPercentage,
    List<SectionStatsDto> SectionStats
);

public record LeaderboardEntryDto(
    int Rank,
    string Username,
    string DisplayName,
    int TotalCollected,
    int TotalStickers,
    double OverallPercentage
);
