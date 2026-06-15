using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PaniniTracker.DTOs;
using PaniniTracker.Services;
using System.Security.Claims;

namespace PaniniTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StickersController(IStickerService stickerService) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetMyStickers()
    {
        var stickers = await stickerService.GetAllStickersForUserAsync(CurrentUserId);
        return Ok(stickers);
    }

    [HttpPost("toggle")]
    public async Task<IActionResult> ToggleSticker([FromBody] ToggleStickerRequest request)
    {
        var success = await stickerService.ToggleStickerAsync(CurrentUserId, request.Code);
        if (!success)
            return NotFound(new { message = $"Sticker '{request.Code}' not found" });

        return Ok(new { message = "Toggled successfully" });
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetMyStats()
    {
        var stats = await stickerService.GetUserStatsAsync(CurrentUserId);
        if (stats == null) return NotFound();
        return Ok(stats);
    }

    [HttpGet("leaderboard")]
    public async Task<IActionResult> GetLeaderboard()
    {
        var leaderboard = await stickerService.GetLeaderboardAsync();
        return Ok(leaderboard);
    }
}
