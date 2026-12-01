using LinkVault.Data;
using LinkVault.DTOs;
using LinkVault.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LinkVault.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SharesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher<string> _passwordHasher = new();

        // Allowed file extensions
        private static readonly Dictionary<string, string[]> AllowedFileTypes =
            new()
            {
                ["Image"] = new[]
                {
                    ".jpg",
                    ".jpeg",
                    ".png",
                    ".webp"
                },

                ["Gif"] = new[]
                {
                    ".gif"
                },

                ["Video"] = new[]
                {
                    ".mp4",
                    ".webm"
                }
            };

        // Allowed MIME types
        private static readonly Dictionary<string, string[]> AllowedMimeTypes =
            new()
            {
                ["Image"] = new[]
                {
                    "image/jpeg",
                    "image/png",
                    "image/webp"
                },

                ["Gif"] = new[]
                {
                    "image/gif"
                },

                ["Video"] = new[]
                {
                    "video/mp4",
                    "video/webm"
                }
            };

        // Maximum file sizes
        private const long MaxImageSize = 10 * 1024 * 1024; // 10 MB
        private const long MaxGifSize = 10 * 1024 * 1024;   // 10 MB
        private const long MaxVideoSize = 50 * 1024 * 1024; // 50 MB

        public SharesController(AppDbContext context)
        {
            _context = context;
        }

        // =========================================================
        // CREATE SHARE
        // =========================================================

        [HttpPost]
        [RequestSizeLimit(60 * 1024 * 1024)]
        public async Task<IActionResult> Create(
            [FromForm] CreateShareRequest request)
        {
            // -------------------------
            // Validate Content Type
            // -------------------------

            if (string.IsNullOrWhiteSpace(request.ContentType))
            {
                return BadRequest(new
                {
                    message = "Content type is required."
                });
            }

            var allowedContentTypes = new[]
            {
                "Text",
                "Image",
                "Gif",
                "Video"
            };

            if (!allowedContentTypes.Contains(request.ContentType))
            {
                return BadRequest(new
                {
                    message = "Invalid content type."
                });
            }

            // -------------------------
            // Validate Expiration
            // -------------------------

            if (request.ExpiresInMinutes <= 0)
            {
                return BadRequest(new
                {
                    message = "Expiration time must be greater than zero."
                });
            }

            // =========================================================
            // TEXT VALIDATION
            // =========================================================

            if (request.ContentType == "Text")
            {
                if (string.IsNullOrWhiteSpace(request.Content))
                {
                    return BadRequest(new
                    {
                        message = "Text content is required."
                    });
                }

                if (request.File != null)
                {
                    return BadRequest(new
                    {
                        message = "A file is not allowed for text shares."
                    });
                }
            }

            // =========================================================
            // FILE VALIDATION
            // =========================================================

            if (request.ContentType != "Text")
            {
                if (request.File == null || request.File.Length == 0)
                {
                    return BadRequest(new
                    {
                        message = "A file is required."
                    });
                }

                // Check content type exists in our allowed list
                if (!AllowedFileTypes.ContainsKey(request.ContentType))
                {
                    return BadRequest(new
                    {
                        message = "Unsupported content type."
                    });
                }

                // -------------------------
                // Extension validation
                // -------------------------

                var extension =
                    Path.GetExtension(request.File.FileName)
                        .ToLowerInvariant();

                if (!AllowedFileTypes[request.ContentType]
                    .Contains(extension))
                {
                    return BadRequest(new
                    {
                        message = $"File extension '{extension}' is not allowed."
                    });
                }

                // -------------------------
                // MIME type validation
                // -------------------------

                var mimeType =
                    request.File.ContentType
                        .ToLowerInvariant();

                if (!AllowedMimeTypes[request.ContentType]
                    .Contains(mimeType))
                {
                    return BadRequest(new
                    {
                        message = "The file MIME type is not allowed."
                    });
                }

                // -------------------------
                // File size validation
                // -------------------------

                long maxSize = request.ContentType switch
                {
                    "Image" => MaxImageSize,
                    "Gif" => MaxGifSize,
                    "Video" => MaxVideoSize,
                    _ => 0
                };

                if (request.File.Length > maxSize)
                {
                    return BadRequest(new
                    {
                        message =
                            $"File is too large. Maximum allowed size is {maxSize / (1024 * 1024)} MB."
                    });
                }
            }

            // =========================================================
            // CREATE DATABASE RECORD
            // =========================================================

            var share = new SharedContent
            {
                Token = Guid.NewGuid().ToString("N"),

                ContentType = request.ContentType,

                TextContent = request.ContentType == "Text"
                    ? request.Content
                    : null,

                PasswordHash = string.IsNullOrWhiteSpace(request.Password)
                    ? null
                    : _passwordHasher.HashPassword(
                        null!,
                        request.Password),

                ExpiresAt = DateTime.UtcNow.AddMinutes(
                    request.ExpiresInMinutes),

                CreatedAt = DateTime.UtcNow
            };

            // =========================================================
            // SAVE FILE
            // =========================================================

            if (request.File != null)
            {
                var uploadsFolder = Path.Combine(
                    Directory.GetCurrentDirectory(),
                    "wwwroot",
                    "uploads");

                // Create folder if it doesn't exist
                Directory.CreateDirectory(uploadsFolder);

                var extension =
                    Path.GetExtension(request.File.FileName)
                        .ToLowerInvariant();

                // Generate a random filename
                var storedFileName =
                    $"{Guid.NewGuid():N}{extension}";

                var filePath = Path.Combine(
                    uploadsFolder,
                    storedFileName);

                // Save uploaded file
                using var stream = new FileStream(
                    filePath,
                    FileMode.Create);

                await request.File.CopyToAsync(stream);

                // Save file information in database
                share.FileName = request.File.FileName;

                share.FilePath =
                    $"/uploads/{storedFileName}";

                share.MimeType =
                    request.File.ContentType;

                share.FileSize =
                    request.File.Length;
            }

            // =========================================================
            // SAVE DATABASE RECORD
            // =========================================================

            _context.SharedContents.Add(share);

            await _context.SaveChangesAsync();

            // =========================================================
            // RESPONSE
            // =========================================================

            return Ok(new
            {
                share.Id,
                share.Token,
                share.ContentType,
                share.FileName,
                share.FilePath,
                share.MimeType,
                share.FileSize,
                share.ExpiresAt,
                share.CreatedAt,
                IsPasswordProtected =
                    share.PasswordHash != null
            });
        }

        // =========================================================
        // GET SHARE
        // =========================================================

        [HttpGet("{token}")]
        public async Task<IActionResult> GetShare(string token)
        {
            var share = await _context.SharedContents
                .FirstOrDefaultAsync(x => x.Token == token);

            if (share == null)
            {
                return NotFound(new
                {
                    message = "Share not found."
                });
            }

            if (share.ExpiresAt <= DateTime.UtcNow)
            {
                return StatusCode(410, new
                {
                    message = "This share has expired."
                });
            }

            return Ok(new
            {
                share.Id,
                share.Token,
                share.ContentType,
                share.TextContent,
                share.FileName,
                share.FilePath,
                share.MimeType,
                share.FileSize,
                share.ExpiresAt,
                share.CreatedAt,
                IsPasswordProtected =
                    share.PasswordHash != null
            });
        }

        // =========================================================
        // VERIFY PASSWORD
        // =========================================================

        [HttpPost("{token}/verify")]
        public async Task<IActionResult> VerifyPassword(
            string token,
            VerifyPasswordRequest request)
        {
            var share = await _context.SharedContents
                .FirstOrDefaultAsync(x => x.Token == token);

            if (share == null)
            {
                return NotFound(new
                {
                    message = "Share not found."
                });
            }

            if (share.ExpiresAt <= DateTime.UtcNow)
            {
                return StatusCode(410, new
                {
                    message = "This share has expired."
                });
            }

            if (share.PasswordHash == null)
            {
                return BadRequest(new
                {
                    message =
                        "This share is not password protected."
                });
            }

            var result =
                _passwordHasher.VerifyHashedPassword(
                    null!,
                    share.PasswordHash,
                    request.Password);

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Incorrect password."
                });
            }

            return Ok(new
            {
                share.Id,
                share.Token,
                share.ContentType,
                share.TextContent,
                share.FileName,
                share.FilePath,
                share.MimeType,
                share.FileSize,
                share.ExpiresAt,
                share.CreatedAt
            });
        }
    }
}