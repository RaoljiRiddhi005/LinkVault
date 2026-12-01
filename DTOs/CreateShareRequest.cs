using Microsoft.AspNetCore.Http;

namespace LinkVault.DTOs
{
    public class CreateShareRequest
    {
        public string ContentType { get; set; } = "Text";

        public string? Content { get; set; }

        public IFormFile? File { get; set; }

        public int ExpiresInMinutes { get; set; }

        public string? Password { get; set; }
    }
}