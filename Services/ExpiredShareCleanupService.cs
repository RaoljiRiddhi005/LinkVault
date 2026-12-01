using LinkVault.Data;
using Microsoft.EntityFrameworkCore;

namespace LinkVault.Services;

public class ExpiredShareCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<ExpiredShareCleanupService> _logger;

    public ExpiredShareCleanupService(
        IServiceScopeFactory scopeFactory,
        IWebHostEnvironment environment,
        ILogger<ExpiredShareCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _environment = environment;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CleanupExpiredShares(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error while cleaning expired shares."
                );
            }

            await Task.Delay(
                TimeSpan.FromMinutes(1),
                stoppingToken
            );
        }
    }

    private async Task CleanupExpiredShares(
        CancellationToken cancellationToken)
    {
        using var scope =
            _scopeFactory.CreateScope();

        var db =
            scope.ServiceProvider
                .GetRequiredService<AppDbContext>();

        var expiredShares =
            await db.SharedContents
                .Where(s =>
                    s.ExpiresAt <= DateTime.UtcNow)
                .ToListAsync(cancellationToken);

        foreach (var share in expiredShares)
        {
            // Delete uploaded file
            if (!string.IsNullOrWhiteSpace(share.FilePath))
            {
                var fileName =
                    Path.GetFileName(share.FilePath);

                var webRoot =
                    _environment.WebRootPath
                    ?? Path.Combine(
                        Directory.GetCurrentDirectory(),
                        "wwwroot"
                    );

                var filePath =
                    Path.Combine(
                        webRoot,
                        "uploads",
                        fileName
                    );

                try
                {
                    if (File.Exists(filePath))
                    {
                        File.Delete(filePath);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Could not delete file for expired share {Token}",
                        share.Token
                    );
                }
            }

            // Delete database record
            db.SharedContents.Remove(share);
        }

        if (expiredShares.Count > 0)
        {
            await db.SaveChangesAsync(
                cancellationToken
            );

            _logger.LogInformation(
                "Cleaned up {Count} expired share(s).",
                expiredShares.Count
            );
        }
    }
}