using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TicketTracker.Api.Data;
using TicketTracker.Api.DTOs;
using TicketTracker.Api.Models;

namespace TicketTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TicketsController : ControllerBase
{
    private static readonly string[] ValidStatuses = ["open", "in_progress", "closed"];
    private static readonly string[] ValidPriorities = ["low", "medium", "high"];

    private readonly AppDbContext _dbContext;

    public TicketsController(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // GET: api/tickets?status=open&search=login&page=1&pageSize=10
    [HttpGet]
    public async Task<ActionResult<PagedTicketsResponseDto>> GetTickets(
        [FromQuery] string? status,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        if (page < 1)
        {
            ModelState.AddModelError(nameof(page), "Page must be at least 1.");
            return ValidationProblem(ModelState);
        }

        if (pageSize < 1 || pageSize > 100)
        {
            ModelState.AddModelError(nameof(pageSize), "PageSize must be between 1 and 100.");
            return ValidationProblem(ModelState);
        }

        string? normalizedStatus = null;
        if (!string.IsNullOrWhiteSpace(status))
        {
            normalizedStatus = status.Trim().ToLowerInvariant();
            if (!ValidStatuses.Contains(normalizedStatus))
            {
                ModelState.AddModelError(nameof(status), "Status must be one of: open, in_progress, closed.");
                return ValidationProblem(ModelState);
            }
        }

        // Start as IQueryable so filtering, searching, and pagination run in SQL Server
        IQueryable<Ticket> query = _dbContext.Tickets.AsNoTracking();

        if (normalizedStatus is not null)
        {
            query = query.Where(t => t.Status == normalizedStatus);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            string trimmedSearch = search.Trim();
            query = query.Where(t => EF.Functions.Like(t.Title, $"%{trimmedSearch}%"));
        }

        int totalCount = await query.CountAsync();
        int totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)pageSize);

        List<TicketResponseDto> items = await query
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => ToResponseDto(t))
            .ToListAsync();

        return Ok(new PagedTicketsResponseDto(items, totalCount, page, pageSize, totalPages));
    }

    // GET: api/tickets/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<TicketResponseDto>> GetTicketById(int id)
    {
        TicketResponseDto? ticket = await _dbContext.Tickets
            .AsNoTracking()
            .Where(t => t.Id == id)
            .Select(t => ToResponseDto(t))
            .FirstOrDefaultAsync();

        if (ticket is null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Ticket not found",
                Detail = $"No ticket with ID {id} exists."
            });
        }

        return Ok(ticket);
    }

    // GET: api/tickets/summary
    [HttpGet("summary")]
    public async Task<ActionResult<TicketSummaryResponseDto>> GetSummary()
    {
        // Computed directly in SQL Server via GROUP BY (no loading all rows into memory)
        var statusCounts = await _dbContext.Tickets
            .AsNoTracking()
            .GroupBy(t => t.Status)
            .Select(g => new { Key = g.Key, Count = g.Count() })
            .ToListAsync();

        var priorityCounts = await _dbContext.Tickets
            .AsNoTracking()
            .GroupBy(t => t.Priority)
            .Select(g => new { Key = g.Key, Count = g.Count() })
            .ToListAsync();

        Dictionary<string, int> byStatus = ValidStatuses.ToDictionary(s => s, _ => 0);
        foreach (var row in statusCounts)
        {
            if (byStatus.ContainsKey(row.Key))
            {
                byStatus[row.Key] = row.Count;
            }
        }

        Dictionary<string, int> byPriority = ValidPriorities.ToDictionary(p => p, _ => 0);
        foreach (var row in priorityCounts)
        {
            if (byPriority.ContainsKey(row.Key))
            {
                byPriority[row.Key] = row.Count;
            }
        }

        int totalTickets = byStatus.Values.Sum();

        return Ok(new TicketSummaryResponseDto(totalTickets, byStatus, byPriority));
    }

    // POST: api/tickets
    [HttpPost]
    public async Task<ActionResult<TicketResponseDto>> CreateTicket([FromBody] CreateTicketDto request)
    {
        string normalizedStatus = (request.Status ?? "open").Trim().ToLowerInvariant();
        string normalizedPriority = (request.Priority ?? "medium").Trim().ToLowerInvariant();

        if (!ValidStatuses.Contains(normalizedStatus))
        {
            ModelState.AddModelError(nameof(request.Status), "Status must be one of: open, in_progress, closed.");
        }

        if (!ValidPriorities.Contains(normalizedPriority))
        {
            ModelState.AddModelError(nameof(request.Priority), "Priority must be one of: low, medium, high.");
        }

        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        DateTime now = DateTime.UtcNow;
        Ticket ticket = new()
        {
            Title = request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Status = normalizedStatus,
            Priority = normalizedPriority,
            CreatedAt = now,
            UpdatedAt = now
        };

        _dbContext.Tickets.Add(ticket);
        await _dbContext.SaveChangesAsync();

        TicketResponseDto response = ToResponseDto(ticket);
        return CreatedAtAction(nameof(GetTicketById), new { id = ticket.Id }, response);
    }

    // PUT: api/tickets/5
    [HttpPut("{id:int}")]
    public async Task<ActionResult<TicketResponseDto>> UpdateTicket(int id, [FromBody] UpdateTicketDto request)
    {
        string normalizedStatus = request.Status.Trim().ToLowerInvariant();
        string normalizedPriority = request.Priority.Trim().ToLowerInvariant();

        if (!ValidStatuses.Contains(normalizedStatus))
        {
            ModelState.AddModelError(nameof(request.Status), "Status must be one of: open, in_progress, closed.");
        }

        if (!ValidPriorities.Contains(normalizedPriority))
        {
            ModelState.AddModelError(nameof(request.Priority), "Priority must be one of: low, medium, high.");
        }

        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        Ticket? ticket = await _dbContext.Tickets.FindAsync(id);
        if (ticket is null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Ticket not found",
                Detail = $"No ticket with ID {id} exists."
            });
        }

        ticket.Title = request.Title.Trim();
        ticket.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        ticket.Status = normalizedStatus;
        ticket.Priority = normalizedPriority;
        ticket.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return Ok(ToResponseDto(ticket));
    }

    // DELETE: api/tickets/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTicket(int id)
    {
        Ticket? ticket = await _dbContext.Tickets.FindAsync(id);
        if (ticket is null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Ticket not found",
                Detail = $"No ticket with ID {id} exists."
            });
        }

        _dbContext.Tickets.Remove(ticket);
        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    private static TicketResponseDto ToResponseDto(Ticket t) =>
        new(t.Id, t.Title, t.Description, t.Status, t.Priority, t.CreatedAt, t.UpdatedAt);
}