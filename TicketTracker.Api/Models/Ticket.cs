using System.ComponentModel.DataAnnotations;

namespace TicketTracker.Api.Models;

public class Ticket
{
    public int Id { get; set; }

    [Required]
    [MaxLength(120)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "open";

    [Required]
    [MaxLength(20)]
    public string Priority { get; set; } = "medium";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}