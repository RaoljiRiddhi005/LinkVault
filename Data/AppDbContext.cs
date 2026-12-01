using LinkVault.Models;
using Microsoft.EntityFrameworkCore;

namespace LinkVault.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<SharedContent> SharedContents { get; set; }
    }
}