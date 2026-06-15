using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public record AtualizarStatusInscricaoRequest(
    [Required] string Status,
    [Required] string Tipo
);
