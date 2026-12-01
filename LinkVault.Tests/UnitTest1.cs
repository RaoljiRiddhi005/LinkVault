
using LinkVault.Controllers;
using LinkVault.Data;
using LinkVault.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace LinkVault.Tests
{
    public class ShareExpirationTests
    {
        private AppDbContext CreateDatabase()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task CreateShare_ZeroExpiration_ReturnsBadRequest()
        {
            // Arrange
            using var context = CreateDatabase();
            var controller = new SharesController(context);

            var request = new CreateShareRequest
            {
                ContentType = "Text",
                Content = "Hello LinkVault",
                ExpiresInMinutes = 0
            };

            // Act
            var result = await controller.Create(request);

            // Assert
            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task CreateShare_NegativeExpiration_ReturnsBadRequest()
        {
            // Arrange
            using var context = CreateDatabase();
            var controller = new SharesController(context);

            var request = new CreateShareRequest
            {
                ContentType = "Text",
                Content = "Hello LinkVault",
                ExpiresInMinutes = -5
            };

            // Act
            var result = await controller.Create(request);

            // Assert
            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task CreateShare_ValidExpiration_ReturnsOk()
        {
            // Arrange
            using var context = CreateDatabase();
            var controller = new SharesController(context);

            var request = new CreateShareRequest
            {
                ContentType = "Text",
                Content = "Hello LinkVault",
                ExpiresInMinutes = 10
            };

            // Act
            var result = await controller.Create(request);

            // Assert
            Assert.IsType<OkObjectResult>(result);

            var savedShare = await context.SharedContents.FirstOrDefaultAsync();

            Assert.NotNull(savedShare);
            Assert.True(savedShare.ExpiresAt > DateTime.UtcNow);
        }
    }
}
