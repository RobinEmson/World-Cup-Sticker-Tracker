namespace PaniniTracker.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "User"; // "Admin" or "User"
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    public ICollection<UserSticker> UserStickers { get; set; } = [];
}

public class Sticker
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;       // e.g. ENG12, CC8, FWC3
    public string Section { get; set; } = string.Empty;    // e.g. ENG, CC, FWC
    public int Number { get; set; }
    public string SectionName { get; set; } = string.Empty; // e.g. "England", "Coca-Cola"
    public string? GroupName { get; set; }                  // e.g. "Group L", null for specials
    public ICollection<UserSticker> UserStickers { get; set; } = [];
}

public class UserSticker
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public int StickerId { get; set; }
    public Sticker Sticker { get; set; } = null!;
    public DateTime CollectedAt { get; set; } = DateTime.UtcNow;
}
