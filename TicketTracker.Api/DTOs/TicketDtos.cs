using System.ComponentModel.DataAnnotations;

namespace TicketTracker.Api.DTOs;

public record CreateTicketDto(
    [Required(ErrorMessage = "Title is required.")]
    [StringLength(120, MinimumLength = 1, ErrorMessage = "Title must be between 1 and 120 characters.")]
    string Title,
    string? Description,
    string Status = "open",
    string Priority = "medium"
);

public record UpdateTicketDto(
    [Required(ErrorMessage = "Title is required.")]
    [StringLength(120, MinimumLength = 1, ErrorMessage = "Title must be between 1 and 120 characters.")]
    string Title,
    string? Description,
    [Required(ErrorMessage = "Status is required.")]
    string Status,
    [Required(ErrorMessage = "Priority is required.")]
    string Priority
);

public record TicketResponseDto(
    int Id,
    string Title,
    string? Description,
    string Status,
    string Priority,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record PagedTicketsResponseDto(
    IReadOnlyList<TicketResponseDto> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages
);

public record TicketSummaryResponseDto(
    int TotalTickets,
    IReadOnlyDictionary<string, int> ByStatus,
    IReadOnlyDictionary<string, int> ByPriority
);