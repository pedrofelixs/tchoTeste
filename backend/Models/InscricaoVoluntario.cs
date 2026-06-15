using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TCHO.Models;

public class InscricaoVoluntario
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int AcaoSocialId { get; set; }

    [ForeignKey(nameof(AcaoSocialId))]
    public AcaoSocial AcaoSocial { get; set; } = null!;

    [Required, MaxLength(100)]
    public string Nome { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Sobrenome { get; set; } = string.Empty;

    [Required, MaxLength(200), EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Status { get; set; } = "pendente";

    public DateTime DataInscricao { get; set; } = DateTime.UtcNow;

    public DateTime? CheckInEm { get; set; }
}
