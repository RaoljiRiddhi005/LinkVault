namespace LinkVault.Models
{
    public class SharedContent
    {
        public int Id { get; set; }

        public string Token { get; set; } = string.Empty;

        public string ContentType { get; set; } = string.Empty;

        public string? TextContent { get; set; }

        public string? FileName { get; set; }

        public string? FilePath { get; set; }

        public string? MimeType { get; set; }

        public long? FileSize { get; set; }

        public string? PasswordHash { get; set; }

        public DateTime ExpiresAt { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}