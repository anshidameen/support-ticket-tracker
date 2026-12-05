using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TicketTracker.Api.Controllers;
using TicketTracker.Api.Data;
using TicketTracker.Api.DTOs;
using Xunit;

namespace TicketTracker.Api.Tests;

public class TicketsControllerTests
{
    private static AppDbContext CreateInMemoryDbContext()
    {
        DbContextOptions<AppDbContext> options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateTicket_ValidInput_ReturnsCreatedTicket()
    {
        await using AppDbContext db = CreateInMemoryDbContext();
        TicketsController controller = new(db);

        CreateTicketDto dto = new("Login page timeout", "Users time out after 30s", "open", "high");
        ActionResult<TicketResponseDto> result = await controller.CreateTicket(dto);

        CreatedAtActionResult created = Assert.IsType<CreatedAtActionResult>(result.Result);
        TicketResponseDto ticket = Assert.IsType<TicketResponseDto>(created.Value);
        Assert.Equal("Login page timeout", ticket.Title);
        Assert.Equal("open", ticket.Status);
        Assert.Equal("high", ticket.Priority);
        Assert.True(ticket.Id > 0);
    }

    [Fact]
    public async Task CreateTicket_InvalidStatus_ReturnsBadRequest()
    {
        await using AppDbContext db = CreateInMemoryDbContext();
        TicketsController controller = new(db);

        CreateTicketDto dto = new("Broken export", "CSV fails", "invalid_status", "medium");
        ActionResult<TicketResponseDto> result = await controller.CreateTicket(dto);

        ObjectResult badRequest = Assert.IsType<ObjectResult>(result.Result);
        Assert.True(badRequest.StatusCode is null or StatusCodes.Status400BadRequest);
        Assert.IsType<ValidationProblemDetails>(badRequest.Value);
    }

    [Fact]
    public async Task GetTickets_FilterByStatus_ReturnsMatchingTicketsOnly()
    {
        await using AppDbContext db = CreateInMemoryDbContext();
        TicketsController controller = new(db);

        await controller.CreateTicket(new CreateTicketDto("Ticket 1", null, "open", "low"));
        await controller.CreateTicket(new CreateTicketDto("Ticket 2", null, "closed", "medium"));
        await controller.CreateTicket(new CreateTicketDto("Ticket 3", null, "open", "high"));

        ActionResult<PagedTicketsResponseDto> result = await controller.GetTickets("open", null, 1, 10);

        OkObjectResult ok = Assert.IsType<OkObjectResult>(result.Result);
        PagedTicketsResponseDto paged = Assert.IsType<PagedTicketsResponseDto>(ok.Value);
        Assert.Equal(2, paged.TotalCount);
        Assert.All(paged.Items, item => Assert.Equal("open", item.Status));
    }
}