using PaniniTracker.Models;

namespace PaniniTracker.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // Seed stickers if not already present
        if (!db.Stickers.Any())
        {
            var stickers = new List<Sticker>();

            // Nation groups with official Panini abbreviations
            var groups = new Dictionary<string, List<(string Code, string Name)>>
            {
                ["Group A"] = [("MEX", "Mexico"), ("RSA", "South Africa"), ("KOR", "South Korea"), ("CZE", "Czechia")],
                ["Group B"] = [("CAN", "Canada"), ("BIH", "Bosnia & Herzegovina"), ("QAT", "Qatar"), ("SUI", "Switzerland")],
                ["Group C"] = [("BRA", "Brazil"), ("MAR", "Morocco"), ("HAI", "Haiti"), ("SCO", "Scotland")],
                ["Group D"] = [("USA", "USA"), ("PAR", "Paraguay"), ("AUS", "Australia"), ("TUR", "Türkiye")],
                ["Group E"] = [("GER", "Germany"), ("CUW", "Curaçao"), ("CIV", "Côte d'Ivoire"), ("ECU", "Ecuador")],
                ["Group F"] = [("NED", "Netherlands"), ("JPN", "Japan"), ("SWE", "Sweden"), ("TUN", "Tunisia")],
                ["Group G"] = [("BEL", "Belgium"), ("EGY", "Egypt"), ("IRN", "IR Iran"), ("NZL", "New Zealand")],
                ["Group H"] = [("ESP", "Spain"), ("CPV", "Cabo Verde"), ("KSA", "Saudi Arabia"), ("URU", "Uruguay")],
                ["Group I"] = [("FRA", "France"), ("SEN", "Senegal"), ("IRQ", "Iraq"), ("NOR", "Norway")],
                ["Group J"] = [("ARG", "Argentina"), ("ALG", "Algeria"), ("AUT", "Austria"), ("JOR", "Jordan")],
                ["Group K"] = [("POR", "Portugal"), ("COD", "Congo DR"), ("UZB", "Uzbekistan"), ("COL", "Colombia")],
                ["Group L"] = [("ENG", "England"), ("CRO", "Croatia"), ("GHA", "Ghana"), ("PAN", "Panama")],
            };

            foreach (var (group, nations) in groups)
            {
                foreach (var (code, name) in nations)
                {
                    for (int i = 1; i <= 20; i++)
                    {
                        stickers.Add(new Sticker
                        {
                            Code = $"{code}{i}",
                            Section = code,
                            Number = i,
                            SectionName = name,
                            GroupName = group
                        });
                    }
                }
            }

            // FWC - FIFA World Cup History (19 stickers)
            for (int i = 1; i <= 19; i++)
            {
                stickers.Add(new Sticker
                {
                    Code = $"FWC{i}",
                    Section = "FWC",
                    Number = i,
                    SectionName = "FIFA World Cup History",
                    GroupName = "Special"
                });
            }

            // PANINI - 1 sticker
            stickers.Add(new Sticker
            {
                Code = "PANINI1",
                Section = "PANINI",
                Number = 1,
                SectionName = "Panini",
                GroupName = "Special"
            });

            // CC - Coca-Cola (12 stickers)
            for (int i = 1; i <= 12; i++)
            {
                stickers.Add(new Sticker
                {
                    Code = $"CC{i}",
                    Section = "CC",
                    Number = i,
                    SectionName = "Coca-Cola",
                    GroupName = "Special"
                });
            }

            db.Stickers.AddRange(stickers);
            await db.SaveChangesAsync();
        }

        // Seed default admin user if no users exist
        if (!db.Users.Any())
        {
            db.Users.Add(new User
            {
                Username = "admin",
                DisplayName = "Admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                Role = "Admin",
                IsActive = true
            });
            await db.SaveChangesAsync();
        }
    }
}
