using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaniniTracker.Data;
using PaniniTracker.DTOs;
using PaniniTracker.Models;
using PaniniTracker.Services;

namespace PaniniTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController(AppDbContext db, IAuthService authService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await db.Users
            .Select(u => new UserDto(u.Id, u.Username, u.DisplayName, u.Role, u.IsActive, u.CreatedAt))
            .ToListAsync();
        return Ok(users);
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
    {
        if (await db.Users.AnyAsync(u => u.Username.ToLower() == request.Username.ToLower()))
            return Conflict(new { message = "Username already exists" });

        var user = new User
        {
            Username = request.Username.Trim(),
            DisplayName = request.DisplayName.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = request.Role == "Admin" ? "Admin" : "User",
            IsActive = true
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAllUsers), new UserDto(
            user.Id, user.Username, user.DisplayName, user.Role, user.IsActive, user.CreatedAt));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserRequest request)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.DisplayName = request.DisplayName.Trim();
        user.Role = request.Role == "Admin" ? "Admin" : "User";
        user.IsActive = request.IsActive;

        await db.SaveChangesAsync();
        return Ok(new UserDto(user.Id, user.Username, user.DisplayName, user.Role, user.IsActive, user.CreatedAt));
    }

    [HttpPost("{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetPasswordRequest request)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await db.SaveChangesAsync();

        return Ok(new { message = "Password reset successfully" });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null) return NotFound();

        // Soft delete
        user.IsActive = false;
        await db.SaveChangesAsync();
        return Ok(new { message = "User deactivated" });
    }

    [HttpGet("{id}/stats")]
    public async Task<IActionResult> GetUserStats(int id, [FromServices] IStickerService stickerService)
    {
        var stats = await stickerService.GetUserStatsAsync(id);
        if (stats == null) return NotFound();
        return Ok(stats);
    }
}
