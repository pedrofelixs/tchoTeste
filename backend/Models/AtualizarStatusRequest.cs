using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class AtualizarStatusRequest
{
    [Required] public string Status { get; set; } = string.Empty;
    [Required] public string Tipo   { get; set; } = string.Empty;
}
