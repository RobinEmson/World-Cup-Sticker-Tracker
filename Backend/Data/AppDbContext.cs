using Microsoft.EntityFrameworkCore;
using PaniniTracker.Models;

namespace PaniniTracker.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Sticker> Stickers => Set<Sticker>();
    public DbSet<UserSticker> UserStickers => Set<UserSticker>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Username).IsUnique();
            e.Property(u => u.Role).HasDefaultValue("User");
        });

        modelBuilder.Entity<Sticker>(e =>
        {
            e.HasIndex(s => s.Code).IsUnique();
        });

        modelBuilder.Entity<UserSticker>(e =>
        {
            e.HasIndex(us => new { us.UserId, us.StickerId }).IsUnique();
            e.HasOne(us => us.User)
             .WithMany(u => u.UserStickers)
             .HasForeignKey(us => us.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(us => us.Sticker)
             .WithMany(s => s.UserStickers)
             .HasForeignKey(us => us.StickerId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
