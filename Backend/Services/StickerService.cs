using Microsoft.EntityFrameworkCore;
using PaniniTracker.Data;
using PaniniTracker.DTOs;
using PaniniTracker.Models;

namespace PaniniTracker.Services;

public interface IStickerService
{
    Task<List<StickerDto>> GetAllStickersForUserAsync(int userId);
    Task<bool> ToggleStickerAsync(int userId, string code);
    Task<UserStatsDto?> GetUserStatsAsync(int userId);
    Task<List<LeaderboardEntryDto>> GetLeaderboardAsync();
}

public class StickerService(AppDbContext db) : IStickerService
{
    public async Task<List<StickerDto>> GetAllStickersForUserAsync(int userId)
    {
        var collectedIds = await db.UserStickers
            .Where(us => us.UserId == userId)
            .Select(us => us.StickerId)
            .ToHashSetAsync();

        return await db.Stickers
            .OrderBy(s => s.Section)
            .ThenBy(s => s.Number)
            .Select(s => new StickerDto(
                s.Id, s.Code, s.Section, s.Number, s.SectionName, s.GroupName,
                collectedIds.Contains(s.Id)
            ))
            .ToListAsync();
    }

    public async Task<bool> ToggleStickerAsync(int userId, string code)
    {
        var sticker = await db.Stickers.FirstOrDefaultAsync(s => s.Code == code);
        if (sticker == null) return false;

        var existing = await db.UserStickers
            .FirstOrDefaultAsync(us => us.UserId == userId && us.StickerId == sticker.Id);

        if (existing != null)
        {
            db.UserStickers.Remove(existing);
        }
        else
        {
            db.UserStickers.Add(new UserSticker
            {
                UserId = userId,
                StickerId = sticker.Id,
                CollectedAt = DateTime.UtcNow
            });
        }

        await db.SaveChangesAsync();
        return true;
    }

    public async Task<UserStatsDto?> GetUserStatsAsync(int userId)
    {
        var user = await db.Users.FindAsync(userId);
        if (user == null) return null;

        var allStickers = await db.Stickers.ToListAsync();
        var collectedIds = await db.UserStickers
            .Where(us => us.UserId == userId)
            .Select(us => us.StickerId)
            .ToHashSetAsync();

        var totalStickers = allStickers.Count;
        var totalCollected = collectedIds.Count;

        var sectionStats = allStickers
            .GroupBy(s => new { s.Section, s.SectionName, s.GroupName })
            .Select(g => new SectionStatsDto(
                g.Key.Section,
                g.Key.SectionName,
                g.Key.GroupName,
                g.Count(),
                g.Count(s => collectedIds.Contains(s.Id)),
                g.Count() > 0 ? Math.Round((double)g.Count(s => collectedIds.Contains(s.Id)) / g.Count() * 100, 1) : 0
            ))
            .OrderBy(s => s.GroupName)
            .ThenBy(s => s.SectionName)
            .ToList();

        return new UserStatsDto(
            userId,
            user.Username,
            user.DisplayName,
            totalCollected,
            totalStickers,
            totalStickers > 0 ? Math.Round((double)totalCollected / totalStickers * 100, 1) : 0,
            sectionStats
        );
    }

    public async Task<List<LeaderboardEntryDto>> GetLeaderboardAsync()
    {
        var totalStickers = await db.Stickers.CountAsync();
        var users = await db.Users
            .Where(u => u.IsActive)
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.DisplayName,
                Collected = db.UserStickers.Count(us => us.UserId == u.Id)
            })
            .OrderByDescending(u => u.Collected)
            .ToListAsync();

        return users.Select((u, i) => new LeaderboardEntryDto(
            i + 1,
            u.Username,
            u.DisplayName,
            u.Collected,
            totalStickers,
            totalStickers > 0 ? Math.Round((double)u.Collected / totalStickers * 100, 1) : 0
        )).ToList();
    }
}
